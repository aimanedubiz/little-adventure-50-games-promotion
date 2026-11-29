import { finaleGames } from './finale.mjs';
import { finaleBadges, finaleProgress, finaleTutorials, finaleViews } from './finale-view.mjs';
import { wordGames } from './words.mjs';
import { wordBadges, wordProgress, wordTutorials, wordViews } from './word-view.mjs';
import { trails } from './trails.mjs';
import { trailBadges, trailProgress, trailTutorials, trailViews } from './trail-view.mjs';
import { expeditions } from './expedition.mjs';
import { expeditionBadges, expeditionProgress, expeditionTutorials, expeditionViews } from './expedition-view.mjs';
import { discovery } from './discovery.mjs';
import { discoveryBadges, discoveryProgress, discoveryTutorials, discoveryViews } from './discovery-view.mjs';
import { workshops } from './workshop.mjs';
import { workshopBadges, workshopProgress, workshopRenderers, workshopTutorials } from './workshop-view.mjs';
import { activities } from './activities.mjs';
import { activityBadge, activityProgress, activityRenderers, activityTutorials } from './activity-view.mjs';
import { playgrounds } from './playgrounds.mjs';
import { playgroundBadge, playgroundProgress, playgroundRenderers, playgroundTutorials } from './playground-view.mjs';
import { mazeHint, neighbours } from './boards.mjs';
import { colors } from './art.mjs';

export const boardTutorials={
  ...playgroundTutorials,
  ...activityTutorials,
  ...workshopTutorials,
  ...discoveryTutorials,
  ...expeditionTutorials,
  ...trailTutorials,
  ...wordTutorials,
  ...finaleTutorials,
  shapes:['Pilih kepingan yang sama bentuk dengan lubang. Pusing atau terbalikkan kalau perlu. Bila dah sepadan, tekan Masukkan.',''],
  pattern:['Tengok bentuk yang berulang. Isi petak yang berbingkai tebal dulu. Pilih bentuk daripada dulang di bawah.',''],
  pizza:['','Tap a numbered slice to pick it up, or tap it again to put it back. Use Serve plate to check the order.'],
  maze:['','Tap a neighbouring cell or use the arrow keys. Walk through open paths. Collect the required keys before reaching the lantern.'],
  lock:['','Tap a dial to turn it. Use the clues. Later, follow the order of colours on the ribbon. Press Open chest when all dials are set.']
};

