export type PlanKey = 'operacion' | 'control' | 'integral';
export type WebKey = 'none' | 'showcase' | 'commerce' | 'experience';
export type ActiveWebKey = Exclude<WebKey, 'none'>;
export type ComboId = 'arranque' | 'conectada' | 'todo';
export type PayMode = '30d' | '60d';
export type CloudTierId = 'tier-1' | 'tier-2' | 'tier-3' | 'tier-4';

export interface PlanDefinition {
  readonly key: PlanKey;
  readonly name: string;
  readonly shortName: string;
  readonly price: number;
  readonly step: string;
  readonly tag: string;
  readonly audience: string;
  readonly summary: string;
  readonly inheritsLabel: string;
  readonly highlights: readonly string[];
  readonly featured: boolean;
}

export interface OnlineTierDefinition {
  readonly key: ActiveWebKey;
  readonly name: string;
  readonly shortName: string;
  readonly sub: string;
  readonly panelSub: string;
  readonly price: number;
  readonly badge: string;
  readonly panelId: string;
  readonly refUrl: string;
  readonly refLabel: string;
  readonly refName: string;
  readonly cardDesc: string;
  readonly tone: ActiveWebKey;
}

export interface OfficialComboDefinition {
  readonly id: ComboId;
  readonly key: `${PlanKey}:${ActiveWebKey}`;
  readonly shortTitle: string;
  readonly pairLabel: string;
  readonly name: string;
  readonly planKey: PlanKey;
  readonly webKey: ActiveWebKey;
  readonly price: number;
  readonly webTag: string;
  readonly posTag: string;
  readonly sync: string;
  readonly webState: string;
  readonly caption: string;
}

export interface CloudTierDefinition {
  readonly id: CloudTierId;
  readonly max: number;
  readonly annual: number | null;
  readonly rangeLabel: string;
  readonly preset: number;
  readonly bars: number;
}

export const PLANS: Record<PlanKey, PlanDefinition> = {
  operacion: {
    key: 'operacion',
    name: 'Operación',
    shortName: 'Operación',
    price: 1277,
    step: 'Nivel 1',
    tag: 'Base en tienda',
    audience: 'Para ordenar ventas, caja y stock por talla.',
    summary: 'Ventas en tienda, devoluciones de productos, código QR y traslados.',
    inheritsLabel: 'Incluye en tienda y almacén:',
    highlights: [
      'Ventas, cobros y devoluciones de productos',
      'Stock por modelo, talla y color con código QR',
      'Ingresos de mercadería por tienda o depósito',
      'Traslados entre locales con origen y destino'
    ],
    featured: false
  },
  control: {
    key: 'control',
    name: 'Control',
    shortName: 'Control',
    price: 1979,
    step: 'Nivel 2',
    tag: 'Supervisión',
    audience: 'Para gestionar cambios de producto, reportes y entregas.',
    summary: 'Suma cambios de producto vendido, reportes por vendedor, devoluciones y entregas.',
    inheritsLabel: 'Todo lo de Operación, más:',
    highlights: [
      'Cambios de producto vendido sobre la venta original',
      'Reportes de ventas por período y por vendedor',
      'Reportes detallados de cambios y devoluciones',
      'Seguimiento de mercadería entregada al personal'
    ],
    featured: false
  },
  integral: {
    key: 'integral',
    name: 'Gestión Integral',
    shortName: 'Integral',
    price: 2780,
    step: 'Nivel 3',
    tag: 'Completo',
    audience: 'Para gestionar ventas, asistencia y pagos del equipo.',
    summary: 'Suma control diario de asistencia, comisiones y liquidaciones.',
    inheritsLabel: 'Todo lo de Control, más:',
    highlights: [
      'Registro diario de entradas, salidas y asistencia',
      'Cálculo y consulta de comisiones por vendedor',
      'Registro de adelantos, pagos y liquidaciones'
    ],
    featured: true
  }
};

export const PLAN_LIST: readonly PlanDefinition[] = [
  PLANS.operacion,
  PLANS.control,
  PLANS.integral
];

export const ONLINE_TIERS: Record<ActiveWebKey, OnlineTierDefinition> = {
  showcase: {
    key: 'showcase',
    name: 'MISIDEV Showcase',
    shortName: 'Showcase',
    sub: 'Catálogo digital y exhibición de colecciones',
    panelSub: 'Catálogo digital y exhibición de colecciones',
    price: 1188,
    badge: 'Ref. LES’SA',
    panelId: 'info-online-basic',
    refUrl: 'https://lessa.studio/',
    refLabel: 'Ver referencia LES’SA',
    refName: 'LES’SA',
    cardDesc: 'Visor interactivo 360°, hasta 3 fotos por modelo y pedidos directos por WhatsApp.',
    tone: 'showcase'
  },
  commerce: {
    key: 'commerce',
    name: 'MISIDEV Commerce',
    shortName: 'Commerce',
    sub: 'Tienda virtual y gestión comercial',
    panelSub: 'Tienda virtual y gestión comercial',
    price: 1987,
    badge: 'Ref. KABUTT',
    panelId: 'info-online-middle',
    refUrl: 'https://kabutt-pagina.vercel.app/',
    refLabel: 'Ver referencia KABUTT',
    refName: 'KABUTT',
    cardDesc: 'Carrito, métodos de pago fáciles y confiables (a coordinar), panel privado, cupones e integración con tu stock MISIDEV.',
    tone: 'commerce'
  },
  experience: {
    key: 'experience',
    name: 'MISIDEV Commerce Experience',
    shortName: 'Experience',
    sub: 'Comercio electrónico y experiencias personalizadas',
    panelSub: 'Comercio electrónico y experiencias digitales personalizadas',
    price: 2588,
    badge: 'A medida',
    panelId: 'info-online-advanced',
    refUrl: '',
    refLabel: '',
    refName: '',
    cardDesc: 'Todo lo de Commerce más portadas multimedia, modelos 3D, cuentas de clientes y despachos por sede.',
    tone: 'experience'
  }
};

