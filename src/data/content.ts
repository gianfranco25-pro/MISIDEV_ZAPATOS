import type { ActiveWebKey, PlanKey } from './pricing';

export const SITE_META = {
  brand: 'MISIDEV',
  title: 'MISIDEV | Planes del sistema para zapaterías',
  description:
    'Sistema de ventas, inventario por talla y color con QR, traslados entre sedes y gestión de vendedores para zapaterías. Pago único inicial y 6 meses de Servicio en la Nube incluidos.',
  locale: 'es_PE',
  lang: 'es-PE',
  themeColor: '#ffffff'
} as const;

export interface NavItem {
  readonly href: string;
  readonly label: string;
  readonly mobileLabel?: string;
  readonly promoOnly?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { href: '#campana', label: 'Campaña', mobileLabel: 'Campaña Navidad y Combos', promoOnly: true },
  { href: '#que-incluye', label: 'Qué resuelve', mobileLabel: 'Qué resuelve el sistema' },
  { href: '#tu-sistema', label: 'Tu sistema', mobileLabel: 'Así se ve tu sistema' },
  { href: '#planes', label: 'Planes', mobileLabel: 'Planes de pago único' },
  { href: '#nube', label: 'Nube anual', mobileLabel: 'Servicio en la Nube' },
  { href: '#tiendas-online', label: 'Tienda online', mobileLabel: 'Tienda online opcional' },
  { href: '#preguntas', label: 'Preguntas', mobileLabel: 'Preguntas frecuentes' }
];

export const FOOTER_LINKS: readonly NavItem[] = [
  { href: '#campana', label: 'Campaña', promoOnly: true },
  { href: '#que-incluye', label: 'Qué resuelve' },
  { href: '#tu-sistema', label: 'Tu sistema' },
  { href: '#planes', label: 'Planes' },
  { href: '#nube', label: 'Nube anual' },
  { href: '#cotizador', label: 'Cotizador' },
  { href: '#tiendas-online', label: 'Tienda online' },
  { href: '#preguntas', label: 'Preguntas' }
];

export const ROLES = [
  {
    name: 'Administrador',
    description: 'Configuración general, locales, inventario y control total del negocio.'
  },
  {
    name: 'Colaborador',
    description: 'Consulta de catálogo, disponibilidad por talla y apoyo en piso de ventas.'
  },
  {
    name: 'Caja',
    description: 'Registro de ventas, cobros, cambios y devoluciones en mostrador.'
  },
  {
    name: 'Almacén',
    description: 'Recepción de ingresos, consultas por QR y traslados entre depósitos.'
  }
] as const;

export const PLAN_DETAILS: Record<
  PlanKey,
  {
    readonly id: string;
    readonly lead: string;
    readonly intro: string;
    readonly bullets: readonly string[];
    readonly note: string;
  }
