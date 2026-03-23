const titleInput = document.getElementById('titleInput');
const typeInput = document.getElementById('typeInput');
const dateInput = document.getElementById('dateInput');
const amountInput = document.getElementById('amountInput');
const notesInput = document.getElementById('notesInput');
const saveBtn = document.getElementById('saveBtn');
const addTaskBtn = document.getElementById('addTaskBtn');
const resetBtn = document.getElementById('resetBtn');
const itemsList = document.getElementById('itemsList');
const itemTemplate = document.getElementById('itemTemplate');
const urgentCount = document.getElementById('urgentCount');
const weekCount = document.getElementById('weekCount');
const subCount = document.getElementById('subCount');
const monthlyTotal = document.getElementById('monthlyTotal');
const STORAGE_KEY = 'life-admin-prototype';

function money(v){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(v||0)}
function loadItems(){return JSON.parse(localStorage.getItem(STORAGE_KEY)||'null')||demoItems()}
function saveItems(items){localStorage.setItem(STORAGE_KEY, JSON.stringify(items))}
function demoItems(){
  const now = new Date();
  const iso = (d) => d.toISOString().slice(0,10);
  return [
    {title:'Car registration renewal',type:'renewal',date:iso(new Date(now.getTime()+86400000*3)),amount:210,notes:'Do it before the late fee hits.'},
    {title:'Internet bill',type:'bill',date:iso(new Date(now.getTime()+86400000*1)),amount:89,notes:'Autopay is off.'},
    {title:'Canva Pro',type:'subscription',date:iso(new Date(now.getTime()+86400000*5)),amount:15,notes:'Decide whether to keep it.'},
    {title:'Book dentist appointment',type:'task',date:iso(new Date(now.getTime()+86400000*7)),amount:0,notes:'You have been putting this off.'}
  ];
}
function daysUntil(dateStr){ const d = new Date(`${dateStr}T12:00:00`); return Math.ceil((d - new Date())/86400000); }
function render(){
  const items = loadItems().sort((a,b)=> new Date(a.date)-new Date(b.date));
  itemsList.innerHTML='';
  let urgent=0, week=0, subs=0, monthly=0;
  items.forEach((item, index)=>{
    const days = daysUntil(item.date);
    if(days <= 2) urgent++;
    if(days <= 7) week++;
    if(item.type==='subscription') subs++;
    if(item.type==='subscription' || item.type==='bill') monthly += Number(item.amount||0);
    const node = itemTemplate.content.cloneNode(true);
    const row = node.querySelector('.item-row');
    row.querySelector('.item-title').textContent = item.title;
    row.querySelector('.item-type').textContent = item.type;
    row.querySelector('.item-notes').textContent = item.notes || '—';
    row.querySelector('.item-date').textContent = new Intl.DateTimeFormat('en',{month:'short',day:'numeric'}).format(new Date(`${item.date}T12:00:00`));
    row.querySelector('.item-amount').textContent = item.amount ? money(item.amount) : '';
    if(days <= 2) row.classList.add('urgent'); else if(days <= 7) row.classList.add('soon');
    row.querySelector('.remove-item').addEventListener('click', ()=>{ const next=loadItems(); next.splice(index,1); saveItems(next); render(); });
    itemsList.appendChild(node);
  });
  urgentCount.textContent = urgent;
  weekCount.textContent = week;
  subCount.textContent = subs;
  monthlyTotal.textContent = money(monthly);
}
function addItem(){
  const items = loadItems();
  const item = { title:titleInput.value.trim(), type:typeInput.value, date:dateInput.value, amount:Number(amountInput.value||0), notes:notesInput.value.trim() };
  if(!item.title || !item.date) return;
  items.push(item); saveItems(items); titleInput.value=''; amountInput.value=''; notesInput.value=''; render();
}
const today = new Date().toISOString().slice(0,10); dateInput.value = today;
saveBtn.addEventListener('click', addItem); addTaskBtn.addEventListener('click', ()=>titleInput.focus()); resetBtn.addEventListener('click', ()=>{ localStorage.removeItem(STORAGE_KEY); render(); });
render();