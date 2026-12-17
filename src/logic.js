export function daysLeft(expiry, today = new Date()) {
  const e = new Date(expiry + 'T00:00:00');
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (Number.isNaN(e.getTime())) return null;
  return Math.round((e - t) / 86400000);
}
export function statusFor(days) {
  if (days === null) return 'unknown';
  if (days < 0) return 'expired';
  if (days <= 3) return 'use-now';
  if (days <= 14) return 'soon';
  return 'ok';
}
export function validateItem(item) {
  if (!item || !String(item.name || '').trim()) return 'Add an item name.';
  if (!item.expiry || daysLeft(item.expiry) === null) return 'Pick a valid expiry date.';
  if (item.qty !== undefined && item.qty !== '' && !(Number(item.qty) > 0)) return 'Quantity must be above zero.';
  return '';
}
export function sortUseFirst(items, today = new Date()) {
  return [...items].sort((a, b) => (daysLeft(a.expiry, today) ?? 9999) - (daysLeft(b.expiry, today) ?? 9999));
}
export function summary(items, today = new Date()) {
  const s = { total: items.length, expired: 0, useNow: 0, soon: 0, ok: 0 };
  for (const i of items) {
    const st = statusFor(daysLeft(i.expiry, today));
    if (st === 'expired') s.expired++;
    else if (st === 'use-now') s.useNow++;
    else if (st === 'soon') s.soon++;
    else if (st === 'ok') s.ok++;
  }
  return s;
}
export function shoppingText(items, today = new Date()) {
  const need = sortUseFirst(items, today).filter(i => daysLeft(i.expiry, today) <= 3);
  if (!need.length) return 'GharStock: nothing urgent to replace.';
  return 'GharStock, use or replace first:\n' + need.map(i => `- ${i.name}${i.qty ? ' x' + i.qty : ''} (expires ${i.expiry})`).join('\n');
}
