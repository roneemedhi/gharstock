export const MAX_QUANTITY = 1000000;

// Numeric guard: every quantity is kept inside 0 to 1,000,000. Invalid or
// non-finite values become 0 here, and validateItem explains the limit to
// the user instead of silently accepting a distorted value.
export function clampNumber(value, min = 0, max = MAX_QUANTITY) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function daysLeft(expiry, today = new Date()) {
  if (typeof expiry !== 'string' || !expiry) return null;
  const e = new Date(expiry + 'T00:00:00');
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (Number.isNaN(e.getTime())) return null;
  return Math.round((e - t) / 86400000);
}
export function statusFor(days) {
  if (days === null || !Number.isFinite(days)) return 'unknown';
  if (days < 0) return 'expired';
  if (days <= 3) return 'use-now';
  if (days <= 14) return 'soon';
  return 'ok';
}
export function validateItem(item) {
  if (!item || !String(item.name || '').trim()) return 'Add an item name.';
  if (!item.expiry || daysLeft(item.expiry) === null) return 'Pick a valid expiry date.';
  if (item.qty !== undefined && item.qty !== '') {
    const qty = Number(item.qty);
    if (!Number.isFinite(qty) || qty < 1 || qty > MAX_QUANTITY) {
      return 'Quantity must be between 1 and 1,000,000. Check the number and try again.';
    }
  }
  return '';
}
export function sortUseFirst(items, today = new Date()) {
  const list = Array.isArray(items) ? items : [];
  return [...list].sort((a, b) => (daysLeft(a.expiry, today) ?? 9999) - (daysLeft(b.expiry, today) ?? 9999));
}
export function summary(items, today = new Date()) {
  const list = Array.isArray(items) ? items : [];
  const s = { total: list.length, expired: 0, useNow: 0, soon: 0, ok: 0 };
  for (const i of list) {
    const st = statusFor(daysLeft(i.expiry, today));
    if (st === 'expired') s.expired++;
    else if (st === 'use-now') s.useNow++;
    else if (st === 'soon') s.soon++;
    else if (st === 'ok') s.ok++;
  }
  return s;
}
export function shoppingText(items, today = new Date()) {
  const need = sortUseFirst(items, today).filter(i => {
    const d = daysLeft(i.expiry, today);
    return d !== null && d <= 3;
  });
  if (!need.length) return 'GharStock: nothing urgent to replace.';
  return 'GharStock, use or replace first:\n' + need.map(i => {
    const qty = i.qty === '' || i.qty === undefined ? '' : ' x' + clampNumber(i.qty);
    return `- ${i.name}${qty} (expires ${i.expiry})`;
  }).join('\n');
}
