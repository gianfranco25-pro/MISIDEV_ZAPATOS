export const isValidHex = (color: string): boolean => /^#[0-9a-f]{6}$/i.test(color.trim());

export function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

/** Devuelve negro o blanco según cuál dé mayor contraste WCAG sobre el color dado. */
export function inkFor(hex: string): '#111111' | '#ffffff' {
  const l = relativeLuminance(hex) + 0.05;
  return l / 0.0556 >= 1.05 / l ? '#111111' : '#ffffff';
}
