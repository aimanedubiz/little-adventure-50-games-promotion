export const activities=['frog','shadow','brush','fishing','chef'];
const range=n=>Array.from({length:n},(_,i)=>i);
const shift=(array,steps)=>array.map((_,i)=>array[(i+steps)%array.length]);
export const props=['cerek','payung','layang-layang','loceng','rama-rama','ikan','epal','cawan'];
export const ingredient=['bread','cheese','tomato','lettuce','banana','berries','yoghurt','oats'];

function frog(band,variant){
  const powers=[[1+variant%2],[1,2],[1,2,3],[1,2,3],[1,2,3]][band];
  const checkpoints=[];
  const pads=[0];
  let pos=0;
  for(let i=0;i<[3+Math.floor(variant/2),4,4,5,5][band];i++){
    const strength=band===0?powers[0]:powers[(i+variant+Math.floor(variant/2))%powers.length];
    pos+=strength;
    pads.push(pos);
    if((band>=2&&i===1)||(band===4&&i===3)) checkpoints.push(pos);
  }
  const goalPosition=pos;
  const extras=range(goalPosition).filter(i=>!pads.includes(i));
  const decoys=extras.filter(i=>(i+variant)%2===0).slice(0,band>=3?3:0);
  const weeds=extras.filter(i=>!decoys.includes(i)).slice(0,band>=3?2:0);
  const brittle=band===4?[pads[1],pads[3]]:[];
  return {powers,pads:[...pads,...decoys,...weeds],plan:pads.slice(1),weeds,checkpoints,brittle,goalPosition,
    prompt:['Lompat ikut jarak yang diberi hingga sampai ke tebing.',
      'Kira jarak sebelum melompat. Pilih lompatan pendek atau panjang.',
      'Singgah di daun berbunga dulu, kemudian lompat ke tebing.',
      'Singgah di daun berbunga. Elakkan daun yang terlilit rumpai.',
      'Singgah di kedua-dua daun berbunga. Daun retak hanya boleh dipijak sekali.'][band]};
}
function shadow(band,variant){
  const stages=range(band<2?2:3).map(i=>{
    const target=(variant+i*3)%props.length;
    const orientation=band<2?0:(variant+i)%4;
    const mirror=band>=3&&(variant+i)%2===1;
    const correct={prop:target,orientation,mirror};
    const choices=[
      correct,
      band<2?{prop:(target+1)%8,orientation,mirror}:{prop:target,orientation:(orientation+1)%4,mirror},
      band<3?{prop:(target+3)%8,orientation,mirror}:{prop:target,orientation,mirror:!mirror}
    ];
    if(band===4) choices.push({prop:(target+6)%8,orientation:(orientation+3)%4,mirror});
    return {correct,choices:shift(choices,(variant+i)%choices.length),scale:band>=1?1.08+(variant%3)*.1:1};
  });
  return {stages,prompt:[
    'Cari bayang yang sama bentuk dengan benda di atas.',
    'Bayang boleh jadi lebih besar. Tengok bentuknya.',
    'Tengok bentuk dan arah benda sebelum pilih bayangnya.',
    'Perhatikan bahagian kiri dan kanan. Cari bayang yang sepadan.',
    'Bandingkan bentuk, arah dan sisi. Saiz bayang boleh berbeza.'
  ][band]};
}
function brush(band,variant){
  const rows=band===0?1:2;
  const columns=band<2?4:5;
  const groupFor=i=>band<3?0:band===3?Math.floor(i/columns):((i%columns<Math.ceil(columns/2)?0:1)+2*Math.floor(i/columns));
  const teeth=range(rows*columns).map(i=>({id:i,group:groupFor(i),
    marks:band===0?Number((i+variant)%3!==0):
      band===1?Number((i+variant)%4!==0):
      band===2?(i+variant)%3:
      1+(i+variant)%2}));
  return {columns,teeth,prompt:[
    'Cari gigi yang ada tompok. Berus sampai bersih.',
    'Berus gigi yang bertompok di baris atas dan bawah.',
    'Ada gigi yang perlu diberus dua kali. Tengok jika tompok masih ada.',
    'Bersihkan baris atas dulu, kemudian baris bawah.',
    'Mulakan di bahagian atas kiri, kemudian atas kanan. Ulang langkah yang sama di baris bawah.'
  ][band]};
}
function fishing(band,variant){
  const first=1+(variant%3);
  const counts=band<2?[first,1+Math.floor(variant/2)%3]:band<4?[2+variant%3,2+Math.floor(variant/2)%3]:[2+variant%3,1+Math.floor(variant/2)%3,2];
  const caught=band>=2?Math.min(counts[0]-1,1+variant%2):0;
  const schools=counts.map((count,i)=>({colour:i,count:count+(band>=3?1:0)}));
  const orders=counts.map((count,i)=>({colour:i,count,preloaded:i===0?caught:0}));
  return {schools,orders,prompt:[
    'Catch the fish shown on each order card.',
    'Count the fish as you fill each bucket.',
    'Some fish are already in the bucket. Catch only what is missing.',
    'Extra fish are in the pond. Leave them there when your order is full.',
    'Fill all three orders. Count the fish already in the first bucket.'
  ][band]};
}
function chef(band,variant){
  const fruit=variant%2===0;
  const spread=fruit?4:2;
  const topping=fruit?5:3;
  const extra=[1,5,3,4,2,7][variant];
  const recipes=[
    [{label:fruit?'Toast':'Yoghurt bowl',steps:fruit?[0,8,9]:[6,variant===1?5:variant===3?4:7,9]}],
    [{label:'Toast with topping',steps:[0,extra,8,9]},{label:'Banana yoghurt',steps:[6,4,5,9]}],
    [{label:fruit?'Warm fruit oats':'Warm toast',steps:[fruit?7:0,fruit?6:1,8,extra,9]}],
    [{label:fruit?'Banana and berry toast':'Tomato and lettuce toast',steps:[0,8,spread,topping,9]},
      {label:'Yoghurt bowl',steps:[6,variant%3===0?7:variant%3===1?5:4,9]}],
    [{label:fruit?'Fruit breakfast':'Tomato toast',steps:[fruit?7:0,fruit?6:1,8,spread,topping,9]},
      {label:'Breakfast bowl',steps:[6,5,variant%3===0?7:variant%3===1?4:5,9]}]
  ][band];
  const orders=shift(recipes,variant%recipes.length);
  const shelf=shift(range(8),variant);
  return {orders,shelf,prompt:'Follow the recipe card. Add the ingredients, cook if needed, then serve the dish.'};
}
const builders={frog,shadow,brush,fishing,chef};
export function activityLevel(kind,level){
  const band=Math.floor((level-1)/6),variant=(level-1)%6;
  return {kind,band,...builders[kind](band,variant)};
}
export function activityState(level){
  switch(level.kind){
    case 'frog':return {pos:0,strength:level.powers[0],visited:[],crumbled:[]};
    case 'shadow':return {step:0};
    case 'brush':return {marks:level.teeth.map(t=>t.marks),group:0,last:null};
    case 'fishing':return {order:0,caught:level.orders[0].preloaded,left:level.schools.map(s=>s.count)};
    case 'chef':return {order:0,steps:[]};
  }
}
const ok=(text,done=false)=>({ok:true,text,done});
const retry=text=>({ok:false,text});
export function frogLanding(level,state,to){
  const next=level.checkpoints[state.visited.length];
  if(to===state.pos) return false;
  return Math.abs(to-state.pos)===state.strength&&level.pads.includes(to)&&
    !level.weeds.includes(to)&&!state.crumbled.includes(to)&&(to!==level.goalPosition||next===undefined);
}
export function activityTurn(r,s,verb,value){
  switch(r.kind){
    case 'frog':{
      if(verb==='power'){s.strength=value;return {};}
      if(value===s.pos) return {};
      if(!frogLanding(r,s,value)) return retry(value===r.goalPosition&&s.visited.length<r.checkpoints.length?
        'Singgah di daun berbunga dulu.':'Belum boleh sampai ke daun itu. Cuba jarak lain.');
      if(r.brittle.includes(s.pos)) s.crumbled.push(s.pos);
      s.pos=value;
      const flower=r.checkpoints[s.visited.length]===value;
      if(flower) s.visited.push(value);
      return ok(flower?'Dah singgah di daun berbunga!':'Lompatan tepat!',value===r.goalPosition);
    }
    case 'shadow':{
      const stage=r.stages[s.step];
      if(stage.choices[value]!==stage.correct) return retry('Cuba tengok tepi bentuk dan arahnya sekali lagi.');
      s.step++;
      return ok('Bayang sepadan!',s.step===r.stages.length);
    }
    case 'brush':{
      if(!s.marks[value]) return {};
      if(r.teeth[value].group!==s.group) return retry(r.band===4?'Siapkan bahagian yang bercahaya dulu.':'Siapkan baris atas dulu.');
      s.marks[value]--;
      s.last=value;
      if(s.marks.every((n,i)=>!n||r.teeth[i].group!==s.group)) s.group++;
      const clean=s.marks.every(n=>n===0);
      return ok(clean?'Dah bersih semuanya!':s.marks[value]?'Masih ada satu tompok.':'Gigi ini dah bersih!',clean);
    }
    case 'fishing':{
      const order=r.orders[s.order];
      if(verb==='land'){
        if(value!==order.colour) return retry('Check the colour on the order card.');
        if(s.caught>=order.count) return retry('The bucket is full. Check the order now.');
        if(!s.left[value]) return {};
        s.left[value]--;s.caught++;
        return ok('Fish in the bucket!');
      }
      if(s.caught!==order.count) return retry('Count how many more fish you need.');
      s.order++;
      if(s.order===r.orders.length) return ok('All orders filled!',true);
      s.caught=r.orders[s.order].preloaded;
      return ok('Order filled. Here comes the next bucket!');
    }
    case 'chef':{
      const recipe=r.orders[s.order];
      if(value!==recipe.steps[s.steps.length]) return retry('Look at the next picture on the recipe card.');
      if(value===9){
        s.order++;
        s.steps=[];
        return ok('Dish served!',s.order===r.orders.length);
      }
      s.steps.push(value);
      return ok(value===8?'Food warmed!':'Ingredient added!');
    }
  }
}
