export const wordGames=['detective','syllablepop','syllabletrain','spelling','magicletters'];
const range=n=>Array.from({length:n},(_,i)=>i);
const rotate=(items,by)=>items.map((_,i)=>items[(i+by)%items.length]);
const malay=[
  ['BOLA',['BO','LA'],'Benda bulat yang kita sepak.'],
  ['BUKU',['BU','KU'],'Benda yang kita baca.'],
  ['KAKI',['KA','KI'],'Kita gunakan anggota ini untuk berjalan.'],
  ['MEJA',['ME','JA'],'Kita boleh letak pinggan di atasnya.'],
  ['SUSU',['SU','SU'],'Minuman berwarna putih.'],
  ['TOPI',['TO','PI'],'Kita pakai di kepala.'],
  ['KERUSI',['KE','RU','SI'],'Benda yang kita duduki.'],
  ['BASIKAL',['BA','SI','KAL'],'Kenderaan yang kita kayuh.'],
  ['KELAPA',['KE','LA','PA'],'Buah yang ada air di dalamnya.'],
  ['SEPATU',['SE','PA','TU'],'Kita pakai pada kaki.'],
  ['KERETA',['KE','RE','TA'],'Kenderaan beroda empat.'],
  ['KAMERA',['KA','ME','RA'],'Benda yang kita gunakan untuk ambil gambar.']
];
const english=[
  ['CAT','A pet that meows.'],['DOG','A pet that barks.'],['SUN','It lights the sky in the daytime.'],
  ['BEE','It makes honey.'],['FAN','It spins to move air.'],['CUP','You can drink from it.'],
  ['FISH','It swims and has fins.'],['BIRD','It has feathers.'],['DUCK','It says quack.'],
  ['LION','It is a big cat with a mane.'],['MOON','It goes around the Earth.'],['STAR','It shines in the night sky.'],
  ['APPLE','A crisp fruit that grows on a tree.'],['TRAIN','A vehicle that runs on rails.'],['SNAIL','A little animal with a shell that moves slowly.'],
  ['CLOUD','It floats in the sky and can bring rain.'],['PLANT','It grows roots and leaves.'],['BOATS','They float on water and carry people.']
];
const transforms=[
  ['CAT','HAT','You wear this on your head.'],['PIG','WIG','You wear this on your head as pretend hair.'],
  ['SUN','RUN','Move faster than walking.'],['MAP','CAP','A hat with a brim.'],['BOX','FOX','An animal with a bushy tail.'],['PEN','HEN','A female chicken.'],
  ['AT','CAT','A pet that meows.'],['PIN','PINK','A colour made with red and white.'],['AT','HAT','You wear this on your head.'],
  ['BOW','BOWL','It can hold soup.'],['ATE','LATE','Arriving after the expected time.'],['CAR','CART','You push this to carry shopping.'],
  ['PLANT','PLAN','Decide what to do before doing it.'],['FARM','ARM','A part of your body.'],['STAR','TAR','A dark sticky liquid.'],
  ['SNAIL','NAIL','This grows at the tip of a finger.'],['TRAIN','RAIN','Water that falls from clouds.'],['HEAT','EAT','What you do with food.']
];
export const soundClues=['ketukan rendah','dentingan tinggi','tiupan beralun'];
export const soundGlyph=['●','✦','∿'];
export const soundNames=['Gendang','Loceng','Wisel'];
function detective(band,v){
  const counts=[1,1,2,3,4];
  const answers=range(counts[band]).map(i=>(v+i*(1+v%2)+Math.floor(v/3)*i)%3);
  const palette=rotate(range(3),v%3);
  return {answers,palette,prompt:band<2?'Dengar petunjuk, kemudian pilih alat yang sepadan.':'Dengar rentak, kemudian pilih alat bunyi mengikut turutan.'};
}
function pop(band,v){
  const start=(band<2?0:6)+v;
  const count=band>=3?2:1;
  const rounds=range(count).map(i=>{
    const [word,parts,clue]=malay[(start+i*2)%malay.length];
    const candidates=malay.flatMap(item=>item[1]).filter(value=>!parts.includes(value));
    const wrong=[...new Set(rotate(candidates,v+i*3))].slice(0,2+(band>=2?1:0));
    return {word,parts,clue,tokens:rotate([...new Set(parts),...wrong],v+1+i)};
  });
  return {rounds,prompt:band<2?'Pecahkan belon untuk membina perkataan pada kad.':'Baca petunjuk dan pecahkan belon mengikut turutan suku kata.'};
}
function train(band,v){
  // Use distinct syllables so equivalent trains have one observable order.
  const words=malay.filter(([,parts])=>new Set(parts).size===parts.length);
  const rounds=range(band>=3?2:1).map(i=>{
    const source=words[((band<2?0:5)+v+i*3)%words.length];
    const [word,parts,clue]=source;
    const cars=rotate(parts,1+v%(parts.length-1));
    return {word,parts,clue,cars};
  });
  return {rounds,prompt:'Pilih satu gerabak, kemudian pilih gerabak yang hendak ditukar tempat. Semak apabila perkataan dah lengkap.'};
}
function spelling(band,v){
  const [word,clue]=english[(band<2?0:band===2?6:12)+v];
  const positions=band===0?[v%word.length]:band===1?[0,word.length-1]:band===2?[1,2]:band===3?[0,2,4]:range(word.length);
  const letters=positions.map(i=>word[i]);
  const choices=rotate([...new Set([...letters,...rotate([...'TNRMAEBODUSPG'],v).filter(letter=>!letters.includes(letter)).slice(0,3)])],v+1);
  return {word,clue,positions,letters,choices,prompt:['Fill the missing letter using the word card.','Complete the first and last letters.','Read the clue and fill the gaps.','Use the clue to spell the missing letters.','Spell the whole word from its clue.'][band]};
}
function magic(band,v){
  const [start,goal,clue]=transforms[(band===0||band===3?0:band===1?6:band===2?12:v%3*6)+v];
  const method=start.length===goal.length?'replace':start.length<goal.length?'insert':'remove';
  const choices=rotate([...new Set([...goal,...rotate([...'RLMASOTPEFCINH'],v).slice(0,3)])],v+1);
  return {start,goal,clue,method,choices,prompt:`${method==='replace'?'Change one letter':method==='insert'?'Add one letter':'Remove one letter'} to make the mystery word.`};
}
const levels={detective,syllablepop:pop,syllabletrain:train,spelling,magicletters:magic};
export function wordLevel(kind,level){
  const band=Math.floor((level-1)/6),v=(level-1)%6;
  return {kind,band,...levels[kind](band,v)};
}
export function wordState(r){
  switch(r.kind){
    case 'detective':return {index:0,played:false,visual:false};
    case 'syllablepop':return {index:0,line:[]};
    case 'syllabletrain':return {index:0,cars:[...r.rounds[0].cars],selected:null};
    case 'spelling':return {line:[]};
    case 'magicletters':return {position:null,letter:null};
  }
}
const yes=(text,done=false)=>({ok:true,done,text});
const no=text=>({ok:false,text});
export function magicResult(r,s){
  if(s.position===null) return r.start;
  const i=s.position;
  if(r.method==='remove') return r.start.slice(0,i)+r.start.slice(i+1);
  if(s.letter===null) return r.start;
  return r.start.slice(0,i)+r.choices[s.letter]+r.start.slice(i+(r.method==='replace'?1:0));
}
export function wordTurn(r,s,verb,n){
  if(r.kind==='detective'){
    if(verb==='play'){s.played=true;return {cue:r.answers};}
    if(verb==='visual'){s.visual=true;return {};}
    if(!s.played&&!s.visual) return no('Mainkan petunjuk bunyi atau lihat petunjuk visual dahulu.');
    if(n!==r.answers[s.index]) return no('Dengar rentak semula dan cuba ikut turutan.');
    s.index++;
    return yes('Bunyi sepadan!',s.index===r.answers.length);
  }
  if(r.kind==='syllablepop'){
    const round=r.rounds[s.index],selected=round.tokens[n];
    if(selected!==round.parts[s.line.length]) return no('Cari suku kata yang datang seterusnya.');
    s.line.push(selected);
    if(s.line.length!==round.parts.length) return yes('Suku kata betul!');
    s.line=[];s.index++;
    return yes('Perkataan dah lengkap!',s.index===r.rounds.length);
  }
  if(r.kind==='syllabletrain'){
    if(verb==='swap'){
      if(s.selected===null){s.selected=n;return {};}
      [s.cars[s.selected],s.cars[n]]=[s.cars[n],s.cars[s.selected]];s.selected=null;
      return {};
    }
    if(s.cars.join('')!==r.rounds[s.index].word) return no('Susun semula gerabak supaya perkataan dapat dibaca.');
    s.index++;
    const done=s.index===r.rounds.length;
    if(!done) s.cars=[...r.rounds[s.index].cars];
    s.selected=null;
    return yes('Kereta api dah lengkap!',done);
  }
  if(r.kind==='spelling'){
    if(verb==='undo'){s.line.pop();return {};}
    if(verb==='letter'){
      if(s.line.length<r.letters.length) s.line.push(r.choices[n]);
      return {};
    }
    if(s.line.join('')!==r.letters.join('')) return no('Check the spelling and try again.');
    return yes('Word spelled correctly!',true);
  }
  if(verb==='position'){s.position=n;return {};}
  if(verb==='letter'){s.letter=n;return {};}
  if(magicResult(r,s)!==r.goal) return no('The new word does not match the clue yet.');
  return yes('Your new word fits the clue!',true);
}
