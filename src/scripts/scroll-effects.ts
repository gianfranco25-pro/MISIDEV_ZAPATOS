import { prefersReducedMotion, scrollToTarget } from './utils';

export function initScrollEffects(): void {
  /* Anclas con compensación de la cabecera */
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]:not([data-panel])').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href.length <= 1) return;
      const id = href.slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      scrollToTarget(target);
      if (history.replaceState) history.replaceState(null, '', `#${id}`);
    });
  });

  const siteHeader = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-links a[href^="#"]'));
  const navTargets = navLinks
    .map((link) => {
      const href = link.getAttribute('href') ?? '';
      return { link, section: document.getElementById(href.slice(1)) };
    })
    .filter((entry): entry is { link: HTMLAnchorElement; section: HTMLElement } => Boolean(entry.section));

  const sysStageEl = document.getElementById('sys-stage');
  const sysSectionEl = document.getElementById('tu-sistema');

  let scrollTicking = false;
  const updateScrollEffects = (): void => {
    scrollTicking = false;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    const probe =
      window.scrollY + (siteHeader ? siteHeader.getBoundingClientRect().height : 64) + window.innerHeight * 0.28;
    let current: HTMLAnchorElement | null = null;
    for (let i = 0; i < navTargets.length; i += 1) {
      const entry = navTargets[i]!;
      if (entry.section.offsetTop <= probe) current = entry.link;
    }
    navTargets.forEach(({ link }) => {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });

    if (sysStageEl && sysSectionEl) {
      if (prefersReducedMotion()) {
        sysStageEl.style.transform = '';
      } else {
        const rect = sysSectionEl.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.85)));
        const eased = 1 - Math.pow(1 - progress, 3);
        const scale = 0.955 + eased * 0.045;
        const ty = (1 - eased) * 14;
        sysStageEl.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      }
    }
  };

  const scheduleScrollUpdate = (): void => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollEffects);
  };

  window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
  window.addEventListener('resize', scheduleScrollUpdate, { passive: true });
  updateScrollEffects();

  const revealEls = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (revealEls.length > 0) {
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    } else {
      const revealIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              revealIO.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      revealEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.95) el.classList.add('is-revealed');
        else revealIO.observe(el);
      });
    }
  }
}
