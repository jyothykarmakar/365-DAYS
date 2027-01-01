const TASKS=[
['📸','Take one picture of yourself','',0],
['🎬','Record a snap video speaking in English','',1],
['✏️','Draw something in front of you','',3],
['📖','Learn 1 new word','Today’s word and meaning',4],
['👅','Practise a tongue twister','',5],
['💻','Code for at least 10 minutes, then write one line about it','What I did today',6],
['⌨️','Type for at least 10 minutes','',7],
['🚶','Take a walk around the house','',8],
['📚','Read a book aloud','',9],
['🏆','Win of the day','Today’s win',10],
['📔','Write your diary','',11]];
const $=id=>document.getElementById(id),KEY='days2027';
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const clamp=d=>d<new Date(2027,0,1)?new Date(2027,0,1):d>new Date(2027,11,31)?new Date(2027,11,31):d;
let data={},sel=clamp(new Date()),month=sel.getMonth(),ready=false;
const day=k=>data[k]||(data[k]={done:{},notes:{},extra:[]});
const stats=k=>{const d=data[k]||{done:{},extra:[]};const n=TASKS.filter(t=>d.done[t[3]]).length+d.extra.filter(e=>e.done).length;return[n,TASKS.length+d.extra.length]};
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(data));$('status').textContent='Saved on this device.'}
 catch(e){$('status').textContent='Could not save on this device.'}
}
function calendar(){
 $('month').textContent=new Date(2027,month).toLocaleString('en',{month:'long'})+' 2027';
 const c=$('cal');c.textContent='';
 'Su Mo Tu We Th Fr Sa'.split(' ').forEach(x=>c.appendChild(document.createElement('span')).textContent=x);
 for(let i=new Date(2027,month,1).getDay();i--;)c.appendChild(document.createElement('span'));
 for(let n=1;n<=new Date(2027,month+1,0).getDate();n++){
  const d=new Date(2027,month,n),k=iso(d),[a,t]=stats(k),b=c.appendChild(document.createElement('button'));
  b.textContent=n;b.setAttribute('aria-label',d.toDateString()+', '+a+' of '+t+' done');
  b.className=(a===t?'all':a?'some':'')+(k===iso(new Date())?' today':'')+(k===iso(sel)?' sel':'');
  b.onclick=()=>{sel=d;render()};
 }
 const full=Object.keys(data).filter(k=>{const[a,t]=stats(k);return a===t}).length;
 $('total').textContent=full+' of 365 days fully completed';
 const[a,t]=stats(iso(sel));$('count').textContent=a+' of '+t+' done';
}
function item(text,checked,onTick){
 const li=document.createElement('li'),l=li.appendChild(document.createElement('label')),c=l.appendChild(document.createElement('input'));
 c.type='checkbox';c.checked=checked;c.disabled=!ready;c.onchange=()=>onTick(c.checked);
 l.appendChild(document.createElement('span')).textContent=text;$('list').appendChild(li);return li;
}
function render(){
 const k=iso(sel),d=data[k]||{done:{},notes:{},extra:[]};
 $('dayName').textContent=sel.toLocaleDateString('en',{weekday:'short',day:'numeric',month:'long'});
 $('list').textContent='';
 const last=[];
 TASKS.forEach(([icon,text,hint,i])=>{
  const li=item(icon+' '+text,!!d.done[i],v=>{day(k).done[i]=v;save();calendar()});
  if(hint){li.style.flexWrap='wrap';const n=li.appendChild(document.createElement('input'));n.type='text';n.placeholder=hint;n.setAttribute('aria-label',hint);n.value=d.notes[i]||'';n.disabled=!ready;n.onchange=()=>{day(k).notes[i]=n.value;save()}}
  if(i>9)last.push(li);
 });
 d.extra.forEach((e,i)=>{
  const li=item('⭐ '+e.text,e.done,v=>{day(k).extra[i].done=v;save();calendar()});
  const x=li.appendChild(document.createElement('button'));x.textContent='×';x.setAttribute('aria-label','Remove '+e.text);
  x.onclick=()=>{day(k).extra.splice(i,1);save();render()};
 });
 $('list').append(...last);
 $('add').querySelector('button').disabled=!ready;calendar();
}
$('add').onsubmit=e=>{e.preventDefault();const v=$('extra').value.trim();if(!v||!ready)return;const k=iso(sel);day(k).extra.push({text:v,done:false});$('extra').value='';save();render()};
$('prev').onclick=()=>{month=Math.max(0,month-1);calendar()};
$('next').onclick=()=>{month=Math.min(11,month+1);calendar()};
$('goToday').onclick=()=>{sel=clamp(new Date());month=sel.getMonth();render()};
try{data=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
ready=true;$('status').textContent='Saved on this device only.';render();
