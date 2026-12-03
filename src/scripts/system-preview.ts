import { inkFor } from '../domain/color';

type DeviceKey = 'celular' | 'tablet' | 'laptop';
type ModuleKey = 'inicio' | 'nueva-venta' | 'escanear' | 'ventas' | 'cambio';
type ThemeKey = 'claro' | 'oscuro';

type VitrinaMessage =
  | { type: 'misidev-color'; color: string }
  | { type: 'misidev-nombre'; nombre: string }
  | { type: 'misidev-theme'; tema: ThemeKey }
  | { type: 'misidev-go'; pagina: ModuleKey; vista: DeviceKey };

const BASE = '/demo/maqueta-v2.html';
const DEFAULT_COLOR = '#8a5f1d';

const DEVICES: Record<DeviceKey, { w: number; h: number; name: string; phrase: string }> = {
  celular: { w: 414, h: 868, name: 'celular', phrase: 'un celular' },
  tablet: { w: 1156, h: 878, name: 'tablet', phrase: 'una tablet' },
  laptop: { w: 1536, h: 952, name: 'laptop', phrase: 'una laptop' }
};

const MODULES: Record<ModuleKey, string> = {
  inicio: 'Inicio',
  'nueva-venta': 'Nueva venta',
  escanear: 'Escanear',
  ventas: 'Ventas',
  cambio: 'Cambio'
};

const COLOR_NAMES: Record<string, string> = {
  '#8a5f1d': 'dorado original',
  '#0b3bd6': 'azul',
  '#c62828': 'rojo',
  '#1b7f4b': 'verde',
  '#e86a10': 'naranja',
  '#2b2f36': 'grafito'
};

