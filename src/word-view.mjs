import { magicResult, soundClues, soundGlyph, soundNames } from './words.mjs';
const svg=markup=>`<svg aria-hidden="true" viewBox="0 0 64 64">${markup}</svg>`;
const btn=(a,k,i,label,attrs='')=>a(label,'board',`${k}-${i}`,attrs);
const instruments=[
  svg('<path d="M10 25h44v24q-22 14-44 0Z" fill="#d9837e" stroke="#7e526c" stroke-width="2"/><ellipse cx="32" cy="25" rx="22" ry="8" fill="#f4d297" stroke="#7e526c" stroke-width="2"/><path d="m13 34 10 17 9-14 8 14 11-17" fill="none" stroke="#f4d297" stroke-width="3"/>'),
  svg('<path d="M15 43q7-6 7-17 0-10 10-12 10 2 10 12 0 11 7 17Z" fill="#f4c565" stroke="#795573" stroke-width="2"/><path d="M13 43h38v6H13Z" fill="#e6a963"/><circle cx="32" cy="51" r="5" fill="#ae745d"/>'),
  svg('<path d="M9 28h42q8 2 8 10t-8 10H9z" fill="#90b9bd" stroke="#6e5780" stroke-width="2"/><circle cx="44" cy="37" r="4" fill="#6e5780"/><path d="M8 31H3m6-9-5-4" stroke="#6e5780" stroke-width="2"/>')
];
const balloon=svg('<path d="M32 5q-19 0-19 21 0 15 19 24 19-9 19-24Q51 5 32 5Z" fill="#e49ca5" stroke="#946e8b" stroke-width="2"/><path d="M32 47v8q5 2 1 7" stroke="#946e8b" fill="none"/>');
const train=svg('<path d="M11 28h42v20H11z" fill="#90b9bd" stroke="#705984" stroke-width="2"/><path d="M16 13h30v16H16Z" fill="#f2c588"/><circle cx="21" cy="50" r="7" fill="#705984"/><circle cx="43" cy="50" r="7" fill="#705984"/>');
const bee=svg('<path d="M29 29Q11 7 8 22 8 33 26 37m9-8Q53 7 56 22 56 33 38 37" fill="#d6e5ec" stroke="#92748b" stroke-width="2"/><ellipse cx="32" cy="39" rx="18" ry="14" fill="#efd08a" stroke="#88627a" stroke-width="2"/><path d="M29 27v24m9-22v21" stroke="#925e72" stroke-width="4"/><circle cx="18" cy="35" r="2" fill="#60465d"/>');
const book=svg('<path d="M7 17q16-4 25 5 9-9 25-5v34q-16-4-25 5-9-9-25-5Z" fill="#efd1a2" stroke="#957088" stroke-width="2"/><path d="M32 22v34m-19-29q10-1 14 4m-14 4q10-1 14 4m10-8q6-5 14-4" fill="none" stroke="#957088" stroke-width="2"/>');
export const wordBadges={detective:instruments[0],syllablepop:balloon,syllabletrain:train,spelling:bee,magicletters:book};
export const wordTutorials={
 detective:['Tekan Mainkan bunyi. Pilih alat dalam turutan yang sama. Petunjuk visual turut disediakan.',''],
 syllablepop:['Pilih belon suku kata dari kiri ke kanan sehingga perkataan lengkap.',''],
 syllabletrain:['Tekan dua gerabak untuk menukar tempatnya. Semak selepas susunan lengkap.',''],
 spelling:['','Read the clue. Pick letters to fill the gaps from left to right, then check your spelling.'],
 magicletters:['','Pick the letter position or gap to edit. Follow the clue and make exactly one change.']
};
export function wordProgress(r){
  const s=r.board;
  if(r.kind==='detective') return [s.index,r.answers.length];
  if(r.kind==='syllablepop'||r.kind==='syllabletrain') return [s.index,r.rounds.length];
  if(r.kind==='spelling') return [s.line.length,r.letters.length];
  return [Number(r.done),1];
}
function detective(r,a){
  const s=r.board;
  return `<div class="row word-row">${btn(a,'play',0,'Mainkan bunyi','class="accent"')}${btn(a,'visual',0,'Petunjuk visual',`aria-pressed="${s.visual}"`)}</div>
    ${s.visual?`<div class="sound-symbols">${r.answers.map((i,j)=>`<span data-current="${j===s.index}"><b>${soundGlyph[i]}</b> ${soundClues[i]}</span>`).join('')}</div>`:''}
    <div class="row word-row">${r.palette.map(i=>btn(a,'guess',i,instruments[i]+`<b>${soundNames[i]}</b><small>${soundGlyph[i]} ${soundClues[i]}</small>`,`class="sound-choice" data-hint="${i===r.answers[s.index]}"`)).join('')}</div>`;
}
function pop(r,a){
  const s=r.board,round=r.rounds[s.index];
  return `<p class="prompt">${r.band<2?round.word:round.clue}</p>
    <div class="word-chips">${round.parts.map((_,i)=>`<b>${s.line[i]??'…'}</b>`).join('')}</div>
    <div class="row word-row">${round.tokens.map((text,i)=>btn(a,'pop',i,balloon+`<b>${text}</b>`,`class="syllable-balloon" data-hint="${text===round.parts[s.line.length]}"`)).join('')}</div>`;
}
function trainView(r,a){
  const s=r.board,round=r.rounds[s.index];
  return `<p class="prompt">${r.band<3?round.word:round.clue}</p>
    <div class="word-rail">${s.cars.map((text,i)=>btn(a,'swap',i,train+`<b>${text}</b>`,`class="rail-car" aria-pressed="${i===s.selected}" data-hint="${text!==round.parts[i]}"`)).join('')}</div>
    ${btn(a,'review',0,'Semak kereta api','class="accent"')}`;
}
function spelling(r,a){
  const s=r.board;
  return `<p class="prompt">${r.band<2?r.word:r.clue}</p>
    <div class="word-chips">${[...r.word].map((letter,i)=>{
      const at=r.positions.indexOf(i);
      return `<b data-active="${at===s.line.length}">${at<0?letter:s.line[at]??'…'}</b>`;
    }).join('')}</div>
    <div class="row word-row">${r.choices.map((letter,i)=>btn(a,'letter',i,letter,`data-hint="${letter===r.letters[s.line.length]}"`)).join('')}</div>
    <div class="row word-row">${btn(a,'undo',0,'Undo letter',s.line.length?'':'disabled')}${btn(a,'review',0,'Check spelling','class="accent"')}</div>`;
}
function magic(r,a){
  const s=r.board;
  return `<p class="prompt">${r.clue}</p><div class="word-chips">
    ${Array.from({length:r.start.length+(r.method==='insert'?1:0)},(_,i)=>{
      const choose=btn(a,'position',i,r.method==='insert'?'+':r.start[i],`aria-label="${r.method==='insert'?`Insert at position ${i+1}`:`Position ${i+1}, letter ${r.start[i]}`}" aria-pressed="${s.position===i}"`);
      return r.method==='insert'?choose+`<b>${r.start[i]??''}</b>`:choose;
    }).join('')}</div>
    ${r.method==='remove'?'':`<div class="row word-row">${r.choices.map((letter,i)=>btn(a,'letter',i,letter,`aria-pressed="${s.letter===i}"`)).join('')}</div>`}
    <p class="word-preview">New word: <strong>${magicResult(r,s)}</strong></p>${btn(a,'review',0,'Check new word','class="accent"')}`;
}
export const wordViews={detective,syllablepop:pop,syllabletrain:trainView,spelling,magicletters:magic};
