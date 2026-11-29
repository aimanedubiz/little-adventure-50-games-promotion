export const key = 'edu-kidz-little-adventures-promo.v1';
export function load(storage) {
  try {
    const data = JSON.parse(storage.getItem(key));
    if (data?.profiles?.length && data.profiles.some(p => p.id === data.active)) return data;
  } catch {}
  return {active:'first', profiles:[{id:'first', name:'Player 1', scores:{}}], settings:{sound:true, motion:true}};
}
export function record(profile, game, level, stars) {
  const levels = profile.scores[game] ??= {};
  levels[level] = Math.max(levels[level] ?? 0, stars);
}
export function starsFor(errors, hints) { return Math.max(1, 3 - errors - hints); }
export function total(profile) {
  return Object.values(profile.scores).flatMap(Object.values).reduce((a,b) => a+b,0);
}
export function awards(profile, game) {
  const scores = Object.values(profile.scores[game] ?? {});
  return {first:scores.length>0, trophy:scores.length===4};
}
