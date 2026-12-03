import { describe, expect, it } from 'vitest';
import { dayAt } from '../src/domain/date';
import {
  buildQuoteSummary,
  computePackage,
  getPromoStatus,
  resolveCloudTier
} from '../src/domain/quote';
import { inkFor, isValidHex } from '../src/domain/color';

describe('quote and promo engine', () => {
  it('evaluates promo season accurately before, on, and after Dec 24', () => {
    const dec2 = getPromoStatus(dayAt(2026, 11, 2));
    expect(dec2.isPromoSeason).toBe(true);
    expect(dec2.daysLeft).toBe(22);
    expect(dec2.dayMessage).toBe('Quedan 22 días (hasta 24 dic)');

    const dec24 = getPromoStatus(dayAt(2026, 11, 24));
    expect(dec24.isPromoSeason).toBe(true);
    expect(dec24.dayMessage).toBe('Último día (hoy 24 dic)');

    const dec25 = getPromoStatus(dayAt(2026, 11, 25));
    expect(dec25.isPromoSeason).toBe(false);
  });

  it('resolves cloud tiers across all boundaries', () => {
    expect(resolveCloudTier(0).tierId).toBe('tier-1');
    expect(resolveCloudTier(5000).tierId).toBe('tier-1');
    expect(resolveCloudTier(5001).tierId).toBe('tier-2');
    expect(resolveCloudTier(15000).tierId).toBe('tier-2');
    expect(resolveCloudTier(15001).tierId).toBe('tier-3');
    expect(resolveCloudTier(30000).tierId).toBe('tier-3');
    expect(resolveCloudTier(30001).tierId).toBe('tier-4');
    expect(resolveCloudTier(30001).annual).toBeNull();
  });

  it('calculates official combo pricing and Navidad 60d 0% waiver', () => {
    const pkg = computePackage({
      planKey: 'control',
      webKey: 'commerce',
      mode: '60d',
      promoActive: true,
      isPromoSeason: true
    });
    expect(pkg.hasWeb).toBe(true);
    expect(pkg.basePrice).toBe(3569);
    expect(pkg.effectiveSurcharge).toBe(0);
    expect(pkg.surchargeWaived).toBe(Math.round(3569 * 0.05));
    expect(pkg.finalTotal).toBe(3569);
    expect(pkg.cloudMonths).toBe(8);
  });

  it('applies 10% discount on custom cross-combo and 5% surcharge outside promo', () => {
    const pkg = computePackage({
      planKey: 'operacion',
      webKey: 'commerce',
      mode: '60d',
      promoActive: false,
      isPromoSeason: false
    });
    const listPrice = 1277 + 1987;
    const expectedBase = Math.round(listPrice * 0.9);
    const expectedSurcharge = Math.round(expectedBase * 0.05);
    expect(pkg.basePrice).toBe(expectedBase);
    expect(pkg.effectiveSurcharge).toBe(expectedSurcharge);
    expect(pkg.finalTotal).toBe(expectedBase + expectedSurcharge);
    expect(pkg.cloudMonths).toBe(6);
  });

  it('generates clean plain-text quote summary without NBSP artifacts', () => {
    const pkg = computePackage({
      planKey: 'control',
      webKey: 'commerce',
      mode: '60d',
      promoActive: true,
      isPromoSeason: true
    });
    const text = buildQuoteSummary({
      pkg,
      mode: '60d',
      parts: 3,
      offsets: [0, 30, 60],
      start: dayAt(2026, 11, 2),
      stock: { valid: true, num: 10000 }
    });
    expect(text).toContain('Cotización referencial MISIDEV');
    expect(text).toContain('Combo Tienda Conectada');
    expect(text).toContain('8 meses de Servicio en la Nube');
    expect(text).toContain('S/ 280 al año');
    expect(text).not.toContain('\u00a0');
  });
});

describe('color contrast utilities', () => {
  it('validates hex colors and picks high-contrast ink', () => {
    expect(isValidHex('#0b3bd6')).toBe(true);
    expect(isValidHex('notahex')).toBe(false);
    expect(inkFor('#0b3bd6')).toBe('#ffffff');
    expect(inkFor('#00d6c4')).toBe('#111111');
  });
});
