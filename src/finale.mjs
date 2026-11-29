export const finaleGames=['odd','bubbles','fruitcut','trace','stars'];
const range=n=>Array.from({length:n},(_,i)=>i);
const mod=(n,b)=>((n%b)+b)%b;
const rotate=(xs,n)=>xs.map((_,i)=>xs[mod(i+n,xs.length)]);
export const shapeNames=['Circle','Triangle','Square','Diamond'];
export const paperColors=['Coral','Blue','Gold','Mint'];
export const fruitNames=['Orange','Watermelon','Apple','Pineapple'];
const routes=[
 [[16,83],[38,33],[58,66],[80,17]],
 [[15,72],[30,27],[50,66],[69,27],[86,72]],
 [[22,20],[78,20],[78,76],[22,76],[22,20]],
 [[15,69],[32,38],[50,21],[69,38],[85,69]],
 [[19,36],[29,18],[49,31],[70,18],[82,37],[70,60],[50,79],[30,62]],
 [[14,70],[30,40],[47,72],[62,40],[78,68],[89,41]]
];
function odd(band,v){
  const count=[1,2,2,3,3][band];
  const rounds=range(count).map(i=>{
    const size=band<2?3:band===2?4:5;
    const answer=(v+i*2)%size;
    const property=band===0?'shape':band===1?'color':band===2?'dots':band===3?['shape','color','dots'][i]:
      ['shape','dots','color'][(i+v)%3];
    const shared=(v+i)%4;
    const items=range(size).map(j=>({
      shape:property==='shape'?(j===answer?(shared+1)%4:shared):mod(j+v+i,4),
      color:property==='color'?(j===answer?(shared+1)%4:shared):mod(j*3+v+i,4),
      dots:1+(property==='dots'?(j===answer?(shared+2)%4:shared):mod(j+i*2,4))
    }));
    return {property,answer,items};
  });
  return {rounds,prompt:'Find the tile that differs by the rule shown on each card.'};
}
function bubbles(band,v){
  const count=[2,3,3,4,4][band];
  const values=range(count+3).map(i=>1+mod(v+i,9));
  const pattern=band===0?[values[0],values[1]]:band===1?values.slice(0,count).sort((a,b)=>a-b):
    band===2?values.slice(0,count).sort((a,b)=>b-a):
    band===3?values.slice(0,count).filter((_,i)=>i%2===0):values.slice(0,count).filter((_,i)=>i%2===1);
  return {values:rotate(values,v+1),pattern,prompt:[
    'Pop the numbers shown on the two cards.',
    'Pop the listed numbers from smallest to largest.',
    'Pop the listed numbers from largest to smallest.',
    'Pop the first and third numbers on the strip. Leave the others.',
    'Pop the second and fourth numbers on the strip. Leave the others.'
  ][band],strip:band>=3?values.slice(0,count):pattern};
}
function fruitcut(band,v){
  const width=[4,6,6,8,12][band];
  const pieces=[2,2,3,4,3+(v%2)][band];
  const targets=range(pieces-1).map(i=>(i+1)*width/pieces);
  return {width,pieces,targets,fruit:v%4,prompt:[
    'Make two equal shares.',
    'Split the fruit into two equal shares.',
    'Make three equal shares. Place both cuts, then check.',
    'Cut the fruit into four equal shares.',
    'Check the number of shares before choosing your cuts.'
  ][band]};
}
function trace(band,v){
  const original=routes[(v+band)%routes.length];
  const points=(band===0?original.slice(0,3):band===1?original.slice(0,4):original).map(([x,y])=>[band===4?100-x:x,y]);
  return {points,prompt:'Start at 1 and follow the numbered dots to finish the drawing.'};
}
function stars(band,v){
  const width=band<2?3:4;
  const start=v%width;
  const rounds=[];
  let lane=start;
  for(let i=0;i<[3,4,4,5,6][band];i++){
    const direction=mod(v+i,3)-1;
    lane=Math.max(0,Math.min(width-1,lane+direction));
    const hazard=band>=2?mod(lane+1+(i%2),width):null;
    const bonus=band>=3&&i%2===0;
    rounds.push({lane,hazard,bonus});
  }
  return {start,width,rounds,required:rounds.length,prompt:[
    'Move the catcher under the star and catch it.',
    'Use one move at a time to follow the falling stars.',
    'Catch the stars while avoiding the grey rocks.',
    'Gold stars count as two. Keep away from the falling rocks.',
    'Plan your lane changes and reach the target before the sky is empty.'
  ][band]};
}
const builders={odd,bubbles,fruitcut,trace,stars};
export function finaleLevel(kind,level){
  const band=Math.floor((level-1)/6),v=(level-1)%6;
  return {kind,band,...builders[kind](band,v)};
}
export function finaleState(r){
  switch(r.kind){
    case 'odd':return {index:0};
    case 'bubbles':return {popped:[]};
    case 'fruitcut':return {cuts:[]};
    case 'trace':return {index:0};
    case 'stars':return {index:0,lane:r.start,moved:false,score:0,history:[]};
  }
}
const ok=(text,done=false)=>({ok:true,text,done});
const no=text=>({ok:false,text});
export function traceSample(points,index,samples){
  if(!samples.length) return index;
  const first=samples[0],start=points[index];
  if(!start||Math.hypot(first[0]-start[0],first[1]-start[1])>10) return index;
  for(let i=0;i<samples.length&&index<points.length;i++){
    const a=samples[Math.max(0,i-1)],b=samples[i];
    const steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));
    for(let j=0;j<=steps&&index<points.length;j++){
      const t=j/steps,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
      const [px,py]=points[index];
      if(Math.hypot(x-px,y-py)<=8) index++;
    }
  }
  return index;
}
export function finaleTurn(r,s,verb,n){
  if(r.kind==='odd'){
    if(n!==r.rounds[s.index].answer) return no('Use the rule on the card and compare each tile again.');
    s.index++;
    return ok('You found the odd one out!',s.index===r.rounds.length);
  }
  if(r.kind==='bubbles'){
    const value=r.values[n];
    if(value!==r.pattern[s.popped.length]) return no('Check which number comes next.');
    s.popped.push(value);
    return ok('Pop!',s.popped.length===r.pattern.length);
  }
  if(r.kind==='fruitcut'){
    if(verb==='clear'){s.cuts=[];return {};}
    if(verb==='cut'){
      if(s.cuts.includes(n)) s.cuts=s.cuts.filter(i=>i!==n);
      else if(s.cuts.length<r.targets.length) s.cuts.push(n);
      else return no('Remove an existing cut before adding another.');
      return {};
    }
    if(s.cuts.length!==r.targets.length||r.targets.some(i=>!s.cuts.includes(i))) return no('The shares are not equal yet. Compare how many units each share has.');
    return ok('The shares are equal!',true);
  }
  if(r.kind==='trace'){
    if(verb==='stroke'){
      if(n<=s.index||n>r.points.length) return no('Start at the next numbered dot.');
      s.index=n;
    } else {
      if(n!==s.index) return no('Follow the numbered dots in order.');
      s.index++;
    }
    return ok('Drawing point connected!',s.index===r.points.length);
  }
  if(verb==='undo'){
    const previous=s.history.pop();
    if(previous) Object.assign(s,previous);
    return {};
  }
  if(verb==='lane'){
    if(s.moved&&n!==s.lane) return no('You can move only once before catching.');
    if(Math.abs(n-s.lane)>1) return no('Move only one lane at a time.');
    if(n!==s.lane){
      s.history.push({index:s.index,lane:s.lane,moved:s.moved,score:s.score});
      s.moved=true;s.lane=n;
    }
    return {};
  }
  const round=r.rounds[s.index];
  if(s.lane===round.hazard) return no('A rock is falling here. Move to a different lane.');
  s.history.push({index:s.index,lane:s.lane,moved:s.moved,score:s.score});
  if(round.lane===s.lane) s.score+=round.bonus?2:1;
  s.index++;s.moved=false;
  if(s.index===r.rounds.length&&s.score<r.required){
    const previous=s.history.pop();
    Object.assign(s,previous);
    return no('You still need more stars. Undo an earlier catch or restart the level.');
  }
  return ok(round.lane===s.lane?'Star caught!':'The star passed by.',s.index===r.rounds.length);
}
