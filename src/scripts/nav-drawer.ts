import { onMediaChange } from './utils';

export function initNavDrawer(): void {
  const siteHeader = document.getElementById('site-header');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn') as HTMLButtonElement | null;
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  if (!mobileMenuBtn || !mobileDrawer) return;

  const setDrawerOpen = (open: boolean, restoreFocus: boolean): void => {
    mobileDrawer.hidden = !open;
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    if (!open && restoreFocus) mobileMenuBtn.focus();
  };

  mobileMenuBtn.addEventListener('click', () => {
    setDrawerOpen(mobileMenuBtn.getAttribute('aria-expanded') !== 'true', false);
  });

  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false, false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenuBtn.getAttribute('aria-expanded') === 'true') {
      setDrawerOpen(false, true);
    }
  });

  document.addEventListener('click', (event) => {
    const target = event.target as Node | null;
    if (
      mobileMenuBtn.getAttribute('aria-expanded') === 'true' &&
      siteHeader &&
      target &&
      !siteHeader.contains(target)
    ) {
      setDrawerOpen(false, false);
    }
  });

  const desktopNav = window.matchMedia('(min-width: 72rem)');
  onMediaChange(desktopNav, () => {
    if (desktopNav.matches) setDrawerOpen(false, false);
  });
}
