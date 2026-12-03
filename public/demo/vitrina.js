/* Modo vitrina: la maqueta se ve como imagen dentro de la página de planes.
   Se activa con ?vitrina=1 (en las pantallas internas llega por la URL o, en el celular de inicio, por frameElement.dataset.qs).
   Sin ?vitrina no hace nada: window.VT.on = false y la maqueta queda igual que antes.
   - Oculta la barra de controles de la maqueta, la marca KABUTT y los datos personales de ejemplo.
   - Color de marca: ?color=%23RRGGBB y postMessage {type:'misidev-color', color}. El dorado original (#8a5f1d) no cambia nada.
   - Nombre de la tienda: ?nombre= y postMessage {type:'misidev-nombre', nombre} (texto plano, 24 caracteres).
   - Sin interacción: velo transparente encima y body inert. */
(function(){
  const QS = new URLSearchParams(location.search || (window.frameElement && window.frameElement.dataset.qs) || '');
  const VT = window.VT = {on: QS.get('vitrina') === '1', color: null, nombre: 'Tu tienda'};
  if (!VT.on) return;

  const DEF = '#8a5f1d';
  const H = document.documentElement;
  H.classList.add('vt');

  /* ---------- Color ---------- */
  const okHex = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c.trim());
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const toHsl = h => { const [r, g, b] = rgb(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (!d) return [0, 0, l];
    const s = d / (1 - Math.abs(2 * l - 1)), hh = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [hh * 60, s, l]; };
  const fromHsl = (h, s, l) => { const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return hex([f(0) * 255, f(8) * 255, f(4) * 255]); };
  /* Mueve la luminosidad del color hasta que el contraste con el fondo llegue al mínimo */
  const tune = (c, bg, min, dir) => { const [h, s, l0] = toHsl(c); let l = l0, out = c;
    for (let i = 0; i < 100 && ratio(out, bg) < min; i++){ l += dir * .01; if (l < 0 || l > 1) break; out = fromHsl(h, s, l); }
    return out; };
  const ink = bg => ratio(bg, '#111111') >= ratio(bg, '#ffffff') ? '#111111' : '#ffffff';
  /* Derivados: L = acento sobre claro (texto, >=4.5 sobre #f4f4f6), D = acento sobre oscuro (>=4.5 sobre #24221e),
     Fl / Fd = relleno de botones en claro / oscuro, con su texto (>=4.5) */
  const derive = c => {
    c = c.toLowerCase();
    const L = ratio(c, '#f4f4f6') >= 4.5 ? c : tune(c, '#f4f4f6', 4.5, -1);
    const D = ratio(c, '#24221e') >= 4.5 ? c : tune(c, '#24221e', 4.5, 1);
    const Fl = c, Fd = ratio(c, '#24221e') >= 3 ? c : D;
    return {c, L, D, Fl, Fd, inkL: ink(Fl), inkD: ink(Fd), inkDk: ink(D)};
  };
  VT.derive = derive; VT.ratio = ratio; VT.valid = okHex;
  const a = (h, al) => `rgba(${rgb(h).join(',')},${al})`;

  /* La maqueta es "oscura por defecto" (maqueta-v2, ventas-escritorio: --gold dorado claro) o "clara por defecto" (celular) */
  const FAM = getComputedStyle(H).getPropertyValue('--gold').trim().toLowerCase() === '#d9b46c' ? 'desk' : 'phone';   /* se mide una sola vez, antes de aplicar el color */

  function css(d){
    const dk = '.app[data-theme="dark"]', V = 'html.vt.vt';
    let s = '';
    if (FAM === 'desk'){
      s += `${V},${V} .app{--gold:${d.Fd};--gold-ink:${d.inkD};--gold-text:${d.D};--series:${d.D};--gold-soft:${a(d.D, .14)}}
${V} .app[data-theme="light"],${V}[data-theme="light"],${V}[data-theme="light"] .app{--gold:${d.Fl};--gold-ink:${d.inkL};--gold-text:${d.L};--series:${d.L};--gold-soft:${a(d.L, .12)}}`;
    } else {
      s += `${V},${V} .app{--gold:${d.L};--gold-dark:${d.D};--gold-ink:${d.inkDk};--on-ink:#fff}
${V} ${dk},${V}[data-theme="dark"] .app{--gold:${d.D};--on-ink:${d.inkDk}}`;
    }
    s += `
${V} .kp{--kp-gold:${d.Fl};--kp-gold-ink:${d.inkL}}
${V}[data-theme="dark"] .kp,${V} ${dk} .kp{--kp-gold:${d.Fd};--kp-gold-ink:${d.inkD}}
${V}[data-embed="desk"] :is(.btn--ink,.act--main){background:${d.Fl};color:${d.inkL}}
${V}[data-theme="dark"] :is(.btn--ink,.act--main,.fab span,.tag.sel){background:${d.Fd};color:${d.inkD}}
${V} .cam__fr{color:${d.D}}
${V} .cam::before{border-color:${a(d.D, .85)}}
${V} .item.is-on{box-shadow:0 6px 18px -8px color-mix(in srgb,var(--gold) 60%,transparent)}
${V} .acc--main{border-color:color-mix(in srgb,var(--gold) 55%,transparent)}
${V} ${dk} .hero{background:radial-gradient(90% 120% at 100% 0%,${a(d.D, .16)} 0%,transparent 60%),linear-gradient(180deg,#26221c 0%,#1d1a16 100%)}`;
    return s;
  }
  const style = document.createElement('style'); style.id = 'vt-color';
  VT.setColor = c => {
    if (!okHex(c)) return false;            /* color inválido: se ignora */
    c = c.trim().toLowerCase();
    VT.color = c === DEF ? null : c;
    style.textContent = VT.color ? css(derive(VT.color)) : '';
    return true;
  };
  document.head.appendChild(style);
  if (QS.get('color')) VT.setColor(QS.get('color'));

  /* ---------- Nombre ---------- */
  const cleanName = n => String(n == null ? '' : n).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 24);
  VT.setNombre = n => { VT.nombre = cleanName(n) || 'Tu tienda'; VT.brand(); };
  VT.brand = () => {
    document.querySelectorAll('.brand__mark').forEach(m => { m.textContent = VT.nombre.charAt(0).toUpperCase(); });
    document.querySelectorAll('.brand__t b').forEach(b => { b.textContent = VT.nombre; });
    document.querySelectorAll('[data-vt-crumb]').forEach(c => { c.textContent = VT.nombre; });
  };
  VT.nombre = cleanName(QS.get('nombre')) || 'Tu tienda';

  /* ---------- Estilos de la vitrina ---------- */
  const base = document.createElement('style'); base.id = 'vt-base';
  base.textContent = `
html.vt .demo,html.vt .vw,html.vt .toast,html.vt .hero__mark,html.vt .sidebar__brand{display:none!important}
html.vt body{overflow:hidden;background:transparent!important}
html.vt body{padding:0!important;min-height:0!important}
html.vt .stage{padding:0!important}
html.vt:not([data-embed="desk"]) .app,html.vt .stage .app{width:100vw!important;max-width:none!important;height:100vh!important;border:0!important;border-radius:0!important;outline:0!important}
html.vt .phone{width:100vw!important;height:100vh!important}
html.vt .head__actions [data-to="/ventas?section=devolucion"]{display:none}
html.vt .brand__mark{font-size:24px;font-weight:700;letter-spacing:0}
html.vt .brand__mark svg{display:none}
/* Barra inferior del celular: solo Inicio, Escanear (al centro) y Ventas */
html.vt .nav .tab[data-to="/inventario"],html.vt .nav .tab[data-to="/reportes"],html.vt .nav .tab[href="#"]:not(.is-on):not([data-to]){display:none}
html.vt .nav .tab.is-on,html.vt .nav .tab[data-to="/ventas"],html.vt .nav .tab[data-host="ventas"]{order:3}
html.vt .nav .tab[data-to="/"],html.vt .nav #tabHome,html.vt .nav .tab[data-host="inicio"]{order:1}
html.vt .nav :is(.scan,.scanb,.fab){order:2}
html.vt #vt-veil{position:fixed;inset:0;z-index:2147483647;background:transparent;cursor:default}`;
  document.head.appendChild(base);

  /* ---------- Velo, datos de ejemplo y mensajes ---------- */
  const ready = () => {
    document.title = 'Vista previa del sistema';
    const v = document.createElement('div'); v.id = 'vt-veil'; v.setAttribute('aria-hidden', 'true');
    H.appendChild(v);
    document.body.inert = true;
    document.querySelectorAll('.hero__mark,.brand__mark svg').forEach(e => e.remove());
    /* La persona de ejemplo es neutra: la maqueta original lleva el nombre del autor */
    document.querySelectorAll('.who__av,.me__av').forEach(e => { e.textContent = 'AR'; });
    document.querySelectorAll('.who__name,.me b').forEach(e => { e.textContent = 'Ana R.'; });
    VT.brand();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
  addEventListener('message', e => {
    if (location.origin !== 'null' && e.origin !== location.origin) return;
    const d = e.data; if (!d || typeof d.type !== 'string') return;
    if (d.type === 'misidev-color') VT.setColor(d.color);
    else if (d.type === 'misidev-nombre') VT.setNombre(d.nombre);
  });
})();
