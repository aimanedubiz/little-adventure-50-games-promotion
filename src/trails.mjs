export const trails=['colourtrain','tower','rabbit','monster','butterfly'];
const range=n=>Array.from({length:n},(_,i)=>i);
const wrap=(n,base)=>((n%base)+base)%base;
const rotate=(items,n)=>items.map((_,i)=>items[wrap(i+n,items.length)]);
export const colorNames=['merah','biru','kuning','hijau','ungu'];
export const shapeNames=['bulat','segi tiga','segi empat'];

function colourtrain(band,v){
  const goods=range([3,4,5,5,6][band]).map(i=>{
    const id=(i+v)%5, shape=(i*2+v)%3;
    const dock=band===0?id%2:band===1?id%3:band===2?shape:band===3?(id+shape)%3:(id+shape*2)%3;
    return {id,shape,dock};
  });
  const stations=Array.from({length:band===0?2:3},(_,dock)=>{
    const badges=goods.filter(g=>g.dock===dock);
    const values=[...new Set(badges.map(g=>band<2?g.id:band===2?g.shape:g.id*3+g.shape))];
    return values.sort((a,b)=>a-b);
  });
  return {goods,stations,prompt:[
    'Hantar gerabak ke stesen yang menerima warnanya.',
    'Pilih stesen yang sepadan dengan tanda warna gerabak.',
    'Pilih stesen berdasarkan bentuk muatan gerabak.',
    'Semak warna dan bentuk muatan bersama-sama.',
    'Periksa kedua-dua tanda muatan sebelum menghantar setiap gerabak.'
  ][band]};
}
function tower(band,v){
  const heights=band<2?[1,2,3]:band===2?[1,2,3,4]:[1,2,3,4,5];
  const desired=range(band<2?2:3).map((_,i)=>heights[(v+i)%heights.length]);
  const trays=rotate(heights,v);
  return {trays,desired,max:band<2?2:band===2?3:band===3?4:5,total:desired.reduce((s,n)=>s+n,0),
    strict:band===1||band===4,shade:v%5,prompt:[
    'Pilih dua blok supaya tinggi menara sama dengan garis sasaran.',
    'Bina menara mengikut susunan blok daripada bawah ke atas.',
    'Gabungkan tiga blok atau kurang untuk mencapai garis sasaran.',
    'Bina menara yang sama tinggi. Cuba gabungan blok yang berbeza.',
    'Capai tinggi sasaran dan ikut susunan blok yang ditunjukkan.'
  ][band]};
}
function rabbit(band,v){
  const hops=range([4,5,5,6,6][band]).map(i=>band===0?1+v%2:1+wrap(v+i,band<3?2:3));
  const path=[0];
  for(const amount of hops) path.push(path.at(-1)+amount);
  const goal=path.at(-1);
  const safe=new Set(path);
  const stones=range(goal).filter(i=>!safe.has(i));
  const carrots=band<1?[path[2]]:band<3?[path[1],path.at(-2)]:[path[1],path[3],path.at(-2)];
  const signed=range(goal+1).map(i=>safe.has(i)?(carrots.includes(i)?'carrot':i===goal?'home':'grass'):'stone');
  return {hops,path,goal,stones,carrots,signed,maxJump:band===0?1+v%2:band<3?2:3, cap:band===4?hops.length+1:null,prompt:[
    'Lompat ke rumput dan kutip lobak sebelum sampai ke rumah.',
    'Pilih jarak lompatan yang sesuai dan kutip kedua-dua lobak.',
    'Kira petak untuk melangkau batu tanpa terlepas lobak.',
    'Pilih satu, dua atau tiga petak untuk melepasi batu.',
    'Kutip semua lobak sebelum sampai ke rumah dalam had lompatan.'
  ][band]};
}
function monster(band,v){
  const target=band===0?2+v:band===1?4+v:band===2?5+v:band===3?6+v:8+v;
  const start=band<2?0:band===2?1+v%3:target+2+v%3;
  const changes=band<1?[1]:band<2?[1,2]:band===2?[1,2,3]:band===3?[-2,-1,1,2]:[-3,-2,-1,1,3];
  const limit=band===4?3:null;
  return {target,start,changes,limit,prompt:[
    'Feed the monster one snack at a time. Stop at its target number.',
    'Choose snack cards to reach the target exactly.',
    'The monster already has some snacks. Feed it only what is missing.',
    'Remove snacks from the full bowl to reach the target.',
    'Reach the target in three moves or fewer. You can add or remove snacks.'
  ][band]};
}
const sets=['ABCD','EFGH','IJKL','MNOP','QRST','UVWX'];
function butterfly(band,v){
  const sequence=sets[v];
  const length=band<2?2:band===2?3:4;
  const targets=[...sequence.slice(0,length)].map((letter,i)=>({letter,lower:band>=1&&(band!==4||i%2===1)}));
  if(band===4) targets.reverse();
  const choices=rotate([...sequence, v===5?'Y':'Z'],v+1);
  return {targets,choices,prompt:[
    'Land each butterfly on the matching capital letter.',
    'Pair capital letters with their lowercase forms.',
    'Match the letters in order from left to right.',
    'Complete the row by matching all four letters.',
    'Match mixed-case letters in the displayed order.'
  ][band]};
}
const levels={colourtrain,tower,rabbit,monster,butterfly};
export function trailLevel(kind,level){
  const band=Math.floor((level-1)/6),v=(level-1)%6;
  return {kind,band,...levels[kind](band,v)};
}
export function trailState(r){
  switch(r.kind){
    case 'colourtrain':return {index:0};
    case 'tower':return {blocks:[]};
    case 'rabbit':return {pos:0,carrots:[],moves:0,history:[]};
    case 'monster':return {count:r.start,moves:0};
    case 'butterfly':return {index:0};
  }
}
const ok=(text,done=false)=>({ok:true,done,text});
const no=text=>({ok:false,text});
export function trailTurn(r,s,verb,n){
  if(r.kind==='colourtrain'){
    if(n!==r.goods[s.index].dock) return no('Semak tanda pada gerabak dan stesen.');
    s.index++;
    return ok('Gerabak sampai ke stesen!',s.index===r.goods.length);
  }
  if(r.kind==='tower'){
    if(verb==='clear'){s.blocks=[];return {};}
    if(verb==='add'){
      if(s.blocks.length>=r.max) return no('Had blok sudah penuh. Kosongkan menara untuk mencuba semula.');
      s.blocks.push(r.trays[n]);return {};
    }
    if(s.blocks.reduce((sum,h)=>sum+h,0)!==r.total||r.strict&&(s.blocks.length!==r.desired.length||s.blocks.some((h,i)=>h!==r.desired[i]))) return no('Bandingkan tinggi dan susunan menara dengan contoh.');
    return ok('Menara siap!',true);
  }
  if(r.kind==='rabbit'){
    if(verb==='undo'){
      const previous=s.history.pop();
      if(previous) Object.assign(s,previous);
      return {};
    }
    const next=s.pos+n;
    if(n<1||n>r.maxJump||next>r.goal||r.stones.includes(next)) return no('Arnab perlu mendarat di atas rumput.');
    if(next===r.goal&&s.carrots.length!==r.carrots.length) return no('Kutip semua lobak sebelum pulang. Undur jika ada lobak yang tertinggal.');
    if(r.cap!==null&&s.moves>=r.cap) return no('Had lompatan sudah habis. Undur dan pilih laluan semula.');
    s.history.push({pos:s.pos,carrots:[...s.carrots],moves:s.moves});
    s.pos=next;s.moves++;
    if(r.carrots.includes(next)) s.carrots.push(next);
    return ok(next===r.goal?'Arnab dah sampai!':'Arnab melompat!',next===r.goal);
  }
  if(r.kind==='monster'){
    if(verb==='clear'){s.count=r.start;s.moves=0;return {};}
    if(verb==='feed'){
      if(r.limit!==null&&s.moves>=r.limit) return no('The move limit is reached. Clear the bowl to try again.');
      const next=s.count+r.changes[n];
      if(next<0||next>18) return no('That would empty the bowl too far or overfill it.');
      s.count=next;s.moves++;
      return {};
    }
    if(s.count!==r.target) return no('Check the target number before serving.');
    return ok('The monster has the right number of snacks!',true);
  }
  if(r.choices[n]!==r.targets[s.index].letter) return no('Check the letter on the butterfly again.');
  s.index++;
  return ok('Matching letter!',s.index===r.targets.length);
}
