export const discovery=['monkey','cookies','letters','paint','rescue'];
const range=n=>Array.from({length:n},(_,i)=>i);
const mod=(a,b)=>((a%b)+b)%b;
export const fruit=['Pisang','Betik','Mangga','Tembikai','Jambu','Nanas'];
export const paints=['Red','Yellow','Blue','Orange','Green','Purple'];
const letters=['BOLA','IKAN','BUKU','SUSU','RUSA','MATA'];
const mix=[[0,1],[1,2],[0,2]];

function monkey(band,v){
  const target=v;
  const alternate=(v+2)%fruit.length;
  const hungry=band===4?4:band>=2?3:2;
  const orders=range(hungry).map((_,i)=>({fruit:i%2&&band>=2?alternate:target,ripe:band>=3?i%3!==2:null}));
  const baskets=range(4).map((_,i)=>({
    fruit:[target,alternate,(v+1)%6,(v+3)%6][i],
    ripe:true
  }));
  if(band>=3) baskets.push({fruit:target,ripe:false},{fruit:alternate,ripe:false});
  return {orders,baskets:baskets.slice(v%3).concat(baskets.slice(0,v%3)),prompt:[
    'Pilih buah yang Momo minta.',
    'Isi setiap pinggan Momo dengan buah yang ditunjukkan.',
    'Momo mahu dua jenis buah secara bergilir. Tengok pesanannya setiap kali.',
    'Tengok jenis buah dan sama ada buah itu masak atau muda.',
    'Lengkapkan semua pinggan. Pesanan bertukar selepas setiap pinggan.'
  ][band]};
}
function cookies(band,v){
  const count=band===0?1+v:band===1?1+(v%3):2+(v%3);
  const jars=band===0?[count]:band===1?[count,count]:band===2?[count,count+1]:band===3?[count,count,count]:
    [count,count+1,Math.floor(v/2)+1];
  const available=jars.reduce((n,x)=>n+x,0)+(band>=2?v%3:0);
  return {jars,available,prompt:[
    'Isi balang dengan bilangan biskut yang diminta.',
    'Bahagikan biskut sama banyak ke dalam dua balang.',
    'Isi setiap balang mengikut bilangannya. Biskut lebih boleh tinggal di atas dulang.',
    'Bahagikan biskut sama banyak ke dalam tiga balang.',
    'Isi ketiga-tiga balang dengan jumlah yang tepat.'
  ][band]};
}
function letterLevel(band,v){
  const word=letters[v];
  const length=band===0?1:band===1?2:word.length;
  const size=band<2?3:4;
  const foundWord=word.slice(0,length);
  const paths=[
    [0,1,2,3], [12,8,4,0], [15,14,13,12], [3,7,11,15], [0,5,10,15], [12,9,6,3]
  ];
  const path=(band<2?range(length).map(i=>v%size*size+i):paths[(v+(band===4?3:0))%paths.length].slice(0,length));
  const filler=[...'CDEFGHJLNPTVWYZ'].filter(letter=>!foundWord.includes(letter));
  const grid=range(size*size).map(i=>filler[(i*5+v)%filler.length]);
  for(const [i,cell] of path.entries()) grid[cell]=foundWord[i];
  return {word:foundWord,size,grid,path,whole:band>=2,prompt:[
    'Cari huruf besar yang sama seperti kad.',
    'Cari dua huruf pada kad, ikut turutan dari kiri.',
    'Cari huruf untuk membina perkataan pada kad.',
    'Jejak perkataan dari huruf pertama hingga huruf terakhir.',
    'Perkataan boleh menghala ke tepi, ke atas, ke bawah atau menyerong.'
  ][band]};
}
function paint(band,v){
  const count=[2,3,3,4,5][band];
  const pattern=range(count).map(i=>band<2?(v+i)%3:mod(v+i*(1+v%2)+(band===4?i%2:0),6));
  return {pattern,blend:band>=2,prompt:[
    'Pick a colour and paint the matching patch.',
    'Look at the reference and paint each numbered patch.',
    'Mix two primary colours to make the orange, green or purple you need.',
    'Copy the reference. Empty the mixing cup whenever you need a different blend.',
    'Check every patch against the reference. You can repaint any patch before submitting.'
  ][band]};
}
export function rescueNext(r,pos,direction){
  const width=r.width;
  const row=Math.floor(pos/width),col=pos%width;
  if(direction===0) return row>0?pos-width:-1;
  if(direction===1) return col<width-1?pos+1:-1;
  if(direction===2) return row<r.height-1?pos+width:-1;
  return col>0?pos-1:-1;
}
function rescue(band,v){
  const width=band<2?4:5,height=band<2?3:4;
  const path=[];
  for(let row=0;row<height;row++){
    const cells=range(width).map(i=>row*width+(row%2===v%2?i:(width-1-i)));
    path.push(...(row===height-1?cells.slice(0,3+(v%2)):cells));
  }
  const landing=path[band<2?2:3];
  const start=path[0],exit=path.at(-1);
  const first=1+Math.floor(v/2);
  const middle=Math.floor(path.length/2)+v%2;
  const fish=band<1?[path[first]]:band<3?[path[first],path[middle]]:[path[first],path[middle],path.at(-3)];
  const shallow=band>=2?[landing,...(band>=3?[path.at(-3)]:[])]:[];
  const safe=new Set(path);
  const rocks=range(width*height).filter(i=>!safe.has(i));
  // Reef barriers block the shortcut between rows, leaving the end-of-row channel open.
  const walls=[];
  for(let row=0;row<height-1;row++){
    const openCol=path[(row+1)*width-1]%width;
    for(let col=0;col<width;col++) if(col!==openCol) walls.push([row*width+col,(row+1)*width+col]);
  }
  return {width,height,path,start,exit,fish,rocks,shallow,walls,prompt:[
    'Guide the boat along the channel. Rescue the fish and reach the dock.',
    'Pick up both fish before reaching the dock.',
    'Raise the tide before crossing the sandy shallows.',
    'Follow the channel. Check the tide and collect all three fish.',
    'Rescue all three fish, then lower the tide at the dock.'
  ][band]};
}
const models={monkey,cookies,letters:letterLevel,paint,rescue};
export function discoveryLevel(kind,level){
  const band=Math.floor((level-1)/6),v=(level-1)%6;
  return {kind,band,...models[kind](band,v)};
}
export function discoveryState(r){
  switch(r.kind){
    case 'monkey':return {served:0,picked:null};
    case 'cookies':return {counts:r.jars.map(()=>0)};
    case 'letters':return {selected:[]};
    case 'paint':return {pigment:null,mixed:[],canvas:r.pattern.map(()=>null)};
    case 'rescue':return {pos:r.start,saved:[],high:false};
  }
}
export function activePaint(s){
  if(s.mixed.length===2){
    const index=mix.findIndex(pair=>pair.every(x=>s.mixed.includes(x)));
    return index>=0?index+3:null;
  }
  return s.mixed[0]??s.pigment;
}
const yes=(text,done=false)=>({ok:true,done,text});
const no=text=>({ok:false,text});
export function discoveryTurn(r,s,verb,n){
  switch(r.kind){
    case 'monkey':{
      if(verb==='fruit'){s.picked=n;return {};}
      const order=r.orders[s.served];
      const pick=r.baskets[s.picked];
      if(!pick||pick.fruit!==order.fruit||(order.ripe!==null&&order.ripe!==pick.ripe)) return no('Semak gambar buah pada pinggan Momo.');
      s.served++;s.picked=null;
      return yes('Momo dah dapat buahnya!',s.served===r.orders.length);
    }
    case 'cookies':{
      if(verb==='review'){
        if(!r.jars.every((target,i)=>s.counts[i]===target)) return no('Kira semula biskut dalam setiap balang.');
        return yes('Semua balang dah cukup!',true);
      }
      if(verb==='remove'){
        s.counts[n]=Math.max(0,s.counts[n]-1);
        return {};
      }
      if(s.counts.reduce((sum,c)=>sum+c,0)>=r.available) return no('Dulang dah kosong. Keluarkan biskut dari balang yang terlebih isi.');
      s.counts[n]++;
      return {};
    }
    case 'letters':{
      if(n!==r.path[s.selected.length]) return no('Cari huruf seterusnya pada kad.');
      s.selected.push(n);
      return yes('Jumpa huruf yang betul!',s.selected.length===r.path.length);
    }
    case 'paint':{
      if(verb==='clear'){s.mixed=[];s.pigment=null;return {};}
      if(verb==='colour'){
        if(r.blend){
          if(s.mixed.includes(n)||s.mixed.length===2) return no('Empty the cup before changing the mix.');
          s.mixed.push(n);
        } else s.pigment=n;
        return {};
      }
      if(verb==='brush'){
        const color=activePaint(s);
        if(color===null) return no('Pick a colour for your brush first.');
        s.canvas[n]=color;
        return {};
      }
      if(!r.pattern.every((color,i)=>s.canvas[i]===color)) return no('Compare each patch with the reference picture.');
      return yes('Painting complete!',true);
    }
    case 'rescue':{
      if(verb==='tide'){
        if(s.high&&r.shallow.includes(s.pos)) return no('Move the boat to deeper water first.');
        s.high=!s.high;return {};
      }
      const next=rescueNext(r,s.pos,n);
      if(next<0||r.rocks.includes(next)||r.walls.some(([a,b])=>a===s.pos&&b===next||b===s.pos&&a===next)) return no('A reef blocks that way. Follow the open channel.');
      if(!s.high&&r.shallow.includes(next)) return no('Raise the tide to cross the shallows.');
      if(next===r.exit&&(s.saved.length!==r.fish.length||r.band===4&&s.high)) return no('Rescue every fish and check the dock conditions first.');
      s.pos=next;
      if(r.fish.includes(next)&&!s.saved.includes(next)) s.saved.push(next);
      return yes(r.fish.includes(next)?'Fish rescued!':'The boat moved.',next===r.exit);
    }
  }
}