const forms=[
  'M-24-24H24V-7H-4V23H-24Z',
  'M-24-20H24V-5H9V25H-9V-5H-24Z',
  'M-24-22H5V-7H23V9H9V23H-24Z',
  'M-25-13H-4V-24H23V-2H13V20H-25Z',
  'M-23-21H24V-4H5V25H-9V8H-23Z',
  'M-24-22H23V-9H-4V-1H12V13H-4V24H-24Z'
];
const patternForms=[
  'M0-20 20 0 0 20-20 0Z','M-18-19H18V19H-18Z','M0-22 22 19H-22Z',
  'M0-22 7-8 22-6 11 6 14 21 0 14-14 21-11 6-22-6-7-8Z',
  'M0-22A22 22 0 1 0 0 22 22 22 0 1 0 0-22Z'
];
const patternNames=['Berlian','Segi empat','Segi tiga','Bintang','Bulatan'];
const shapeNames=['siku','payung','tangga','mahkota','tukul','sisir'];
const directions=['Up','Right','Down','Left'];
const svg=markup=>`<svg viewBox="-32 -32 64 64" aria-hidden="true">${markup}</svg>`;
const shape=(piece,ghost=false)=>svg(`<g transform="rotate(${90*piece.angle}) scale(${piece.flipped?-1:1} 1)"><path d="${forms[piece.form]}" fill="${ghost?'#f2dcaf':colors[piece.form]}" stroke="${ghost?'#82512c':'#292743'}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="-17" cy="-12" r="3" fill="${ghost?'#82512c':'#ffe8af'}"/></g>`);
const symbol=n=>svg(`<path d="${patternForms[n]}" fill="${colors[n]}" stroke="#26294b" stroke-width="2" stroke-linejoin="round"/>`);
export function boardBadge(game){
  if(finaleGames.includes(game)) return finaleBadges[game];
  if(wordGames.includes(game)) return wordBadges[game];
  if(trails.includes(game)) return trailBadges[game];
  if(expeditions.includes(game)) return expeditionBadges[game];
  if(discovery.includes(game)) return discoveryBadges[game];
  if(workshops.includes(game)) return workshopBadges[game];
  if(activities.includes(game)) return activityBadge(game);
  if(playgrounds.includes(game)) return playgroundBadge(game);
  const scene={
    shapes:shape({form:4,angle:0,flipped:false}),
    pattern:symbol(3),
    pizza:svg('<path d="M0 24-23-20q23-15 46 0Z" fill="#eeb850" stroke="#a24b37" stroke-width="3"/><circle cx="-6" cy="-10" r="4" fill="#ca5a53"/><circle cx="8" cy="-15" r="4" fill="#ca5a53"/><circle cx="0" cy="4" r="4" fill="#ca5a53"/>'),
    maze:svg('<path d="M-13 17h26l4-26H-17z" fill="#ffd477" stroke="#56546e" stroke-width="3"/><path d="M-11-9a11 11 0 0 1 22 0M-18 19h36" fill="none" stroke="#56546e" stroke-width="3"/>'),
    lock:svg('<path d="M-24 17h48V-5q-1-15-13-15H-11q-12 0-13 15z" fill="#b87c58" stroke="#553447" stroke-width="3"/><path d="M-24-2h48M0-20v37" stroke="#ffdb78" stroke-width="5"/><circle r="5" fill="#553447"/>')
  };
  return scene[game];
}
const flags=(label,hint=false)=>`aria-label="${label}" data-hint="${hint}"`;
const button=(action,verb,value,label,attrs='')=>action(label,'board',`${verb}-${value}`,attrs);
const count=(state,len)=>[state,len];
export function boardProgress(r){
  if(finaleGames.includes(r.kind)) return finaleProgress(r);
  if(wordGames.includes(r.kind)) return wordProgress(r);
  if(trails.includes(r.kind)) return trailProgress(r);
  if(expeditions.includes(r.kind)) return expeditionProgress(r);
  if(discovery.includes(r.kind)) return discoveryProgress(r);
  if(workshops.includes(r.kind)) return workshopProgress(r);
  if(activities.includes(r.kind)) return activityProgress(r);
  if(playgrounds.includes(r.kind)) return playgroundProgress(r);
  const s=r.board;
  if(r.kind==='shapes') return count(s.slot,r.slots.length);
  if(r.kind==='pattern') return count(s.slot,r.blanks.length);
  if(r.kind==='pizza') return count(s.order,r.orders.length);
  if(r.kind==='lock') return count(Number(r.done),1);
  return count(s.key+Number(r.done),r.checkpoints.length+1);
}
function shapes(r,action){
  const s=r.board,target=r.slots[s.slot], p=s.pose;
  const corresponding=p?.form===target.form;
  const turnHint=corresponding&&p.angle!==target.angle;
  const flipHint=corresponding&&!turnHint&&p.flipped!==target.flipped;
  const pieces=r.pieces.map((piece,i)=>button(action,'piece',i,shape(s.selected===i?p:piece),
    `class="piece" ${flags('Jubin '+shapeNames[piece.form],!corresponding&&piece.form===target.form)} aria-pressed="${s.selected===i}" ${s.used.includes(i)?'disabled':''}`));
  return `<div class="shape-station"><div class="shape-target">${shape(target,true)}<b>Acuan ${s.slot+1}</b></div><div class="board-tray">${pieces.join('')}</div></div>
    <div class="row board-row">${r.band?button(action,'rotate',0,'Pusing',`${flags('Pusing',turnHint)} ${p?'':'disabled'}`):''}${r.band>=3?button(action,'mirror',0,'Terbalikkan',`${flags('Terbalikkan',flipHint)} ${p?'':'disabled'}`):''}${button(action,'fit',0,'Masukkan',`class="accent" ${flags('Masukkan',corresponding&&!turnHint&&!flipHint)} ${p?'':'disabled'}`)}</div>`;
}
function pattern(r,action){
  const s=r.board,next=r.blanks[s.slot];
  const cells=r.row.map((item,i)=>{
    const empty=r.blanks.includes(i)&&!s.placed.includes(i);
    const name=empty?'Petak kosong':patternNames[item];
    return `<span class="pattern-cell" data-current="${i===next}" aria-label="${name}">${empty?'?':symbol(item)}</span>`;
  });
  return `<div class="pattern-strip">${cells.join('')}</div><div class="board-tray">${r.palette.map(n=>button(action,'put',n,symbol(n),`class="piece" ${flags(patternNames[n],n===r.row[next])}`)).join('')}</div>`;
}
const polar=(degrees,radius)=>{
  const a=(degrees-90)*Math.PI/180;
  return [100+Math.cos(a)*radius,100+Math.sin(a)*radius];
};
function pizza(r,action){
  const s=r.board,step=360/r.slices;
  const wedges=Array.from({length:r.slices},(_,i)=>{
    const [x1,y1]=polar(i*step,92),[x2,y2]=polar((i+1)*step,92),[cx,cy]=polar((i+.5)*step,60);
    const taken=s.served.includes(i)||s.selected.includes(i);
    return `<path d="M100 100L${x1} ${y1}A92 92 0 0 1 ${x2} ${y2}Z" fill="${taken?'#d7a68b':r.unavailable.includes(i)?'#ffdb8a':'#efad62'}" stroke="#804132" stroke-width="2"/>${taken?'':`<circle cx="${cx}" cy="${cy}" r="6" fill="#bc4c45"/>`}`;
  });
  const quota=r.orders[s.order];
  const next=Array.from({length:r.slices},(_,i)=>i).find(i=>!s.selected.includes(i)&&!s.served.includes(i)&&!r.unavailable.includes(i));
  return `<div class="pizza-counter"><div class="pizza-pie"><svg viewBox="0 0 200 200" aria-hidden="true">${wedges.join('')}</svg>
    ${wedges.map((_,i)=>{
      const [x,y]=polar((i+.5)*step,70);
      const disabled=s.served.includes(i)||r.unavailable.includes(i);
      return button(action,'slice',i,r.unavailable.includes(i)?'★':i+1,
        `class="slice" style="--x:${x/2}%;--y:${y/2}%" aria-pressed="${s.selected.includes(i)}" ${flags(r.unavailable.includes(i)?'Chef’s slice':`Slice ${i+1}`,s.selected.length<quota?i===next:s.selected.length>quota&&i===s.selected.at(-1))} ${disabled?'disabled':''}`);
    }).join('')}</div><section class="pizza-order"><strong>Plate ${s.order+1}: ${r.phrases[s.order]}</strong><div class="plate-slots" aria-label="${s.selected.length} slices selected">${s.selected.map(i=>`<span>${i+1}</span>`).join('')||'<span>—</span>'}</div>${button(action,'serve',0,'Serve plate',`class="accent" ${flags('Serve plate',s.selected.length===quota)}`)}</section></div>`;
}
function maze(r,action){
  const s=r.board, hint=r.hint?mazeHint(r,s):undefined;
  return `<div class="maze-board" style="--size:${r.size}">${r.cells.map((edges,pos)=>{
    const closed=neighbours(r.size,pos).map(n=>edges.includes(n)?'open':'wall').join(' ');
    const key=r.checkpoints.indexOf(pos);
    const here=pos===s.position, exit=pos===r.exit;
    const content=here?`<span class="maze-player">${svg('<path d="M-25 5q0-25 25-25T25 5Q19 24 0 24T-25 5Z" fill="#7568b7" stroke="#51467c" stroke-width="2"/><path d="M-17 2q0-13 17-13T17 2v8H-17z" fill="#f9d396"/><circle cx="-6" cy="2" r="2.5" fill="#3b3558"/><circle cx="6" cy="2" r="2.5" fill="#3b3558"/><path d="M-3 8q3 3 6 0" fill="none" stroke="#3b3558" stroke-width="1.5"/>')}</span>`:exit?'<span class="maze-lantern"></span>':key>=s.key&&key>=0?`<span class="maze-key key-${key}"></span>`:'';
    const label=`Row ${Math.floor(pos/r.size)+1}, column ${pos%r.size+1}${here?', you are here':''}${exit?', lantern':''}${key>=s.key&&key>=0?', key '+(key+1):''}`;
    return button(action,'cell',pos,content,`class="maze-cell" data-edges="${closed}" ${flags(label,hint===pos)} tabindex="-1"`);
  }).join('')}</div><div class="row maze-arrows">${directions.map((label,i)=>button(action,'direction',i,['↑','→','↓','←'][i],flags(label,neighbours(r.size,s.position)[i]===hint))).join('')}</div>`;
}
const lockColors=['#fbd378','#f4998e','#a0d9b6','#c2a3e9','#a6d9ef'];
function lock(r,action){
  const s=r.board;
  return `<div class="lock-case"><div class="lock-dials">${s.values.map((n,i)=>button(action,'dial',i,r.alphabet[n],`class="dial" style="--dial:${lockColors[n]}" ${flags(`Dial ${i+1}: ${r.alphabet[n]}`,r.target[i]!==n)}`)).join('')}</div>${button(action,'unlock',0,'Open chest',`class="accent" ${flags('Open chest',s.values.every((n,i)=>n===r.target[i]))}`)}</div>
  <div class="lock-clues"><ol>${r.clues.map((c,i)=>`<li>${r.band<2?`<span class="clue-swatch" style="--dial:${lockColors[r.target[i]]}"></span>`:''}${c}</li>`).join('')}</ol>${r.band>=3?`<div class="lock-ribbon">${r.alphabet.map((c,i)=>`<span style="--dial:${lockColors[i]}">${c}</span>`).join('')}</div>`:''}</div>`;
}
const renderers={shapes,pattern,pizza,maze,lock,...playgroundRenderers,...activityRenderers,...workshopRenderers,...discoveryViews,...expeditionViews,...trailViews,...wordViews,...finaleViews};
export function boardNarration(r){
  if (r.kind==='pizza') return r.prompt+' Plate '+(r.board.order+1)+': '+r.phrases[r.board.order];
  if (r.kind==='lock') return [r.prompt,...r.clues].join(' ');
  return r.prompt;
}
export function renderBoard(r,action){
  return `<div class="game-board board-${r.kind} ${r.hint?'board-hint':''}">${renderers[r.kind](r,action)}</div>`;
}