export function initSystemPreview(): void {
  const stage = document.getElementById('sys-stage');
  const controls = document.getElementById('sys-controls');
  const section = document.getElementById('tu-sistema');
  const fit = document.getElementById('sys-fit');
  const dev = document.getElementById('sys-dev');
  const screen = document.getElementById('sys-screen');
  const statusEl = document.getElementById('sys-screen-status');
  const desc = document.getElementById('sys-desc');
  const customLabel = document.getElementById('sys-custom');
  const customInput = document.getElementById('sys-color') as HTMLInputElement | null;
  const hexOut = document.getElementById('sys-hex');
  const nameInput = document.getElementById('sys-name') as HTMLInputElement | null;

  if (!stage || !controls || !section || !fit || !dev || !screen || !desc || !customLabel || !customInput || !hexOut || !nameInput) {
    return;
  }

  const wide = window.matchMedia('(min-width: 48rem)');
  const state: {
    device: DeviceKey;
    module: ModuleKey;
    color: string;
    custom: boolean;
    theme: ThemeKey;
    name: string;
  } = {
    device: wide.matches ? 'laptop' : 'celular',
    module: 'inicio',
    color: DEFAULT_COLOR,
    custom: false,
    theme: 'claro',
    name: ''
  };

  controls.querySelectorAll<HTMLButtonElement>('.sys-sw').forEach((b) => {
    const color = b.dataset.color;
    const icon = b.firstElementChild as HTMLElement | null;
    if (color && icon) icon.style.setProperty('--sw-ink', inkFor(color));
  });

  let frame: HTMLIFrameElement | null = null;
  let ready = false;
  let loadedModule: ModuleKey = state.module;
  const targetOrigin = window.location.origin === 'null' ? '*' : window.location.origin;

  const buildSrc = (): string =>
    `${BASE}?vitrina=1&vista=${state.device}&pagina=${state.module}&color=${encodeURIComponent(state.color)}&tema=${state.theme}&nombre=${encodeURIComponent(state.name)}`;

  const post = (message: VitrinaMessage): void => {
    if (frame && ready && frame.contentWindow) {
      frame.contentWindow.postMessage(message, targetOrigin);
    }
  };

  const describe = (): void => {
    const d = DEVICES[state.device];
    const colorName = COLOR_NAMES[state.color] || state.color.toUpperCase();
    const title = `Vista previa del sistema: ${MODULES[state.module]} en ${d.name}`;
    if (frame) frame.title = title;
    desc.textContent = `Vista de ejemplo, solo para mirar: módulo ${MODULES[state.module]} en ${d.phrase}, color ${colorName}, tema ${state.theme}${state.name ? `, tienda "${state.name}"` : ''}.`;
  };

  const syncButtons = (): void => {
    controls.querySelectorAll<HTMLButtonElement>('[data-device]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.device === state.device));
    });
    controls.querySelectorAll<HTMLButtonElement>('[data-module]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.module === state.module));
    });
    controls.querySelectorAll<HTMLButtonElement>('[data-theme-sys]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.themeSys === state.theme));
    });
    controls.querySelectorAll<HTMLButtonElement>('[data-color]').forEach((b) => {
      b.setAttribute('aria-pressed', String(!state.custom && b.dataset.color === state.color));
    });
    customLabel.classList.toggle('is-on', state.custom);
  };

  const layout = (): void => {
    const d = DEVICES[state.device];
    const cs = getComputedStyle(stage);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const availW = stage.clientWidth - padX;
    let scale: number;

    if (wide.matches) {
      stage.style.height = '';
      scale = Math.min(availW / d.w, (stage.clientHeight - padY) / d.h, 1);
    } else {
      const maxMobileH = Math.min(Math.max((window.innerHeight || 720) * 0.48, 320), 400);
      scale = Math.min(availW / d.w, maxMobileH / d.h, 1);
      stage.style.height = `${Math.ceil(d.h * scale + padY + (stage.offsetHeight - stage.clientHeight))}px`;
    }

    if (!(scale > 0)) return;
    fit.style.width = `${d.w * scale}px`;
    fit.style.height = `${d.h * scale}px`;
    dev.style.width = `${d.w}px`;
    dev.style.height = `${d.h}px`;
    dev.style.transform = `scale(${scale})`;
  };

  const onLoad = (): void => {
    if (!frame) return;
    ready = true;
    frame.classList.add('is-on');
    if (statusEl) statusEl.hidden = true;
    post({ type: 'misidev-color', color: state.color });
    post({ type: 'misidev-nombre', nombre: state.name });
    post({ type: 'misidev-theme', tema: state.theme });
    if (loadedModule !== state.module) {
      loadedModule = state.module;
      post({ type: 'misidev-go', pagina: state.module, vista: state.device });
    }
  };

  const onError = (): void => {
    if (statusEl) {
      statusEl.textContent = 'No se pudo cargar la vista previa. Recarga la página para intentarlo de nuevo.';
      statusEl.hidden = false;
    }
  };

  const build = (): void => {
    if (frame) return;
    if (statusEl) {
      statusEl.textContent = 'Cargando vista previa del sistema...';
      statusEl.hidden = false;
    }
    frame = document.createElement('iframe');
    frame.setAttribute('tabindex', '-1');
    frame.inert = true;
    frame.addEventListener('load', onLoad);
    frame.addEventListener('error', onError);
    loadedModule = state.module;
    frame.src = buildSrc();
    screen.appendChild(frame);
    describe();
  };

  const setDevice = (next: DeviceKey): void => {
    if (next === state.device) return;
    state.device = next;
    syncButtons();
    describe();
    if (!frame) {
      stage.dataset.device = next;
      layout();
      return;
    }
    fit.classList.add('is-out');
    window.setTimeout(() => {
      if (!frame) return;
      stage.dataset.device = next;
      layout();
      ready = false;
      frame.classList.remove('is-on');
      if (statusEl) {
        statusEl.textContent = `Cambiando vista a ${DEVICES[next].name}...`;
        statusEl.hidden = false;
      }
      loadedModule = state.module;
      frame.src = buildSrc();
      fit.classList.remove('is-out');
    }, 200);
  };

  const setColor = (hex: string, custom: boolean): void => {
    state.color = hex.toLowerCase();
    state.custom = custom;
    syncButtons();
    describe();
    post({ type: 'misidev-color', color: state.color });
  };

  controls.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const btn = target?.closest<HTMLButtonElement>('button');
    if (!btn) return;

    if (btn.dataset.device) {
      setDevice(btn.dataset.device as DeviceKey);
    } else if (btn.dataset.module) {
      state.module = btn.dataset.module as ModuleKey;
      syncButtons();
      describe();
      post({ type: 'misidev-go', pagina: state.module, vista: state.device });
      if (ready) loadedModule = state.module;
    } else if (btn.dataset.color) {
      setColor(btn.dataset.color, false);
    } else if (btn.dataset.themeSys) {
      state.theme = btn.dataset.themeSys as ThemeKey;
      syncButtons();
      describe();
      post({ type: 'misidev-theme', tema: state.theme });
    }
  });

  customInput.addEventListener('input', () => {
    const hex = customInput.value.toUpperCase();
    hexOut.textContent = hex;
    customLabel.style.setProperty('--custom', hex);
    setColor(hex, true);
  });
  customLabel.style.setProperty('--custom', customInput.value);

  let nameTimer = 0;
  nameInput.addEventListener('input', () => {
    window.clearTimeout(nameTimer);
    nameTimer = window.setTimeout(() => {
      state.name = nameInput.value.trim().slice(0, 24);
      describe();
      post({ type: 'misidev-nombre', nombre: state.name });
    }, 120);
  });

  stage.dataset.device = state.device;
  syncButtons();
  describe();
  layout();

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => window.requestAnimationFrame(layout)).observe(stage);
  } else {
    window.addEventListener('resize', layout);
  }

  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          build();
          io.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    io.observe(section);
  } else {
    build();
  }
}
