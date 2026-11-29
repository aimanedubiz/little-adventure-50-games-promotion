let context, themeTimer, melodyIndex = 0;
let narration, narrationVersion=0;
const voicePacks=new Map();
const melodies = {balloon:[72,76,79,81,79,76], garden:[60,64,67,69,67,64], memory:[62,65,69,74,69,65], racer:[55,62,67,70,67,62], pet:[65,69,72,74,72,69], shapes:[67,71,74,77,74,71], pattern:[64,67,64,67,72,67], pizza:[69,72,76,79,76,72], maze:[57,64,69,72,69,64], lock:[61,64,68,73,68,64], bridge:[64,67,69,72,69,67], train:[60,64,65,67,65,64], recycle:[65,67,69,72,69,67], hidden:[62,65,67,71,67,65], bowling:[60,63,67,70,67,63], frog:[62,65,69,72,69,65], shadow:[60,64,67,72,67,64], brush:[69,72,76,74,76,72], fishing:[60,65,69,72,69,65], chef:[67,71,74,76,74,71], apples:[64,67,71,76,71,67], shop:[62,66,69,74,69,66], story:[60,65,67,72,67,65], rocket:[57,60,64,69,64,60], puzzle:[65,68,72,77,72,68], monkey:[62,67,69,74,69,67], cookies:[60,65,69,72,69,65], letters:[65,69,72,77,72,69], paint:[63,67,70,75,70,67], rescue:[65,67,70,74,70,67], island:[60,64,69,72,69,64], mystery:[57,60,64,69,64,60], differences:[63,67,70,75,70,67], basketball:[62,66,69,74,69,66], space:[60,67,72,76,72,67], colourtrain:[60,64,67,69,67,64], tower:[60,62,65,69,72,69], rabbit:[65,69,72,74,72,69], monster:[57,61,64,69,64,61], butterfly:[64,67,71,76,71,67], syllablepop:[60,64,67,72,67,64], syllabletrain:[62,66,69,74,69,66], spelling:[65,69,72,77,72,69], magicletters:[61,64,68,73,68,64], odd:[60,65,69,72,69,65], bubbles:[64,67,72,76,72,67], fruitcut:[63,67,70,75,70,67], trace:[62,66,69,74,69,66], stars:[57,64,69,76,69,64]};
function tone(note, length, volume, delay=0, waveform='sine') {
  const start = context.currentTime + delay;
  const voice = context.createOscillator();
  const gain = context.createGain();
  voice.type = waveform;
  voice.frequency.value = 440 * 2 ** ((note - 69) / 12);
  gain.gain.setValueAtTime(.001,start);
  gain.gain.exponentialRampToValueAtTime(volume,start+.03);
  gain.gain.exponentialRampToValueAtTime(.001,start+length);
  voice.connect(gain).connect(context.destination);
  voice.start(start); voice.stop(start+length);
}
export function music(theme, enabled) {
  clearInterval(themeTimer);
  if (!enabled || !theme || !window.AudioContext) return;
  context ??= new AudioContext();
  context.resume().catch(()=>{});
  const notes = melodies[theme];
  if (!notes) return;
  melodyIndex = 0;
  themeTimer = setInterval(() => tone(notes[melodyIndex++ % notes.length],.36,.035),480);
}
export function sound(ok, enabled) {
  if (!enabled || !context) return;
  tone(ok ? 76 : 60,.16,.09);
  if(ok) tone(84,.22,.07,.09);
}
export function playSoundCue(sequence, enabled) {
  if (!enabled || !window.AudioContext) return false;
  context ??= new AudioContext();
  context.resume().catch(()=>{});
  stopSpeech();
  sequence.forEach((voice,i)=>{
    const offset=i*.56;
    if(voice===0) tone(42,.23,.12,offset,'triangle');
    if(voice===1){tone(84,.37,.1,offset);tone(91,.2,.035,offset);}
    if(voice===2){tone(68,.13,.075,offset);tone(75,.26,.085,offset+.14);}
  });
  return true;
}
function loadVoicePack(lang) {
  if(!voicePacks.has(lang)){
    const fetchPart=extension=>fetch(new URL(`../assets/audio/${lang}.${extension}`,import.meta.url)).then(response=>{
      if(!response.ok) throw new Error('Voice pack is unavailable');
      return response;
    });
    const promise=Promise.all([
      fetchPart('json').then(response=>response.json()),
      fetchPart('bin').then(response=>response.arrayBuffer())
    ]).catch(error=>{
      voicePacks.delete(lang);
      throw error;
    });
    voicePacks.set(lang,promise);
  }
  return voicePacks.get(lang);
}
export function stopSpeech() {
  narrationVersion++;
  if(narration){
    narration.stop();
    narration=null;
  }
  window.speechSynthesis?.cancel();
}
export async function speak(text, lang, enabled) {
  if(!enabled) return 'muted';
  stopSpeech();
  const version=narrationVersion;
  if(window.AudioContext){
    try{
      context ??= new AudioContext();
      await context.resume();
      const [index,bytes]=await loadVoicePack(lang);
      if(version!==narrationVersion) return 'cancelled';
      const range=index[text];
      if(range){
        const [offset,length]=range;
        const decoded=await context.decodeAudioData(bytes.slice(offset,offset+length));
        if(version!==narrationVersion) return 'cancelled';
        const voice=context.createBufferSource();
        voice.buffer=decoded;
        voice.connect(context.destination);
        narration=voice;
        voice.onended=()=>{if(narration===voice) narration=null;};
        voice.start();
        return 'playing';
      }
    } catch {
      if(version!==narrationVersion) return 'cancelled';
    }
  }
  if(version!==narrationVersion) return 'cancelled';

  const synth = window.speechSynthesis;
  if (!synth) return 'unavailable';
  const speech = new SpeechSynthesisUtterance(text);
  if (lang === 'ms') {
    const voices = synth.getVoices();
    const malaysian = voices.find(voice=>voice.lang.replace('_','-').toLowerCase()==='ms-my');
    if (!malaysian) return 'unavailable';
    speech.voice = malaysian;
  }
  speech.lang = lang === 'ms' ? 'ms-MY' : 'en-GB';
  speech.rate = lang === 'ms' ? .94 : .90;
  synth.cancel();
  synth.speak(speech);
  return 'playing';
}
