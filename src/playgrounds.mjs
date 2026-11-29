export const playgrounds=['bridge','train','recycle','hidden','bowling'];
const span=n=>Array.from({length:n},(_,i)=>i);
const mod=(x,n)=>(x%n+n)%n;
export const cargo=['apple','leaf','bottle','paper','tin','box','peel','jar'];
export const materials=[3,3,1,0,2,0,3,1];
export const items=['button','bell','shell','kite','leaf','apple','key','star','brush','cup','book','bottle'];
const itemLabels=['Epal','Daun','Botol plastik','Kertas','Tin aluminium','Kotak kadbod','Kulit pisang','Balang kaca'];
export {itemLabels};

export function playgroundLevel(kind,level){
  const band=Math.floor((level-1)/6), variant=(level-1)%6;
  if(kind==='bridge'){
    const laneCount=band<2?2:3;
    const length=[3,4,4,5,6][band];
    const entry=variant%laneCount;
    const route=[entry,...span(length).map(i=>mod(entry+i+1+Math.floor(variant/(i+1)),laneCount))];
    const columns=span(length).map(i=>{
      const correct=(variant+i)%3;
      const options=span(3).map(j=>{
        if(j===correct) return [route[i],route[i+1]];
        if(band>=3&&j===(correct+1)%3) return [route[i],mod(route[i+1]+1,laneCount)];
        return [mod(route[i]+1,laneCount),mod(route[i+1]+(j===(correct+1)%3?0:1),laneCount)];
      }).map((path,j)=>j!==correct&&path[0]===route[i]&&path[1]===route[i+1]?[mod(path[0]+1,laneCount),path[1]]:path);
      return {options,correct};
    });
    const prompt=['Jom sambungkan jambatan sampai ke seberang!','Pastikan hujung setiap kepingan bersambung.',
      'Jambatan ini ada tiga aras. Cari kepingan yang boleh bersambung.','Lihat sambungan seterusnya sebelum memilih kepingan.',
      'Rancang seluruh laluan dahulu. Susun semua kepingan, kemudian uji jambatan.'][band];
    return {kind,band,route,columns,laneCount,prompt};
  }
  if(kind==='train'){
    const gap=band===0?1:band<3?2:2+variant%3;
    const start=band===0?variant+1:band===1?2+variant:band===2?14+2*variant:band===3?3+variant:37+3*variant;
    const targets=span(band<2?3:4).map(i=>start+i*gap*(band===2||band===4?-1:1));
    const blanks=band===0?[2]:band===1?[1,2]:band===2?[1,3]:band===3?[0,2,3]:[0,1,3];
    const goal=blanks.map(i=>targets[i]);
    const wrong=span(12).map(i=>Math.min(...targets)-2+i).filter(n=>n>=0&&!targets.includes(n)).slice(0,2);
    const options=[...goal,...wrong].sort((a,b)=>variant%2?a-b:b-a);
    return {kind,band,targets,blanks,answers:goal,options,prompt:[
      'Isi gerabak kosong. Kira satu demi satu.','Isi gerabak kosong dengan melangkau dua.',
      'Kira ke belakang, dua-dua.',`Kira menaik dengan menambah ${gap} setiap kali.`,`Kira menurun dengan menolak ${gap} setiap kali.`
    ][band]};
  }
  if(kind==='recycle'){
    const sequences=[[0,3,2],[2,4,5],[1,7,3,4],[2,5,4,7,3],[2,6,7,4,5,1]];
    const base=sequences[band];
    const queue=span(base.length).map(i=>base[(i+variant)%base.length]);
    if(variant>=base.length) queue.reverse();
    const bins=band===0?[0,1,3]:band===1?[0,1,2]:[0,1,2,3,4];
    // Glass has its own tray from age five onwards.
    const destinations=queue.map((id,i)=>{
      const dirty=band===4&&(id===2||id===7);
      return {id,bin:id===7?4:materials[id],dirty,rinsed:false};
    });
    return {kind,band,bins,destinations,prompt:[
      'Asingkan kertas, plastik dan sisa makanan.','Asingkan kadbod, plastik dan tin.','Kenali kaca dan asingkan bahan lain.',
      'Barang dah sampai! Pilih tempat yang sesuai untuk setiap barang.','Bilas bekas yang masih kotor sebelum mengasingkannya.'
    ][band]};
  }
  if(kind==='hidden'){
    const length=[6,8,9,10,12][band];
    const count=[1,2,2,3,3][band];
    const layout=span(length).map((_,i)=>mod(variant*2+i*(variant%2?5:7),12));
    // Seven and five are coprime with twelve, so each drawing occurs at most once.
    const targets=span(count).map(i=>layout[(variant+i*(band===0?1:3))%length]);
    if(band>=3) targets[targets.length-1]=layout[(variant+5)%length];
    return {kind,band,layout,targets,prompt:[
      'Find the object shown on your search card.','Find both objects on your search card.',
      'Read the clues and find the objects.','Find each object in clue order.',
      'Follow the clues in order. Search the whole scene.'
    ][band]};
  }
  const pins=band===0?[1,2,3]:band===1?[0,2,4]:band===2?[1,2,3]:
    band===3?[0,1,3,4]:[0,1,2,3,4];
  const lane=variant%5;
  const wind=band<2?0:variant%2===0?1:-1;
  return {kind,band,pins,lane,wind,prompt:[
    'Line up the ball with a pin. Roll the ball.','Choose a lane for each standing pin.',
    'Read the lane arrow. The ramp shifts the ball one lane.',
    'Use power rolls to knock down a pin and its neighbours.',
    'Use a mix of power and normal rolls. Account for the ramp shift.'
  ][band]};
}
export function playgroundState(level){
  switch(level.kind){
    case 'bridge':return {selected:level.columns.map(()=>null),column:0};
    case 'train':return {placed:[]};
    case 'recycle':return {index:0,rinsed:false};
    case 'hidden':return {found:[]};
    case 'bowling':return {lane:level.lane,standing:[...level.pins],last:null};
  }
}
export function bridgeRoute(level,state){
  let lane=level.route[0];
  for(const [i,pick] of state.selected.entries()){
    if(pick===null) return i;
    const [from,to]=level.columns[i].options[pick];
    if(from!==lane) return i;
    lane=to;
  }
  return lane===level.route.at(-1)?-1:state.selected.length-1;
}
export function bowlingHit(level,state,roll){
  const landed=state.lane+level.wind;
  const power=roll==='power';
  const hits=landed<0||landed>4?[]:state.standing.filter(i=>Math.abs(i-landed)<=(power?1:0));
  return {landed,hits};
}
export function playgroundTurn(level,s,verb,value){
  switch(level.kind){
    case 'bridge':{
      if(verb==='column'){s.column=value;return {};}
      if(verb==='lay'){
        s.selected[s.column]=value;
        s.column=Math.min(s.column+1,s.selected.length-1);
        return {};
      }
      if(s.selected.includes(null)) return {text:'Pilih kepingan untuk semua ruang dahulu.'};
      const broken=bridgeRoute(level,s);
      if(broken>=0){s.column=broken;return {ok:false,text:'Sambungan terputus di ruang yang diserlahkan. Baiki dan cuba lagi.'};}
      return {ok:true,done:true,text:'Jambatan bersambung sampai ke seberang!'};
    }
    case 'train':{
      if(value!==level.answers[s.placed.length]) return {ok:false,text:'Ikut langkah kiraan pada setiap gerabak.'};
      s.placed.push(value);
      return {ok:true,done:s.placed.length===level.answers.length,text:'Gerabak sudah disambung!'};
    }
    case 'recycle':{
      const item=level.destinations[s.index];
      if(verb==='rinse'){
        s.rinsed=true;
        return {text:'Bekas sudah bersih. Pilih tempat yang sesuai.'};
      }
      if(item.dirty&&!s.rinsed) return {ok:false,text:'Masih ada kotoran pada bekas itu. Bilas dahulu.'};
      if(value!==item.bin) return {ok:false,text:'Periksa bahan untuk mencari tempat yang sesuai.'};
      s.index++;s.rinsed=false;
      return {ok:true,done:s.index===level.destinations.length,text:'Bahan diasingkan dengan betul!'};
    }
    case 'hidden':{
      const next=level.targets[s.found.length];
      if(s.found.includes(value)) return {};
      const correct=level.band<3?level.targets.includes(value):value===next;
      if(!correct) return {ok:false,text:'Look at the search card and try another object.'};
      s.found.push(value);
      return {ok:true,done:s.found.length===level.targets.length,text:'Object found!'};
    }
    case 'bowling':{
      if(verb==='aim'){s.lane=value;return {};}
      const {landed,hits}=bowlingHit(level,s,verb);
      s.last=landed;
      s.standing=s.standing.filter(i=>!hits.includes(i));
      return {ok:hits.length>0,done:s.standing.length===0,text:hits.length?`${hits.length} pin${hits.length>1?'s':''} down!`:'No pins fell. Check where the ball will land.'};
    }
  }
}
