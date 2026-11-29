import { finaleGames, finaleLevel, finaleState, finaleTurn } from './finale.mjs';
import { wordGames, wordLevel, wordState, wordTurn } from './words.mjs';
import { trails, trailLevel, trailState, trailTurn } from './trails.mjs';
import { expeditions, expeditionLevel, expeditionState, expeditionTurn } from './expedition.mjs';
import { discovery, discoveryLevel, discoveryState, discoveryTurn } from './discovery.mjs';
import { workshops, workshopLevel, workshopState, workshopTurn } from './workshop.mjs';
import { activities, activityLevel, activityState, activityTurn } from './activities.mjs';
import { playgrounds, playgroundLevel, playgroundState, playgroundTurn } from './playgrounds.mjs';
export const boardGames = ['shapes','pattern','pizza','maze','lock',...playgrounds,...activities,...workshops,...discovery,...expeditions,...trails,...wordGames,...finaleGames];
const wrap=(n,base)=>((n%base)+base)%base;
const range=n=>Array.from({length:n},(_,i)=>i);

export function boardLevel(game,level) {
  if(finaleGames.includes(game)) return finaleLevel(game,level);
  if(wordGames.includes(game)) return wordLevel(game,level);
  if(trails.includes(game)) return trailLevel(game,level);
  if(expeditions.includes(game)) return expeditionLevel(game,level);
  if(discovery.includes(game)) return discoveryLevel(game,level);
  if(workshops.includes(game)) return workshopLevel(game,level);
  if(activities.includes(game)) return activityLevel(game,level);
  if(playgrounds.includes(game)) return playgroundLevel(game,level);
  const band=Math.floor((level-1)/6), variant=(level-1)%6;
  if(game==='shapes'){
    const count=band<2?1:band===4?3:2;
    const slots=range(count).map(i=>({
      form:(variant+i)%6,
      angle:band===0?0:(variant+i+Math.floor(variant/2))%4,
      flipped:band>=3&&(variant+i)%2===0
    }));
    const pieces=slots.map((slot,i)=>({
      ...slot,angle:band===0?0:wrap(slot.angle+1+(i+variant)%3,4),
      flipped:band>=3?!slot.flipped:false
    }));
    pieces.push({form:(variant+count)%6,angle:0,flipped:false});
    if(band>=2) pieces.push({...pieces[0],form:(variant+count+1)%6});
    if(variant%2===0) pieces.reverse();
    return {kind:game,band,slots,pieces,prompt:[
      'Cari kepingan yang sama bentuk dengan lubang.',
      'Pilih kepingan, kemudian pusing sampai muat.',
      'Isi lubang satu demi satu. Pusing kepingan kalau perlu.',
      'Cuba pusing atau terbalikkan kepingan sampai muat.',
      'Isi ketiga-tiga lubang. Tengok bentuk dan arah setiap kepingan.'
    ][band]};
  }
  if(game==='pattern') {
    const a=variant%5,b=(a+1+Math.floor(variant/2))%5,c=(b+1)%5===a?(b+2)%5:(b+1)%5;
    const unit=[[a,b],[a,a,b],[a,b,c],[a,b,b,c],[a,b,c,b,a]][band];
    const len=unit.length*2+(band===4?2:1);
    const row=range(len).map(i=>unit[wrap(i+(band===4?variant:0),unit.length)]);
    const blanks=[
      [len-1],[len-2,len-1],[variant%3+2,len-1],
      [2+variant%2,6,len-1],[variant%3,5+variant%2,len-2,len-1]
    ][band].sort((x,y)=>x-y);
    return {kind:game,band,row,blanks,palette:[a,b,c],prompt:[
      'Dua bentuk ini berulang. Apa bentuk seterusnya?',
      'Tiga bentuk ini berulang. Isi dua petak terakhir.',
      'Isi petak di tengah, kemudian sambung coraknya.',
      'Cari empat bentuk yang berulang. Isi petak kosong.',
      'Corak ini bermula di tengah ulangan. Cari bentuk yang hilang.'
    ][band]};
  }
  if(game==='pizza'){
    const slices=band<2?4+2*(variant%2):band===2?6+2*(variant%2):band===3?8:12;
    const orders=band===0?[1+variant%3]:band===1?[1+variant%2,1+Math.floor(variant/2)%3]:
      band===2?[slices/2,variant%2===0?1:2]:band===3?[slices/4,slices/2]:[slices/3,slices/4,1+variant%3];
    const phrases=orders.map((n,i)=>{
      if(band===2&&i===0) return 'half the pizza';
      if(band===3) return i===0?'one quarter of the pizza':'half the pizza';
      if(band===4&&i<2) return i===0?'one third of the pizza':'one quarter of the pizza';
      return n===1?'1 slice':n+' slices';
    });
    const unavailable=band>=3?[variant%slices]:[];
    return {kind:game,band,slices,orders,phrases,unavailable,prompt:band===0?'Place the slices on the plate.':band<3?'Fill each plate in turn.': 'Fill each plate. Leave the marked slice for the chef.'};
  }
  if(game==='lock'){
    const alphabet=['amber','coral','mint','violet','sky'];
    const length=band<2?2:3;
    const pair=(first,second)=>[first,second,(first+second+1)%5].slice(0,length);
    const back=variant===5?3:2;
    const direction=variant===5?-1:1;
    const target=band===4?[variant%5,(variant+back)%5,variant%5]:band===3?range(3).map(i=>wrap(variant+i*direction,5)):pair(variant%5,(variant+1+Math.floor(variant/2))%5);
    const choices=band===0?3:band<3?4:5;
    const clues=band<2?target.map((n,i)=>'Dial '+(i+1)+': '+alphabet[n]):band===2?
      ['Start with '+alphabet[target[0]]+'.','End with '+alphabet[target[2]]+'.','Between them: '+alphabet[target[1]]+'.']:
      band===3?['The first dial is '+alphabet[target[0]]+'.',direction===1?'Each dial steps one colour forward on the ribbon. Loop back after sky.':'Each dial steps one colour back on the ribbon. Loop back before amber.']:
      ['The two outer dials match.','The middle is '+alphabet[target[1]]+'. From the middle colour on the ribbon, step back '+back+' colours to find the outer colour. Loop back before amber.'];
    const dials=target.map((n,i)=>range(choices).map(j=>wrap(n+1+j+i,5)));
    // Each dial exposes its target once, even when only three colours are available.
    for(let i=0;i<length;i++) if(!dials[i].includes(target[i])) dials[i][choices-1]=target[i];
    for(let i=0;i<length;i++) if(dials[i][0]===target[i]) dials[i].push(dials[i].shift());
    return {kind:game,band,target,dials,alphabet,clues,prompt:'Turn the dials to open the treasure chest.'};
  }
  return mazeLevel(level,band,variant);
}

