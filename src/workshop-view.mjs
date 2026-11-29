import { adjacent, orderPrice, products, puzzleHint, rocketTotal } from './workshop.mjs';
const btn=(act,verb,id,content,attrs='')=>act(content,'board',`${verb}-${id}`,attrs);
const svg=content=>`<svg aria-hidden="true" viewBox="0 0 64 64">${content}</svg>`;
const apple=(green=false)=>svg(`<ellipse cx="32" cy="55" rx="17" ry="5" fill="#4b203a" opacity=".24"/><path d="M32 22C14 8 6 27 14 44q7 15 18 7 11 8 18-7c8-17 0-36-18-22Z" fill="${green?'#9cba67':'#d66d76'}" stroke="#774d58" stroke-width="2"/><path d="M31 25V13l5-4M32 19q7-13 20-8-5 13-20 8Z" fill="#8db47b" stroke="#625d49" stroke-width="2"/><path d="M18 29q4-9 10-7" stroke="#fff" stroke-width="3" opacity=".5" fill="none"/>`);
const basket=svg('<path d="M10 28h44l-6 28H16z" fill="#e3ac71" stroke="#8b5e58" stroke-width="3"/><path d="M20 28q0-27 12-27t12 27M13 36h38m-36 8h34m-30 8h26" fill="none" stroke="#9a6b59" stroke-width="2.6"/>');
const leaf=svg('<path d="M10 46Q5 12 54 12 60 45 22 50z" fill="#91b574" stroke="#5b7255" stroke-width="2"/><path d="M9 55Q25 33 49 18" fill="none" stroke="#5b7255" stroke-width="2"/>');
const prop=[
 '<path d="M10 49V23q2-14 22-13 20-1 22 13v26Z" fill="#d8a577"/><path d="M17 23h29v25H17Z" fill="#f8ddad"/>',
 '<path d="M17 52V16l13-9h13l6 10v35Z" fill="#90c6c9"/><path d="M20 33h26v11H20Z" fill="#fff0cf"/>',
 '<path d="M13 43q-12-32 19-22 31-10 19 22-9 18-19 10-10 8-19-10Z" fill="#d98388"/><path d="M32 23Q28 13 40 9" fill="none"/>',
 '<path d="M11 44q32 12 41-28l7 4Q50 58 20 55Z" fill="#ebc362"/>',
 '<path d="M14 19h36l4 31q-10 11-22 10-13 1-22-10Z" fill="#e8d5a9"/><path d="M19 15h26" fill="none"/>',
 '<path d="M12 44q0-18 11-24 11 6 11 24 0 13-11 13-11 0-11-13Zm23 0q0-18 10-24 10 6 10 24 0 13-10 13-10 0-10-13Z" fill="#f1d7bf"/>'
];
const groceries=n=>svg(`<ellipse cx="32" cy="54" rx="24" ry="6" fill="#75596e" opacity=".19"/><g stroke="#765771" stroke-width="2" stroke-linejoin="round">${prop[n]}</g>`);
const rocket=svg('<path d="m20 42-8 13 15-4m17-9 8 13-15-4" fill="#e18b94" stroke="#604c72" stroke-width="2"/><path d="M22 44c-4-13 0-28 10-37C42 16 46 31 42 44l-5 8H27z" fill="#dae1df" stroke="#604c72" stroke-width="2.5"/><circle cx="32" cy="27" r="6" fill="#77b9ca" stroke="#604c72" stroke-width="2"/><path d="M28 53q-3 8 4 10 7-2 4-10" fill="#f3bb69"/>');
const book=svg('<path d="M6 14q16-3 26 5 10-8 26-5v33q-16-3-26 5-10-8-26-5Z" fill="#ffe4ab" stroke="#8b5e73" stroke-width="2.5"/><path d="M32 19v33M12 24q9-1 15 3m-15 4q9-1 15 3m10-7q6-4 15-3m-15 10q6-4 15-3" fill="none" stroke="#bb8a77" stroke-width="2"/>');
const landscape='<path fill="#c2dbe1" d="M0 0h300v300H0z"/><circle cx="225" cy="66" r="37" fill="#f3bd6b"/><path fill="#9f9abb" d="m0 175 93-105 64 67 40-41 103 81v123H0z"/><path fill="#91b492" d="M0 172q80-31 160 27 67 40 140-5v106H0z"/><path fill="#6b8fa4" d="M300 212q-83 46-139 29Q94 222 0 266v34h300z"/><path fill="#ead7ad" d="M0 288q105-55 163-40 55 15 137-17v9q-85 36-136 20Q105 245 4 300H0Z"/><path fill="#c97773" d="m53 169 26-20 26 20v28H53z"/><path fill="#f6d49f" d="M58 172h42v25H58Z"/><path fill="#855d72" d="M75 179h10v18H75Z"/><path fill="#527c7b" d="M119 206v-42l-23 33h17v9zm142-8v-48l-25 35h20v13z"/>';
const mosaic=(size,tile)=>{
  const step=300/size,index=tile-1;
  return `<svg aria-hidden="true" viewBox="${(index%size)*step} ${Math.floor(index/size)*step} ${step} ${step}">${landscape}</svg>`;
};
export const workshopBadges={apples:apple(),shop:basket,story:book,rocket,puzzle:mosaic(1,1)};
export const workshopTutorials={
  apples:['Letak bakul di tempat epal akan jatuh. Kalau ada angin, ikut anak panah dan kira berapa lorong epal bergerak.',''],
  shop:['Tengok senarai, kemudian pilih barang dari rak. Pada tahap yang ada tanda harga, pilih wang sebelum tekan Bayar.',''],
  story:['Baca kad dan pilih satu demi satu, bermula dengan apa yang berlaku dulu. Sesetengah tahap dah ada satu kad di tempat yang betul.',''],
  rocket:['','Tap a fuel cell to load it. Tap it again to take it out. Match the launch number without filling too many slots.'],
  puzzle:['','Tap a tile beside the empty space to slide it. Undo takes back your last move. The completed picture has one empty corner.']
};
export function workshopProgress(r){
  const s=r.board;
  if(r.kind==='apples') return [s.wave,r.waves.length];
  if(r.kind==='shop') return [s.order,r.orders.length];
  if(r.kind==='story') return [s.order.length+(r.middle>=0?1:0),r.sentences.length];
  if(r.kind==='rocket') return [rocketTotal(r,s),r.target];
  return [s.tiles.filter((n,i)=>n===(i+1)%s.tiles.length).length,s.tiles.length];
}
function apples(r,act){
  const s=r.board,wave=r.waves[s.wave];
  const winds=wave.delta?`${wave.delta>0?'→':'←'} ${Math.abs(wave.delta)} lorong`:'Jatuh lurus';
  return `<div class="apple-board" style="--orchard-cols:${r.lanes}">
    ${Array.from({length:r.lanes},(_,i)=>`<div class="apple-lane"><span class="apple-drop">${i===wave.start?apple(wave.colour===1):i===wave.decoy?leaf:''}</span>
    ${btn(act,'lane',i,s.lane===i?basket:`${i+1}`,`class="apple-basket" aria-label="Lorong ${i+1}" aria-pressed="${s.lane===i}" data-hint="${i===wave.goal}"`)}</div>`).join('')}</div>
    <div class="row workshop-row"><span class="wind-mark">${winds}</span>${r.band>=3?`<span class="wind-mark">Pesanan: ${wave.colour?'hijau':'merah'}</span>${[0,1].map(n=>btn(act,'colour',n,n?'Hijau':'Merah',`aria-pressed="${s.colour===n}" data-hint="${wave.colour===n}"`)).join('')}`:''}
    ${btn(act,'catch',0,'Tangkap','class="accent"')}</div>`;
}
function shop(r,act){
  const s=r.board,order=r.orders[s.order];
  const needed=order.find(id=>s.basket.filter(n=>n===id).length<order.filter(n=>n===id).length);
  const price=orderPrice(r,s.order);
  return `<div class="shop-list"><strong>Pesanan</strong>${order.map(id=>`<span>${groceries(id)}${products[id]}</span>`).join('')}</div>
    <div class="row workshop-row">${products.map((product,i)=>btn(act,'item',i,`${groceries(i)}${product}${r.band>0?` · RM${r.prices[i]}`:''}`,`class="shop-item" data-hint="${needed===i}"`)).join('')}</div>
    ${r.band>0?`<div class="shop-till"><label>Bayaran: RM${s.paid}${r.band<3?` / RM${price}`:''}</label>
    ${r.denoms.map(n=>btn(act,'coin',n,'RM'+n,`data-hint="${needed===undefined&&n===1&&s.paid<price}"`)).join('')}${btn(act,'resetpay',0,'Ambil balik wang')}</div>`:''}
    ${btn(act,'checkout',0,'Bayar',`class="accent" data-hint="${needed===undefined&&(r.band===0||s.paid===price)}"`)}`;
}
function story(r,act){
  const s=r.board;
  const printed=r.sentences.map((line,i)=>i===r.middle||s.order.includes(i)?line:'');
  const next=printed.indexOf('');
  return `<section class="story-pages"><strong>${r.title}</strong><ol>${printed.map((line,i)=>`<li data-next="${i===next}">${line||'…'}</li>`).join('')}</ol></section>
    <div class="story-cards">${r.cards.filter(i=>i!==r.middle&&!s.order.includes(i)).map(i=>btn(act,'place',i,r.sentences[i],`class="story-card" data-hint="${i===next}"`)).join('')}</div>`;
}
function fuel(r,act){
  const s=r.board,total=rocketTotal(r,s);
  const delta=r.target-total;
  return `<div class="rocket-panel">${rocket}<div><strong>Fuel ${total} / ${r.target}</strong><meter min="0" max="${r.target}" value="${Math.min(total,r.target)}"></meter></div><span>Slots ${s.cells.length} / ${r.maxCells}</span></div>
    <div class="row workshop-row">${r.values.map((n,i)=>btn(act,'fuel',i,`<span>${n}</span>`,`aria-label="Fuel cell ${i+1}, value ${n}" class="fuel-cell" aria-pressed="${s.cells.includes(i)}" data-hint="${s.cells.includes(i)?delta<0:delta>0&&n<=delta}"`)).join('')}</div>
    ${btn(act,'launch',0,'Launch',`class="accent" data-hint="${delta===0}"`)}`;
}
function puzzle(r,act){
  const s=r.board;
  const hint=puzzleHint(r,s);
  return `<div class="puzzle-case">${r.preview?`<div class="puzzle-reference">${mosaic(1,1)}<small>Picture guide</small></div>`:''}
    <div class="puzzle-grid" style="--puzzle-size:${r.size}">${s.tiles.map((tile,i)=>tile?btn(act,'slide',i,mosaic(r.size,tile)+(r.numbered?`<span>${tile}</span>`:''),`class="puzzle-tile" aria-label="Tile ${tile}, row ${Math.floor(i/r.size)+1}, column ${i%r.size+1}" data-hint="${hint===i&&adjacent(r.size,s.empty).includes(i)}"`):'<span class="puzzle-empty" aria-label="Empty space"></span>').join('')}</div></div>
    ${btn(act,'undo',0,'Undo',s.history.length?'':'disabled')}`;
}
export const workshopRenderers={apples,shop,story,rocket:fuel,puzzle};
