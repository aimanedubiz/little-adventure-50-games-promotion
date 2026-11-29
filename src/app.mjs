import { demoAges, demoLevels } from './demo.mjs';
import { tutorials } from './tutorials.mjs';
import { traceSample } from './finale.mjs';
import { load, key, record, starsFor, total, awards } from './save.mjs';
import { makeLevel } from './games.mjs';
import { boardGames, boardTurn, openBoard } from './boards.mjs';
import { boardBadge, boardNarration, boardProgress, renderBoard } from './board-view.mjs';
import { scene, icon, colors } from './art.mjs';
import { music, playSoundCue, sound, speak, stopSpeech } from './audio.mjs';

const registry = await fetch(new URL('../GAME_REGISTRY.json',import.meta.url)).then(r=>{
  if (!r.ok) throw new Error('Game registry unavailable');
  return r.json();
}).catch(error=>{
  document.querySelector('#app').innerHTML='<p role="alert">Permainan tidak dapat dimuatkan. Buka melalui pelayan web. / Unable to load the games. Open through a web server.</p>';
  throw error;
});
const byId = new Map(registry.map(game=>[game.id,game]));
const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
const contents = document.querySelector('#contents');
const data = load(localStorage);
const player = () => data.profiles.find(p=>p.id===data.active);
const playerName = p => p.id==='first'&&p.name==='Player 1'?t('Pemain 1','Player 1'):p.name;
let lang='ms', age=4, game, round, timer, message='';
let storageError=false;
let requestedFocus;
const t = (ms,en) => lang==='ms'?ms:en;
const escape = value => String(value).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const action = (label, id, value='', extra='') => `<button type="button" data-action="${id}" data-value="${value}" ${extra}>${label}</button>`;
function persist() {
  try { localStorage.setItem(key,JSON.stringify(data)); storageError=false; }
  catch { storageError=true; }
}
function toolbar() {
  document.documentElement.lang=lang;
  document.documentElement.classList.toggle('reduced',!data.settings.motion);
  document.querySelector('#profile').textContent=playerName(player());
  document.querySelector('#collection').textContent=t('Koleksi','Collection')+` · ${total(player())} ★`;
  document.querySelector('#settings').textContent=t('Tetapan','Settings');
  document.querySelector('#profile').dataset.action='profiles';
  document.querySelector('#collection').dataset.action='collection';
  document.querySelector('#settings').dataset.action='settings';
}
function stop() {
  clearTimeout(timer);
  music(null,false);
  stopSpeech();
  round=undefined;
}
function home() {
  stop();
  game=undefined;
  render();
}
function render() {
  toolbar();
  if (round) app.innerHTML=playMarkup();
  else if (game) app.innerHTML=levelsMarkup();
  else app.innerHTML=homeMarkup();
  if(storageError) app.insertAdjacentHTML('afterbegin',`<p role="alert" class="panel">${t('Kemajuan tak dapat disimpan pada peranti ini. Bintang sesi ini mungkin hilang bila laman ditutup.','Device storage is unavailable. Progress may be lost when this page closes.')}</p>`);
  if (requestedFocus) {
    const [id,value] = requestedFocus;
    const target = [...app.querySelectorAll('button')].find(b=>b.dataset.action===id&&b.dataset.value===value&&!b.disabled);
    (target ?? app.querySelector('h1,[data-focus]'))?.focus({preventScroll:true});
  }
  requestedFocus=undefined;
}
function homeMarkup() {
  const list = registry.filter(g=>g.language===lang && g.module);
  return `<section class="hero">${scene('park')}<h1 tabindex="-1">${t('Dunia Ceria','Fun World')}</h1><p>${t('Cuba percuma! Pilih permainan dan umur 4 hingga 7 tahun.','Try it free! Choose a game and an age from 4 to 7.')}</p><div class="row">${action('Dunia Ceria','world','ms',`aria-pressed="${lang==='ms'}"`)}${action('Fun World','world','en',`aria-pressed="${lang==='en'}"`)}</div></section>
    <section class="cards" aria-label="${t('Permainan','Games')}">${list.map(g=>action(scene(g.module)+g.title+'<small>'+Object.keys(player().scores[g.id]??{}).length+'/30</small>','game',g.id,'class="card"')).join('')}</section>`;
}
function levelsMarkup() {
  const level=demoLevels[age];
  const stars=player().scores[game.id]?.[level]??0;
  return `<section class="hero">${scene(game.module)}<div>${action(t('← Dunia','← World'),'home')}</div><h1 tabindex="-1">${game.title}</h1></section>
  <section class="panel demo-picker"><h2>${t('Pilih umur','Choose an age')}</h2>
  <div class="row">${demoAges.map(n=>action(t(`${n} tahun`,`Age ${n}`),'age',n,`aria-pressed="${n===age}"`)).join('')}</div>
  <p>${t('Satu tahap percuma untuk umur ini.','One free level for this age.')}</p>
  <div class="row">${action(t(`Main Tahap ${level}`,`Play Level ${level}`),'level',level,'class="accent"')}
  <span aria-label="${stars} / 3">${'★'.repeat(stars)+'☆'.repeat(3-stars)}</span></div></section>`;
}
const badges={balloon:'balloon',garden:'seed',memory:'card',racer:'car',pet:'pet'};
const gameBadge=(module,color)=>boardGames.includes(module)?boardBadge(module):icon(badges[module],color);
function start(level) {
  if(!game || level!==demoLevels[age]) return;
  clearTimeout(timer);
  message='';
  round={level,...makeLevel(game.module,level),index:0,errors:0,hints:0,matched:new Set(),open:[],done:false,hint:false};
  if(boardGames.includes(round.kind)) round.board=openBoard(round);
  round.lane=round.start;
  round.peeking=round.kind==='memory';
  const current=round;
  if(round.peeking) timer=setTimeout(()=>{
    current.peeking=false;
    if(!modal.open) {
      requestedFocus=['tile','0'];
      render();
    }
  },round.peek);
  music(game.module,data.settings.sound);
  requestedFocus=['__',''];
  render();
  speak(round.board?boardNarration(round):round.prompt,lang,data.settings.sound);
}
function memoryArt(o) {
  if (!round.dots) return icon('gem',colors[o.color],o.shape)+escape(o.label);
  return o.face===1 ? `<strong class="numeral">${o.rank}</strong>` : `<span class="dots" aria-label="${o.rank} dots">${'<i></i>'.repeat(o.rank)}</span>`;
}
function playMarkup() {
  const r=round;
  const help=action(t('Bantuan','Hint'),'hint');
  let play;
  if(r.done) {
    play=`<section class="result bloom" data-focus tabindex="-1"><h2>${t('Syabas!','Well done!')}</h2><div class="stars" aria-label="${r.stars} / 3">${'★'.repeat(r.stars)+'☆'.repeat(3-r.stars)}</div><div class="row">${action(t('Main semula','Play again'),'restart')}${action(t('Tahap seterusnya','Next level'),'next','','class="accent"')}</div></section>`;
  } else if(r.board) {
    play=renderBoard(r,action);
  } else if(r.kind==='racer') {
    const row=r.rows[r.index];
    const next=r.rows[r.index+1];
    const lanes=Array.from({length:3},(_,i)=>action(
      (row.blocked.includes(i)?icon('cone'):row.safe.includes(i)?icon('gem','#ffd063'):'')+
      (r.lane===i?`<span class="driver">${icon('car','#eb446e')}</span>`:'')+`<span class="visually-hidden">Lane ${i+1}${row.blocked.includes(i)?', cone':''}${row.safe.includes(i)?', gem':''}</span>`,
      'lane',i,`class="lane" aria-pressed="${r.lane===i}" data-hint="${row.safe.includes(i)}"`));
    play=`<p class="prompt">${row.brake?'Sharp turn · Brake':'Straight road · Drive'}${r.band===4&&next?' / Next: '+(next.brake?'turn':'straight'):''}</p>
      <div class="race ${r.hint?'hint':''}">${lanes.join('')}</div><div class="row">${action('←','move',-1,'aria-label="Steer left"')}${action('→','move',1,'aria-label="Steer right"')}${action('Drive','drive','go','class="accent"')}${r.band>=2?action('Brake','drive','brake'):''}</div>`;
  } else {
    const cells=r.options.map(o=>{
      const shown=r.kind!=='memory'||r.peeking||r.open.includes(o.id)||r.matched.has(o.id);
      const correct=r.kind==='memory'?o.pair===r.options.find(x=>x.id===(r.open[0]??r.options.find(y=>!r.matched.has(y.id))?.id))?.pair:r.goal[r.index]===o.id;
      const label=shown ? (r.kind==='memory'?memoryArt(o):icon(o.art,colors[o.color],o.shape)+escape(o.label)) : icon('card');
      const name=shown?(r.dots?(o.face?`Number ${o.rank}`:`${o.rank} dots`):o.label):`Card ${r.options.indexOf(o)+1}`;
      return action(label,'tile',o.id,`class="tile tile-${o.art} ${r.matched.has(o.id)?'done':''} ${r.open.includes(o.id)?'revealed':''}" aria-label="${escape(name)}" data-hint="${correct&&!r.matched.has(o.id)}" ${r.matched.has(o.id)||r.peeking?'disabled':''}`);
    });
    play=`<div class="controls ${r.hint?'hint':''}">${cells.join('')}</div>`;
  }
  const [current,max]=r.board?boardProgress(r):[r.kind==='memory'?r.matched.size/2:r.index,r.goal?.length??r.rows?.length??r.options.length/2];
  return `<section class="panel"><div class="row">${action(t('← Tahap','← Levels'),'levels')}<h1 tabindex="-1" style="margin:0;font-size:1.3rem">${game.title} · ${t('Tahap','Level')} ${r.level}</h1></div><div class="row" style="margin-top:.65rem">${action(t('Cara bermain','How to play'),'tutorial')}${action(t('Dengar','Listen'),'listen')}${help}${action(t('Ulang dari mula','Restart'),'restart')}</div></section>
  <section class="stage stage-${game.module}">${scene(game.module)}<p class="prompt">${escape(r.prompt)} · ${current}/${max}</p>${play}<p class="feedback" aria-live="polite">${escape(message||(r.peeking?'Remember what you see!':t('Dah sedia? Jom main!','Ready? Let’s play!')))}</p></section>`;
}
function result(ok, feedback) {
  message=feedback;
  sound(ok,data.settings.sound);
  if(!ok) round.errors++;
}
function complete() {
  round.done=true;
  round.stars=starsFor(round.errors,round.hints);
  record(player(),game.id,round.level,round.stars);
  persist();
  requestedFocus=['next',''];
}
function pick(id) {
  const r=round;
  if(!r||r.done||r.peeking||r.open.length===2||r.matched.has(id)) return;
  if(r.kind==='memory') {
    if(r.open.includes(id)) return;
    r.open.push(id);
    if(r.open.length===2) {
      const [a,b]=r.open.map(n=>r.options.find(x=>x.id===n));
      if(a.pair===b.pair) {
        r.matched.add(a.id);r.matched.add(b.id);r.open=[];
        result(true,'Great match!');
        if(r.matched.size===r.options.length) complete();
        else requestedFocus=['tile',String(r.options.find(o=>!r.matched.has(o.id)).id)];
      } else {
        result(false,'Good try. Remember where those cards are.');
        timer=setTimeout(()=>{
          r.open=[];render();
          if(!modal.open) app.querySelector(`[data-action="tile"][data-value="${id}"]`)?.focus({preventScroll:true});
        },850);
      }
    }
  } else if (r.goal[r.index]===id) {
    r.index++;
    result(true,t('Bagus!','Nicely done!'));
    if(r.index===r.goal.length) complete();
  } else result(false,t('Hampir betul! Tengok petunjuk dan cuba lagi.','Try again. Look at what comes first.'));
  r.hint=false;
  render();
}
function steer(lane) {
  if(round.done) return;
  const r=round;
  if(r.band>=3) lane=r.lane+Math.sign(lane-r.lane);
  r.lane=Math.max(0,Math.min(2,lane));
  requestedFocus=['lane',String(r.lane)];
  render();
}
function drive(brake) {
  if(round.done) return;
  const r=round, row=r.rows[r.index];
  const ok=!row.blocked.includes(r.lane)&&row.safe.includes(r.lane)&&row.brake===brake;
  if(ok) {
    requestedFocus=['lane',String(r.lane)];
    r.index++;
    result(true,'Gem collected!');
    if(r.index===r.rows.length) complete();
  } else result(false,row.blocked.includes(r.lane)?'Cone ahead! Steer to an open lane.':row.brake!==brake?'Check the road sign.':'Steer towards a gem and try again.');
  r.hint=false;
  render();
}
function playBoard(verb,value) {
  if(round.done) return;
  const outcome=boardTurn(round,round.board,verb,value);
  if(outcome.ok!==undefined) result(outcome.ok,outcome.text);
  else message=outcome.text??'';
  if(outcome.cue&&!playSoundCue(outcome.cue,data.settings.sound)){
    round.board.visual=true;
    message=t('Bunyi tidak tersedia. Ikut petunjuk visual.','Sound is unavailable. Follow the visual clue.');
  }
  if(outcome.done) complete();
  round.hint=false;
  render();
}
function openDialog(markup) {
  contents.innerHTML=markup;
  if(!modal.open) modal.showModal();
}
function showFullVersion(){
  if(!round?.done) return;
  const smile='<svg class="demo-smile" aria-hidden="true" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#ffd86b" stroke="#e4a741" stroke-width="2"/><circle cx="23" cy="26" r="3" fill="#43304f"/><circle cx="41" cy="26" r="3" fill="#43304f"/><path d="M20 36q12 14 24 0" fill="none" stroke="#43304f" stroke-width="3.5" stroke-linecap="round"/><circle cx="16" cy="35" r="3" fill="#f59c97"/><circle cx="48" cy="35" r="3" fill="#f59c97"/></svg>';
  openDialog(`<div class="demo-dialog">${smile}<h2>${t('Bagus! Dah habis tahap percuma.','Well done! You finished the free level.')}</h2>
  <p lang="ms"><strong>UNTUK VERSI PENUH, HUBUNGI AFFLIATE EDU KIDZ ANDA</strong></p>
  ${lang==='en'?'<p>For the full version, contact your EDU KIDZ affiliate.</p>':''}
  <div class="row">${action(t('Pilih umur lain','Choose another age'),'demo-ages','','class="accent"')}${action(t('Main semula','Play again'),'demo-replay')}</div></div>`);
}
function profiles() {
  openDialog(`<h2>${t('Profil pemain','Player profiles')}</h2><div class="row">${data.profiles.map(p=>action(escape(playerName(p)),'switch',escape(p.id),`aria-pressed="${p.id===data.active}"`)).join('')}</div>
  <form id="new-profile" style="margin-top:1rem"><label for="nickname">${t('Nama panggilan','Nickname')}</label><div class="row"><input id="nickname" required maxlength="18" autocomplete="off"><button>${t('Tambah pemain','Add profile')}</button></div></form>`);
}
function collection() {
  const items=registry.filter(g=>g.module).flatMap(g=>{
    const a=awards(player(),g.id);
    return [
      [a.first,t('Pelekat Penjelajah','Explorer Sticker'),'gem'],
      [a.trophy,t('Trofi Demo','Demo Trophy'),'trophy']
    ].filter(([owned])=>owned).map(([,title,art])=>`<div class="badge collectible">${icon(art,colors[(g.id+1)%5])}<span class="reward-symbol">${gameBadge(g.module,colors[g.id%5])}</span><strong>${g.title}</strong><span>${title}</span></div>`);
  });
  openDialog(`<h2>${t('Koleksi','Collection')} · ${total(player())} ★</h2><p>${t('Menang satu tahap untuk dapatkan pelekat. Habiskan keempat-empat tahap percuma untuk dapatkan trofi demo.','Finish one level to earn a sticker. Finish all four free levels to earn a demo trophy.')}</p><div class="badges">${items.join('')||t('Main satu tahap untuk mendapatkan pelekat pertama.','Finish a level to collect your first sticker.')}</div>`);
}
function settings() {
  openDialog(`<h2>${t('Tetapan','Settings')}</h2><div class="row">${action(t('Bunyi','Sound'),'sound','',`aria-pressed="${data.settings.sound}"`)}${action(t('Kurangkan gerakan','Reduce motion'),'motion','',`aria-pressed="${!data.settings.motion}"`)}</div>`);
}
modal.addEventListener('close',()=>{
  if(round?.kind==='memory'&&!round.peeking&&app.querySelector('[data-action="tile"]:disabled')&&round.matched.size===0) render();
});
document.addEventListener('submit',event=>{
  if(event.target.id!=='new-profile') return;
  event.preventDefault();
  const name=document.querySelector('#nickname').value.trim();
  if(!name) return;
  const id=globalThis.crypto?.randomUUID?.()??'profile-'+Date.now()+'-'+Math.random().toString(36).slice(2);
  data.profiles.push({id,name,scores:{}});
  switchProfile(id);
});
function switchProfile(id) {data.active=id;persist();modal.close();home();}
const handlers={
  world:v=>{lang=v;home();}, home, game:v=>{game=byId.get(+v);render();},
  age:v=>{if(!demoAges.includes(+v)) return;age=+v;render();},
  level:v=>start(+v), levels:()=>{stop();render();},
  restart:()=>start(round.level), next:showFullVersion,
  'demo-ages':()=>{modal.close();stop();render();},
  'demo-replay':()=>{modal.close();start(round.level);},
  tile:v=>pick(+v), lane:v=>steer(+v), move:v=>steer(round.lane + +v),
  drive:v=>drive(v==='brake'),
  board:v=>{const [verb,value]=v.split('-');playBoard(verb,Number(value));},
  hint:()=>{
    if(!round.done&&!round.hint) {
      round.hints++;round.hint=true;
      message=t('Cuba tengok pilihan yang menyala.','Look for the highlighted choice.');
      render();
    }
  },
  tutorial:()=>{
    const lesson=t(...tutorials[game.module]);
    openDialog(`<h2>${t('Cara bermain','How to play')}</h2><div class="tutorial-art">${gameBadge(game.module)}</div><p>${lesson}</p>`);
    speak(lesson,lang,data.settings.sound);
  },
  listen:async()=>{
    const playingRound=round;
    const voice=await speak(round.board&&!round.done?boardNarration(round):round.prompt,lang,data.settings.sound);
    if(round!==playingRound||voice==='playing'||voice==='cancelled') return;
    message=voice==='muted'?t('Bunyi dimatikan. Buka Tetapan untuk hidupkan bunyi.','Sound is off. Turn it on in Settings.'):
      t('Audio arahan tak dapat dimainkan. Arahan masih boleh dibaca pada skrin.','A voice is unavailable on this device. Read the instructions on screen.');
    render();
  },
  profiles, collection, settings, switch:switchProfile,
  sound:()=>{data.settings.sound=!data.settings.sound;if(!data.settings.sound) stopSpeech();persist();music(game?.module,Boolean(round)&&data.settings.sound);settings();contents.querySelector('[data-action=sound]').focus();},
  motion:()=>{data.settings.motion=!data.settings.motion;persist();toolbar();settings();contents.querySelector('[data-action=motion]').focus();}
};
document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-action]');
  if(!button) return;
  requestedFocus=[button.dataset.action,button.dataset.value??''];
  handlers[button.dataset.action]?.(button.dataset.value);
  requestedFocus=undefined;
});
let traceDrag=null;
function traceCoords(event,bounds){
  return [(event.clientX-bounds.left)*100/bounds.width,(event.clientY-bounds.top)*100/bounds.height];
}
app.addEventListener('pointerdown',event=>{
  const surface=event.target.closest('[data-trace-surface]');
  if(!surface||!event.isPrimary||event.button!==0||round?.kind!=='trace') return;
  const bounds=surface.getBoundingClientRect();
  traceDrag={surface,bounds,id:event.pointerId,round,x:event.clientX,y:event.clientY,moved:false,
    samples:[traceCoords(event,bounds)]};
});
app.addEventListener('pointermove',event=>{
  const drag=traceDrag;
  if(!drag||drag.id!==event.pointerId||drag.round!==round) return;
  if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>7&&!drag.moved){
    drag.moved=true;
    drag.surface.setPointerCapture(event.pointerId);
  }
  if(!drag.moved) return;
  drag.samples.push(traceCoords(event,drag.bounds));
  drag.surface.querySelector('[data-trace-preview]').setAttribute('points',drag.samples.map(point=>point.join(',')).join(' '));
});
app.addEventListener('pointerup',event=>{
  const drag=traceDrag;
  if(!drag||drag.id!==event.pointerId) return;
  traceDrag=null;
  if(!drag.moved||drag.round!==round) return;
  drag.samples.push(traceCoords(event,drag.bounds));
  playBoard('stroke',traceSample(round.points,round.board.index,drag.samples));
});
app.addEventListener('pointercancel',event=>{
  if(traceDrag?.id===event.pointerId){
    traceDrag.surface.querySelector('[data-trace-preview]')?.removeAttribute('points');
    traceDrag=null;
  }
});
if(matchMedia('(hover: hover) and (pointer: fine)').matches){
  app.addEventListener('pointermove',event=>{
    if(!data.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target=event.target.closest('.hero,.card');
    if(!target) return;
    const frame=target.getBoundingClientRect();
    target.style.setProperty('--scene-x',`${(event.clientX-frame.left-frame.width/2)/frame.width*16}px`);
    target.style.setProperty('--scene-y',`${(event.clientY-frame.top-frame.height/2)/frame.height*12}px`);
  });
  app.addEventListener('pointerout',event=>{
    const target=event.target.closest('.hero,.card');
    if(!target||target.contains(event.relatedTarget)) return;
    target.style.removeProperty('--scene-x');
    target.style.removeProperty('--scene-y');
  });
}
document.addEventListener('keydown',event=>{
  if(modal.open||!round||round.done||event.repeat) return;
  if(round.kind==='maze'){
    const direction=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(event.key);
    if(direction>=0){event.preventDefault();playBoard('direction',direction);}
    return;
  }
  if(round.kind!=='racer') return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();steer(round.lane+(event.key==='ArrowLeft'?-1:1));
  } else if((!event.target.closest('button')||event.target.closest('[data-action=lane]'))&&(event.code==='Space'||event.key==='Enter')){
    event.preventDefault();drive(event.code==='Space'&&round.band>=2);
  }
});
render();
