import { daysLeft, statusFor, validateItem, sortUseFirst, summary, shoppingText, clampNumber } from './logic.js';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function loadItems() {
  try {
    const parsed = JSON.parse(localStorage.getItem('gharstock') || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(i => i && typeof i.name === 'string' && typeof i.expiry === 'string')
      .map(i => ({
        name: i.name,
        expiry: i.expiry,
        qty: i.qty === '' || i.qty === undefined ? '' : clampNumber(i.qty),
        place: typeof i.place === 'string' ? i.place : '',
      }));
  } catch (e) {
    return [];
  }
}
let items = loadItems();
function save() {
  try { localStorage.setItem('gharstock', JSON.stringify(items)); } catch (e) { /* storage full or blocked: list still renders */ }
  render();
}
function render() {
  const s = summary(items);
  $('stats').innerHTML = `<span class="pill">${s.total} items</span><span class="pill expired">${s.expired} expired</span><span class="pill use-now">${s.useNow} use now</span><span class="pill soon">${s.soon} soon</span>`;
  $('list').innerHTML = sortUseFirst(items).map(i => {
    const d = daysLeft(i.expiry);
    const st = statusFor(d);
    const when = d === null ? 'date not recognised' : d < 0 ? Math.abs(d) + 'd past expiry' : d === 0 ? 'expires today' : d + 'd left';
    const idx = items.indexOf(i);
    return `<li><span class="item-main"><strong>${esc(i.name)}</strong>${i.qty ? ' x' + esc(i.qty) : ''}${i.place ? ' · ' + esc(i.place) : ''}</span> <span class="${st}">${when}</span> <button class="ghost" type="button" data-del="${idx}" aria-label="Mark ${esc(i.name)} done">Done</button></li>`;
  }).join('') || '<li>Nothing yet. Add your first item above.</li>';
  document.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
    items.splice(Number(b.dataset.del), 1);
    save();
  }));
}
$('add').addEventListener('click', () => {
  const item = { name: $('name').value.trim(), expiry: $('expiry').value, qty: $('qty').value, place: $('place').value.trim() };
  const err = validateItem(item);
  $('err').textContent = err;
  if (err) return;
  items.push(item);
  $('name').value = '';
  $('msg').textContent = '';
  save();
});
$('sample').addEventListener('click', () => {
  const d = n => { const t = new Date(); t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10); };
  items = [
    { name: 'Milk', expiry: d(1), qty: 2, place: 'Fridge' },
    { name: 'Paneer', expiry: d(5), qty: 1, place: 'Fridge' },
    { name: 'Atta', expiry: d(60), qty: 1, place: 'Shelf' },
    { name: 'Curd', expiry: d(-1), qty: 1, place: 'Fridge' },
  ];
  $('err').textContent = '';
  save();
});
$('share').addEventListener('click', async () => {
  const text = shoppingText(items);
  try {
    await navigator.clipboard.writeText(text);
    $('msg').textContent = 'Replace list copied. Paste it into WhatsApp or Notes.';
  } catch (e) {
    $('msg').textContent = 'Copy was blocked by the browser. Your replace list: ' + text.replace(/\n/g, ' ');
  }
});
$('clear').addEventListener('click', () => {
  if (confirm('Clear all items on this device?')) { items = []; $('msg').textContent = ''; save(); }
});
render();
