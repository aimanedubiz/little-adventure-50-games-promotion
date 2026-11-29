import { activities, ingredient, props, frogLanding } from './activities.mjs';
const button=(action,verb,id,content,attributes='')=>action(content,'board',`${verb}-${id}`,attributes);
const hint=value=>`data-hint="${value}"`;
const svg=contents=>`<svg aria-hidden="true" viewBox="0 0 70 70">${contents}</svg>`;

const frogArt=svg('<ellipse cx="35" cy="52" rx="23" ry="9" fill="#173c3d" opacity=".3"/><path d="M13 42q0-15 11-19-5-12 4-14 8-1 9 11 0-12 8-11 9 2 4 14 9 7 9 20 0 14-22 14T13 42" fill="#8bc27b" stroke="#46564c" stroke-width="2.5"/><path d="M23 37q12 5 23-1l-4 13H27z" fill="#cce3a0"/><g fill="#394c49"><circle cx="28" cy="19" r="3.2"/><circle cx="45" cy="19" r="3.2"/></g><path d="M29 29q7 6 14 0" fill="none" stroke="#394c49" stroke-width="2"/>');
const toothArt=n=>svg(`<path d="M20 13q7-5 15 0 8-5 15 0 13 8 5 27-4 9-6 21-1 6-6 3-4-3-5-14-1-8-3-8t-3 8q-1 11-5 14-5 3-6-3-2-12-6-21-8-19 5-27Z" fill="#fff2dd" stroke="#886b86" stroke-width="2"/><path d="M21 21q-5 6-1 14" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>${n>0?'<path d="M24 25q7-7 12 2t-4 12q-11 2-8-14Z" fill="#b88250"/>':''}${n>1?'<circle cx="44" cy="20" r="6" fill="#c5935c"/>':''}`);
const fishArt=colour=>svg(`<ellipse cx="35" cy="54" rx="25" ry="6" fill="#27475c" opacity=".2"/><path d="M50 33 64 20v28L50 38" fill="${colour}" stroke="#465c71" stroke-width="2"/><path d="M7 34q4-18 21-18 17 0 24 18-8 16-24 16T7 34Z" fill="${colour}" stroke="#465c71" stroke-width="2"/><path d="M13 31q5-9 16-10" stroke="#fff" opacity=".55" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="19" cy="33" r="3.2" fill="#353b54"/>`);
const fishColours=['#e1955b','#79badd','#bd8fc9'];
const fishNames=['Orange','Blue','Purple'];
const shapes=[
  'M12 26Q23 16 47 22L55 17 57 23 49 30Q51 43 39 50H19Q10 44 14 33L6 27 7 22Z',
  'M6 32Q12 12 38 13L39 7H42V13Q58 16 62 34L47 29 37 34 27 30Z M33 33H38V56Q42 63 48 56L51 58Q41 70 33 58Z',
  'M35 6 60 28 37 51 10 26Z M37 44 42 48 37 58 46 62 42 66 31 60 35 51Z',
  'M13 47q9-6 9-20 0-11 9-15l-2-5 4-2 5 7q10 3 10 15 0 13 9 20z M31 50h8q5 11-4 11t-4-11',
  'M31 28q-4-18-21-17-10 4 1 25-10 14 3 18 10 4 17-10 11 19 22 8 8-8-1-17 10-21-2-22-10-1-16 17l-2-15-5-8-3 2 5 9z',
  'M8 33q13-24 38-8l14-10-3 18 7 15-18-8Q18 55 8 33Z M27 20l13-10 3 13z',
  'M34 20q-18-13-25 7-6 17 9 27 9 4 16-1 14 8 23-10 6-17-7-22-9-4-16-1Z M32 21l-4-13 5-2 4 10 11-8 3 5-13 8Z',
  'M12 20h37v6h6q10 1 8 13-2 5-14 7l-5 9H19l-6-12z M48 31v9q12-2 10-6-1-3-10-3Z'
];
const fills=['#c79465','#b281c7','#eaab75','#f0cc73','#9ecb8a','#7db9d3','#da7882','#90b7d1'];
const silhouette=(piece,dark,scale=1)=>`<svg aria-hidden="true" viewBox="-10 -10 90 90"><g transform="translate(35 35) rotate(${piece.orientation*90}) scale(${piece.mirror?-scale:scale} ${scale}) translate(-35 -35)">
 <path d="${shapes[piece.prop]}" fill-rule="evenodd" fill="${dark?'#292238':fills[piece.prop]}" stroke="${dark?'#292238':'#634d68'}" stroke-width="${dark?1:2}"/>
 </g></svg>`;
