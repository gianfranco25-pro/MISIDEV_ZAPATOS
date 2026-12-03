/* Lógica compartida de las maquetas B y C de Nueva venta.
   Copia las reglas de SalesCreateForm.tsx: precio de catálogo precargado si existe (si no, vacío y se escribe a mano),
   precio > 0 obligatorio, mínimo autorizado solo si hay catálogo, pago único = total por defecto, mixto, teléfono opcional. */
const money = new Intl.NumberFormat('es-PE', {style:'currency', currency:'PEN'});
const $ = id => document.getElementById(id);
const ic = (n, s = 20, w = 2) => `<i data-lucide="${n}" style="width:${s}px;height:${s}px" stroke-width="${w}"></i>`;
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const METHODS = [['efectivo','Efectivo'],['yape','Yape'],['plin','Plin'],['transferencia','Transf.'],['tarjeta','Tarjeta']];

/* Igual que SalesCreateForm: si el escaneo trae precio se precarga; si no, el colaborador lo escribe y ese es el precio de la venta.
   Modelo A sin precio (lo de todos los días); Modelo B con precio y descuento máximo, para ver el mínimo. */
const CATALOG = {
  'KB-0391': {kind:'Par', name:'Modelo A · Negro', size:'39', base:0, max:0, locs:['Tienda Centro','Tienda Centro']},
  'KB-0390': {kind:'Par', name:'Modelo A · Negro', size:'38', base:0, max:0, locs:['Tienda Centro','Tienda Centro']},
  'KB-0392': {kind:'Par', name:'Modelo A · Negro', size:'40', base:0, max:0, locs:['Galería Norte','Depósito']},
  'KB-0393': {kind:'Par', name:'Modelo A · Negro', size:'41', base:0, max:0, locs:['Depósito','Depósito']},
  'KB-0278': {kind:'Par', name:'Modelo B · Camel', size:'42', base:259, max:20, locs:['Galería Norte','Galería Norte']},
  'KB-0277': {kind:'Par', name:'Modelo B · Camel', size:'41', base:259, max:20, locs:['Tienda Centro','Depósito']},
  'KB-0450': {kind:'Par', name:'Modelo E · Rojo', size:'40', base:0, max:0, locs:['Galería Norte','Galería Norte']},
  'AC-0012': {kind:'Accesorio', name:'Plantillas', size:'', base:25, max:0, locs:['Tienda Centro']}
};
const DEMO = ['KB-0391', 'KB-0277', 'KB-0450'];

const S = {lines:[], payments:[{m:'efectivo', amt:''}], phone:'', phoneOpen:false, camOpen:true, manualOpen:false, acc:false, hit:'', msg:null};

function addCode(raw){
  const code = (raw || '').trim().toUpperCase().replace(/-(IZQ|DER)$/, '');
  if (!code) { S.msg = 'Escanea o escribe un código'; return -1; }
  const item = CATALOG[code];
  if (!item) { S.msg = 'Código no encontrado o mal escrito'; return -1; }
  if (S.lines.some(l => l.code === code)) { S.msg = 'Ese producto ya está en la venta'; return -1; }
  S.lines.push({code, ...item, price:0, buf:''});
  S.msg = null; S.acc = false; S.hit = code;
  clearTimeout(addCode.t); addCode.t = setTimeout(() => { S.hit = ''; document.querySelector('[data-hit]')?.replaceWith(Object.assign(document.createElement('span'), {className:'pill', textContent:'Detectando'})); }, 1800);
  navigator.vibrate?.(10);
  return S.lines.length - 1;
}
function nextDemo(){ return S.acc ? 'AC-0012' : DEMO.find(c => !S.lines.some(l => l.code === c)) || 'KB-0391'; }
const total = () => S.lines.reduce((a, l) => a + l.price, 0);
const subtotal = () => S.lines.reduce((a, l) => a + (l.base > 0 ? l.base : l.price), 0);
function info(l){
  const hasBase = l.base > 0, min = Math.max(0, l.base - l.max), has = l.price > 0;
  return {hasBase, min, has, discount: hasBase && has ? Math.max(0, Math.round((l.base - l.price) * 100) / 100) : 0, below: hasBase && has && l.price < min};
}
const locText = l => l.kind !== 'Par' || l.locs[0] === l.locs[1] ? l.locs[0] : `<b>I</b> ${l.locs[0]} · <b>D</b> ${l.locs[1]}`;
const countLabel = () => S.lines.every(l => l.kind === 'Par') ? plural(S.lines.length, 'par', 'pares') : plural(S.lines.length, 'producto', 'productos');
const amtOf = (p, i) => Math.max(0, parseFloat(String(p.amt).replace(',', '.')) || (S.payments.length === 1 && i === 0 ? total() : 0));
const paid = () => S.payments.reduce((a, p, i) => a + amtOf(p, i), 0);
function status(){
  if (!S.lines.length) return ['Sin productos', 'muted'];
  const np = S.lines.filter(l => !(l.price > 0)).length;
  if (np) return [np === 1 ? 'Falta escribir 1 precio' : `Faltan ${np} precios`, 'pend'];
  if (S.lines.some(l => info(l).below)) return ['Precio bajo el mínimo', 'err'];
  const d = Math.round((paid() - total()) * 100) / 100;
  if (d < 0) return [`Falta ${money.format(-d)}`, 'pend'];
  if (d > 0) return S.payments.some((p, i) => p.m !== 'efectivo' && amtOf(p, i) > 0) ? [`Revisa ${money.format(d)} extra`, 'err'] : [`Vuelto ${money.format(d)}`, 'info'];
  return ['Cobro listo', 'ok'];
}
/* Mismas validaciones y mensajes que buildPayload() */
function validate(){
  if (!S.lines.length) return {t:'Agrega al menos un producto'};
  const i = S.lines.findIndex(l => !(l.price > 0));
  if (i >= 0) return {t:`${S.lines[i].code}: falta precio válido`, i};
  const j = S.lines.findIndex(l => info(l).below);
  if (j >= 0) return {t:`${S.lines[j].code}: el precio mínimo permitido es ${money.format(info(S.lines[j]).min)}`, i:j};
  if (paid() < total()) return {t:'El monto recibido es menor al total a cobrar'};
  return null;
}
function addMixto(){
  S.payments = S.payments.map((p, i) => i === 0 && !String(p.amt).trim() && total() > 0 ? {...p, amt:total().toFixed(2)} : p);
  S.payments.push({m:'yape', amt:''});
}
function resetSale(){ Object.assign(S, {lines:[], payments:[{m:'efectivo', amt:''}], phone:'', phoneOpen:false, camOpen:true, manualOpen:false, acc:false, hit:'', msg:null}); }