> = {
  operacion: {
    id: 'info-plan-operacion',
    lead: 'Para vender y saber exactamente qué talla y qué par hay en cada ubicación.',
    intro: 'Una tienda o varios locales pueden registrar sus ventas y compartir la consulta de inventario.',
    bullets: [
      'Ventas, cobros y devoluciones de productos según el rol de cada persona.',
      'Consulta del catálogo y disponibilidad por talla, color y ubicación, también por código QR.',
      'Registro de ingresos en la tienda o depósito donde entra la mercadería.',
      'Traslados entre tiendas y depósitos guardando local de origen y destino.'
    ],
    note: 'Incluye varias tiendas y depósitos, los 4 roles, soporte las 24 horas, los primeros 6 meses de Servicio en la Nube y pago hasta en 3 partes en 30 días sin interés (o hasta 60 días con 5% de recargo).'
  },
  control: {
    id: 'info-plan-control',
    lead: 'Para revisar lo que vende, cambia y recibe cada persona de tu equipo.',
    intro: 'Incluye todo lo de Operación y añade gestión de cambios de producto vendido, reportes por vendedor y control de entregas.',
    bullets: [
      'Todo lo incluido en el plan Operación.',
      'Gestión de cambios de producto vendido sobre la venta original.',
      'Reportes de ventas por período y por cada vendedor.',
      'Reportes detallados de cambios y devoluciones del negocio.',
      'Seguimiento de la mercadería entregada al personal.'
    ],
    note: 'Incluye varias tiendas y depósitos, los 4 roles, soporte las 24 horas, los primeros 6 meses de Servicio en la Nube y pago hasta en 3 partes en 30 días sin interés (o hasta 60 días con 5% de recargo).'
  },
  integral: {
    id: 'info-plan-integral',
    lead: 'Para administrar ventas, inventario, asistencia diaria y pagos de vendedores en un solo lugar.',
    intro: 'Incluye todo lo de Control y añade control de asistencia y liquidaciones para tu equipo.',
    bullets: [
      'Todo lo incluido en el plan Control.',
      'Registro de entradas y salidas con resumen de asistencia del equipo.',
      'Cálculo y consulta de comisiones generadas por cada vendedor.',
      'Registro de adelantos, pagos y liquidaciones por vendedor.'
    ],
    note: 'Incluye varias tiendas y depósitos, los 4 roles, soporte las 24 horas, los primeros 6 meses de Servicio en la Nube y pago hasta en 3 partes en 30 días sin interés (o hasta 60 días con 5% de recargo).'
  }
};

export const PLAN_COMPARISON_ROWS = [
  { capability: 'Varias tiendas, depósitos y 4 roles', operacion: true, control: true, integral: true },
  { capability: 'Soporte técnico las 24 horas', operacion: true, control: true, integral: true },
  { capability: 'Ventas, cobros y devoluciones de productos', operacion: true, control: true, integral: true },
  { capability: 'Inventario por talla/color, QR, ingresos y traslados', operacion: true, control: true, integral: true },
  { capability: 'Cambios de producto vendido sobre la venta original', operacion: false, control: true, integral: true },
  { capability: 'Reportes de ventas por vendedor, cambios y devoluciones', operacion: false, control: true, integral: true },
  { capability: 'Seguimiento de entregas al personal', operacion: false, control: true, integral: true },
  { capability: 'Asistencia, comisiones, adelantos y liquidaciones', operacion: false, control: false, integral: true }
] as const;

export const ONLINE_DETAILS: Record<
  ActiveWebKey,
  {
    readonly intro: string;
    readonly coreFeatures: readonly string[];
    readonly extraTitle: string;
    readonly extraFeatures: readonly string[];
  }
