import { names, things, drivePoint } from './expedition.mjs';
const svg=s=>`<svg aria-hidden="true" viewBox="0 0 64 64">${s}</svg>`;
const btn=(a,key,value,label,attrs='')=>a(label,'board',`${key}-${value}`,attrs);
const palette=['#d68089','#84afc7','#e8bc6c','#94b786'];
const props=[
 '<path d="M32 21Q16 9 11 28q-3 15 10 24 5 4 11-2 6 6 11 2 13-9 10-24-5-19-21-7Z"/><path d="M32 22q-3-9 8-13" fill="none"/>',
 '<path d="M7 32q6-20 25-20t25 20Z"/><path d="M32 10v35q0 12 9 5" fill="none"/>',
 '<path d="M13 20h32v31H13Z"/><path d="M45 25h6q10 0 6 9-4 6-12 5" fill="none"/>',
 '<path d="M18 39q-1-25 14-25t14 25Z"/><ellipse cx="32" cy="43" rx="25" ry="6"/>',
 '<path d="M10 15q15-3 22 5 7-8 22-5v34q-15-3-22 5-7-8-22-5Z"/><path d="M32 20v31" fill="none"/>',
 '<path d="M13 43q10-8 10-21 0-9 9-9t9 9q0 13 10 21Z"/><circle cx="32" cy="47" r="4"/>',
 '<circle cx="32" cy="32" r="20"/><path d="M12 32h40M32 12q-23 20 0 40m0-40q23 20 0 40" fill="none"/>',
 '<path d="M11 47q0-25 41-32 4 38-31 38Z"/><path d="m13 50 35-29" fill="none"/>',
 '<path d="M14 45q31 8 37-28l8 4q0 34-38 34Z"/>',
 '<circle cx="32" cy="32" r="20"/><path d="M32 17v17l10 6" fill="none"/>',
 '<path d="M13 20h38v28H13Z"/><path d="m14 20 18 15 18-15" fill="none"/>'
];
function object(icon,tone){
  return icon===null?'':svg(`<ellipse cx="32" cy="55" rx="20" ry="4" fill="#574163" opacity=".13"/><g fill="${palette[tone]}" stroke="#755b73" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${props[icon]}</g>`);
}
const box=svg('<path d="m7 23 25-12 25 12v25L32 59 7 48Z" fill="#d8a275" stroke="#765772" stroke-width="2"/><path d="m7 23 25 10 25-10m-25 10v26" fill="none" stroke="#765772" stroke-width="2"/><path d="m22 17 25 12v8" fill="none" stroke="#ffe0aa" stroke-width="4"/>');
const ball=object(6,0);
const ship=svg('<path d="M10 42 29 12q3-4 6 0l19 30-14-4-8 14-8-14z" fill="#dcd7f0" stroke="#675385" stroke-width="2.5"/><circle cx="32" cy="27" r="5.5" fill="#8cb8d4" stroke="#675385" stroke-width="2"/><path d="M28 49l4 12 4-12" fill="#edbb74"/>');
const star=svg('<path d="m32 8 7 15 17 3-12 12 2 17-14-8-15 8 3-17L7 26l18-3Z" fill="#f0ca74" stroke="#8b6e7e" stroke-width="2"/>');
export const expeditionBadges={island:object(4,2),mystery:box,differences:object(3,0),basketball:ball,space:ship};
export const expeditionTutorials={
  island:['Baca kad atau petunjuk. Tekan perkataan atau suku kata dalam turutan yang betul, kemudian semak.',''],
  mystery:['Buka petunjuk satu demi satu. Pilih barang yang sepadan, kemudian tekan Semak kotak.',''],
  differences:['Bandingkan gambar kiri dan kanan. Tekan petak yang berbeza pada gambar kanan.',''],
  basketball:['','Choose a lane and power. Check the hoop distance, wind and bounce, then press Shoot.'],
  space:['','Use the arrows to pilot along the open route. Collect stars and fuel before docking. Undo reverses your last move.']
};
export function expeditionProgress(r){
  const s=r.board;
  if(r.kind==='island') return [s.index,r.words.length];
  if(r.kind==='mystery') return [s.revealed,r.clues.length];
  if(r.kind==='differences') return [s.marked.length,r.spots.length];
  if(r.kind==='basketball') return [s.round,r.rounds.length];
  return [s.stars.length,r.stars.length];
}
function island(r,a){
  const s=r.board,w=r.words[s.index];
  return `<p class="prompt">${r.band<2?w.word:w.clue}</p>
    <div class="word-build">${w.pieces.map((_,i)=>`<span>${s.line[i]??'…'}</span>`).join('')}</div>
    <div class="row expedition-row">${w.options.map((piece,i)=>btn(a,'pick',i,piece,`data-hint="${piece===w.pieces[s.line.length]}" ${s.line.length===w.pieces.length?'disabled':''}`)).join('')}</div>
    <div class="row expedition-row">${btn(a,'clear',0,'Kosongkan')}${btn(a,'review',0,'Semak perkataan','class="accent"')}</div>`;
}
const mysteryIcons=[0,6,4,3,8,1,9,10];
const mysteryTones=[0,1,0,1,2,0,2,2];
const clueLabels={shape:'Bentuk',colour:'Warna',use:'Kegunaan',material:'Bahan'};
function mystery(r,a){
  const s=r.board;
  return `<div class="mystery-clues">${box}${r.clues.slice(0,s.revealed).map(c=>`<span><strong>${clueLabels[c.k]}</strong>: ${c.value}</span>`).join('')}
    ${btn(a,'reveal',0,'Buka petunjuk',s.revealed===r.clues.length?'disabled':'')}</div>
    <div class="row expedition-row">${r.options.map(i=>btn(a,'choose',i,object(mysteryIcons[i],mysteryTones[i])+things[i].name,
      `class="compare-prop" aria-pressed="${s.selected===i}" data-hint="${i===r.target}"`)).join('')}</div>
    ${btn(a,'guess',0,'Semak kotak','class="accent"')}`;
}
const colourNames=['merah','biru','kuning','hijau'];
function describe(piece){return piece.icon===null?'Ruang kosong':`${names[piece.icon]} ${colourNames[piece.tone]}`;}
function differences(r,a){
  const s=r.board;
  return `<div class="compare-boards"><div class="compare-side"><strong>Gambar kiri</strong>
    <div class="compare-grid">${r.left.map((p,i)=>`<span class="compare-cell" role="img" aria-label="Petak ${i+1}: ${describe(p)}">${object(p.icon,p.tone)}</span>`).join('')}</div></div>
    <div class="compare-side"><strong>Gambar kanan</strong><div class="compare-grid">${r.right.map((p,i)=>btn(a,'mark',i,object(p.icon,p.tone),
      `class="compare-cell" aria-label="Petak ${i+1}: ${describe(p)}" aria-pressed="${s.marked.includes(i)}" data-hint="${r.spots.includes(i)&&!s.marked.includes(i)}"`)).join('')}</div></div></div>`;
}
const signed=n=>n>0?`+${n}`:String(n);
function basketball(r,a){
  const s=r.board,round=r.rounds[s.round];
  return `<div class="court-board">${Array.from({length:5},(_,i)=>btn(a,'aim',i,
    `<span class="court-hoop">${i===round.hoop?'▱':'·'}</span><span>${i+1}</span>${i===s.aim?ball:''}`,
    `class="court-lane" aria-label="Lane ${i+1}${i===round.hoop?', hoop':''}" aria-pressed="${i===s.aim}" data-hint="${i===round.hoop-round.wind}"`)).join('')}</div>
    <p class="prompt">Distance: ${round.depth}${r.band>=2?` · Wind: ${signed(round.wind)}`:''}${r.band>=3?` · Bounce: ${signed(round.slope)}`:''}</p>
    <div class="row expedition-row">${[1,2,3].map(i=>btn(a,'power',i,`Power ${i}`,`aria-pressed="${s.power===i}" data-hint="${i===round.depth-round.slope}"`)).join('')}${btn(a,'shoot',0,'Shoot','class="accent"')}</div>`;
}
function space(r,a){
  const s=r.board,next=r.path[r.path.indexOf(s.pos)+1];
  return `<div class="space-grid" style="--space-cols:${r.width}">${Array.from({length:r.width*r.height},(_,i)=>{
    const barrier=r.gaps.some(([,b])=>b===i);
    const content=i===s.pos?ship:r.stars.includes(i)&&!s.stars.includes(i)?star:r.charges.includes(i)&&!s.used.includes(i)?'Fuel':i===r.exit?'Dock':!r.path.includes(i)?'✦':'·';
    return `<span class="space-cell ${barrier?'space-wall':''}"${i===s.pos?' aria-label="Ship position"':''}>${content}</span>`;
  }).join('')}</div><p class="prompt">Fuel: ${s.fuel} · Stars: ${s.stars.length} / ${r.stars.length}</p>
    <div class="row expedition-row">${['↑','→','↓','←'].map((symbol,i)=>btn(a,'fly',i,symbol,`aria-label="Fly ${['up','right','down','left'][i]}" data-hint="${next===drivePoint(r,s.pos,i)}"`)).join('')}${btn(a,'undo',0,'Undo',s.history.length?'':'disabled')}</div>`;
}
export const expeditionViews={island,mystery,differences,basketball,space};
