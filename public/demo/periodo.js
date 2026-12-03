/* Selector de período y de vendedor de Ventas. Mismo contrato que SaleFilterBar:
   - «Hoy»: un solo día (campo Fecha) y «Aplicar día»  → preset 'day', dateFrom = dateTo.
   - «Personalizado»: inicio y fin y «Aplicar período» → preset 'custom', dateFrom ≤ dateTo.
   Etiquetas como getPeriodLabels: botón corto (13 nov · 7 nov – 13 nov) y detalle largo.
   Lo usan ventas.html (hoja en el celular) y ventas-escritorio.html (ventana flotante en laptop/tablet). */
const KPeriod = (() => {
  const TODAY = '2026-11-13';                    /* «hoy» de la maqueta (los datos de ejemplo son del 13 nov) */
  const MES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const M3 = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  const DOW = ['lu','ma','mi','ju','vi','sá','do'];
  const pad = n => String(n).padStart(2, '0');
  const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const P = s => s.split('-').map(Number);
  const short = s => { const [, m, d] = P(s); return `${d} ${M3[m - 1]}`; };
  const long = s => { const [y, m, d] = P(s); return `${d} de ${MES[m - 1]} de ${y}`; };
  const svg = (d, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {left:'<path d="m15 18-6-6 6-6"/>', right:'<path d="m9 18 6-6-6-6"/>', check:'<path d="M20 6 9 17l-5-5"/>'};

  const initial = () => ({mode:'day', from:TODAY, to:TODAY});
  const label = p => p.mode === 'day' ? (p.from === TODAY ? `Hoy · ${short(TODAY)}` : short(p.from)) : (p.from === p.to ? short(p.from) : `${short(p.from)} – ${short(p.to)}`);
  const sumLabel = p => p.mode === 'day' && p.from === TODAY ? 'Hoy' : p.from === p.to ? short(p.from) : `${short(p.from)} – ${short(p.to)}`;
  const detail = p => { const r = p.from === p.to ? long(p.from) : `${long(p.from)} – ${long(p.to)}`; return p.mode === 'day' ? `Día · ${r}` : `Personalizado · ${r}`; };
  /* Borrador: lo que se elige antes de aplicar (igual que draftPreset/draftDateFrom/draftDateTo) */
  const draft = p => { const [y, m] = P(p.from); return {mode:p.mode, from:p.from, to:p.to, waiting:false, vy:y, vm:m - 1}; };

  function html(d, opts = {}){
    const first = new Date(d.vy, d.vm, 1), lead = (first.getDay() + 6) % 7, n = new Date(d.vy, d.vm + 1, 0).getDate();
    const lo = d.from, hi = d.mode === 'custom' ? (d.waiting ? d.from : d.to) : d.from;
    let cells = DOW.map(w => `<span class="kp__dow" aria-hidden="true">${w}</span>`).join('') + '<span></span>'.repeat(lead);
    for (let i = 1; i <= n; i++){
      const s = iso(d.vy, d.vm, i), sel = s === lo || s === hi, inr = s > lo && s < hi;
      const cls = ['kp__d', sel ? 'sel' : '', inr ? 'in' : '', s === TODAY ? 'today' : '', d.mode === 'custom' && !d.waiting && lo !== hi && s === lo ? 'start' : '', d.mode === 'custom' && !d.waiting && lo !== hi && s === hi ? 'end' : ''].filter(Boolean).join(' ');
      cells += `<button type="button" class="${cls}" data-pd-day="${s}" aria-pressed="${sel}" aria-label="${long(s)}${s === TODAY ? ', hoy' : ''}">${i}</button>`;
    }
    const fields = d.mode === 'day'
      ? `<div class="kp__fields kp__fields--one"><div class="kp__f on"><small>Fecha</small><b>${long(d.from)}</b></div></div>`
      : `<div class="kp__fields"><div class="kp__f ${d.waiting ? '' : 'on-soft'}"><small>Fecha inicio</small><b>${short(d.from)}</b></div><div class="kp__f ${d.waiting ? 'on' : 'on-soft'}"><small>Fecha fin</small><b>${d.waiting ? 'Elige el día' : short(d.to)}</b></div></div>`;
    const ok = !(d.mode === 'custom' && d.waiting);
    return `<div class="kp" role="group" aria-label="Seleccionar período">
      ${opts.head === false ? '' : `<header class="kp__hd"><b>Período de ventas</b><small>${detail(ok ? d : {...d, to:d.from})}</small></header>`}
      <div class="kp__seg" role="radiogroup" aria-label="Tipo de período">
        <button type="button" role="radio" data-pd-mode="day" aria-checked="${d.mode === 'day'}">Hoy</button>
        <button type="button" role="radio" data-pd-mode="custom" aria-checked="${d.mode === 'custom'}">Personalizado</button></div>
      ${fields}
      <div class="kp__mh"><button type="button" class="kp__nav" data-pd-nav="-1" aria-label="Mes anterior">${svg(ICON.left)}</button>
        <b aria-live="polite">${MES[d.vm].replace(/^./, c => c.toUpperCase())} ${d.vy}</b>
        <button type="button" class="kp__nav" data-pd-nav="1" aria-label="Mes siguiente">${svg(ICON.right)}</button></div>
      <div class="kp__grid">${cells}</div>
      <p class="kp__hint">${d.mode === 'custom' ? (d.waiting ? 'Ahora toca el último día del período.' : 'Toca el primer día y luego el último.') : 'Toca un día para ver sus ventas.'}</p>
      <button type="button" class="kp__apply" data-pd-apply ${ok ? '' : 'disabled'}>${d.mode === 'day' ? 'Aplicar día' : 'Aplicar período'}</button>
    </div>`;
  }
  /* Devuelve 'render' (volver a dibujar), 'apply' (aplicar el borrador) o null */
  function handle(t, d){
    if (t.dataset.pdMode){
      d.mode = t.dataset.pdMode; d.waiting = false;
      if (d.mode === 'day') d.to = d.from;
      return 'render';
    }
    if (t.dataset.pdNav){ d.vm += +t.dataset.pdNav; if (d.vm < 0){ d.vm = 11; d.vy--; } if (d.vm > 11){ d.vm = 0; d.vy++; } return 'render'; }
    if (t.dataset.pdDay){
      const s = t.dataset.pdDay;
      if (d.mode === 'day'){ d.from = d.to = s; return 'render'; }
      if (!d.waiting){ d.from = s; d.to = s; d.waiting = true; return 'render'; }
      if (s < d.from){ d.to = d.from; d.from = s; } else d.to = s;      /* si eligen al revés, se ordena solo */
      d.waiting = false; return 'render';
    }
    if (t.dataset.pdApply !== undefined && !t.disabled) return 'apply';
    return null;
  }
  const result = d => ({mode:d.mode, from:d.from, to:d.mode === 'day' ? d.from : d.to});

  /* Lista de vendedores (SaleFilterBar userFilter): «Todos» + cada vendedor, con check en el elegido */
  const sellerMenu = (list, current) => `<div class="kmenu" role="menu" aria-label="Vendedor">${[['', 'Todos']].concat(list.map(v => [v, v])).map(([v, l]) =>
    `<button type="button" role="menuitemradio" aria-checked="${current === v}" data-seller="${v}"><span>${l}</span>${current === v ? svg(ICON.check, 17) : ''}</button>`).join('')}</div>`;

  return {TODAY, initial, label, sumLabel, detail, draft, html, handle, result, sellerMenu};
})();
