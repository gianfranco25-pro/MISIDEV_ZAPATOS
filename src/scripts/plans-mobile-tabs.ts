import { bindTabKeys, onMediaChange, prefersReducedMotion, rubberband } from './utils';

export function initPlansMobileTabs(): void {
  const switcher = document.getElementById('plan-switcher');
  const stage = document.getElementById('plan-cols');
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-plan-tab]'));
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-plan-card]'));
  if (!switcher || !stage || tabs.length === 0 || cards.length === 0) return;

  const mobileQuery = window.matchMedia('(max-width: 39.99rem)');
  let activeIndex = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));

  const syncCards = (animate: boolean): void => {
    const isMobile = mobileQuery.matches;
    switcher.style.setProperty('--active-idx', String(activeIndex));

    cards.forEach((card, i) => {
      const isSelected = i === activeIndex;
      card.classList.toggle('is-mobile-active', isSelected);
      card.hidden = isMobile && !isSelected;
      card.style.transform = '';

      if (isMobile) {
        card.setAttribute('role', 'tabpanel');
        const tabId = tabs[i]?.id;
        if (tabId) card.setAttribute('aria-labelledby', tabId);

        if (isSelected && animate && !prefersReducedMotion()) {
          card.animate(
            [
              { opacity: 0.45, transform: 'translate3d(0, 6px, 0)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' }
            ],
            { duration: 180, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
          );
        }
      } else {
        card.removeAttribute('role');
        const heading = card.querySelector('h3');
        if (heading?.id) card.setAttribute('aria-labelledby', heading.id);
      }
    });
  };

  const selectPlanTab = (index: number, moveFocus: boolean, animate = true): void => {
    const clamped = Math.min(Math.max(index, 0), tabs.length - 1);
    const nextTab = tabs[clamped];
    if (!nextTab) return;
    const changed = clamped !== activeIndex;
    activeIndex = clamped;

    tabs.forEach((tab, i) => {
      const selected = i === activeIndex;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    syncCards(animate && changed);
    if (moveFocus) nextTab.focus();
  };

  bindTabKeys(tabs, (idx, moveFocus) => selectPlanTab(idx, moveFocus, true));
  selectPlanTab(activeIndex, false, false);
  onMediaChange(mobileQuery, () => syncCards(false));

  /* Gesto horizontal 1:1 en celular con resistencia en los extremos (sin bloquear scroll vertical) */
  let pointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let axis: 'x' | null = null;
  let dx = 0;
  let samples: { x: number; t: number }[] = [];

  stage.addEventListener('pointerdown', (event) => {
    if (!mobileQuery.matches) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('button, a')) return;
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    axis = null;
    dx = 0;
    samples = [{ x: event.clientX, t: performance.now() }];
  });

  stage.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointerId || !mobileQuery.matches) return;
    const rawX = event.clientX - startX;
    const rawY = event.clientY - startY;

    if (!axis) {
      if (Math.abs(rawX) < 10 && Math.abs(rawY) < 10) return;
      if (Math.abs(rawY) > Math.abs(rawX)) {
        pointerId = null;
        return;
      }
      axis = 'x';
    }

    const atStart = activeIndex === 0 && rawX > 0;
    const atEnd = activeIndex === cards.length - 1 && rawX < 0;
    dx = atStart || atEnd ? rubberband(rawX, 160, 0.4) : rawX * 0.65;

    const activeCard = cards[activeIndex];
    if (activeCard && !prefersReducedMotion()) {
      activeCard.style.transform = `translate3d(${dx.toFixed(1)}px, 0, 0)`;
    }

    samples.push({ x: event.clientX, t: performance.now() });
    if (samples.length > 5) samples.shift();
  });

  const finishSwipe = (event: PointerEvent): void => {
    if (event.pointerId !== pointerId) return;
    const wasHorizontal = axis === 'x';
    pointerId = null;
    axis = null;
    if (!wasHorizontal) return;

    let vx = 0;
    if (samples.length >= 2) {
      const first = samples[0]!;
      const last = samples[samples.length - 1]!;
      const dt = (last.t - first.t) / 1000;
      if (dt > 0) vx = (last.x - first.x) / dt;
    }

    const activeCard = cards[activeIndex];
    if ((dx < -45 || vx < -320) && activeIndex < cards.length - 1) {
      selectPlanTab(activeIndex + 1, false, true);
    } else if ((dx > 45 || vx > 320) && activeIndex > 0) {
      selectPlanTab(activeIndex - 1, false, true);
    } else if (activeCard) {
      if (!prefersReducedMotion()) {
        activeCard.animate(
          [{ transform: `translate3d(${dx.toFixed(1)}px, 0, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
          { duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
        );
      }
      activeCard.style.transform = '';
    }
  };

  stage.addEventListener('pointerup', finishSwipe);
  stage.addEventListener('pointercancel', finishSwipe);
}
