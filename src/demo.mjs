export const demoLevels = Object.freeze({4:7,5:13,6:19,7:25});
export const demoAges = Object.freeze(Object.keys(demoLevels).map(Number));
export const isDemoLevel = level => demoAges.some(age => demoLevels[age] === level);
