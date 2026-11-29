export const workshops=['apples','shop','story','rocket','puzzle'];
const list=n=>Array.from({length:n},(_,i)=>i);
const rotate=(items,by)=>items.map((_,i)=>items[(i+by)%items.length]);
export const products=['Roti','Susu','Epal','Pisang','Beras','Telur'];
const stories=[
 ['Tanam pokok',['Isi pasu dengan tanah','Masukkan benih','Siram tanah','Tunggu anak pokok tumbuh','Pindahkan anak pokok ke kebun','Petik buah yang dah masak']],
 ['Hantar surat',['Tulis surat','Masukkan surat ke dalam sampul','Tutup sampul','Tulis alamat penerima','Lekatkan setem','Masukkan surat ke peti pos']],
 ['Buat layang-layang',['Sediakan kertas dan lidi','Buat rangka daripada lidi','Lekatkan kertas pada rangka','Ikat ekor pada layang-layang','Pasang tali','Terbangkan layang-layang']],
 ['Sediakan bekal',['Ambil bekas bekal yang kosong','Basuh buah','Potong buah dengan bantuan orang dewasa','Masukkan buah ke dalam bekas','Tutup bekas','Masukkan bekas ke dalam beg']],
 ['Cuci basikal',['Ambil baldi kosong','Isi baldi dengan air','Basahkan kain','Lap basikal','Bilas basikal','Keringkan basikal dengan kain bersih']],
 ['Pinjam buku',['Masuk ke perpustakaan','Cari buku di rak','Pilih buku yang nak dipinjam','Bawa buku ke kaunter','Daftar pinjaman','Bawa buku pulang']]
];
export function adjacent(size,index){
  const col=index%size,row=Math.floor(index/size);
  return [row>0?index-size:-1,col<size-1?index+1:-1,row<size-1?index+size:-1,col>0?index-1:-1].filter(i=>i>=0);
}
function puzzle(band,variant){
  const size=band<2?2:3;
  const tiles=list(size*size).map(i=>(i+1)%(size*size));
  let hole=tiles.length-1,previous=-1;
  const reverse=[];
  const steps=size===2?[1,2,3,4,5,6][variant]:[3,5,7][band-2]+variant;
  let seed=(band+1)*971+(variant+1)*673;
  for(let i=0;i<steps;i++){
    const choices=adjacent(size,hole).filter(n=>n!==previous);
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const next=choices[Math.floor(seed/4294967296*choices.length)];
    reverse.unshift(hole);
    tiles[hole]=tiles[next];tiles[next]=0;
    previous=hole;hole=next;
  }
  const complete=tiles.every((value,i)=>value===(i+1)%tiles.length);
  if(complete){
    const next=adjacent(size,hole).find(n=>n!==previous);
    reverse.unshift(hole);tiles[hole]=tiles[next];tiles[next]=0;
  }
  return {size,tiles,reverse,numbered:band!==4,preview:band<3,prompt:[
    'Slide a tile into the empty space to finish the picture.',
    'Use the reference picture to find where each piece goes.',
    'Finish the three-by-three picture. The corner is left empty.',
    'Arrange the tiles in number order, with the empty space at the end.',
    'Put the picture together using its edges and details.'
  ][band]};
}
function apples(band,variant){
  const lanes=band<2?3:4;
  const waves=list(3+(band>0?1:0)+(band>3?1:0)).map(i=>{
    const suggested=(variant+i+Math.floor(variant/(i+1)))%lanes;
    const speed=band===4&&(i+variant)%2===0?2:1;
    const drift=band>=2?(i+variant)%3-1:0;
    const delta=drift*speed;
    const start=Math.min(lanes-1-Math.max(0,delta),Math.max(Math.max(0,-delta),suggested));
    const goal=start+delta;
    const alternatives=list(lanes).filter(n=>n!==start&&n!==goal);
    const decoy=band>=1?alternatives[variant%alternatives.length]:-1;
    return {start,delta,goal,decoy,colour:band>=3?(i+variant)%2:0};
  });
  return {lanes,waves,prompt:[
    'Gerakkan bakul ke bawah epal, kemudian tekan Tangkap.',
    'Tangkap epal. Biarkan daun jatuh ke tanah.',
    'Tengok anak panah. Epal bergerak ke sisi sebelum jatuh.',
    'Ikut arah angin. Semak warna epal yang diminta.',
    'Semak warna epal dan jarak ia bergerak sebelum jatuh.'
  ][band]};
}
function shop(band,variant){
  const prices=rotate([1,2,3,4,5,6],variant);
  const first=variant%6,second=(first+2)%6;
  const orders=band<2?[[first],[second]]:band<4?[[first,second],[(first+1)%6,first]]:[[first,first,second],[(first+1)%6,second]];
  return {prices,orders,denoms:band<=1?[1]:band<3?[1,2]:[1,2,5],prompt:[
    'Ambil barang yang diminta, kemudian tekan Bayar.',
    'Masukkan barang ke dalam bakul. Kira bayaran satu ringgit demi satu ringgit.',
    'Ambil semua barang dalam senarai, kemudian bayar jumlah yang betul.',
    'Kira harga barang dan pilih wang yang nilainya tepat.',
    'Ada barang yang perlu diambil dua kali. Semak pesanan dan bayar dengan tepat.'
  ][band]};
}
function story(band,variant){
  const [title,sentences]=stories[variant];
  const length=[2,3,4,5,6][band];
  const order=list(length);
  const cards=rotate(order,1+variant%(length-1));
  if(variant%2&&length>2) cards.reverse();
  const middle=band===3?2:-1;
  return {title,sentences:sentences.slice(0,length),cards,middle,prompt:band===3?
    'Satu kad dah berada di tempatnya. Susun kad yang lain.':'Susun kad untuk tunjukkan apa yang berlaku dahulu hingga akhir.'};
}
function rocket(band,variant){
  const values=[
    [1,1,1,1,1,1],
    [1,1,2,2,3,3],
    [1,1,2,2,3,4],
    [1,2,3,4,5,6],
    [2,3,4,5,6,7]
  ][band];
  const start=band>=2?variant%3+1:0;
  const indices=band<2?[variant%6,(variant+2)%6]:band<4?[0,2+variant%3]:[0,2+variant%3,5];
  const base=indices.reduce((sum,i)=>sum+values[i],0);
  const amount=band===0?1+variant:base;
  return {values:rotate(values,variant),start,amount,target:start+amount,maxCells:band>=3?indices.length:values.length,prompt:[
    'Load one fuel cell for each space on the gauge.',
    'Add fuel cells until the gauge matches the launch number.',
    'Some fuel is already loaded. Add only what is missing.',
    'Reach the launch number without using too many fuel slots.',
    'Balance the fuel you already have with your limited fuel slots.'
  ][band]};
}
const builders={apples,shop,story,rocket,puzzle};
export function workshopLevel(kind,level){
  const band=Math.floor((level-1)/6),variant=(level-1)%6;
  return {kind,band,...builders[kind](band,variant)};
}
export function workshopState(r){
  switch(r.kind){
    case 'apples':return {wave:0,lane:0,colour:0};
    case 'shop':return {order:0,basket:[],paid:0};
    case 'story':return {order:[]};
    case 'rocket':return {cells:[]};
    case 'puzzle':return {tiles:[...r.tiles],empty:r.tiles.indexOf(0),history:[]};
  }
}
const pass=(text,done=false)=>({ok:true,done,text});
const retry=text=>({ok:false,text});
export const orderPrice=(r,order)=>r.orders[order].reduce((sum,id)=>sum+r.prices[id],0);
export function puzzleHint(r,s){
  const path=[r.tiles.indexOf(0),...r.reverse];
  const followed=s.history.every((n,i)=>n===path[i])&&s.empty===path[s.history.length];
  return followed?r.reverse[s.history.length]:s.history.at(-1);
}
export function rocketTotal(r,s){return r.start+s.cells.reduce((sum,id)=>sum+r.values[id],0);}
function nextStory(r,s){return s.order.length+(r.middle>=0&&s.order.length>=r.middle?1:0);}
export function workshopTurn(r,s,verb,n){
  switch(r.kind){
    case 'apples':{
      const wave=r.waves[s.wave];
      if(verb==='lane'){s.lane=n;return {};}
      if(verb==='colour'){s.colour=n;return {};}
      if(s.lane!==wave.goal) return retry(s.lane===wave.decoy?'Itu daun. Tengok arah epal.':'Bakul belum berada di tempat epal akan jatuh.');
      if(r.band>=3&&s.colour!==wave.colour) return retry('Semak warna epal pada pesanan.');
      s.wave++;
      return pass('Epal masuk bakul!',s.wave===r.waves.length);
    }
    case 'shop':{
      const order=r.orders[s.order];
      if(verb==='item'){
        if(s.basket.filter(id=>id===n).length>=order.filter(id=>id===n).length) return retry('Semak barang dan bilangannya dalam senarai.');
        s.basket.push(n);
        return pass('Barang dah masuk bakul.');
      }
      if(verb==='coin'){
        s.paid+=n;
        return {};
      }
      if(verb==='resetpay'){s.paid=0;return {};}
      if(s.basket.length!==order.length) return retry('Ada barang yang belum masuk bakul.');
      if(r.band>0&&s.paid!==orderPrice(r,s.order)) return retry('Jumlah bayaran belum tepat. Kira harga barang sekali lagi.');
      s.order++;
      s.basket=[];
      s.paid=0;
      return pass('Pesanan dah dibayar!',s.order===r.orders.length);
    }
    case 'story':{
      if(n!==nextStory(r,s)) return retry('Apa yang patut berlaku dulu? Cuba susun sekali lagi.');
      s.order.push(n);
      return pass('Ya, betul turutannya!',nextStory(r,s)===r.sentences.length);
    }
    case 'rocket':{
      if(verb==='fuel'){
        if(s.cells.includes(n)) s.cells=s.cells.filter(i=>i!==n);
        else if(s.cells.length<r.maxCells) s.cells.push(n);
        else return retry('All fuel slots are full. Tap a selected cell to take it out.');
        return {};
      }
      if(rocketTotal(r,s)!==r.target) return retry('Match the gauge to the launch number before lifting off.');
      return pass('Lift-off!',true);
    }
    case 'puzzle':{
      if(verb==='undo'){
        if(!s.history.length) return {};
        n=s.history.pop();
      } else {
        if(!adjacent(r.size,s.empty).includes(n)) return retry('Choose a tile next to the empty space.');
        if(s.history.at(-1)===n) s.history.pop();
        else s.history.push(s.empty);
      }
      s.tiles[s.empty]=s.tiles[n];s.tiles[n]=0;s.empty=n;
      const done=s.tiles.every((value,i)=>value===(i+1)%s.tiles.length);
      return done?pass('Picture complete!',true):{};
    }
  }
}
