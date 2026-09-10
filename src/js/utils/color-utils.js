export function mixColor(c1, c2, t) {
  const toRgb = (hex) =>
    hex
      .replace('#', '')
      .match(/.{2}/g)
      .map((n) => parseInt(n, 16));
  const [r1, g1, b1] = toRgb(c1);
  const [r2, g2, b2] = toRgb(c2);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

export function hexToRgba(hex, alpha) {
  const [r, g, b] = hex
    .replace('#', '')
    .match(/.{2}/g)
    .map((n) => parseInt(n, 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