export const ONLINE_TIER_LIST: readonly OnlineTierDefinition[] = [
  ONLINE_TIERS.showcase,
  ONLINE_TIERS.commerce,
  ONLINE_TIERS.experience
];

export const OFFICIAL_COMBO_LIST: readonly OfficialComboDefinition[] = [
  {
    id: 'arranque',
    key: 'operacion:showcase',
    shortTitle: 'Combo Arranque',
    pairLabel: 'Operación + Showcase (WhatsApp)',
    name: 'Combo Arranque (Operación + Showcase)',
    planKey: 'operacion',
    webKey: 'showcase',
    price: 2199,
    webTag: 'Tu web · Catálogo WhatsApp',
    posTag: 'Tu tienda · Plan Operación',
    sync: 'Visor 360° + QR',
    webState: 'Pedido a WhatsApp',
    caption: 'Ordenas caja y tallas con QR en tienda y recibes pedidos de tu catálogo directo al WhatsApp.'
  },
  {
    id: 'conectada',
    key: 'control:commerce',
    shortTitle: 'Tienda Conectada',
    pairLabel: 'Control + Commerce (Pagos en línea + Stock)',
    name: 'Combo Tienda Conectada (Control + Commerce)',
    planKey: 'control',
    webKey: 'commerce',
    price: 3569,
    webTag: 'Tu web · Pagos en línea',
    posTag: 'Tu tienda · Plan Control',
    sync: 'Stock sincronizado',
    webState: 'Disponible',
    caption: 'Tu mostrador y tu tienda virtual comparten inventario en vivo para no vender tallas agotadas.'
  },
  {
    id: 'todo',
    key: 'integral:experience',
    shortTitle: 'Todo MISIDEV',
    pairLabel: 'Gestión Integral + Experience (3D)',
    name: 'Combo Todo MISIDEV (Gestión Integral + Experience)',
    planKey: 'integral',
    webKey: 'experience',
    price: 4799,
    webTag: 'Tu web · 3D y cuentas',
    posTag: 'Tu tienda · Gestión Integral',
    sync: 'Multisede + 3D',
    webState: 'Por sucursal',
    caption: 'Controlas asistencia y comisiones en tienda junto con portadas dinámicas, 3D y despachos por sede.'
  }
];

export const OFFICIAL_COMBOS_BY_KEY: Readonly<Record<string, OfficialComboDefinition>> =
  Object.fromEntries(OFFICIAL_COMBO_LIST.map((combo) => [combo.key, combo]));

export const OFFICIAL_COMBOS_BY_ID: Readonly<Record<ComboId, OfficialComboDefinition>> = {
  arranque: OFFICIAL_COMBO_LIST[0]!,
  conectada: OFFICIAL_COMBO_LIST[1]!,
  todo: OFFICIAL_COMBO_LIST[2]!
};

export const COMBO_DISCOUNT = 0.1;
export const SURCHARGE_60D = 0.05;
export const MAX_PARTS = 3;
export const PAY_DAYS: Readonly<Record<PayMode, number>> = {
  '30d': 30,
  '60d': 60
};
export const RENEWAL_MONTHS = 6;
export const PROMO_CLOUD_MONTHS = 8;
export const PROMO_DEADLINE = { month: 11, day: 24 } as const; // 24 de diciembre (mes 0-indexado)
export const STOCK_MAX = 35000;

export const CLOUD_TIERS: readonly CloudTierDefinition[] = [
  { id: 'tier-1', max: 5000, annual: 180, rangeLabel: 'Hasta 5,000 unidades', preset: 3000, bars: 1 },
  { id: 'tier-2', max: 15000, annual: 280, rangeLabel: 'De 5,001 a 15,000 unidades', preset: 10000, bars: 2 },
  { id: 'tier-3', max: 30000, annual: 480, rangeLabel: 'De 15,001 a 30,000 unidades', preset: 25000, bars: 3 },
  { id: 'tier-4', max: Infinity, annual: null, rangeLabel: 'Más de 30,000 unidades', preset: 35000, bars: 4 }
];

export const STOCK_PRESETS = [
  { value: 3000, label: '3,000\u00a0uds.' },
  { value: 10000, label: '10,000\u00a0uds.' },
  { value: 25000, label: '25,000\u00a0uds.' },
  { value: 35000, label: '35,000+\u00a0uds.' }
] as const;

/** Pares por talla en [tienda, almacén, segunda tienda]. Datos de muestra. */
export const SAMPLE_STOCK: Readonly<Record<number, readonly [number, number, number]>> = {
  36: [2, 8, 0],
  37: [4, 12, 3],
  38: [6, 15, 5],
  39: [9, 18, 7],
  40: [7, 20, 4],
  41: [5, 14, 6],
  42: [3, 10, 2],
  43: [1, 6, 0]
};

export const SAMPLE_SIZES: readonly number[] = [36, 37, 38, 39, 40, 41, 42, 43];
