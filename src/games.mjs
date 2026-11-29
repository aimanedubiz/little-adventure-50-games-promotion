import { isDemoLevel } from './demo.mjs';
import { boardGames, boardLevel } from './boards.mjs';
export const modules = ['balloon','garden','memory','racer','pet', ...boardGames];
const colourNames = ['merah','biru','hijau','kuning','ungu'];
const shapes = ['bujur','berlian','hati'];
const jobs = ['Gemburkan tanah','Tanam benih','Siram','Bawa ke tempat yang terang','Petik buah','Tambah kompos','Tuai lobak','Cabut rumpai','Periksa tanah'];
const care = ['Offer water','Serve food','Brush gently','Play softly','Let Pip rest','Dry with towel','Wash paws','Use a blanket','Keep the bowl full'];
const tile = (id,label,art='gem',color=id%5,shape=0) => ({id,label,art,color,shape});
export function shuffle(array, seed) {
  const result = [...array];
  for (let i=result.length-1;i>0;i--) {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    const j = seed % (i+1);
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
const gameVariants = {
  garden: [
    [['Tanah dah kering. Apa yang patut kita buat?',2],['Jom tanam benih ini!',1],['Buah dah masak. Jom petik!',4],['Anak pokok perlukan cahaya. Apa yang patut kita buat?',3],['Ada rumpai dalam pasu. Jom cabut!',7],['Tanah ini keras. Jom gemburkan dulu.',0]],
    [['Tanam benih dan siram.',1,2],['Gemburkan tanah dulu, lepas itu tanam benih.',0,1],['Cabut rumpai dulu, lepas itu siram tanah yang kering.',7,2],['Bawa pasu ke tempat yang terang dulu. Kemudian petik buah yang dah masak.',3,4],['Gemburkan tanah dulu, kemudian tambah kompos.',0,5],['Cabut rumpai dulu, baru tuai lobak.',7,6]],
    [['Tanah kering. Siram dulu, lepas itu bawa pasu ke tempat yang terang.',2,3],['Tanah masih lembap. Cuma bawa pasu ke tempat yang terang.',3],['Tanah padat dan belum ada pokok. Gemburkan tanah dulu, tanam benih, lepas itu siram.',0,1,2],['Tanah masih lembap dan ada rumpai. Cabut rumpai dulu, kemudian bawa pasu ke tempat yang terang.',7,3],['Lobak dah besar. Jom tuai lobak.',6],['Buah dah masak dan tanah masih lembap. Petik buah saja.',4]],
    [['Sediakan batas kosong. Gemburkan tanah dulu. Gaulkan kompos, lepas itu tanam benih.',0,5,1],['Tanah dalam pasu masih lembap. Periksa tanah, kemudian cabut rumpai.',8,7],['Buah dah masak dan tanah kering. Petik buah dulu, lepas itu siram.',4,2],['Tanam benih dalam tanah yang dah digemburkan. Siram, kemudian bawa pasu ke tempat yang terang.',1,2,3],['Tuai lobak dulu. Lepas itu, gemburkan tanah di batas yang dah kosong.',6,0],['Cabut rumpai, tambah kompos, kemudian bawa pasu ke tempat yang terang.',7,5,3]],
    [['Periksa tanah dulu. Tanah masih lembap, tapi pasu di tempat teduh. Bawa pasu ke tempat yang terang.',8,3],['Periksa tanah dulu. Pasu dah di tempat yang terang, tapi tanah kering. Siram tanahnya.',8,2],['Belum ada pokok di sini. Periksa tanah dulu. Tanahnya padat, jadi gemburkan dan tambah kompos.',8,0,5],['Pasu dah di tempat yang terang, tapi ada rumpai dan tanahnya kering. Cabut rumpai, kemudian siram.',7,2],['Tanah masih lembap. Buah dah masak, tapi lobak belum boleh dituai. Petik buah dulu.',4],['Lobak sudah matang. Tuai dahulu, kemudian sediakan tanah untuk benih baharu.',6,0,1]]
  ],
  pet: [
    [['Pip is thirsty.',0],['Pip is hungry.',1],['Pip wakes up and wants to play.',3],['Pip is yawning.',4],['Pip has a wet coat.',5],['Pip has dirt on his paws.',6]],
    [['Give thirsty Pip water before play.',0,3],['Clean muddy paws, then dry them.',6,5],['Brush Pip gently before he rests.',2,4],['Feed hungry Pip, then fill the water bowl.',1,8],['Give sleepy Pip a blanket, then let him rest.',7,4],['Give wet Pip a towel before brushing his dry coat.',5,2]],
    [['Pip is tired after play. Offer water, then let him rest.',0,4],['Pip has clean, wet paws. Dry them, then play softly.',5,3],['Pip is hungry and his coat is already brushed. Serve food.',1],['The water bowl is empty even though Pip just drank. Refill it for later.',8],['Pip is cold and sleepy. Give a blanket, then let him rest.',7,4],['Pip wants to play and his paws are muddy. Wash, dry, then play.',6,5,3]],
    [['Pip played outside. Wash muddy paws, dry them, then offer water.',6,5,0],['Pip is cold and wet. Dry him, give a blanket, then let him rest.',5,7,4],['Pip is thirsty with a dry, tangled coat. Offer water first, then brush gently.',0,2],['Pip finished his meal. Fill his water bowl, then let him rest.',8,4],['A hungry Pip just came in with muddy paws. Clean and dry them, then serve food.',6,5,1],['Pip is well rested. Brush his dry coat, play softly, then offer water.',2,3,0]],
    [['Pip is thirsty. The bowl is empty. Fill it, offer water, then let tired Pip rest.',8,0,4],['Pip is cold. His paws are clean but wet. Dry them before using a blanket.',5,7],['Pip has a dry coat, muddy paws and wants to play. Wash and dry his paws before play.',6,5,3],['Pip has eaten, but his bowl is empty and he is thirsty. Fill it and offer water.',8,0],['Pip just drank and ate. He is tired and warm. Let him rest.',4],['Pip is cold after play. His fur is wet and his water is ready. Dry him, offer water, then give a blanket.',5,0,7]]
  ]
};
gameVariants.garden[4][5][0]='Lobak dah boleh dituai. Ambil lobak dulu, gemburkan tanah, kemudian tanam benih baharu.';
const MemoryKinds=['Ruby','Sapphire','Emerald','Amber','Amethyst','Rose','Sky','Leaf'];
export function makeLevel(game, level) {
  if (!isDemoLevel(level)) return undefined;
  if (boardGames.includes(game)) return boardLevel(game,level);
  const band = Math.floor((level-1)/6);
  const variant = (level-1)%6;
  if (game==='balloon') {
    const color = variant%5;
    const shape = (variant+band)%3;
    const s = shapes[shape], c = colourNames[color];
    const next = (color+2)%5, n = colourNames[next];
    const prompts = [
      `Tekan belon ${c}.`,
      `Tekan belon berbentuk ${s}.`,
      `Tekan belon warna ${c} yang berbentuk ${s}.`,
      `Tekan belon ${c}, kemudian belon ${n}.`,
      `Tekan belon ${c} berbentuk ${s} dulu, lepas itu belon ${n} berbentuk ${shapes[(shape+1)%3]}.`
    ];
    const keys = [0,1,2,3,4].map(i=>i+10);
    const options = [
      tile(keys[0],`Belon ${c} ${s}`,'balloon',color,shape),
      tile(keys[1],`Belon ${n} ${shapes[(shape+1)%3]}`,'balloon',next,(shape+1)%3),
      tile(keys[2],`Belon ${colourNames[(color+1)%5]} ${shapes[(shape+2)%3]}`,'balloon',(color+1)%5,(shape+2)%3)
    ];
    if (band>=2) options.push(tile(keys[3],`Belon ${c} ${shapes[(shape+2)%3]}`,'balloon',color,(shape+2)%3));
    if (band===4) options.push(tile(keys[4],`Belon ${n} ${s}`,'balloon',next,shape));
    if (band===3) options.pop();
    return {kind:'steps',prompt:prompts[band],options:shuffle(options,level),goal:band<3?[10]:[10,11]};
  }
  if (game==='garden'||game==='pet') {
    const [prompt,...goal] = gameVariants[game][band][variant];
    const labels = game==='garden'?jobs:care;
    const decoys=shuffle(labels.map((_,i)=>i).filter(i=>!goal.includes(i)),level*3);
    const options=shuffle([...goal,...decoys.slice(0,band<2?2:3)],level).map(id=>tile(id,labels[id],game==='garden'?'seed':'pet'));
    return {kind:'steps',prompt,options,goal};
  }
  if (game==='memory') {
    const count = [2,3,3,4,5][band];
    const values = shuffle(MemoryKinds.map((_,i)=>i),level*17).slice(0,count);
    const options = shuffle(values.flatMap((pair,i)=>[0,1].map(face=>({
      ...tile(i*2+face,band===4&&face===1 ? String(i+1) : MemoryKinds[pair], 'gem',pair,pair%3), pair, face, rank:i+1
    }))),level*31);
    const prompts=['Turn over two cards and match the gems.','Find the matching gems. Their names are on the cards.','Match each gem by name. Some gems have similar colours.','Match all the gems. Find the pairs in any order.','Match each numbered card to the gem with the same number of dots.'];
    return {kind:'memory',prompt:prompts[band],options,peek:band===0?3500:band===1?2300:band===2?1600:band===3?900:1400,dots:band===4};
  }
  const size = [3,4,4,5,6][band];
  const rows = [];
  let previous = variant%3;
  for(let i=0;i<size;i++){
    const destination = (previous + 1 + ((variant+i+Math.floor(variant/2)+band)%2))%3;
    const pattern = band===0 ? [destination,(destination+1)%3] : [destination];
    const blocked = band>=3&&(i+variant)%3===1 ? [(destination+1+(variant%2))%3] : [];
    rows.push({safe:pattern,blocked,destination,brake:band>=2&&(i+Math.floor(variant/2))%3===2});
    previous = destination;
  }
  const prompts=['Pick a lane with a gem, then drive.','Follow the single gem lane.','Use Brake at sharp turns. Use Drive on straight road.','Move one lane at a time around the cones. Brake at turns.','Read the next road sign before committing. Move one lane at a time and avoid the cones.'];
  return {kind:'racer',prompt:prompts[band],rows,band,start:variant%3};
}