export function neighbours(size,pos) {
  const x=pos%size,y=Math.floor(pos/size);
  return [y>0?pos-size:-1,x<size-1?pos+1:-1,y<size-1?pos+size:-1,x>0?pos-1:-1];
}
function mazeLevel(level,band,variant){
  const size=[3,4,4,5,6][band];
  const cells=range(size*size).map(()=>[]);
  const start=variant%2===0?0:size-1;
  const stack=[start], seen=new Set(stack), paths=new Map([[start,[start]]]);
  let seed=level*173+31;
  while(stack.length){
    const current=stack.at(-1);
    const options=neighbours(size,current).filter(n=>n>=0&&!seen.has(n));
    if(!options.length){stack.pop();continue;}
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const next=options[Math.floor(seed/4294967296*options.length)];
    seen.add(next);cells[current].push(next);cells[next].push(current);
    paths.set(next,[...paths.get(current),next]);stack.push(next);
  }
  const ranked=[...paths].sort((a,b)=>b[1].length-a[1].length);
  const exits=ranked.filter(([pos])=>pos!==start&&cells[pos].length===1);
  const exit=exits[(variant+band)%Math.min(3,exits.length)][0];
  const main=paths.get(exit);
  const branches=ranked.filter(([p])=>!main.includes(p));
  const checkpoints=band<2?[]:band===2?[main[Math.floor(main.length/2)]]:
    band===3?[branches[0]?.[0]??main[1]]:[branches[0]?.[0]??main[1],main[Math.floor(main.length/2)]];
  const goal=band===0?'Follow the path to the lantern.':band===1?'Find the lantern. Turn back when a path ends.':
    band===2?'Collect the blue key, then go to the lantern.':
    band===3?'Find the blue key on a side path, then reach the lantern.':'Collect blue first, then gold. Finish at the lantern.';
  return {kind:'maze',band,size,cells,start,exit,checkpoints,prompt:goal};
}
export function openBoard(level){
  if(finaleGames.includes(level.kind)) return finaleState(level);
  if(wordGames.includes(level.kind)) return wordState(level);
  if(trails.includes(level.kind)) return trailState(level);
  if(expeditions.includes(level.kind)) return expeditionState(level);
  if(discovery.includes(level.kind)) return discoveryState(level);
  if(workshops.includes(level.kind)) return workshopState(level);
  if(activities.includes(level.kind)) return activityState(level);
  if(playgrounds.includes(level.kind)) return playgroundState(level);
  switch(level.kind){
    case 'shapes':return {selected:null,pose:null,used:[],slot:0};
    case 'pattern':return {placed:[],slot:0};
    case 'pizza':return {served:[],selected:[],order:0};
    case 'maze':return {position:level.start,key:0};
    case 'lock':return {values:level.dials.map(options=>options[0])};
  }
}
export function boardTurn(level,state,verb,value) {
  if(finaleGames.includes(level.kind)) return finaleTurn(level,state,verb,value);
  if(wordGames.includes(level.kind)) return wordTurn(level,state,verb,value);
  if(trails.includes(level.kind)) return trailTurn(level,state,verb,value);
  if(expeditions.includes(level.kind)) return expeditionTurn(level,state,verb,value);
  if(discovery.includes(level.kind)) return discoveryTurn(level,state,verb,value);
  if(workshops.includes(level.kind)) return workshopTurn(level,state,verb,value);
  if(activities.includes(level.kind)) return activityTurn(level,state,verb,value);
  if(playgrounds.includes(level.kind)) return playgroundTurn(level,state,verb,value);
  switch(level.kind){
    case 'shapes':{
      if(verb==='piece'&&!state.used.includes(value)){
        state.selected=value;state.pose={...level.pieces[value]};return {};
      }
      if(!state.pose) return {};
      if(verb==='rotate') state.pose.angle=(state.pose.angle+1)%4;
      if(verb==='mirror') state.pose.flipped=!state.pose.flipped;
      if(verb!=='fit') return {};
      const target=level.slots[state.slot];
      if(Object.keys(target).some(k=>state.pose[k]!==target[k])) return {ok:false,text:'Belum muat lagi. Tengok bentuk dan arah kepingan.'};
      state.used.push(state.selected);state.selected=null;state.pose=null;state.slot++;
      return {ok:true,done:state.slot===level.slots.length,text:'Dah muat!'};
    }
    case 'pattern':{
      const at=level.blanks[state.slot];
      if(value!==level.row[at]) return {ok:false,text:'Cari kumpulan bentuk yang berulang, kemudian cuba lagi.'};
      state.placed.push(at);state.slot++;
      return {ok:true,done:state.slot===level.blanks.length,text:'Corak semakin lengkap!'};
    }
    case 'pizza':{
      if(verb==='slice'){
        if(level.unavailable.includes(value)||state.served.includes(value)) return {};
        state.selected=state.selected.includes(value)?state.selected.filter(i=>i!==value):[...state.selected,value];
        return {};
      }
      const expected=level.orders[state.order];
      if(state.selected.length!==expected) return {ok:false,text:state.selected.length<expected?'This plate needs more slices.':'Take a slice off the plate and try again.'};
      state.served.push(...state.selected);state.selected=[];state.order++;
      return {ok:true,done:state.order===level.orders.length,text:'Plate delivered!'};
    }
    case 'maze':{
      const next=verb==='direction'?neighbours(level.size,state.position)[value]:value;
      if(next===state.position) return {};
      if(!level.cells[state.position].includes(next)) return {ok:false,text:'A hedge blocks that way. Follow an open path.'};
      state.position=next;
      const found=level.checkpoints[state.key]===next;
      if(found) state.key++;
      const reached=next===level.exit;
      if(reached&&state.key<level.checkpoints.length) return {ok:false,text:'Find the remaining key before leaving.'};
      return {ok:found||reached?true:undefined,done:reached,text:found?'Key found!':'Keep following the path.'};
    }
    case 'lock':{
      if(verb==='dial'){
        const options=level.dials[value];
        state.values[value]=options[(options.indexOf(state.values[value])+1)%options.length];
        return {};
      }
      const done=level.target.every((n,i)=>state.values[i]===n);
      return {ok:done,done,text:done?'The treasure chest is open!':'Compare each dial with the clues and try again.'};
    }
  }
}
export function mazeHint(level,state){
  const target=level.checkpoints[state.key]??level.exit;
  const queue=[[state.position,state.position]],seen=new Set([state.position]);
  for(const [pos,step] of queue){
    if(pos===target) return step;
    for(const next of level.cells[pos]) if(!seen.has(next)){
      seen.add(next);queue.push([next,pos===state.position?next:step]);
    }
  }
}
