import { activePaint, fruit, paints, rescueNext } from './discovery.mjs';
const svg=s=>`<svg aria-hidden="true" viewBox="0 0 64 64">${s}</svg>`;
const btn=(a,verb,n,body,attrs='')=>a(body,'board',`${verb}-${n}`,attrs);
const fruits=[
 'M10 42Q45 50 48 13l8 4q1 42-41 38Z',
 'M14 34q1-14 16-23 9 17 20 28 4 12-8 15-23 6-28-20Z',
 'M16 49q-11-10 3-26 12-15 26-8 15 8 3 27-13 18-32 7Z',
 'M6 31h52q-3 25-26 25T6 31Z',
 'M13 35q-2-17 14-19 9-7 17 2 13 3 8 18-9 22-23 17-13-3-16-18Z',
 'M16 40q0-18 16-18t16 18q0 16-16 16T16 40Z M32 23 19 8l12 8 2-10 3 11 12-7-10 14Z'
];
const fruitColors=['#f3c85d','#f0a26c','#f0b85c','#da858d','#d4b17c','#e6bd6f'];
function fruitArt(id,ripe){
  return svg(`<ellipse cx="32" cy="54" rx="23" ry="6" fill="#392f49" opacity=".18"/><path d="${fruits[id]}" fill="${ripe===false?'#9db786':fruitColors[id]}" stroke="#78635d" stroke-width="2" stroke-linejoin="round"/><path d="M27 20q4-10 15-8" stroke="#69815c" stroke-width="2" fill="none"/>`);
}
const monkeyArt=svg('<circle cx="14" cy="29" r="10" fill="#ae7a68"/><circle cx="50" cy="29" r="10" fill="#ae7a68"/><path d="M12 33q0-23 20-23t20 23q0 20-20 20T12 33Z" fill="#a47467" stroke="#65495f" stroke-width="2"/><path d="M18 32q0-12 14-7 13-5 14 7 4 15-14 17-18-2-14-17Z" fill="#f1c49b"/><circle cx="26" cy="34" r="2.7" fill="#4f4052"/><circle cx="38" cy="34" r="2.7" fill="#4f4052"/><path d="M27 42q5 4 10 0" fill="none" stroke="#65495f" stroke-width="2"/>');
const jarArt=n=>svg(`<path d="M15 18h34v36q-17 9-34 0Z" fill="#c1dbd5" stroke="#786885" stroke-width="2"/><path d="M14 14h36v8H14Z" fill="#bf8b99" stroke="#786885" stroke-width="2"/>${Array.from({length:Math.min(n,8)},(_,i)=>`<circle cx="${23+i%3*9}" cy="${51-Math.floor(i/3)*8}" r="4.5" fill="#ce9c68" stroke="#7a5a61"/>`).join('')}<path d="M20 26v21" stroke="#f4f0db" stroke-width="3"/>`);
const boat=svg('<path d="M36 11v30H10Z" fill="#f8d298" stroke="#73576e" stroke-width="2"/><path d="M9 41h48L47 55H19Z" fill="#d08784" stroke="#73576e" stroke-width="2"/><path d="M37 14l13 7-13 2" fill="#ab94bf"/>');
const fishArt=svg('<path d="m48 31 12-11v25l-13-8q-19 20-39-3 18-22 40-3Z" fill="#f5ba6d" stroke="#745b70" stroke-width="2"/><circle cx="19" cy="33" r="3" fill="#514050"/>');
const palette=svg('<path d="M10 35q1-25 30-24 26 3 19 28-2 8-12 6-8-2-7 5-3 10-18 4-11-5-12-19Z" fill="#f2d4a9" stroke="#7b6271" stroke-width="2"/><circle cx="21" cy="32" r="5" fill="#c57782"/><circle cx="29" cy="20" r="5" fill="#e6b862"/><circle cx="43" cy="21" r="5" fill="#80a6ca"/>');
const block=svg('<path d="M11 12h42v42H11Z" fill="#e7c197" stroke="#765d76" stroke-width="3"/><path d="m22 44 10-23 10 23m-15-7h10" stroke="#765d76" stroke-width="3" fill="none"/>');
export const discoveryBadges={monkey:monkeyArt,cookies:jarArt(4),letters:block,paint:palette,rescue:boat};
export const discoveryTutorials={
  monkey:['Tengok pinggan Momo. Pilih buah yang sama, kemudian hulurkan pinggan. Pada tahap lanjut, semak juga buah masak atau muda.',''],
  cookies:['Tekan balang untuk masukkan biskut. Gunakan Keluarkan kalau terlebih. Bila semua dah cukup, semak balang.',''],
  letters:['Lihat kad huruf. Tekan huruf dalam petak mengikut turutan pada kad.',''],
  paint:['','Choose a paint colour, then tap a patch. Later levels let you put two primary colours into the cup. Clear the cup to start a different mix.'],
  rescue:['','Use the arrow buttons to steer along the channel. Rescue the fish before docking. If a sandbank blocks your way, raise the tide.']
};
export function discoveryProgress(r){
  const s=r.board;
  if(r.kind==='monkey') return [s.served,r.orders.length];
  if(r.kind==='cookies') return [s.counts.filter((n,i)=>n===r.jars[i]).length,r.jars.length];
  if(r.kind==='letters') return [s.selected.length,r.word.length];
  if(r.kind==='paint') return [s.canvas.filter((n,i)=>n===r.pattern[i]).length,r.pattern.length];
  return [s.saved.length,r.fish.length];
}
function monkey(r,a){
  const s=r.board,order=r.orders[s.served];
  return `<div class="feeding-order">${monkeyArt}<span>${fruitArt(order.fruit,order.ripe)}${fruit[order.fruit]}${order.ripe===null?'':order.ripe?' masak':' muda'}</span></div>
    <div class="row discovery-row">${r.baskets.map((b,i)=>btn(a,'fruit',i,fruitArt(b.fruit,b.ripe)+fruit[b.fruit]+(r.band>=3?(b.ripe?' masak':' muda'):''),`class="fruit-crate" aria-pressed="${s.picked===i}" data-hint="${b.fruit===order.fruit&&(order.ripe===null||order.ripe===b.ripe)}"`)).join('')}</div>
    ${btn(a,'serve',0,'Beri kepada Momo','class="accent"')}`;
}
function cookies(r,a){
  const s=r.board,remaining=r.available-s.counts.reduce((sum,n)=>sum+n,0);
  return `<span class="biscuit-tray">Biskut atas dulang: ${remaining}</span>
    <div class="row discovery-row">${r.jars.map((target,i)=>`<section class="biscuit-jar">${btn(a,'add',i,jarArt(s.counts[i])+`Balang ${i+1}: ${s.counts[i]} / ${target}`,`data-hint="${s.counts[i]<target}"`)}
    ${btn(a,'remove',i,'Keluarkan',`aria-label="Keluarkan biskut dari balang ${i+1}" data-hint="${s.counts[i]>target}" ${s.counts[i]?'':'disabled'}`)}</section>`).join('')}</div>
    ${btn(a,'review',0,'Semak balang','class="accent"')}`;
}
function alphabet(r,a){
  const s=r.board;
  return `<div class="alphabet-target">${[...r.word].map((letter,i)=>`<span data-target="${i===s.selected.length}">${letter}</span>`).join('')}</div>
    <div class="alphabet-grid" style="--letters-size:${r.size}">${r.grid.map((letter,i)=>btn(a,'letter',i,letter,`class="letter-tile" data-hint="${i===r.path[s.selected.length]}" ${s.selected.includes(i)?'disabled':''}`)).join('')}</div>`;
}
const paintColors=['#d46470','#edc16a','#78a9d2','#e39a64','#86b383','#ab8aba'];
function patch(color,i,tag='span'){
  return `<${tag} class="paint-patch" style="--paint:${color===null?'#ffecd6':paintColors[color]}"${color===null?'':` aria-label="${paints[color]} patch ${i+1}"`}>${i+1}</${tag}>`;
}
function paint(r,a){
  const s=r.board,color=activePaint(s);
  return `<div class="paint-reference" aria-label="Reference colours">${r.pattern.map((c,i)=>patch(c,i)).join('')}</div>
    <div class="paint-canvas">${s.canvas.map((c,i)=>btn(a,'brush',i,patch(c,i),`aria-label="Paint patch ${i+1}${c===null?'':`, ${paints[c]}`}" data-hint="${c!==r.pattern[i]&&color===r.pattern[i]}"`)).join('')}</div>
    <div class="row discovery-row">${paintColors.slice(0,3).map((c,i)=>btn(a,'colour',i,paints[i],`class="paint-pot" style="--paint:${c}" aria-pressed="${r.blend?s.mixed.includes(i):s.pigment===i}"`)).join('')}
    ${r.blend?btn(a,'clear',0,'Empty cup'):''}</div>
    <span class="biscuit-tray">Brush: ${color===null?'empty':paints[color]}</span>
    ${btn(a,'review',0,'Check picture','class="accent"')}`;
}
function rescue(r,a){
  const s=r.board;
  const directions=['Up','Right','Down','Left'];
  const glyph=['↑','→','↓','←'];
  return `<div class="reef-grid" style="--reef-width:${r.width}">${Array.from({length:r.width*r.height},(_,i)=>{
    const wall=i>=r.width&&r.walls.some(([x,y])=>y===i&&x===i-r.width);
    const contents=i===s.pos?boat:r.fish.includes(i)&&!s.saved.includes(i)?fishArt:i===r.exit?'Dock':r.rocks.includes(i)?'Reef':r.shallow.includes(i)&&!s.high?'Sand':'';
    return `<span class="reef-cell ${wall?'reef-wall':''} ${r.rocks.includes(i)?'reef-rock':''} ${r.shallow.includes(i)&&!s.high?'reef-sand':''}"${i===s.pos?' aria-label="Boat position"':''}>${contents}</span>`;
  }).join('')}</div><div class="row discovery-row">${directions.map((dir,i)=>{
    const next=rescueNext(r,s.pos,i);
    return btn(a,'sail',i,glyph[i],`aria-label="Sail ${dir.toLowerCase()}" data-hint="${next===r.path[r.path.indexOf(s.pos)+1]}"`);
  }).join('')}${r.band>=2?btn(a,'tide',0,s.high?'Lower tide':'Raise tide',`aria-pressed="${s.high}"`):''}</div>`;
}
export const discoveryViews={monkey,cookies,letters:alphabet,paint,rescue};
