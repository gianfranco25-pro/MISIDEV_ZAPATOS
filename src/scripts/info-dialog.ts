import { prefersReducedMotion, projectMomentum, rubberband } from './utils';

export interface ClosePanelOptions {
  instant?: boolean;
  restoreFocus?: boolean;
}

export interface PanelController {
  openPanel: (id: string, opener?: HTMLElement | null) => void;
  closePanel: (options?: ClosePanelOptions) => void;
}

interface ActivePanelState {
  section: HTMLElement;
  body: Element;
  foot: Element | null;
  opener: HTMLElement | null;
}

export function initInfoDialog(): PanelController {
  const panel = document.getElementById('info-panel') as HTMLDialogElement | null;
  const panelTitle = document.getElementById('panel-title');
  const panelSub = document.getElementById('panel-sub');
  const panelBody = document.getElementById('panel-body');
  const panelClose = document.getElementById('panel-close');
  const dragHandle = document.getElementById('sheet-drag-handle');
  const rootEl = document.documentElement;

  let panelState: ActivePanelState | null = null;
  let panelClosing = false;

  const openPanel = (id: string, opener: HTMLElement | null = null): void => {
    const section = document.getElementById(id);
    if (!panel || !panelTitle || !panelSub || !panelBody || !section || panelState) return;
    const body = section.querySelector('.info-body');
    const foot = section.querySelector('.info-foot');
    const sub = section.querySelector('.info-sub');
    const heading = section.querySelector('h2');
    if (!body || !heading) return;

    panelTitle.textContent = heading.textContent;
    panelSub.textContent = sub ? sub.textContent : '';
    panelSub.hidden = !sub;
    panel.dataset.kind = section.dataset.kind || '';
    panel.toggleAttribute('data-wide', section.hasAttribute('data-wide'));
    panelBody.replaceChildren(body);
    if (foot) panel.append(foot);
    panelBody.scrollTop = 0;

    panelState = { section, body, foot, opener };
    panelClosing = false;
    panel.classList.remove('is-closing');
    panel.style.transform = '';
    rootEl.classList.add('panel-open');
    panel.showModal();
  };

  const finishClose = (restoreFocus: boolean): void => {
    if (!panel || !panelState) return;
    const { section, body, foot, opener } = panelState;
    panelState = null;
    panelClosing = false;
    if (panel.open) panel.close();
    section.append(body);
    if (foot) section.append(foot);
    panel.classList.remove('is-closing');
    panel.style.transform = '';
    rootEl.classList.remove('panel-open');
    if (restoreFocus && opener) opener.focus({ preventScroll: true });
  };

  const closePanel = (options: ClosePanelOptions = {}): void => {
    if (!panel || !panelState || panelClosing) return;
    const restoreFocus = options.restoreFocus !== false;
    if (options.instant) {
      finishClose(restoreFocus);
      return;
    }

    panelClosing = true;
    panel.classList.add('is-closing');
    let timer = 0;
    const done = (): void => {
      window.clearTimeout(timer);
      panel.removeEventListener('animationend', onEnd);
      finishClose(restoreFocus);
    };
    const onEnd = (event: AnimationEvent): void => {
      if (event.target === panel) done();
    };
    panel.addEventListener('animationend', onEnd);
    timer = window.setTimeout(done, 400);
  };

  if (panel) {
    document.querySelectorAll<HTMLAnchorElement>('[data-panel]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const href = link.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        event.preventDefault();
        openPanel(href.slice(1), link);
      });
    });

    panel.addEventListener('close', () => {
      if (panelState) finishClose(true);
    });
    panelClose?.addEventListener('click', () => closePanel());
    panel.addEventListener('cancel', (event) => {
      event.preventDefault();
      closePanel();
    });
    panel.addEventListener('click', (event) => {
      if (event.target === panel) {
        closePanel();
        return;
      }
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (anchor && panel.contains(anchor)) closePanel({ instant: true, restoreFocus: false });
    });
  }

  /* Arrastre de la hoja inferior en móvil */
  if (panel && dragHandle) {
    let activePointerId: number | null = null;
    let startY = 0;
    let currentY = 0;
    let samples: { y: number; t: number }[] = [];

    dragHandle.addEventListener('pointerdown', (event) => {
      if (!panel.open || activePointerId !== null || prefersReducedMotion()) return;
      activePointerId = event.pointerId;
      dragHandle.setPointerCapture(event.pointerId);
      startY = event.clientY;
      currentY = 0;
      samples = [{ y: event.clientY, t: performance.now() }];
      panel.style.transition = 'none';
    });

    dragHandle.addEventListener('pointermove', (event) => {
      if (event.pointerId !== activePointerId) return;
      const deltaY = event.clientY - startY;
      currentY = deltaY >= 0 ? deltaY : rubberband(deltaY, 240, 0.55);
      panel.style.transform = `translateY(${currentY}px)`;
      samples.push({ y: event.clientY, t: performance.now() });
      if (samples.length > 5) samples.shift();
    });

    const finishDrag = (event: PointerEvent): void => {
      if (event.pointerId !== activePointerId) return;
      activePointerId = null;
      panel.style.transition = '';

      let velocityY = 0;
      if (samples.length >= 2) {
        const first = samples[0]!;
        const last = samples[samples.length - 1]!;
        const dt = (last.t - first.t) / 1000;
        if (dt > 0) velocityY = (last.y - first.y) / dt;
      }

      const projected = currentY + projectMomentum(velocityY, 0.998);
      if (projected > 140 || currentY > 110) {
        panelClosing = true;
        const anim = panel.animate(
          [{ transform: `translateY(${currentY}px)` }, { transform: 'translateY(100%)' }],
          { duration: 210, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'forwards' }
        );
        anim.onfinish = () => {
          anim.cancel();
          finishClose(true);
        };
      } else {
        const snapBack = panel.animate(
          [{ transform: `translateY(${currentY}px)` }, { transform: 'translateY(0)' }],
          { duration: 240, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
        );
        snapBack.onfinish = () => {
          panel.style.transform = '';
        };
      }
    };

    dragHandle.addEventListener('pointerup', finishDrag);
    dragHandle.addEventListener('pointercancel', finishDrag);
  }

  return { openPanel, closePanel };
}
