import { cargo, itemLabels, items, bowlingHit } from './playgrounds.mjs';

const colours=['#f3be53','#60bfc6','#b992df'];
const btn=(action,verb,val,content,attrs='')=>action(content,'board',`${verb}-${val}`,attrs);
const glyphs={
  apple:'<path d="M31 22c-28-18-30 32-8 32 5 0 7-4 9-4s5 4 9 4c21 0 19-50-9-32Z" fill="#db566a"/><path d="M32 26q-5-14 11-16-1 12-11 16Z" fill="#69ab59"/>',
  leaf:'<path d="M11 45Q12 18 53 10 54 51 26 51Z" fill="#6da85d"/><path d="m13 51 34-34m-17 17 2-13m-2 13 14-3" stroke="#30674d" fill="none"/>',
  bottle:'<rect x="25" y="7" width="14" height="9" rx="2" fill="#40829d"/><path d="M26 16h12v8q13 4 13 16v15H13V40q0-12 13-16Z" fill="#90d3ce"/><path d="M16 36h32v12H16Z" fill="#f3e5ad"/>',
  paper:'<path d="M14 11h28l9 10v33H14Z" fill="#fff6d4"/><path d="M41 11v11h10m-29 7h19m-19 6h19m-19 6h15" stroke="#6c8386" fill="none"/>',
  tin:'<rect x="17" y="16" width="31" height="38" rx="5" fill="#a7a7ce"/><ellipse cx="33" cy="16" rx="16" ry="5" fill="#d8d6e6"/><path d="M18 29h29v14H18Z" fill="#d28061"/><path d="M21 13h23" stroke="#756d89"/>',
  box:'<path d="m10 22 22-11 22 11v25L32 57 10 47Z" fill="#d99a62"/><path d="m10 22 22 10 22-10M32 32v25" stroke="#825749" fill="none"/><path d="m22 17 23 11v9" stroke="#f8d391" fill="none"/>',
  peel:'<path d="M12 46q23 10 36-24l7 3Q48 61 18 54Z" fill="#f1c85f"/><path d="M21 48q19-5 9-25l7-3q15 22-8 32" fill="#ffe29a"/>',
  jar:'<path d="M16 20h32v34H16z" fill="#9ec1d7"/><path d="M14 15h36v8H14Z" fill="#967dba"/><path d="M21 28v19m21-19v19" stroke="#f5f1d9" fill="none"/>',
  button:'<circle cx="32" cy="32" r="20" fill="#cb5b75"/><circle cx="32" cy="32" r="15" fill="#ea889b"/><path d="M27 27h1m8 0h1m-10 9h1m8 0h1" stroke="#634663" stroke-width="4"/>',
  bell:'<path d="M14 42q8-7 8-19 0-10 10-10t10 10q0 12 8 19Z" fill="#eabb5b"/><circle cx="32" cy="46" r="5" fill="#b3734b"/>',
  shell:'<path d="M32 52C1 35 7 16 22 19 27 9 37 9 42 19 57 16 63 35 32 52Z" fill="#f0aba0"/><path d="m32 51-13-23m13 23V20m0 31 13-23" stroke="#b4707e" fill="none"/>',
  kite:'<path d="m32 8 20 19-20 19-20-19Z" fill="#6cb5d7"/><path d="m12 27 20-19v38Z" fill="#e899b1"/><path d="M32 46q10 7 0 13" fill="none" stroke="#8b6b8e"/>',
  key:'<circle cx="24" cy="23" r="11" fill="#efc15d"/><circle cx="24" cy="23" r="4" fill="#9a785e"/><path d="m30 29 22 22m-9-9 5-5m0 10 5-5" fill="none" stroke="#d5a64e" stroke-width="5"/>',
  star:'<path d="m32 9 7 15 17 3-12 12 2 17-14-8-15 8 3-17L7 27l18-3Z" fill="#edc873"/>',
  brush:'<path d="m16 52 12-24 8 4-12 24Z" fill="#d79563"/><path d="M27 29q-5-13 16-21l3 5q-1 22-12 22Z" fill="#dd81a5"/>',
  cup:'<path d="M14 20h32v31H14Z" fill="#82b4c4"/><path d="M46 24h6q11 0 6 11-4 7-12 6" fill="none" stroke="#7098ad" stroke-width="4"/><ellipse cx="30" cy="20" rx="16" ry="5" fill="#c0d9d5"/>',
  book:'<path d="M14 13h34l4 4v34H17l-3-4Z" fill="#6d81bc"/><path d="M18 19h29v5H18Zm0 25h29v5H18Z" fill="#e8d9b5"/>',
  pin:'<path d="M28 9q4-4 8 0-2 8 2 12 9 10 7 24-1 9-13 9T19 45q-2-14 7-24 4-4 2-12Z" fill="#fff6d9"/><path d="M26 19h12m-14 6h16" stroke="#ce6a71" fill="none"/>',
  ball:'<circle cx="32" cy="32" r="22" fill="#684f9c"/><path d="M16 28q6-14 21-12" stroke="#b5a5dc" fill="none" stroke-width="4"/><path d="M31 27h1m8 1h1m-5 7h1" stroke="#3b285c" stroke-width="4" stroke-linecap="round"/>'
};
function graphic(name){
  return `<svg aria-hidden="true" viewBox="0 0 64 64"><ellipse cx="32" cy="55" rx="22" ry="6" fill="#432f50" opacity=".16"/><g stroke="#5d4d63" stroke-width="1.6" stroke-linejoin="round">${glyphs[name]}</g></svg>`;
}
export function playgroundBadge(kind){
  return graphic({bridge:'kite',train:'box',recycle:'bottle',hidden:'key',bowling:'pin'}[kind]);
}
export const playgroundTutorials={
  bridge:['Tekan ruang jambatan, kemudian pilih kepingan di bawah. Pastikan hujungnya bersambung. Dah siap? Tekan Uji jambatan.',''],
  train:['Tengok nombor pada gerabak. Pilih nombor yang patut masuk ke dalam petak kosong.',''],
  recycle:['Tengok barang di atas meja. Tekan tempat yang betul. Kalau bekas masih kotor, bilas dulu.',''],
  hidden:['','Look at your search card, then tap the object in the room. Later levels ask you to find objects in clue order.'],
  bowling:['','Tap a lane to aim. On a sloping ramp, the ball lands one lane to the left or right. A power roll can also knock down neighbouring pins.']
};
export function playgroundProgress(r){
  const s=r.board;
  if(r.kind==='bridge') return [s.selected.filter(i=>i!==null).length,s.selected.length];
  if(r.kind==='train') return [s.placed.length,r.answers.length];
  if(r.kind==='recycle') return [s.index,r.destinations.length];
  if(r.kind==='hidden') return [s.found.length,r.targets.length];
  return [r.pins.length-s.standing.length,r.pins.length];
}
function segment(pair,lanes){
  const y=n=>14+n*26;
  return `<svg aria-hidden="true" viewBox="0 0 70 80">${Array.from({length:lanes},(_,i)=>`<path d="M0 ${y(i)}h70" stroke="#766b8e" opacity=".28" stroke-dasharray="3 4"/>`).join('')}${pair?`<path d="M1 ${y(pair[0])}Q35 ${y(pair[0])} 35 ${(y(pair[0])+y(pair[1]))/2}T69 ${y(pair[1])}" stroke="#794e72" stroke-width="14" fill="none"/><path d="M1 ${y(pair[0])}Q35 ${y(pair[0])} 35 ${(y(pair[0])+y(pair[1]))/2}T69 ${y(pair[1])}" stroke="${colours[pair[0]]}" stroke-width="9" fill="none"/>`:''}</svg>`;
}
function bridge(r,action){
  const s=r.board;
  return `<div class="river-board"><span class="bridge-bank" style="--lane:${r.route[0]}">Mula</span>
    ${r.columns.map((col,i)=>btn(action,'column',i,segment(col.options[s.selected[i]],r.laneCount),`class="river-slot" aria-label="Ruang ${i+1}" aria-pressed="${s.column===i}"`)).join('')}
    <span class="bridge-bank" style="--lane:${r.route.at(-1)}">Tiba</span></div>
    <div class="row">${r.columns[s.column].options.map((pair,i)=>btn(action,'lay',i,segment(pair,r.laneCount),`class="bridge-piece" data-hint="${i===r.columns[s.column].correct}" aria-label="Kepingan dari aras ${pair[0]+1} ke aras ${pair[1]+1}"`)).join('')}</div>
    ${btn(action,'test',0,'Uji jambatan','class="accent"')}`;
}
function train(r,action){
  const s=r.board;
  return `<div class="train-track">${r.targets.map((n,i)=>{
    const blank=r.blanks.indexOf(i);
    const label=blank<0?n:s.placed[blank]??'?';
    return `<span class="train-car" data-current="${blank===s.placed.length}" data-first="${i===0}">${label}</span>`;
  }).join('')}</div><div class="row">${r.options.map(n=>btn(action,'load',n,n,`class="number-crate" data-hint="${n===r.answers[s.placed.length]}" ${s.placed.includes(n)?'disabled':''}`)).join('')}</div>`;
}
const bins=['Kertas','Plastik','Logam','Sisa makanan','Kaca'];
function recycle(r,action){
  const s=r.board,item=r.destinations[s.index];
  return `<div class="sorting-table">${graphic(cargo[item.id])}<b>${itemLabels[item.id]}${item.dirty&&!s.rinsed?' · kotor':''}</b>${item.dirty&&!s.rinsed?btn(action,'rinse',0,'Bilas','data-hint="true"'):''}</div>
  <div class="sort-bins">${r.bins.map(n=>btn(action,'sort',n,`<span></span>${bins[n]}`,`class="sort-bin bin-${n}" data-hint="${n===item.bin&&(!item.dirty||s.rinsed)}"`)).join('')}</div>`;
}
const clues=['It fastens a shirt.','It rings.','You might find it on a beach.','It flies on a string.','It grows on a branch.','A round fruit you can bite.','It opens a lock.','It has five points.','Use it to paint.','Drink from it.','Turn its pages.','It has a cap and holds water.'];
function hidden(r,action){
  const s=r.board;
  const left=r.targets.filter(n=>!s.found.includes(n));
  const names=(r.band>=3?left.slice(0,1):left).map(n=>r.band<2?graphic(items[n])+items[n]:clues[n]);
  return `<div class="search-card">${names.map(name=>`<span>${name}</span>`).join('')}</div>
  <div class="curio-room">${r.layout.map((n,i)=>btn(action,'find',n,graphic(items[n]),`class="curio curio-${i%4}" aria-label="${items[n]}" data-hint="${left[0]===n}" ${s.found.includes(n)?'disabled':''}`)).join('')}</div>`;
}
function bowling(r,action){
  const s=r.board;
  const suggested=[0,1,2,3,4].find(i=>bowlingHit(r,{...s,lane:i},r.band>=3?'power':'roll').hits.length);
  return `<p class="prompt">${r.wind===0?'Straight ramp':r.wind<0?'Ramp shifts the ball one lane left':'Ramp shifts the ball one lane right'}</p>
    <div class="bowling-lanes">${[0,1,2,3,4].map(i=>btn(action,'aim',i,
      `<span class="pin-area">${s.standing.includes(i)?graphic('pin'):''}</span><span class="ball-area">${i===s.lane?graphic('ball'):''}</span><span>${i+1}</span>`,
      `class="bowling-lane" aria-label="Lane ${i+1}${s.standing.includes(i)?', pin standing':''}" aria-pressed="${s.lane===i}" data-hint="${suggested===i}" data-landing="${s.last===i}"`)).join('')}</div>
    <div class="row">${btn(action,'roll',0,'Roll','class="accent"')}${r.band>=3?btn(action,'power',0,'Power roll'):''}</div>`;
}
export const playgroundRenderers={bridge,train,recycle,hidden,bowling};