> = {
  showcase: {
    intro:
      'Presenta tus productos mediante una experiencia digital personalizada, fortalece la identidad de tu marca y recibe solicitudes de compra directamente por WhatsApp.',
    coreFeatures: [
      'Diseño web personalizado según el logotipo, los colores y la identidad visual de tu empresa.',
      'Portada personalizada con fotografías o videos proporcionados por tu empresa.',
      'Exhibición de un modelo destacado mediante un visor interactivo de 360°.',
      'Catálogo digital organizado por colecciones, categorías y modelos.',
      'Hasta tres fotografías por cada modelo de calzado.'
    ],
    extraTitle: '8 funcionalidades más incluidas',
    extraFeatures: [
      'Selección de colores, tallas y cantidades.',
      'Solicitudes de compra y cotizaciones directamente por WhatsApp.',
      'Consultas para ventas al por mayor y menor.',
      'Visualización de sucursales, ubicación, horarios y canales de atención.',
      'Diseño adaptable a computadoras, tablets y celulares.',
      'Optimización de rendimiento y posicionamiento web (SEO).',
      'Seguridad web, política de privacidad y Libro de Reclamaciones Virtual.',
      'Soporte técnico.'
    ]
  },
  commerce: {
    intro:
      'Digitaliza tus ventas mediante una tienda virtual que permita comercializar tus productos, recibir pagos en línea y administrar tus operaciones comerciales.',
    coreFeatures: [
      'Diseño web personalizado según el logotipo, los colores y la identidad visual de tu empresa.',
      'Catálogo digital estructurado de acuerdo con los modelos, categorías, colores y tallas que comercializa tu empresa.',
      'Dos fotografías por cada combinación de modelo y color.',
      'Integración de método de pago fácil y confiable para compras en línea. Si tu empresa ya cuenta con pasarela o método de pago propio, la integración es más directa; de lo contrario, definimos juntos la opción ideal según tu negocio.',
      'Panel administrativo privado para gestionar el catálogo, fotografías, precios y promociones.'
    ],
    extraTitle: '12 funcionalidades más incluidas',
    extraFeatures: [
      'Integración con el sistema de gestión de inventarios MISIDEV, si tu empresa ya cuenta con este servicio.',
      'Buscador de productos y filtros por categoría, modelo, talla, color, precio y disponibilidad.',
      'Carrito de compras con selección de productos, variantes y cantidades.',
      'Compra directa sin necesidad de crear una cuenta.',
      'Gestión de cupones y descuentos comerciales.',
      'Modalidades de entrega mediante envío a domicilio o recojo en tienda.',
      'Confirmaciones de compra y comunicación mediante WhatsApp.',
      'Seguimiento de compras mediante la integración con el sistema de gestión de inventarios MISIDEV.',
      'Diseño adaptable a computadoras, tablets y celulares.',
      'Optimización de rendimiento y posicionamiento web (SEO).',
      'Seguridad web, política de privacidad y Libro de Reclamaciones Virtual.',
      'Soporte técnico.'
    ]
  },
  experience: {
    intro:
      'Transforma tu tienda virtual en una plataforma comercial que combine ventas, fidelización de clientes, contenido multimedia y experiencias interactivas de marca.',
    coreFeatures: [
      'Todas las funcionalidades de MISIDEV Commerce.',
      'Diseño personalizado de experiencias visuales para colecciones y lanzamientos.',
      'Portadas dinámicas con contenido multimedia y animaciones.',
      'Campañas comerciales programadas por temporada y fechas especiales.',
      'Incorporación de modelos tridimensionales (3D) interactivos, según el alcance contratado.'
    ],
    extraTitle: '10 funcionalidades más incluidas',
    extraFeatures: [
      'Páginas promocionales personalizadas para lanzamientos de productos.',
      'Descuentos por categorías, colecciones, productos y periodos promocionales.',
      'Producción y edición profesional de contenido audiovisual, según cotización.',
      'Registro e inicio de sesión de clientes, incluyendo autenticación con Google.',
      'Perfil personal e historial de compras.',
      'Sección «Mis pedidos» para consultar el estado de las compras.',
      'Gestión de disponibilidad por sucursal mediante la integración con el sistema de inventarios MISIDEV.',
      'Gestión y seguimiento de despachos mediante el sistema integrado.',
      'Seguridad web, política de privacidad y Libro de Reclamaciones Virtual.',
      'Soporte técnico.'
    ]
  }
};

export type ComparisonCellTone = 'neutral' | 'yes' | 'no';

export interface OnlineComparisonCell {
  readonly text: string;
  readonly tone?: ComparisonCellTone;
}

