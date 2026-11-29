export const expeditions=['island','mystery','differences','basketball','space'];
const sequence=n=>Array.from({length:n},(_,i)=>i);
const wrap=(x,n)=>((x%n)+n)%n;
const rotate=(items,n)=>items.map((_,i)=>items[wrap(i+n,items.length)]);
export const names=['Epal','Payung','Cawan','Topi','Buku','Loceng','Bola','Daun'];
const lexicon=[
  ['BUKU',['BU','KU'],'Kita baca benda ini.'],
  ['BOLA',['BO','LA'],'Benda bulat yang boleh ditendang.'],
  ['IKAN',['I','KAN'],'Haiwan yang berenang di dalam air.'],
  ['TOPI',['TO','PI'],'Kita pakai benda ini di kepala.'],
  ['PAYUNG',['PA','YUNG'],'Kita guna benda ini apabila hujan.'],
  ['SEPATU',['SE','PA','TU'],'Kita pakai benda ini pada kaki.'],
  ['BASIKAL',['BA','SI','KAL'],'Kenderaan beroda dua yang kita kayuh.'],
  ['KELAPA',['KE','LA','PA'],'Buah ini ada air di dalamnya dan kulitnya keras.'],
  ['KERUSI',['KE','RU','SI'],'Kita duduk di atas benda ini.'],
  ['PISANG',['PI','SANG'],'Buah ini panjang dan biasanya kuning apabila masak.'],
  ['LAMPU',['LAM','PU'],'Benda ini menerangi bilik.'],
  ['SUDU',['SU','DU'],'Kita guna benda ini untuk menyuap makanan.']
];
function island(band,v){
  const count=band<2?1:2;
  const words=sequence(count).map(i=>{
    const n=(v+i*5+Math.max(0,band-1)*2)%lexicon.length;
    const [word,syllables,clue]=lexicon[n];
    const pieces=band===0?[word]:syllables;
    const wrong=(band===0?lexicon.map(x=>x[0]):lexicon.flatMap(x=>x[1])).filter(x=>!pieces.includes(x));
    const decoys=[...new Set(rotate(wrong,v+i).slice(0,band===4?4:3))];
    return {word,clue,pieces,options:rotate([...new Set([...pieces,...decoys])],v+1)};
  });
  return {words,prompt:[
    'Baca kad contoh dan pilih perkataan yang sama.',
    'Cantumkan suku kata untuk membina perkataan pada kad.',
    'Baca petunjuk dan bina perkataan menggunakan suku kata.',
    'Bina kedua-dua perkataan. Semak suku kata sebelum mengesahkan.',
    'Selesaikan kedua-dua petunjuk. Suku kata pengacau ada dalam dulang.'
  ][band]};
}
const things=[
 {name:'Epal',shape:'bulat',colour:'merah',use:'boleh dimakan',material:'buah'},
 {name:'Bola',shape:'bulat',colour:'biru',use:'untuk bermain',material:'getah'},
 {name:'Buku',shape:'segi empat',colour:'merah',use:'untuk dibaca',material:'kertas'},
 {name:'Bantal',shape:'segi empat',colour:'biru',use:'untuk tidur',material:'kain'},
 {name:'Pisang',shape:'melengkung',colour:'kuning',use:'boleh dimakan',material:'buah'},
 {name:'Payung',shape:'melengkung',colour:'merah',use:'untuk hujan',material:'kain'},
 {name:'Jam',shape:'bulat',colour:'kuning',use:'untuk melihat waktu',material:'plastik'},
 {name:'Kad',shape:'segi empat',colour:'kuning',use:'untuk menulis',material:'kertas'}
];
export {things};
function mystery(band,v){
  const target=(v+band)%things.length;
  const props=band===0?['use','shape']:band===1?['shape','colour']:band===2?['material','shape','colour']:band===3?['use','colour','shape']:['material','shape','colour','use'];
  const options=rotate(sequence(things.length),v).slice(0,band<2?4:band<4?6:8);
  if(!options.includes(target)) options[options.length-1]=target;
  const clues=props.map(k=>({k,value:things[target][k]}));
  return {target,options,clues,prompt:'Buka petunjuk pada kotak. Pilih benda yang sepadan dengan semua petunjuk.'};
}
function differences(band,v){
  const size=band<2?6:9;
  const count=band===0?1:band<3?2:3;
  const left=sequence(size).map(i=>({icon:wrap(i+v,8),tone:wrap(i*2+v,4)}));
  const spots=sequence(count).map((_,i)=>(v+i*(size===6?2:4))%size);
  const right=left.map((x,i)=>{
    const at=spots.indexOf(i);
    if(at<0) return x;
    const swap=band===0||band===2||band===4&&at%2===0;
    if(band===4&&at===2) return {icon:null,tone:x.tone};
    return swap?{icon:(x.icon+2)%8,tone:x.tone}:{icon:x.icon,tone:(x.tone+1)%4};
  });
  return {left,right,spots,cols:3,prompt:[
    'Cari satu barang yang tidak sama.',
    'Cari dua barang yang warnanya berbeza.',
    'Bandingkan jenis barang dalam kedua-dua gambar.',
    'Bandingkan warna setiap barang pada kedudukan yang sama.',
    'Cari barang yang bertukar, berubah warna atau hilang.'
  ][band]};
}
export function shotResult(r,aim,power){
  return {column:aim+r.wind,depth:power+r.slope};
}
function basketball(band,v){
  const rounds=sequence(band<2?2:3).map(i=>{
    const aim=band<2?wrap(v+i*2,5):1+wrap(v+i*2,3);
    const power=1+wrap(v+i,3);
    const wind=band<2?0:wrap(v+2*i,3)-1;
    const slope=band<3?0:band===4?wrap(v+i,3)-1:(v+i)%2;
    return {hoop:aim+wind,depth:power+slope,wind,slope};
  });
  return {rounds,prompt:[
    'Line up the shooter with the hoop and match its distance.',
    'Check the hoop position and distance before each shot.',
    'Allow for the crosswind before pressing Shoot.',
    'Adjust your aim and power for wind and floor bounce.',
    'Work out where each shot will land after both adjustments.'
  ][band]};
}
export function drivePoint(r,pos,direction){
  const x=pos%r.width,y=Math.floor(pos/r.width);
  if(direction===0&&y>0) return pos-r.width;
  if(direction===1&&x<r.width-1) return pos+1;
  if(direction===2&&y<r.height-1) return pos+r.width;
  if(direction===3&&x>0) return pos-1;
  return -1;
}
function space(band,v){
  const width=band<2?4:5,height=band<2?3:4;
  const path=[];
  for(let y=0;y<height;y++){
    const cols=sequence(width);
    if((y+v)%2) cols.reverse();
    path.push(...(y===height-1?cols.slice(0,2+v%3):cols).map(x=>y*width+x));
  }
  const stars=(band===0?[2]:band===1?[2,path.length-2]:band===2?[2,Math.floor(path.length/2)]:[2,Math.floor(path.length/2),path.length-2]).map(i=>path[i]);
  const charges=band>=2?[path[3],...(band>=3?[path[Math.floor(path.length*0.7)]]:[])]:[];
  const fuel=band<2?path.length+1:band===4?4:5;
  const ramp=band===2?16:band===4?10:11;
  const gaps=[];
  for(let row=0;row<height-1;row++){
    const pass=path[(row+1)*width-1]%width;
    for(let col=0;col<width;col++){
      if(col!==pass) gaps.push([row*width+col,(row+1)*width+col]);
    }
  }
  return {width,height,path,start:path[0],exit:path.at(-1),stars,charges,fuel,ramp,gaps,prompt:[
    'Pilot the ship to the station and collect the star.',
    'Collect both stars before docking.',
    'Refuel at the charging pad before crossing the far side of the map.',
    'Plan a route through both charging pads and collect all the stars.',
    'Fuel is tight. Use the charging pads and reach the station with every star.'
  ][band]};
}
const levels={island,mystery,differences,basketball,space};
export function expeditionLevel(kind,level){
  const band=Math.floor((level-1)/6),v=(level-1)%6;
  return {kind,band,...levels[kind](band,v)};
}
export function expeditionState(r){
  switch(r.kind){
    case 'island':return {index:0,line:[]};
    case 'mystery':return {revealed:0,selected:null};
    case 'differences':return {marked:[]};
    case 'basketball':return {round:0,aim:2,power:2};
    case 'space':return {pos:r.start,fuel:r.fuel,stars:[],used:[],history:[]};
  }
}
const yes=(text,done=false)=>({ok:true,done,text});
const no=text=>({ok:false,text});
export function expeditionTurn(r,s,verb,n){
  switch(r.kind){
    case 'island':{
      const word=r.words[s.index];
      if(verb==='pick'){
        if(s.line.length<word.pieces.length) s.line.push(word.options[n]);
        return {};
      }
      if(verb==='clear'){s.line=[];return {};}
      if(s.line.join('')!==word.word) return no('Semak perkataan itu. Kosongkan kad untuk mencuba semula.');
      s.line=[];s.index++;
      return yes('Perkataan betul!',s.index===r.words.length);
    }
    case 'mystery':{
      if(verb==='reveal'){s.revealed=Math.min(s.revealed+1,r.clues.length);return {};}
      if(verb==='choose'){s.selected=n;return {};}
      if(s.revealed<r.clues.length) return no('Buka semua petunjuk dahulu.');
      if(s.selected!==r.target) return no('Semak semua petunjuk dan pilih semula.');
      return yes('Jumpa benda dalam kotak!',true);
    }
    case 'differences':{
      if(s.marked.includes(n)) return {};
      if(!r.spots.includes(n)) return no('Barang ini masih sama. Cuba bandingkan tempat lain.');
      s.marked.push(n);
      return yes('Jumpa satu perbezaan!',s.marked.length===r.spots.length);
    }
    case 'basketball':{
      if(verb==='aim'){s.aim=n;return {};}
      if(verb==='power'){s.power=n;return {};}
      const next=r.rounds[s.round],land=shotResult(next,s.aim,s.power);
      if(land.column!==next.hoop||land.depth!==next.depth) return no('Check the hoop position, distance and adjustments.');
      s.round++;
      return yes('Basket scored!',s.round===r.rounds.length);
    }
    case 'space':{
      if(verb==='undo'){
        const previous=s.history.pop();
        if(previous) Object.assign(s,previous);
        return {};
      }
      const next=drivePoint(r,s.pos,n);
      if(next<0||!r.path.includes(next)||r.gaps.some(([a,b])=>a===s.pos&&b===next||a===next&&b===s.pos)) return no('That route is blocked by the asteroid belt.');
      if(s.fuel===0) return no('Out of fuel. Undo a move and use a charging pad.');
      if(next===r.exit&&s.stars.length!==r.stars.length) return no('Collect every star before docking.');
      s.history.push({pos:s.pos,fuel:s.fuel,stars:[...s.stars],used:[...s.used]});
      s.pos=next;s.fuel--;
      if(r.charges.includes(next)&&!s.used.includes(next)){s.fuel+=r.ramp;s.used.push(next);}
      if(r.stars.includes(next)&&!s.stars.includes(next)) s.stars.push(next);
      return yes(next===r.exit?'Docking complete!':'Ship moved.',next===r.exit);
    }
  }
}
