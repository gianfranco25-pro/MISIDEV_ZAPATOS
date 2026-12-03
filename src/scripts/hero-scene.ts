import { SAMPLE_STOCK } from '../data/pricing';
import { onMediaChange, prefersReducedMotion } from './utils';

const TABLET_CENTER = { x: 783, y: 480 };
const PHOTO = { w: 1200, h: 896 };

export function initHeroScene(): void {
  const sizeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-size]'));
  const stockSizeOut = document.getElementById('stock-size');
  const stockResults = document.getElementById('stock-results');
  const stockCells = [
    document.getElementById('stock-tienda'),
    document.getElementById('stock-almacen'),
    document.getElementById('stock-segunda')
  ];

  const selectSize = (size: number, animate: boolean): void => {
    const row = SAMPLE_STOCK[size];
    if (!row) return;

    sizeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.size) === size));
    });
    if (stockSizeOut) stockSizeOut.textContent = String(size);

    stockCells.forEach((cell, i) => {
      if (!cell) return;
      const num = cell.querySelector('b');
      const unit = cell.querySelector('.visually-hidden');
      const count = row[i] ?? 0;
      if (num) num.textContent = String(count);
      if (unit) unit.textContent = count === 1 ? ' par' : ' pares';
    });

    if (animate && stockResults && !prefersReducedMotion()) {
      stockResults.classList.add('is-updating');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => stockResults.classList.remove('is-updating'));
      });
    }
  };

  sizeButtons.forEach((btn) => {
    btn.addEventListener('click', () => selectSize(Number(btn.dataset.size), true));
  });

  const initialSizeBtn = sizeButtons.find((b) => b.getAttribute('aria-pressed') === 'true');
  selectSize(initialSizeBtn ? Number(initialSizeBtn.dataset.size) : 39, false);

  const hero = document.querySelector<HTMLElement>('.hero');
  const scene = document.getElementById('hero-scene');
  const sizeBlock = document.getElementById('size-block');
  const sizesHome = document.getElementById('sizes-home');
  const sizesSlot = document.getElementById('sizes-slot');
  const wideHero = window.matchMedia('(min-width: 64rem)');

  const placeSizeBlock = (): void => {
    if (!sizeBlock || !sizesHome || !sizesSlot) return;
    const target = wideHero.matches ? sizesHome : sizesSlot;
    if (sizeBlock.parentNode !== target) target.appendChild(sizeBlock);
  };

  const placeScene = (): void => {
    if (!hero || !scene || !scene.parentElement) return;
    const wrap = scene.parentElement;
    const W = wrap.clientWidth;
    const H = wrap.clientHeight;
    if (!W || !H) return;

    const desktop = wideHero.matches;
    const cover = Math.max(W / PHOTO.w, H / PHOTO.h);
    let s: number;
    let cx: number;
    let cy: number;

    if (desktop) {
      s = Math.max(cover, H * 0.00175);
      cx = 0.72 * W;
      cy = 0.52 * H;
    } else {
      s = Math.max(cover, (0.88 * W) / 410);
      cx = 0.5 * W;
      cy = 0.44 * H;
    }

    let tx = cx - TABLET_CENTER.x * s;
    let ty = cy - TABLET_CENTER.y * s;
    tx = Math.min(0, Math.max(W - PHOTO.w * s, tx));
    ty = Math.min(0, Math.max(H - PHOTO.h * s, ty));
    scene.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
  };

  const layoutHero = (): void => {
    placeSizeBlock();
    placeScene();
  };

  layoutHero();
  onMediaChange(wideHero, layoutHero);
  window.addEventListener('load', placeScene);
  if (typeof ResizeObserver !== 'undefined' && hero) new ResizeObserver(placeScene).observe(hero);
  else window.addEventListener('resize', placeScene);
}
