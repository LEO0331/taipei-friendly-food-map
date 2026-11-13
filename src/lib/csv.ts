export function csvCell(value: unknown): string {
  const text = value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value);
  // Quoting preserves cell boundaries. A leading apostrophe marks formula-like text as literal.
  const formulaLike = typeof value !== 'number' &&
    (/^[\s\p{Cc}\p{Cf}]*[=+@＝＋－＠-]/u.test(text) || /^[\p{Zs}\p{Cf}]*[\t\r\n]/u.test(text));
  const escaped = text.replaceAll('"', '""');
  return `"${formulaLike ? "'" : ''}${escaped}"`;
}
