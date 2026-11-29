import { shapeNames, paperColors, fruitNames } from './finale.mjs';
const svg=markup=>`<svg aria-hidden="true" viewBox="0 0 64 64">${markup}</svg>`;
const btn=(a,k,i,label,attrs='')=>a(label,'board',`${k}-${i}`,attrs);
const colors=['#dc8899','#85aec9','#f0c66d','#96bfa5'];
const shapes=['<circle cx="32" cy="31" r="22"/>','<path d="m32 8 22 44H10Z"/>','<rect x="12" y="11" width="40" height="40" rx="5"/>','<path d="m32 6 24 25-24 25L8 31Z"/>'];
const tile=(shape,color)=>svg(`<g fill="${colors[color]}" stroke="#7d6181" stroke-width="2">${shapes[shape]}</g>`);
const bubble=svg('<circle cx="32" cy="31" r="23" fill="#b0dbd9" stroke="#709ba9" stroke-width="2"/><path d="M15 26q4-11 15-13" fill="none" stroke="#eff8de" stroke-width="5" stroke-linecap="round"/>');
const fruit=svg('<path d="M6 28h52q-5 31-26 31T6 28Z" fill="#e89491" stroke="#81a58b" stroke-width="5"/><path d="m16 33 4 4m10-3 3 5m10-6 3 4" stroke="#87617a" stroke-width="3"/>');
const pencil=svg('<path d="m13 48 27-35 13 9-27 35-16 4Z" fill="#e5b57e" stroke="#7d5b7a" stroke-width="2"/><path d="m13 48 13 9-16 4Z" fill="#a3728c"/><path d="m39 14 8-9 12 9-7 9Z" fill="#d997a5"/>');
const star=svg('<path d="m32 6 8 17 19 3-14 14 3 19-16-9-16 9 3-19L5 26l19-3Z" fill="#f2ca70" stroke="#a77a86" stroke-width="2"/>');
const rock=svg('<path d="M7 42 13 20 31 12 49 21 58 45 40 53 17 49Z" fill="#a9a5b6" stroke="#706780" stroke-width="2"/>');
const basket=svg('<path d="M10 22h44l-7 32H17Z" fill="#eab78a" stroke="#8e6680" stroke-width="2"/><path d="M18 29h28m-25 9h22m-18 9h14" stroke="#a27284" stroke-width="2"/>');
export const finaleBadges={odd:tile(3,2),bubbles:bubble,fruitcut:fruit,trace:pencil,stars:star};
export const finaleTutorials={
 odd:['','Look at the rule first. Compare only that property and choose the tile that differs.'],
 bubbles:['','Read the number strip. Pop the required bubbles in order and leave all other numbers alone.'],
 fruitcut:['','Choose the spaces between units for your cuts. Each share must contain the same number of units.'],
 trace:['','Drag from the current dot through the numbered dots. You can also tap dots one at a time.'],
 stars:['','Move at most one lane per turn, then catch. Avoid rocks and use Undo if you miss a turn.']
};
export function finaleProgress(r){
  const s=r.board;
  if(r.kind==='odd') return [s.index,r.rounds.length];
  if(r.kind==='bubbles') return [s.popped.length,r.pattern.length];
  if(r.kind==='fruitcut') return [s.cuts.length,r.targets.length];
  if(r.kind==='trace') return [s.index,r.points.length];
  return [s.score,r.required];
}
function odd(r,a){
  const x=r.rounds[r.board.index];
  return `<p class="prompt">Compare: ${x.property==='color'?'Colour':x.property==='shape'?'Shape':'Number of dots'}</p>
  <div class="row finale-row">${x.items.map((p,i)=>btn(a,'pick',i,tile(p.shape,p.color)+`<span class="odd-dots" aria-hidden="true">${'•'.repeat(p.dots)}</span>`,
    `class="odd-tile" aria-label="${paperColors[p.color]} ${shapeNames[p.shape]}, ${p.dots} dots" data-hint="${i===x.answer}"`)).join('')}</div>`;
}
function bubbles(r,a){
  const s=r.board;
  return `<div class="final-strip">${r.strip.map((number,i)=>`<b data-active="${r.band<3?i===s.popped.length:r.pattern.includes(number)&&!s.popped.includes(number)}">${number}</b>`).join('')}</div><div class="row finale-row">
    ${r.values.map((n,i)=>btn(a,'pop',i,bubble+`<b>${s.popped.includes(n)?'✓':n}</b>`,
      `class="number-bubble" aria-label="Bubble ${n}" data-hint="${n===r.pattern[s.popped.length]}" ${s.popped.includes(n)?'disabled':''}`)).join('')}</div>`;
}
function fruitcut(r,a){
  const s=r.board;
  return `<p class="prompt">${fruitNames[r.fruit]} · ${r.pieces} equal shares</p>
  <div class="fruit-ruler fruit-${r.fruit}" style="--pieces:${r.width}">${Array.from({length:r.width},(_,i)=>`<span>${i+1}</span>`).join('')}
    ${Array.from({length:r.width-1},(_,i)=>btn(a,'cut',i+1,s.cuts.includes(i+1)?'│':'+',
      `class="fruit-cut" style="--cut:${(i+1)*100/r.width}%" aria-label="Cut after unit ${i+1}" aria-pressed="${s.cuts.includes(i+1)}" data-hint="${r.targets.includes(i+1)&&!s.cuts.includes(i+1)}"`)).join('')}</div>
  <div class="row finale-row">${btn(a,'clear',0,'Clear cuts')}${btn(a,'review',0,'Check shares','class="accent"')}</div>`;
}
function trace(r,a){
  const s=r.board;
  const joined=r.points.slice(0,s.index).map(p=>p.join(',')).join(' ');
  return `<div class="trace-surface" data-trace-surface>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline class="trace-guide" points="${r.points.map(p=>p.join(',')).join(' ')}"/><polyline class="trace-drawn" points="${joined}"/><polyline class="trace-preview" data-trace-preview/></svg>
    ${r.points.map(([x,y],i)=>btn(a,'point',i,i<s.index?'✓':i+1,`class="trace-point" style="--x:${x}%;--y:${y}%" aria-label="Dot ${i+1}" data-current="${i===s.index}" data-hint="${i===s.index}" ${i<s.index?'disabled':''}`)).join('')}</div>`;
}
function stars(r,a){
  const s=r.board,x=r.rounds[s.index];
  return `<p class="prompt">Turn ${s.index+1} / ${r.rounds.length} · Stars ${s.score} / ${r.required}${x.bonus?' · Gold star ×2':''}</p>
  <div class="star-lanes" style="--lanes:${r.width}">${Array.from({length:r.width},(_,i)=>btn(a,'lane',i,`<span>${i===x.lane?star:i===x.hazard?rock:'·'}</span><b>${i+1}</b><span>${i===s.lane?basket:''}</span>`,
    `class="star-lane" aria-label="Lane ${i+1}${i===x.lane?', star':i===x.hazard?', rock':''}${i===s.lane?', catcher':''}" aria-pressed="${i===s.lane}" data-hint="${i===x.lane}"`)).join('')}</div>
  <div class="row finale-row">${btn(a,'undo',0,'Undo',s.history.length?'':'disabled')}${btn(a,'catch',0,'Catch','class="accent"')}</div>`;
}
export const finaleViews={odd,bubbles,fruitcut,trace,stars};
