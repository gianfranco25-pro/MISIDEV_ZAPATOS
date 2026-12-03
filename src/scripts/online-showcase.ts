import { ONLINE_TIER_LIST } from '../data/pricing';
import type { PanelController } from './info-dialog';
import { bindTabKeys, prefersReducedMotion, rubberband } from './utils';

export function initOnlineShowcase(panelController: PanelController): void {
  const showcase = document.getElementById('showcase');
  if (!showcase) return;

  const viewport = document.getElementById('sc3d-viewport');
  const cards = Array.from(showcase.querySelectorAll<HTMLElement>('.sc3d-card'));
  const pills = Array.from(showcase.querySelectorAll<HTMLButtonElement>('[data-sc-pill]'));
  const prevBtn = document.getElementById('sc3d-prev');
  const nextBtn = document.getElementById('sc3d-next');
  const detailBtn = document.getElementById('sc3d-detail-btn') as HTMLAnchorElement | null;
  const refBtn = document.getElementById('sc3d-ref-btn') as HTMLAnchorElement | null;
  const liveEl = document.getElementById('sc3d-live');

  let activeIndex = Math.min(Math.max(Number(showcase.dataset.active) || 1, 0), cards.length - 1);
  let dragDeltaRatio = 0;

  const renderCards = (ratioOffset: number): void => {
    const w = viewport ? viewport.clientWidth : 900;
    const spread = w >= 768 ? Math.min(w * 0.42, 430) : Math.min(w * 0.62, 235);
    const reduced = prefersReducedMotion();

    cards.forEach((card, i) => {
      const rel = i - activeIndex + ratioOffset;
      const abs = Math.abs(rel);
      const clamped = Math.min(abs, 2);
      const tx = rel * spread;
      const tz = reduced ? 0 : -clamped * 95;
      const ry = reduced ? 0 : Math.max(-28, Math.min(28, -rel * 22));
      const sc = Math.max(0.76, 1 - clamped * 0.15);
      const op = Math.max(0.28, 1 - clamped * 0.42);

      card.style.transform = reduced
        ? `translate3d(${tx.toFixed(1)}px, 0, 0) scale(${sc.toFixed(3)})`
        : `translate3d(${tx.toFixed(1)}px, 0, ${tz.toFixed(1)}px) scale(${sc.toFixed(3)}) rotateY(${ry.toFixed(2)}deg)`;
      card.style.opacity = op.toFixed(3);
      card.style.zIndex = String(10 - Math.round(clamped * 4));
    });
  };

  const selectLevel = (index: number, moveFocus: boolean): void => {
    const next = ((index % cards.length) + cards.length) % cards.length;
    activeIndex = next;
    dragDeltaRatio = 0;
    showcase.dataset.active = String(activeIndex);

    cards.forEach((card, i) => {
      const isCenter = i === activeIndex;
      card.classList.toggle('is-center', isCenter);
      card.tabIndex = isCenter ? 0 : -1;
    });
    pills.forEach((pill, i) => {
      const selected = i === activeIndex;
      pill.setAttribute('aria-selected', String(selected));
      pill.tabIndex = selected ? 0 : -1;
    });

    const meta = ONLINE_TIER_LIST[activeIndex];
    if (detailBtn && meta) detailBtn.setAttribute('href', `#${meta.panelId}`);
    if (refBtn && meta) {
      if (meta.refUrl) {
        refBtn.hidden = false;
        refBtn.href = meta.refUrl;
        refBtn.textContent = meta.refLabel;
      } else {
        refBtn.hidden = true;
      }
    }
    if (liveEl && meta) liveEl.textContent = `${meta.name} al frente.`;

    renderCards(0);
    if (moveFocus) pills[activeIndex]?.focus();
  };

  prevBtn?.addEventListener('click', () => selectLevel(activeIndex - 1, false));
  nextBtn?.addEventListener('click', () => selectLevel(activeIndex + 1, false));
  bindTabKeys(pills, selectLevel);

  let suppressClick = false;
  cards.forEach((card, i) => {
    card.addEventListener('click', () => {
      if (suppressClick) return;
      if (i !== activeIndex) {
        selectLevel(i, false);
      } else if (card.dataset.panelId) {
        panelController.openPanel(card.dataset.panelId, card);
      }
    });
    card.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        selectLevel(activeIndex + 1, false);
        cards[activeIndex]?.focus();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        selectLevel(activeIndex - 1, false);
        cards[activeIndex]?.focus();
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (i === activeIndex && card.dataset.panelId) panelController.openPanel(card.dataset.panelId, card);
        else selectLevel(i, false);
      }
    });
  });

  if (viewport) {
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let axis: 'x' | null = null;
    let dx = 0;
    let samples: { x: number; t: number }[] = [];

    viewport.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      axis = null;
      dx = 0;
      samples = [{ x: event.clientX, t: performance.now() }];
    });

    viewport.addEventListener('pointermove', (event) => {
      if (event.pointerId !== pointerId) return;
      const rawX = event.clientX - startX;
      const rawY = event.clientY - startY;

      if (!axis) {
        if (Math.abs(rawX) < 8 && Math.abs(rawY) < 8) return;
        if (Math.abs(rawY) > Math.abs(rawX)) {
          pointerId = null;
          return;
        }
        axis = 'x';
        viewport.classList.add('is-dragging');
        try {
          viewport.setPointerCapture(event.pointerId);
        } catch {
          // ignore capture failure on synthetic pointers
        }
      }

      const atStart = activeIndex === 0 && rawX > 0;
      const atEnd = activeIndex === cards.length - 1 && rawX < 0;
      dx = atStart || atEnd ? rubberband(rawX, 180, 0.42) : rawX;

      const w = viewport.clientWidth || 700;
      const spread = w >= 768 ? Math.min(w * 0.42, 430) : Math.min(w * 0.62, 235);
      dragDeltaRatio = dx / spread;
      renderCards(dragDeltaRatio);

      samples.push({ x: event.clientX, t: performance.now() });
      if (samples.length > 5) samples.shift();
    });

    const endDrag = (event: PointerEvent): void => {
      if (event.pointerId !== pointerId) return;
      const wasHorizontal = axis === 'x';
      pointerId = null;
      axis = null;
      viewport.classList.remove('is-dragging');

      if (!wasHorizontal) return;
      suppressClick = true;
      window.setTimeout(() => {
        suppressClick = false;
      }, 120);

      let vx = 0;
      if (samples.length >= 2) {
        const first = samples[0]!;
        const last = samples[samples.length - 1]!;
        const dt = (last.t - first.t) / 1000;
        if (dt > 0) vx = (last.x - first.x) / dt;
      }

      if ((dx < -55 || vx < -380) && activeIndex < cards.length - 1) {
        selectLevel(activeIndex + 1, false);
      } else if ((dx > 55 || vx > 380) && activeIndex > 0) {
        selectLevel(activeIndex - 1, false);
      } else {
        renderCards(0);
      }
    };

    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
  }

  selectLevel(activeIndex, false);
  if (typeof ResizeObserver !== 'undefined' && viewport) new ResizeObserver(() => renderCards(0)).observe(viewport);
  else window.addEventListener('resize', () => renderCards(0));
}
