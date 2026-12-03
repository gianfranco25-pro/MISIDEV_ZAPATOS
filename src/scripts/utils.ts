export function prefersReducedMotion(): boolean {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

export function rubberband(overshoot: number, dimension: number, constant: number): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export function projectMomentum(initialVelocity: number, decelerationRate: number): number {
  return ((initialVelocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/** Pestañas verticales/horizontales con flechas, Inicio y Fin. */
export function bindTabKeys(
  items: readonly HTMLElement[],
  select: (index: number, moveFocus: boolean) => void
): void {
  items.forEach((item, index) => {
    item.addEventListener('click', () => select(index, false));
    item.addEventListener('keydown', (event) => {
      let next: number | null = null;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % items.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + items.length) % items.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = items.length - 1;

      if (next !== null) {
        event.preventDefault();
        select(next, true);
      }
    });
  });
}

/** Desplaza suavemente compensando la cabecera fija. */
export function scrollToTarget(target: HTMLElement): void {
  const siteHeader = document.getElementById('site-header');
  const headerHeight = siteHeader ? siteHeader.getBoundingClientRect().height : 64;
  const isSection = target.tagName === 'SECTION' || target.classList.contains('layer');
  const gap = isSection ? 0 : 16;
  const top = Math.max(0, Math.ceil(target.getBoundingClientRect().top + window.scrollY - headerHeight - gap));
  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

export function onMediaChange(mq: MediaQueryList, handler: () => void): void {
  mq.addEventListener('change', handler);
}
