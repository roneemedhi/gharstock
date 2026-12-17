import {daysLeft,statusFor,validateItem,sortUseFirst,summary,shoppingText} from './logic.js';
const $=id=>document.getElementById(id);let items=JSON.parse(localStorage.getItem('gharstock')||'[]');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){localStorage.setItem('gharstock',JSON.stringify(items));render();}
function render(){const s=summary(items);$('stats').innerHTML=`<span class="pill">${s.total} items</span><span class="pill expired">${s.expired} expired</span><span class="pill use-now">${s.useNow} use now</span><span class="pill soon">${s.soon} soon</span>`;
$('list').innerHTML=sortUseFirst(items).map(i=>{const d=daysLeft(i.expiry),st=statusFor(d);return `<li><strong>${esc(i.name)}</strong>${i.qty?' x'+esc(i.qty):''}${i.place?' · '+esc(i.place):''} <span class="${st}">${d<0?Math.abs(d)+'d past expiry':d===0?'expires today':d+'d left'}</span> <button class="ghost" data-del="${esc(i.name)}|${i.expiry}">Done</button></li>`}).join('')||'<li>Nothing yet. Add your first item above.</li>';
document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const[n,e]=b.dataset.del.split('|');items=items.filter(i=>!(i.name===n&&i.expiry===e));save();});}
$('add').onclick=()=>{const item={name:$('name').value.trim(),expiry:$('expiry').value,qty:$('qty').value,place:$('place').value.trim()};const err=validateItem(item);$('err').textContent=err;if(err)return;items.push(item);$('name').value='';save();};
$('sample').onclick=()=>{const d=n=>{const t=new Date();t.setDate(t.getDate()+n);return t.toISOString().slice(0,10)};items=[{name:'Milk',expiry:d(1),qty:2,place:'Fridge'},{name:'Paneer',expiry:d(5),qty:1,place:'Fridge'},{name:'Atta',expiry:d(60),qty:1,place:'Shelf'},{name:'Curd',expiry:d(-1),qty:1,place:'Fridge'}];save();};
$('share').onclick=async()=>{await navigator.clipboard.writeText(shoppingText(items));$('msg').textContent='Replace list copied. Paste it into WhatsApp or Notes.';};
$('clear').onclick=()=>{if(confirm('Clear all items on this device?')){items=[];save();}};
$('theme').onclick=()=>document.body.classList.toggle('dark');render();
