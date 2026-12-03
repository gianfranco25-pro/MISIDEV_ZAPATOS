import {
  OFFICIAL_COMBOS_BY_ID,
  ONLINE_TIERS,
  PAY_DAYS,
  PLANS,
  STOCK_MAX,
  type ComboId,
  type PayMode,
  type PlanKey,
  type WebKey
} from '../data/pricing';
import {
  MONTHS_LONG,
  WEEKDAYS_LONG,
  addDays,
  addMonths,
  dayAt,
  diffDays,
  formatDate,
  monthGrid,
  monthIndex,
  parseISO,
  startOfToday,
  toISO
} from '../domain/date';
import {
  assignDay,
  buildSchedule,
  defaultOffsets,
  firstEmpty,
  normalizeParts,
  offsetsForChange,
  offsetsForStart,
  startErrorMessage,
  type OffsetSlot
} from '../domain/schedule';
import {
  buildQuoteSummary,
  computePackage,
  formatMoney,
  getPromoStatus,
  ordinalPart,
  resolveCloudTier
} from '../domain/quote';
import type { PanelController } from './info-dialog';
import { prefersReducedMotion, scrollToTarget } from './utils';

interface CalendarCellButton extends HTMLButtonElement {
  dayText: Text;
  dayPip: HTMLSpanElement;
  date: Date;
}

interface ScheduleError {
  kind: 'start' | 'missing';
  message: string;
}

const NOTICE_MOVED = 'Se reajustaron las fechas fuera del plazo.';
const FIX_DATES_TEXT = 'Completa las fechas para copiar el resumen.';

