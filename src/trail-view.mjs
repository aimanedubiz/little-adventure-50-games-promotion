import { colorNames, shapeNames } from './trails.mjs';
const svg=markup=>`<svg aria-hidden="true" viewBox="0 0 64 64">${markup}</svg>`;
const btn=(a,k,i,label,attrs='')=>a(label,'board',`${k}-${i}`,attrs);
const colors=['#d77b88','#81afd0','#efc66d','#89b592','#bb9acb'];
const shapes=['<circle cx="32" cy="22" r="10"/>','<path d="m32 11 11 20H21Z"/>','<rect x="22" y="12" width="20" height="20" rx="2"/>'];
const wagon=(id,shape)=>svg(`<path d="M11 29h42v20H11z" fill="${colors[id]}" stroke="#634c70" stroke-width="2"/><circle cx="21" cy="52" r="6" fill="#755a79"/><circle cx="43" cy="52" r="6" fill="#755a79"/><g fill="${colors[id]}" stroke="#654c70" stroke-width="2">${shapes[shape]}</g>`);
const stack=svg('<path d="M9 47h46v12H9z" fill="#d68c90"/><path d="M15 31h34v16H15z" fill="#92b6ce"/><path d="M22 17h20v14H22z" fill="#efc673"/><path d="m32 4 15 13H17z" fill="#a68dc1"/>');
const bunny=svg('<path d="M22 28Q12 7 21 5q7-1 9 20 3-22 10-19 7 3-1 23 12 8 11 18-1 12-19 12T13 47q-1-10 9-19Z" fill="#ecd5cf" stroke="#795c78" stroke-width="2"/><path d="M17 42q6 2 9 0m10 0q6 2 9 0m-18 7q5 4 10 0" stroke="#795c78" stroke-width="2" fill="none"/>');
const monster=svg('<path d="M12 49q-8-25 12-30l-4-10 11 5 10-6-2 12q17 5 11 29-4 11-18 11T12 49Z" fill="#92b8a0" stroke="#5c5876" stroke-width="2"/><circle cx="23" cy="32" r="4" fill="#604b69"/><circle cx="40" cy="32" r="4" fill="#604b69"/><path d="M21 45q11 13 22 0Z" fill="#6c4b65"/><path d="m23 46 5 5 2-5m5 0 2 5 3-5" fill="#fff0d9"/>');
const butterfly=(tone=0)=>svg(`<g fill="${colors[tone]}" stroke="#765b83" stroke-width="2"><path d="M30 31Q10 8 4 22q-4 11 16 18-13 5-8 15 8 9 20-13"/><path d="M34 31Q54 8 60 22q4 11-16 18 13 5 8 15-8 9-20-13"/><path d="M28 35q-1-8 4-8t4 8v13q0 6-4 6t-4-6Z"/></g>`);
export const trailBadges={colourtrain:wagon(0,0),tower:stack,rabbit:bunny,monster,butterfly:butterfly()};
export const trailTutorials={
  colourtrain:['Tengok warna atau bentuk muatan. Tekan stesen yang menerima tanda tersebut.',''],
  tower:['Tekan blok untuk menyusun menara dari bawah. Semak garis tinggi, kemudian tekan Semak menara.',''],
  rabbit:['Pilih jarak lompatan. Arnab perlu mendarat di rumput dan mengutip semua lobak. Undur jika terlepas petak.',''],
  monster:['','Use the snack cards to adjust the bowl. Serve only when its number matches the target.'],
  butterfly:['','Read the letter on the butterfly. Choose the matching letter on a flower, including lowercase in later levels.']
};
export function trailProgress(r){
  const s=r.board;
  if(r.kind==='colourtrain') return [s.index,r.goods.length];
  if(r.kind==='tower') return [s.blocks.reduce((n,h)=>n+h,0),r.total];
  if(r.kind==='rabbit') return [s.carrots.length,r.carrots.length];
  if(r.kind==='monster') return [s.count,r.target];
  return [s.index,r.targets.length];
}
function colourtrain(r,a){
  const s=r.board,g=r.goods[s.index];
  const text=r.band<2?colorNames[g.id]:r.band===2?shapeNames[g.shape]:`${colorNames[g.id]} · ${shapeNames[g.shape]}`;
  return `<div class="trail-order">${wagon(g.id,g.shape)}<strong>Gerabak ${s.index+1}: ${text}</strong></div><div class="row trail-row">
    ${r.stations.map((values,i)=>btn(a,'send',i,`<b>Stesen ${i+1}</b>${values.map(value=>`<span>${r.band<2?colorNames[value]:r.band===2?shapeNames[value]:colorNames[Math.floor(value/3)]+' · '+shapeNames[value%3]}</span>`).join('')||'<span>Tiada muatan</span>'}`,`class="train-station" data-hint="${g.dock===i}"`)).join('')}</div>`;
}
function block(h,i,base){
  return `<span class="tower-block" style="--block-height:${h};--block-color:${colors[(i+base)%colors.length]}">${h}</span>`;
}
function tower(r,a){
  const s=r.board;
  return `<div class="tower-comparison"><div class="tower-column"><strong>Sasaran: ${r.total}</strong><div class="tower-rack">${r.strict?r.desired.map((h,i)=>block(h,i,r.shade)).join(''):`<span class="tower-marker" style="--goal:${r.total}">Garis sasaran</span>`}</div></div>
    <div class="tower-column"><strong>Menara saya</strong><div class="tower-rack">${s.blocks.map((h,i)=>block(h,i,r.shade)).join('')}</div></div></div>
    <div class="row trail-row">${r.trays.map((h,i)=>btn(a,'add',i,`Blok ${h}`,`data-hint="${h===r.desired[s.blocks.length]}"`)).join('')}</div>
    <div class="row trail-row">${btn(a,'clear',0,'Kosongkan')}${btn(a,'check',0,'Semak menara','class="accent"')}</div>`;
}
function rabbit(r,a){
  const s=r.board,next=r.path.find(n=>n>s.pos);
  return `<div class="rabbit-track">${r.signed.map((kind,i)=>`<span class="rabbit-cell ${kind}" aria-label="Petak ${i}${i===s.pos?', arnab di sini':''}">
    ${i===s.pos?bunny:kind==='stone'?'◆':kind==='carrot'&&!s.carrots.includes(i)?'Lobak':kind==='home'?'Rumah':''}<small>${i}</small></span>`).join('')}</div>
    ${r.cap!==null?`<p class="prompt">Lompatan: ${s.moves} / ${r.cap}</p>`:''}
    <div class="row trail-row">${Array.from({length:r.maxJump},(_,i)=>btn(a,'hop',i+1,`Lompat ${i+1}`,`data-hint="${i+1===next-s.pos}"`)).join('')}${btn(a,'undo',0,'Undur',s.history.length?'':'disabled')}</div>`;
}
function monsterView(r,a){
  const s=r.board;
  return `<div class="trail-order">${monster}<strong>Snacks: ${s.count} / ${r.target}</strong>${r.limit!==null?`<span>Moves: ${s.moves} / ${r.limit}</span>`:''}</div>
    <div class="snack-tray" aria-label="${s.count} snacks">${'<i></i>'.repeat(s.count)}</div>
    <div class="row trail-row">${r.changes.map((value,i)=>btn(a,'feed',i,`${value>0?'+':''}${value}`,`data-hint="${s.count+value===r.target}"`)).join('')}</div>
    <div class="row trail-row">${btn(a,'clear',0,'Reset bowl')}${btn(a,'serve',0,'Serve snacks','class="accent"')}</div>`;
}
function butterflyView(r,a){
  const s=r.board,target=r.targets[s.index];
  const printed=target.lower?target.letter.toLowerCase():target.letter;
  return `<div class="trail-order">${butterfly(s.index%5)}<strong class="letter-wing">${printed}</strong></div>
    <div class="row trail-row">${r.choices.map((letter,i)=>btn(a,'land',i,target.lower?letter: r.band===4?letter.toLowerCase():letter,
      `class="letter-flower" data-hint="${letter===target.letter}"`)).join('')}</div>`;
}
export const trailViews={colourtrain,tower,rabbit,monster:monsterView,butterfly:butterflyView};