/* Aviso breve y hoja de confirmación (igual que ConfirmDialog: Revisar / Sí, registrar) */
function say(t){ const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => el.classList.remove('on'), 2200); }
function confirmSale(onOk){
  $('sheetB').innerHTML = `<h2>Registrar venta</h2><p>Vas a registrar ${countLabel()} por <b>${money.format(total())}</b>. Confirma que el cobro fue recibido.</p>
    <div class="sheet__acts"><button type="button" class="btn btn--soft" id="sheetNo">Revisar</button><button type="button" class="btn btn--ink" id="sheetOk">Sí, registrar</button></div>`;
  document.querySelector('.app').classList.add('sheet-on');
  $('sheetNo').onclick = closeSheet; $('scrim').onclick = closeSheet;
  $('sheetOk').onclick = () => { closeSheet(); onOk(); };
  setTimeout(() => $('sheetOk').focus(), 50);
}
function closeSheet(){ document.querySelector('.app').classList.remove('sheet-on'); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

/* Dentro de maqueta-v2: ?embed=desk (laptop/tablet) o ?embed=phone (celular), y ?tema=dark.
   Sola (sin embed) es la maqueta de celular; Tablet/Laptop llevan a maqueta-v2 con esta pantalla abierta. */
const QS = new URLSearchParams(location.search);
const EMBED = ['desk', 'phone'].includes(QS.get('embed')) ? QS.get('embed') : '';
function setTheme(t){ const h = document.documentElement; h.dataset.theme = t === 'dark' ? 'dark' : 'light'; h.style.colorScheme = h.dataset.theme; }
setTheme(QS.get('tema'));
if (EMBED) document.documentElement.dataset.embed = EMBED;
const keep = u => { const p = new URLSearchParams(); if (EMBED) p.set('embed', EMBED); if (document.documentElement.dataset.theme === 'dark') p.set('tema', 'dark');  p.set('v', '20261117c'); const s = String(p); return s ? `${u}${u.includes('?') ? '&' : '?'}${s}` : u; };
const host = msg => { if (EMBED && parent !== window) parent.postMessage({kabutt:1, ...msg}, '*'); };
addEventListener('message', e => { if (e.data && e.data.kabutt && e.data.theme) setTheme(e.data.theme); });
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[data-host]'); if (a && EMBED){ e.preventDefault(); e.stopPropagation(); host({go:a.dataset.host}); } }, true);
function mountViews(page){
  const box = document.querySelector('.vw');
  if (box) box.innerHTML = `<span class="on">Celular</span><a href="maqueta-v2.html?pagina=${page}&vista=tablet">Tablet</a><a href="maqueta-v2.html?pagina=${page}&vista=laptop">Laptop</a>`;
  host({page});
}