export function initQuoteSimulator(panelController: PanelController): void {
  const planButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-plan-choice]'));
  const webButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-web-choice]'));
  const payModeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-pay-mode]'));
  const partsButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-parts]'));
  const cardSelectButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-select-plan]'));
  const comboSelectButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-select-combo]'));
  const presetButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-stock-preset]'));

  const promoToggleBtn = document.getElementById('promo-toggle') as HTMLButtonElement | null;
  const pay60dSub = document.getElementById('pay-60d-sub');
  const quoteLabel = document.getElementById('quote-label');
  const quoteSavings = document.getElementById('quote-savings');
  const quoteBefore = document.getElementById('quote-before');
  const quoteBonusNote = document.getElementById('quote-bonus-note');
  const quoteCloudDt = document.getElementById('quote-cloud-dt');
  const quoteCloudDd = document.getElementById('quote-cloud-dd');
  const quoteRenewDt = document.getElementById('quote-renew-dt');
  const stockRange = document.getElementById('quote-range') as HTMLInputElement | null;
  const stockInput = document.getElementById('quote-stock') as HTMLInputElement | null;
  const startInput = document.getElementById('quote-start') as HTMLInputElement | null;
  const quoteEmpty = document.getElementById('quote-empty');
  const quoteError = document.getElementById('quote-error');
  const quoteInitial = document.getElementById('quote-initial');
  const quotePayNote = document.getElementById('quote-pay-note');
  const quoteAnnual = document.getElementById('quote-annual');
  const quoteRenewal = document.getElementById('quote-renewal');
  const cloudRows = Array.from(document.querySelectorAll<HTMLLIElement>('.scale > li'));
  const copyQuoteBtn = document.getElementById('copy-quote-btn') as HTMLButtonElement | null;
  const copyFeedback = document.getElementById('copy-feedback');
  const staticParts = document.getElementById('parts');
  const calUi = document.getElementById('cal-ui');
  const calBody = document.getElementById('cal-body');
  const calTitle = document.getElementById('cal-title');
  const calPrev = document.getElementById('cal-prev') as HTMLButtonElement | null;
  const calNext = document.getElementById('cal-next') as HTMLButtonElement | null;
  const calAuto = document.getElementById('cal-auto') as HTMLButtonElement | null;
  const calSingle = document.getElementById('cal-single');
  const calSingleDate = document.getElementById('cal-single-date');
  const calSingleAmt = document.getElementById('cal-single-amt');
  const partChipsWrap = document.getElementById('part-chips');
  const chipButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-chip]'));
  const scheduleMsg = document.getElementById('schedule-msg');
  const scheduleLive = document.getElementById('schedule-live');

  const today = startOfToday();
  const promoStatus = getPromoStatus(today);

  /* Apagado automático después del 24 de diciembre y conteo real de días restantes */
  if (!promoStatus.isPromoSeason) {
    document.querySelectorAll<HTMLElement>('[data-promo-only]').forEach((el) => {
      el.hidden = true;
    });
    const campDeadline = document.getElementById('campaign-deadline-label');
    if (campDeadline) campDeadline.textContent = 'Combo 2 sistemas juntos · Ahorra 10%';
    const campSub = document.getElementById('campaign-sub');
    if (campSub) campSub.textContent = 'Lleva el sistema de ventas e inventario junto con tu página web con 10% de ahorro.';
  } else {
    const bannerDays = document.getElementById('promo-banner-days');
    const campDeadline = document.getElementById('campaign-deadline-label');
    if (bannerDays) bannerDays.textContent = `${promoStatus.dayMessage}:`;
    if (campDeadline) campDeadline.textContent = `Combo 2 sistemas en promo · Campaña Navidad · ${promoStatus.dayMessage}`;
  }

  const state: {
    planKey: PlanKey;
    webKey: WebKey;
    promoActive: boolean;
    mode: PayMode;
    n: number;
    offsets: OffsetSlot[];
    active: number;
    startRaw: string;
    start: Date;
    view: number;
    focus: Date;
    notice: string;
  } = {
    planKey: 'operacion',
    webKey: 'none',
    promoActive: promoStatus.isPromoSeason,
    mode: '30d',
    n: 1,
    offsets: defaultOffsets('30d', 1),
    active: 0,
    startRaw: toISO(today),
    start: today,
    view: monthIndex(today),
    focus: today,
    notice: ''
  };
  let lastLive = '';

  const readStock = () => {
    const raw = stockInput ? stockInput.value.trim() : '';
    const num = Number(raw);
    const valid = raw !== '' && Number.isSafeInteger(num) && num >= 0;
    return { raw, num, valid };
  };

  const getPackage = () =>
    computePackage({
      planKey: state.planKey,
      webKey: state.webKey,
      mode: state.mode,
      promoActive: state.promoActive,
      isPromoSeason: promoStatus.isPromoSeason
    });

  const yearOpt = (d: Date): boolean => d.getFullYear() !== today.getFullYear();
  const windowEnd = (): Date => addDays(state.start, PAY_DAYS[state.mode]);

  const currentErrors = (): ScheduleError[] => {
    const errors: ScheduleError[] = [];
    const startErr = startErrorMessage(state.startRaw, today);
    if (startErr) errors.push({ kind: 'start', message: startErr });

    const gaps = state.offsets.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
    if (gaps.length === 1) {
      errors.push({ kind: 'missing', message: `Falta elegir el día de la ${ordinalPart(gaps[0]!)}.` });
    } else if (gaps.length === 2) {
      errors.push({
        kind: 'missing',
        message: `Faltan los días de la ${gaps[0]! + 1}.ª y la ${gaps[1]! + 1}.ª parte.`
      });
    } else if (gaps.length > 2) {
      errors.push({ kind: 'missing', message: 'Faltan los días de las tres partes.' });
    }
    return errors;
  };

  const settle = (): void => {
    const empty = firstEmpty(state.offsets);
    state.active = empty !== -1 ? empty : Math.min(state.active, state.n - 1);
    const lo = monthIndex(state.start);
    const hi = monthIndex(windowEnd());
    state.view = Math.min(Math.max(state.view, lo), hi);
  };

  const markTier = (activeId: string | null): void => {
    cloudRows.forEach((row) => {
      const active = row.dataset.tierId === activeId;
      row.dataset.active = String(active);
      const tag = row.querySelector<HTMLElement>('.tier-tag');
      if (tag) tag.hidden = !active;
      const btn = row.querySelector<HTMLButtonElement>('.tier-btn');
      if (btn) btn.setAttribute('aria-pressed', String(active));
    });
  };

  const updatePresetStates = (stock: number, isValid: boolean): void => {
    presetButtons.forEach((btn) => {
      const presetVal = Number(btn.dataset.stockPreset);
      const isMatch = isValid && (presetVal === STOCK_MAX ? stock >= STOCK_MAX : stock === presetVal);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
  };

  /* Calendario: 6 semanas fijas (42 botones) que se actualizan en sitio */
  const calCells: CalendarCellButton[] = [];
  for (let r = 0; r < 6; r += 1) {
    const row = document.createElement('div');
    row.className = 'cal-row';
    row.setAttribute('role', 'row');
    for (let c = 0; c < 7; c += 1) {
      const cell = document.createElement('button') as CalendarCellButton;
      cell.type = 'button';
      cell.className = 'cal-day';
      cell.setAttribute('role', 'gridcell');
      cell.tabIndex = -1;
      const num = document.createElement('span');
      num.className = 'cd-n';
      const text = document.createTextNode('');
      const pip = document.createElement('span');
      pip.className = 'cd-pip';
      pip.setAttribute('aria-hidden', 'true');
      num.append(text, pip);
      cell.appendChild(num);
      cell.dayText = text;
      cell.dayPip = pip;
      cell.date = today;
      row.appendChild(cell);
      calCells.push(cell);
    }
    calBody?.appendChild(row);
  }
  let calFocusPending = false;

  const fadeMonth = (): void => {
    if (!calBody || prefersReducedMotion()) return;
    calBody.classList.remove('is-fade');
    void calBody.offsetWidth;
    calBody.classList.add('is-fade');
  };

  const renderCalendar = (): void => {
    if (!calTitle || !calPrev || !calNext) return;
    const year = Math.floor(state.view / 12);
    const month = state.view % 12;
    const limit = PAY_DAYS[state.mode];
    const end = windowEnd();

    calTitle.textContent = `${MONTHS_LONG[month]} ${year}`;
    calPrev.setAttribute('aria-disabled', String(state.view <= monthIndex(state.start)));
    calNext.setAttribute('aria-disabled', String(state.view >= monthIndex(end)));

    let focus = state.focus;
    if (monthIndex(focus) !== state.view) {
      focus = dayAt(year, month, Math.min(focus.getDate(), dayAt(year, month + 1, 0).getDate()));
    }
    if (diffDays(state.start, focus) < 0) focus = state.start;
    if (diffDays(end, focus) > 0) focus = end;
    state.focus = focus;

    monthGrid(year, month).forEach((d, i) => {
      const cell = calCells[i];
      if (!cell) return;
      const offset = diffDays(state.start, d);
      const inWindow = offset >= 0 && offset <= limit;
      const part = inWindow ? state.offsets.indexOf(offset) : -1;
      const isToday = diffDays(today, d) === 0;
      const label = `${WEEKDAYS_LONG[d.getDay()]} ${d.getDate()} de ${MONTHS_LONG[d.getMonth()]} de ${d.getFullYear()}`;

      cell.dayText.nodeValue = String(d.getDate());
      cell.dayPip.textContent = part !== -1 ? String(part + 1) : '';
      cell.classList.toggle('in-win', inWindow);
      cell.classList.toggle('win-first', inWindow && offset === 0);
      cell.classList.toggle('win-last', inWindow && offset === limit);
      cell.classList.toggle('is-out', d.getMonth() !== month);
      cell.classList.toggle('is-today', isToday);
      cell.classList.toggle('is-picked', part !== -1);
      cell.setAttribute('aria-disabled', String(!inWindow));
      if (part !== -1) cell.setAttribute('aria-selected', 'true');
      else cell.removeAttribute('aria-selected');
      const suffix = part !== -1 ? `, ${ordinalPart(part)}` : inWindow ? '' : ', fuera del plazo';
      cell.setAttribute('aria-label', `${label}${isToday ? ', hoy' : ''}${suffix}`);
      cell.tabIndex = inWindow && diffDays(d, focus) === 0 ? 0 : -1;
      cell.date = d;
    });

    if (calFocusPending) {
      calFocusPending = false;
      const target = calCells.find((c) => c.tabIndex === 0);
      target?.focus();
    }
  };

  const renderSchedule = (totalAmount: number, errors: ScheduleError[]): void => {
    const schedule = buildSchedule(totalAmount, state.offsets, state.start);
    const isSingle = state.n === 1;

    if (calSingle && calUi) {
      calSingle.hidden = !isSingle;
      calUi.hidden = isSingle;
    }

    if (isSingle && calSingleDate && calSingleAmt && schedule[0]) {
      calSingleDate.textContent = schedule[0].date
        ? `Programado para el ${formatDate(schedule[0].date, { year: true })}`
        : 'Elige una fecha de inicio válida';
      calSingleAmt.textContent = formatMoney(schedule[0].amount);
    }

    if (partChipsWrap) partChipsWrap.dataset.count = String(state.n);

    chipButtons.forEach((chip, i) => {
      const used = i < state.n;
      chip.hidden = !used;
      if (!used) return;
      const item = schedule[i];
      if (!item) return;

      chip.setAttribute('aria-pressed', String(i === state.active));
      chip.classList.toggle('is-empty', !item.date);
      const dateBox = chip.querySelector('.pc-d');
      if (dateBox) {
        if (item.date) {
          const text = formatDate(item.date);
          const cut = text.indexOf(' ') + 1;
          const wd = document.createElement('span');
          wd.className = 'wd';
          wd.textContent = text.slice(0, cut);
          dateBox.replaceChildren(wd, text.slice(cut));
        } else {
          dateBox.textContent = 'Elige un día';
        }
      }
      const amtEl = chip.querySelector('.pc-a');
      if (amtEl) amtEl.textContent = formatMoney(item.amount);
    });

    renderCalendar();

    const first = errors[0];
    if (scheduleMsg) {
      scheduleMsg.textContent = first ? first.message : state.notice;
      scheduleMsg.classList.toggle('is-error', Boolean(first) && first.kind === 'start');
      scheduleMsg.classList.toggle('is-need', Boolean(first) && first.kind === 'missing');
    }

    if (startInput) {
      startInput.setAttribute('aria-invalid', String(errors.some((e) => e.kind === 'start')));
      startInput.min = toISO(today);
    }

    const live = errors.length
      ? ''
      : `${state.n === 1 ? 'Pago al contado' : `Pago en ${state.n} partes`}: ${schedule
          .map((s, i) => `${ordinalPart(i)} ${s.date ? formatDate(s.date, { year: yearOpt(s.date) }) : ''}, ${formatMoney(s.amount)}`)
          .join('; ')}.`;
    if (scheduleLive && live !== lastLive) {
      lastLive = live;
      if (live) scheduleLive.textContent = live;
    }
  };

  const updateQuote = (): void => {
    const pkg = getPackage();
    const totalInitial = pkg.finalTotal;

    payModeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.payMode === state.mode));
    });
    if (pay60dSub) {
      pay60dSub.textContent = pkg.promoOn ? 'Hasta 3 partes · 0% Navidad' : 'Máx. 2\u00a0meses\u00a0·\u00a0+5%';
    }
    if (quoteLabel) {
      quoteLabel.textContent = pkg.hasWeb ? 'Pago inicial combo (desde)' : 'Pago inicial total';
    }
    if (quoteInitial) quoteInitial.textContent = formatMoney(totalInitial);

    if (quoteBefore) {
      if (pkg.totalSavings > 0 && pkg.anchorBefore > totalInitial) {
        quoteBefore.textContent = formatMoney(pkg.anchorBefore);
        quoteBefore.hidden = false;
      } else {
        quoteBefore.hidden = true;
      }
    }

    if (quoteSavings) {
      if (pkg.totalSavings > 0) {
        quoteSavings.textContent = `Ahorras ${formatMoney(pkg.totalSavings)}`;
        quoteSavings.hidden = false;
      } else {
        quoteSavings.hidden = true;
      }
    }

    if (quotePayNote) {
      if (state.mode === '60d' && pkg.promoOn) {
        quotePayNote.textContent = `Campaña Navidad: hasta ${state.n} partes en 60\u00a0días con 0% de recargo (te ahorras ${formatMoney(pkg.surchargeWaived)}).`;
      } else if (state.mode === '60d') {
        quotePayNote.textContent = `Plazo máximo 60\u00a0días: incluye 5%\u00a0de recargo (${formatMoney(pkg.effectiveSurcharge)}).`;
      } else if (state.n === 1) {
        quotePayNote.textContent = 'Al contado, sin interés.';
      } else {
        quotePayNote.textContent = `Sin interés: hasta en ${state.n} partes dentro de 30\u00a0días.`;
      }
    }

    if (quoteBonusNote) quoteBonusNote.hidden = !(pkg.promoOn && pkg.hasWeb);

    if (quoteCloudDt && quoteCloudDd) {
      quoteCloudDt.textContent = pkg.promoOn ? 'Nube (meses 1 al 8)' : 'Nube (meses 1 al 6)';
      quoteCloudDd.textContent = pkg.promoOn ? 'Incluido (S/\u00a00 · +2 meses)' : 'Incluido (S/\u00a00)';
    }
    if (quoteRenewDt) {
      quoteRenewDt.textContent = `Renovación anual (mes\u00a0${pkg.cloudMonths + 1})`;
    }

    partsButtons.forEach((btn) => {
      const n = Number(btn.dataset.parts);
      btn.setAttribute('aria-pressed', String(n === state.n));
      const blocked = state.mode === '60d' && n < 2;
      btn.toggleAttribute('data-blocked', blocked);
      btn.setAttribute('aria-disabled', String(blocked));
      if (blocked) btn.title = 'Al contado no lleva recargo';
      else btn.removeAttribute('title');
    });

    const errors = currentErrors();
    renderSchedule(totalInitial, errors);

    if (quoteRenewal) {
      const renewal = addMonths(state.start, pkg.cloudMonths);
      quoteRenewal.textContent = `desde el ${formatDate(renewal, { weekday: false, year: yearOpt(renewal) })}`;
      quoteRenewal.hidden = false;
    }

    if (copyQuoteBtn) {
      copyQuoteBtn.disabled = errors.length > 0;
      if (copyFeedback) {
        if (errors.length > 0) copyFeedback.textContent = FIX_DATES_TEXT;
        else if (copyFeedback.textContent === FIX_DATES_TEXT) copyFeedback.textContent = '';
      }
    }

    if (!stockInput || !quoteEmpty || !quoteError) return;
    const raw = stockInput.value.trim();
    if (raw === '') {
      quoteEmpty.hidden = false;
      quoteError.hidden = true;
      stockInput.setAttribute('aria-invalid', 'false');
      if (quoteAnnual) quoteAnnual.textContent = 'Ingresa tu stock';
      markTier(null);
      updatePresetStates(0, false);
      return;
    }

    const stock = Number(raw);
    if (!(Number.isSafeInteger(stock) && stock >= 0)) {
      quoteEmpty.hidden = true;
      quoteError.hidden = false;
      stockInput.setAttribute('aria-invalid', 'true');
      if (quoteAnnual) quoteAnnual.textContent = 'Corrige el número';
      markTier(null);
      updatePresetStates(0, false);
      return;
    }

    quoteEmpty.hidden = true;
    quoteError.hidden = true;
    stockInput.setAttribute('aria-invalid', 'false');
    if (stockRange) stockRange.value = String(Math.min(stock, STOCK_MAX));

    const tier = resolveCloudTier(stock);
    if (quoteAnnual) quoteAnnual.textContent = tier.annualLabel;
    markTier(tier.tierId);
    updatePresetStates(stock, true);
  };

  const setPlanSelection = (planKey: PlanKey): void => {
    if (!PLANS[planKey]) return;
    state.planKey = planKey;
    planButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.planChoice === planKey));
    });
    updateQuote();
  };

  const setWebSelection = (webKey: WebKey): void => {
    if (webKey !== 'none' && !ONLINE_TIERS[webKey]) return;
    state.webKey = webKey;
    webButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.webChoice === webKey));
    });
    updateQuote();
  };

  const setPromoActive = (next: boolean): void => {
    if (!promoStatus.isPromoSeason) return;
    state.promoActive = next;
    promoToggleBtn?.setAttribute('aria-pressed', String(state.promoActive));
    updateQuote();
  };

  const setPayMode = (mode: PayMode): void => {
    if (mode === state.mode) return;
    const newN = normalizeParts(mode, state.n);
    const change = offsetsForChange(state.mode, state.n, state.offsets, mode, newN);
    state.mode = mode;
    state.n = newN;
    state.offsets = change.offsets;
    state.notice = change.moved ? NOTICE_MOVED : '';
    settle();
    updateQuote();
  };

  const setParts = (n: number): void => {
    const newN = normalizeParts(state.mode, n);
    if (newN === state.n) return;
    const change = offsetsForChange(state.mode, state.n, state.offsets, state.mode, newN);
    state.offsets = change.offsets;
    state.n = newN;
    state.notice = change.moved ? NOTICE_MOVED : '';
    settle();
    updateQuote();
  };

  const onStartInput = (): void => {
    if (!startInput) return;
    state.startRaw = startInput.value;
    const parsed = parseISO(state.startRaw);
    if (parsed && diffDays(today, parsed) >= 0 && diffDays(state.start, parsed) !== 0) {
      const change = offsetsForStart(state.offsets, state.start, parsed, state.mode, state.n);
      state.start = parsed;
      state.offsets = change.offsets;
      state.notice = change.moved ? NOTICE_MOVED : '';
      state.view = monthIndex(parsed);
      state.focus = parsed;
      settle();
    }
    updateQuote();
  };

  const pickDay = (date: Date): void => {
    const result = assignDay(state.offsets, state.active, diffDays(state.start, date), state.mode);
    if (!result.changed) return;
    state.offsets = result.offsets;
    state.active = result.active;
    state.focus = date;
    state.notice = '';
    updateQuote();
  };

  const changeView = (next: number): void => {
    const clamped = Math.min(Math.max(next, monthIndex(state.start)), monthIndex(windowEnd()));
    if (clamped === state.view) return;
    state.view = clamped;
    fadeMonth();
    updateQuote();
  };

  const scrollToSimulator = (planKey: PlanKey, webKey: WebKey, withPromo60d: boolean): void => {
    state.webKey = webKey;
    webButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.webChoice === webKey));
    });

    if (withPromo60d && promoStatus.isPromoSeason) {
      state.promoActive = true;
      promoToggleBtn?.setAttribute('aria-pressed', 'true');
      state.mode = '60d';
      state.n = 3;
      state.offsets = defaultOffsets('60d', 3);
      state.active = 0;
      state.notice = '';
      settle();
    }

    setPlanSelection(planKey);
    const simulator = document.getElementById('cotizador');
    if (simulator) scrollToTarget(simulator);
    if (stockInput) {
      window.setTimeout(() => stockInput.focus({ preventScroll: true }), prefersReducedMotion() ? 0 : 280);
    }
  };

  planButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const plan = btn.dataset.planChoice as PlanKey | undefined;
      if (plan) setPlanSelection(plan);
    });
  });

  webButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const web = btn.dataset.webChoice as WebKey | undefined;
      if (web) setWebSelection(web);
    });
  });

  promoToggleBtn?.addEventListener('click', () => setPromoActive(!state.promoActive));

  document.querySelectorAll<HTMLButtonElement>('[data-scale-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!stockInput || !btn.dataset.scalePreset) return;
      stockInput.value = btn.dataset.scalePreset;
      updateQuote();
    });
  });

  payModeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.payMode as PayMode | undefined;
      if (mode === '30d' || mode === '60d') setPayMode(mode);
    });
  });

  partsButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-disabled') === 'true') return;
      setParts(Number(btn.dataset.parts));
    });
  });

  if (startInput) {
    startInput.value = state.startRaw;
    startInput.min = toISO(today);
    startInput.addEventListener('input', onStartInput);
    startInput.addEventListener('change', onStartInput);
  }

  if (calUi && calBody) {
    if (staticParts) staticParts.hidden = true;
    calUi.hidden = false;

    chipButtons.forEach((chip, i) => {
      chip.addEventListener('click', () => {
        state.active = i;
        updateQuote();
      });
    });

    calAuto?.addEventListener('click', () => {
      state.offsets = defaultOffsets(state.mode, state.n);
      state.active = 0;
      state.notice = '';
      updateQuote();
    });

    calPrev?.addEventListener('click', () => {
      if (calPrev.getAttribute('aria-disabled') !== 'true') changeView(state.view - 1);
    });
    calNext?.addEventListener('click', () => {
      if (calNext.getAttribute('aria-disabled') !== 'true') changeView(state.view + 1);
    });

    calBody.addEventListener('click', (event) => {
      const target = event.target as HTMLElement | null;
      const cell = target?.closest<CalendarCellButton>('.cal-day');
      if (!cell || cell.getAttribute('aria-disabled') === 'true') return;
      pickDay(cell.date);
    });

    calBody.addEventListener('keydown', (event) => {
      const target = event.target as HTMLElement | null;
      const cell = target?.closest<CalendarCellButton>('.cal-day');
      if (!cell) return;
      const d = cell.date;
      const weekday = (d.getDay() + 6) % 7;
      const moves: Record<string, Date> = {
        ArrowLeft: addDays(d, -1),
        ArrowRight: addDays(d, 1),
        ArrowUp: addDays(d, -7),
        ArrowDown: addDays(d, 7),
        Home: addDays(d, -weekday),
        End: addDays(d, 6 - weekday),
        PageUp: addMonths(d, -1),
        PageDown: addMonths(d, 1)
      };
      const candidate = moves[event.key];
      if (!candidate) return;
      event.preventDefault();
      let next = candidate;
      if (diffDays(state.start, next) < 0) next = state.start;
      if (diffDays(windowEnd(), next) > 0) next = windowEnd();
      state.focus = next;
      calFocusPending = true;
      if (monthIndex(next) !== state.view) {
        state.view = monthIndex(next);
        fadeMonth();
      }
      updateQuote();
    });
  }

  cardSelectButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const planKey = btn.dataset.selectPlan as PlanKey | undefined;
      if (!planKey) return;
      panelController.closePanel({ instant: true, restoreFocus: false });
      scrollToSimulator(planKey, 'none', false);
    });
  });

  comboSelectButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const comboId = btn.dataset.selectCombo as ComboId | undefined;
      if (!comboId) return;
      const preset = OFFICIAL_COMBOS_BY_ID[comboId];
      if (!preset) return;
      panelController.closePanel({ instant: true, restoreFocus: false });
      scrollToSimulator(preset.planKey, preset.webKey, promoStatus.isPromoSeason);
    });
  });

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!stockInput || !btn.dataset.stockPreset) return;
      stockInput.value = btn.dataset.stockPreset;
      updateQuote();
    });
  });

  if (stockRange && stockInput) {
    stockRange.addEventListener('input', () => {
      stockInput.value = stockRange.value;
      updateQuote();
    });
  }
  stockInput?.addEventListener('input', updateQuote);

  if (copyQuoteBtn && copyFeedback) {
    let feedbackTimer = 0;
    copyQuoteBtn.addEventListener('click', async () => {
      if (currentErrors().length > 0) return;

      const summary = buildQuoteSummary({
        pkg: getPackage(),
        mode: state.mode,
        parts: state.n,
        offsets: state.offsets,
        start: state.start,
        stock: readStock()
      });

      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(summary);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        try {
          const temp = document.createElement('textarea');
          temp.value = summary;
          temp.setAttribute('readonly', '');
          temp.style.position = 'fixed';
          temp.style.opacity = '0';
          document.body.appendChild(temp);
          temp.select();
          copied = document.execCommand('copy');
          document.body.removeChild(temp);
        } catch {
          copied = false;
        }
      }

      copyFeedback.textContent = copied
        ? 'Resumen copiado. Ya puedes pegarlo en WhatsApp o correo.'
        : 'No se pudo copiar automáticamente; revisa los montos arriba.';

      window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => {
        copyFeedback.textContent = '';
      }, 4500);
    });
  }

  updateQuote();
}
