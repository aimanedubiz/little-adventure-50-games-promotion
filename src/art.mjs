const illustrated = new Set([
  'park','garden','bridge','train','recycle','bowling','shapes','pattern',
  'pizza','maze','lock','hidden','pet','racer','memory','balloon','frog','shadow','brush','fishing','chef','apples','shop','story','rocket','puzzle','monkey','cookies','letters','paint','rescue','island','mystery','differences','basketball','space','colourtrain','tower','rabbit','monster','butterfly','detective','syllablepop','syllabletrain','spelling','magicletters','odd','bubbles','fruitcut','trace','stars'
]);
export function scene(theme) {
  const artwork=illustrated.has(theme)?theme:'park';
  return `<span class="scene-art" style="--scene-art:url('./assets/scenes/${artwork}.webp')" aria-hidden="true"></span>`;
}
export const colors = ['#e44572','#3873dc','#288252','#e59b17','#7d53bd','#d86094','#68a7d2','#79a63b'];
let iconId=0;
const faces='<g fill="#253355"><circle cx="29" cy="35" r="2.6"/><circle cx="43" cy="35" r="2.6"/></g><path d="M32 42q4 5 8 0" stroke="#253355" stroke-width="2" fill="none" stroke-linecap="round"/>';
export function icon(type, color='#e44572', shape=0) {
  const shade='object-gloss-'+(++iconId);
  const balloon = [
    'M36 61C17 51 11 36 15 24c7-23 35-23 42 0 4 12-2 27-21 37Z',
    'M36 62 13 31 36 9l23 22z',
    'M36 60 16 42C0 23 24 9 36 24 48 9 72 23 56 42Z'
  ];
  const drawing = {
    balloon:`<path d="M36 57q-8 9 0 13t0 9" stroke="#54446e" stroke-width="2" fill="none"/><path fill="url(#${shade})" d="${balloon[shape]}"/><ellipse cx="25" cy="27" rx="4" ry="7" fill="#fff" opacity=".39"/>${faces}`,
    seed:`<ellipse cx="35" cy="61" rx="30" ry="9" fill="#a67446"/><path fill="#895329" d="M9 57q26-25 52 0v7H9z"/><path d="M36 58V20" stroke="#287846" stroke-width="5"/><path fill="#62ad4a" d="M36 40Q9 43 10 25q20-6 26 15m0-8Q38 9 59 13q5 19-23 19"/><circle cx="36" cy="15" r="10" fill="url(#${shade})"/><circle cx="36" cy="15" r="4" fill="#ffdb7d"/>`,
    pet:`<path fill="#a76848" d="M17 36Q2 20 17 13q12-5 20 10 8-15 20-10 15 7 0 23v24H17z"/><ellipse cx="36" cy="43" rx="24" ry="22" fill="#e9a66f"/><ellipse cx="36" cy="48" rx="13" ry="8" fill="#ffe0bb"/>${faces}<path d="M25 62h22" stroke="${color}" stroke-width="6"/><circle cx="36" cy="65" r="5" fill="#ffce60"/>`,
    car:`<rect x="8" y="25" width="10" height="17" rx="3" fill="#20253f"/><rect x="54" y="25" width="10" height="17" rx="3" fill="#20253f"/><rect x="8" y="54" width="10" height="17" rx="3" fill="#20253f"/><rect x="54" y="54" width="10" height="17" rx="3" fill="#20253f"/><path fill="url(#${shade})" d="M14 30q0-16 22-20 22 4 22 20v36q0 9-22 9t-22-9z"/><path fill="#b5effb" d="M22 32q14-13 28 0l-4 12H26z"/><path stroke="#ffecab" stroke-width="6" stroke-linecap="round" d="M22 21l4-3m20 0 4 3"/>`,
    gem:`<path fill="url(#${shade})" d="M36 8 64 28 55 62 36 73 17 62 8 28z"/><path fill="#fff" opacity=".36" d="m36 8 13 21-13 40-13-40z"/><path stroke="#fff" opacity=".55" fill="none" d="M8 28h56"/>`,
    trophy:'<path d="M14 14H6v11q0 17 19 18m33-29h8v11q0 17-19 18" fill="none" stroke="#bd6b28" stroke-width="5"/><path fill="#f0a73b" d="M16 8h40v22q0 18-17 21v12h10v8H23v-8h10V51q-17-3-17-21z"/><path fill="#ffeab1" d="m36 17 3 8 9 1-7 5 2 9-7-5-7 5 2-9-7-5 9-1z"/>',
    cone:'<path fill="#f9a13d" d="M36 13 55 63H17z"/><path fill="#fff0c2" d="M27 38h18l5 12H22z"/><rect x="12" y="62" width="48" height="8" rx="3" fill="#c65a36"/>',
    card:'<rect x="13" y="8" width="46" height="65" rx="10" fill="#7553a6"/><path fill="#f4d49d" d="m36 20 5 14 14 5-14 5-5 14-5-14-14-5 14-5z"/>'
  };
  return `<svg aria-hidden="true" viewBox="0 0 72 80"><defs><radialGradient id="${shade}" cx="32%" cy="23%" r="78%"><stop stop-color="${color}"/><stop stop-color="${color}" offset=".42"/><stop stop-color="#3e315a" offset="1"/></radialGradient></defs>${drawing[type]}</svg>`;
}