export const ONLINE_COMPARISON_ROWS: readonly {
  readonly scope: string;
  readonly showcase: OnlineComparisonCell;
  readonly commerce: OnlineComparisonCell;
  readonly experience: OnlineComparisonCell;
}[] = [
  {
    scope: 'SEO, seguridad, privacidad, Libro de Reclamaciones y soporte',
    showcase: { text: 'Incluido', tone: 'yes' },
    commerce: { text: 'Incluido', tone: 'yes' },
    experience: { text: 'Incluido', tone: 'yes' }
  },
  {
    scope: 'Fotografías y visor interactivo',
    showcase: { text: '1 modelo 360° + hasta 3 fotos por modelo' },
    commerce: { text: '2 fotos por modelo y color' },
    experience: { text: '2 fotos + modelos 3D (según alcance)', tone: 'yes' }
  },
  {
    scope: 'Portada, campañas y audiovisual',
    showcase: { text: 'Fotos o videos de tu empresa' },
    commerce: { text: 'Catálogo y promociones desde panel' },
    experience: { text: 'Portadas dinámicas, campañas y audiovisual', tone: 'yes' }
  },
  {
    scope: 'Pagos en línea',
    showcase: { text: 'No (solicitudes por WhatsApp)', tone: 'no' },
    commerce: { text: 'Sí (método fácil y confiable, a coordinar)', tone: 'yes' },
    experience: { text: 'Sí (método fácil y confiable, a coordinar)', tone: 'yes' }
  },
  {
    scope: 'Panel administrativo, cupones y entregas',
    showcase: { text: 'No', tone: 'no' },
    commerce: { text: 'Sí (envío o recojo + WhatsApp)', tone: 'yes' },
    experience: { text: 'Sí + stock y despachos por sucursal', tone: 'yes' }
  },
  {
    scope: 'Cuentas de cliente y «Mis pedidos»',
    showcase: { text: 'Solicitudes por WhatsApp', tone: 'no' },
    commerce: { text: 'Compra directa sin crear cuenta', tone: 'no' },
    experience: { text: 'Registro con Google, perfil y «Mis pedidos»', tone: 'yes' }
  }
];

export const FAQS = [
  {
    question: '¿Se paga una mensualidad por cada vendedor o por cada tienda?',
    answer:
      'No. El pago inicial del sistema es único e incluye varias tiendas, depósitos y los cuatro roles del equipo (Administrador, Colaborador, Caja y Almacén). A partir del mes 7 solo se paga una renovación anual del Servicio en la Nube por todo el negocio.'
  },
  {
    question: '¿Qué pasa con el conteo de la nube si traslado mercadería a otra tienda?',
    answer:
      'El traslado registra el local de origen y el de destino. Los pares siguen formando parte del mismo stock total de tu negocio y no se cuentan dos veces para la tarifa anual.'
  },
  {
    question: '¿Qué cubre el Servicio en la Nube y cuándo toca renovar?',
    answer:
      'Cubre el alojamiento del sistema y las copias de seguridad. Los primeros 6 meses están incluidos al activar; el pago del mes 7 cubre 12 meses completos (hasta el mes 18) y la siguiente renovación corresponde al mes 19.'
  },
  {
    question: '¿Cómo elijo entre Operación, Control y Gestión Integral?',
    answer:
      'Elige Operación si necesitas vender, registrar devoluciones de productos y controlar inventario por talla, color, QR y traslados. Pasa a Control si requieres gestionar cambios de producto vendido, reportes por vendedor, reportes de cambios y devoluciones y seguimiento de entregas al personal. Elige Gestión Integral si también administras asistencia, comisiones, adelantos y liquidaciones.'
  },
  {
    question: '¿Puedo pagar el sistema en partes?',
    answer:
      'Sí. Puedes dividir el pago inicial hasta en 3 partes dentro de 30 días sin intereses, eligiendo tus fechas de pago. Si necesitas más plazo, ofrecemos extensión hasta 60 días máximo con un 5% de recargo.'
  }
] as const;

export const SYSTEM_SWATCHES = [
  { hex: '#8a5f1d', label: 'Dorado original' },
  { hex: '#0b3bd6', label: 'Azul' },
  { hex: '#c62828', label: 'Rojo' },
  { hex: '#1b7f4b', label: 'Verde' },
  { hex: '#e86a10', label: 'Naranja' },
  { hex: '#2b2f36', label: 'Grafito' }
] as const;

export const SYSTEM_MODULES = [
  { key: 'inicio', label: 'Inicio' },
  { key: 'nueva-venta', label: 'Nueva venta' },
  { key: 'escanear', label: 'Escanear' },
  { key: 'ventas', label: 'Ventas' },
  { key: 'cambio', label: 'Cambio' }
] as const;
