import {
  CLOUD_TIERS,
  COMBO_DISCOUNT,
  OFFICIAL_COMBOS_BY_KEY,
  ONLINE_TIERS,
  PLANS,
  PROMO_CLOUD_MONTHS,
  PROMO_DEADLINE,
  RENEWAL_MONTHS,
  SURCHARGE_60D,
  type CloudTierId,
  type OnlineTierDefinition,
  type PayMode,
  type PlanDefinition,
  type PlanKey,
  type WebKey
} from '../data/pricing';
import { addMonths, dayAt, diffDays, formatDate } from './date';
import { buildSchedule, type OffsetSlot } from './schedule';

const currencyFormatter = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 });

export const formatNumber = (value: number): string => currencyFormatter.format(value);
export const formatMoney = (value: number): string => `S/\u00a0${currencyFormatter.format(value)}`;
export const ordinalPart = (index: number): string => `${index + 1}.ª parte`;

export interface PromoStatus {
  readonly isPromoSeason: boolean;
  readonly daysLeft: number;
  readonly dayMessage: string;
}

export function getPromoStatus(today: Date): PromoStatus {
  const deadline = dayAt(today.getFullYear(), PROMO_DEADLINE.month, PROMO_DEADLINE.day);
  const daysLeft = diffDays(today, deadline);
  const isPromoSeason = daysLeft >= 0;

  let dayMessage = 'Hasta el 24 dic';
  if (daysLeft === 0) dayMessage = 'Último día (hoy 24 dic)';
  else if (daysLeft === 1) dayMessage = 'Queda 1 día (hasta 24 dic)';
  else if (daysLeft > 1 && daysLeft <= 31) dayMessage = `Quedan ${daysLeft} días (hasta 24 dic)`;

  return { isPromoSeason, daysLeft, dayMessage };
}

export interface ResolvedCloudTier {
  readonly tierId: CloudTierId;
  readonly annual: number | null;
  readonly annualLabel: string;
}

export function resolveCloudTier(stock: number): ResolvedCloudTier {
  const tier = CLOUD_TIERS.find((t) => stock <= t.max) ?? CLOUD_TIERS[CLOUD_TIERS.length - 1]!;
  return {
    tierId: tier.id,
    annual: tier.annual,
    annualLabel: tier.annual === null ? 'Cotización según volumen' : `${formatMoney(tier.annual)} al año`
  };
}

export interface PackageInput {
  readonly planKey: PlanKey;
  readonly webKey: WebKey;
  readonly mode: PayMode;
  readonly promoActive: boolean;
  readonly isPromoSeason: boolean;
}

export interface ComputedPackage {
  readonly plan: PlanDefinition;
  readonly web: OnlineTierDefinition | null;
  readonly hasWeb: boolean;
  readonly promoOn: boolean;
  readonly label: string;
  readonly listPrice: number;
  readonly basePrice: number;
  readonly comboSavings: number;
  readonly effectiveSurcharge: number;
  readonly surchargeWaived: number;
  readonly finalTotal: number;
  readonly totalSavings: number;
  readonly anchorBefore: number;
  readonly cloudMonths: number;
}

export function computePackage(input: PackageInput): ComputedPackage {
  const plan = PLANS[input.planKey];
  const web = input.webKey !== 'none' ? ONLINE_TIERS[input.webKey] : null;
  const promoOn = input.isPromoSeason && input.promoActive;

  let listPrice = plan.price;
  let basePrice = plan.price;
  let label = plan.name;
  let hasWeb = false;

  if (web) {
    hasWeb = true;
    listPrice = plan.price + web.price;
    const official = OFFICIAL_COMBOS_BY_KEY[`${input.planKey}:${web.key}`];
    basePrice = official ? official.price : Math.round(listPrice * (1 - COMBO_DISCOUNT));
    label = official ? official.name : `Combo a medida (${plan.name} + ${web.name})`;
  }

  const comboSavings = listPrice - basePrice;
  const regularSurcharge = Math.round(basePrice * SURCHARGE_60D);
  const effectiveSurcharge = input.mode === '60d' && !promoOn ? regularSurcharge : 0;
  const surchargeWaived = input.mode === '60d' && promoOn ? regularSurcharge : 0;
  const finalTotal = basePrice + effectiveSurcharge;
  const fullAnchor = input.mode === '60d' ? Math.round(listPrice * (1 + SURCHARGE_60D)) : listPrice;
  const totalSavings = Math.max(0, fullAnchor - finalTotal);
  const anchorBefore = totalSavings > 0 ? fullAnchor : 0;
  const cloudMonths = promoOn ? PROMO_CLOUD_MONTHS : RENEWAL_MONTHS;

  return {
    plan,
    web,
    hasWeb,
    promoOn,
    label,
    listPrice,
    basePrice,
    comboSavings,
    effectiveSurcharge,
    surchargeWaived,
    finalTotal,
    totalSavings,
    anchorBefore,
    cloudMonths
  };
}

export interface QuoteSummaryInput {
  readonly pkg: ComputedPackage;
  readonly mode: PayMode;
  readonly parts: number;
  readonly offsets: readonly OffsetSlot[];
  readonly start: Date;
  readonly stock: { readonly valid: boolean; readonly num: number };
}

export function buildQuoteSummary(input: QuoteSummaryInput): string {
  const { pkg, mode, parts, offsets, start, stock } = input;
  const annualText = stock.valid ? resolveCloudTier(stock.num).annualLabel : 'Pendiente de definir stock';
  const stockText = stock.valid ? `${formatNumber(stock.num)} unidades` : 'Sin especificar';

  const payLabel =
    mode === '60d'
      ? pkg.promoOn
        ? `Hasta ${parts} partes en 60 días (0% recargo · Campaña Navidad)`
        : 'Extensión hasta 60 días (+5% recargo)'
      : parts === 1
        ? 'al contado'
        : `Hasta ${parts} partes en 30 días sin interés`;

  const schedule = buildSchedule(pkg.finalTotal, offsets, start);
  const fullDate = (d: Date) => formatDate(d, { year: true });
  const renewal = addMonths(start, pkg.cloudMonths);
  const savingsLine = pkg.totalSavings > 0 ? [`Ahorro aplicado: ${formatMoney(pkg.totalSavings)}`] : [];
  const bonusLine =
    pkg.promoOn && pkg.hasWeb ? ['Beneficio web: carga inicial de primeros modelos incluida'] : [];

  return [
    'Cotización referencial MISIDEV',
    `Selección: ${pkg.label} (${pkg.hasWeb ? 'Desde ' : ''}${formatMoney(pkg.finalTotal)}, ${payLabel})`,
    ...savingsLine,
    `Fecha de inicio: ${fullDate(start)}`,
    ...schedule.map((s, i) => `${ordinalPart(i)}: ${s.date ? fullDate(s.date) : 'Sin fecha'}, ${formatMoney(s.amount)}`),
    `Incluye: varias tiendas/depósitos, 4 roles, soporte 24 horas y ${pkg.cloudMonths} meses de Servicio en la Nube`,
    ...bonusLine,
    `Stock total estimado: ${stockText}`,
    `Renovación anual desde el mes ${pkg.cloudMonths + 1}: ${annualText} (desde el ${formatDate(renewal, { weekday: false, year: true })})`
  ]
    .join('\n')
    .replace(/\u00a0/g, ' ');
}