const ingredientArt=[
  'M10 29q-6-13 7-17h35q14 6 7 17v25H10z',
  'M11 22 57 14v36H11z M20 30a4 4 0 1 0 0 8 4 4 0 1 0 0-8Z M39 21a3 3 0 1 0 0 6 3 3 0 1 0 0-6Z',
  'M13 37q0-20 22-21t22 21-22 23-22-23Z M24 20l7-10 6 6 10-3-6 9',
  'M11 44q-5-11 4-15-2-11 11-11 4-10 15-3 9-3 13 7 14 5 5 19-2 17-22 17T11 44',
  'M9 50Q55 56 56 19l7 3q4 38-32 39-14 0-22-6z',
  'M30 28a12 12 0 1 0-24 0 12 12 0 1 0 24 0m26-3a12 12 0 1 0-24 0 12 12 0 1 0 24 0m-8 20a12 12 0 1 0-24 0 12 12 0 1 0 24 0',
  'M15 35h40v19q-20 12-40 0z M15 35q18-15 40 0z',
  'M13 25h44l-5 31H18z M16 25q20-19 38 0z',
  'M12 14h46v45H12z M18 24h34v9H18z M19 39h32v13H19z',
  'M7 43q4 12 28 12t28-12z M14 40q4-15 21-15t21 15z'
];
const supplies=[...ingredient,'warm','serve'];
const cookArt=i=>svg(`<ellipse cx="35" cy="61" rx="23" ry="4" fill="#523741" opacity=".12"/><path d="${ingredientArt[i]}" fill="${['#d69d67','#f6cb62','#e68177','#94c484','#f3cf68','#ac81ad','#f4e8d8','#c9a17d','#a7bdc4','#efcc96'][i]}" fill-rule="evenodd" stroke="#695568" stroke-width="2.4" stroke-linejoin="round"/>`);
export const activityTutorials={
  frog:['Kira jarak dari katak ke daun. Pilih jarak lompatan, kemudian tekan daun. Kalau nampak daun berbunga, singgah di situ dulu.',''],
  shadow:['Tengok benda di atas. Pilih bayang yang sama bentuk dan arah. Saiznya boleh berbeza.',''],
  brush:['Tekan gigi yang bertompok untuk memberusnya. Kalau masih ada tompok, tekan lagi. Pada tahap tertentu, bersihkan baris atas dulu.',''],
  fishing:['','Look at the fish order. Tap a fish to catch it, then check the bucket once it has the right number.'],
  chef:['','Read the recipe from left to right. Tap ingredients in order. Use the oven only when the recipe calls for it, then serve.']
};
export function activityBadge(kind){
  return {frog:frogArt,shadow:silhouette({prop:1,orientation:0,mirror:false},true),brush:toothArt(0),fishing:fishArt(fishColours[1]),chef:cookArt(9)}[kind];
}
export function activityProgress(r){
  const s=r.board;
  if(r.kind==='frog') return [s.visited.length+Number(r.done),r.checkpoints.length+1];
  if(r.kind==='shadow') return [s.step,r.stages.length];
  if(r.kind==='brush') return [r.teeth.reduce((n,t)=>n+t.marks-s.marks[t.id],0),r.teeth.reduce((n,t)=>n+t.marks,0)];
  return [s.order,r.orders.length];
}
function frog(r,action){
  const s=r.board;
  const next=r.plan.find(p=>p>s.pos);
  return `<div class="frog-pond" style="--pad-count:${r.goalPosition+1}">${Array.from({length:r.goalPosition+1},(_,i)=>{
      const flower=r.checkpoints.includes(i);
      const isCurrent=s.pos===i;
      const enabled=r.pads.includes(i)&&!s.crumbled.includes(i);
      const surface=flower?`★ ${i}`:r.weeds.includes(i)?'∿':i===r.goalPosition?'Tiba':i;
      const match=frogLanding(r,s,i)&&i===next;
      return enabled?button(action,'jump',i,`<span>${surface}</span>${isCurrent?frogArt:''}`,`class="frog-pad ${flower?'frog-flower':''} ${r.brittle.includes(i)?'frog-brittle':''}" aria-label="${i===r.goalPosition?'Tebing':`Daun ${i}`}${flower?' berbunga':''}${isCurrent?', kedudukan katak':''}" ${hint(match)}`):`<span class="frog-water" aria-hidden="true">${i}</span>`;
    }).join('')}</div><div class="row">${r.powers.map(n=>button(action,'power',n,`Lompat ${n} petak`,`aria-pressed="${n===s.strength}" ${hint(Math.abs((next??s.pos)-s.pos)===n)}`)).join('')}</div>`;
}
function shadow(r,action){
  const current=r.stages[r.board.step];
  return `<div class="shadow-prop">${silhouette(current.correct,false)}<strong>${props[current.correct.prop]}</strong></div>
    <div class="row shadow-stage">${current.choices.map((piece,i)=>button(action,'match',i,silhouette(piece,true,current.scale),`class="shadow-choice" aria-label="Bayang ${i+1}" ${hint(piece===current.correct)}`)).join('')}</div>`;
}
function brush(r,action){
  const s=r.board;
  const dirty=r.teeth.find(t=>s.marks[t.id]&&t.group===s.group)?.id;
  return `<div class="tooth-board" style="--tooth-cols:${r.columns}">${r.teeth.map(t=>button(action,'brush',t.id,toothArt(s.marks[t.id]),`class="tooth ${s.last===t.id?'just-brushed':''}" data-zone="${r.band>=3&&s.group===t.group}" aria-label="Gigi ${t.id+1}${s.marks[t.id]?', ada tompok':', bersih'}" ${hint(t.id===dirty)} ${s.marks[t.id]?'':'disabled'}`)).join('')}</div>`;
}
function fishing(r,action){
  const s=r.board, order=r.orders[s.order];
  return `<div class="fishing-pond">${r.schools.map((school,i)=>button(action,'land',i,`${fishArt(fishColours[i])}<strong>${s.left[i]}</strong>`,`class="fish-school" aria-label="${fishNames[i]} fish, ${s.left[i]} left" ${hint(order.colour===i&&s.caught<order.count)} ${s.left[i]?'':'disabled'}`)).join('')}</div>
    <div class="fish-order">${fishArt(fishColours[order.colour])}<strong>${fishNames[order.colour]} fish: ${s.caught} / ${order.count}</strong>${button(action,'check',0,'Check bucket',`class="accent" ${hint(s.caught===order.count)}`)}</div>`;
}
function chef(r,action){
  const s=r.board, order=r.orders[s.order];
  return `<section class="chef-order"><strong>${order.label}</strong><ol>${order.steps.map((id,i)=>`<li data-now="${i===s.steps.length}" data-finished="${i<s.steps.length}">${cookArt(id)}<span>${supplies[id]}</span></li>`).join('')}</ol></section>
    <div class="row chef-shelf">${[...r.shelf,8,9].map(i=>button(action,'cook',i,cookArt(i)+supplies[i],`class="chef-ingredient" ${hint(order.steps[s.steps.length]===i)}`)).join('')}</div>`;
}
const views={frog,shadow,brush,fishing,chef};
export const activityRenderers=Object.fromEntries(activities.map(kind=>[kind,views[kind]]));
