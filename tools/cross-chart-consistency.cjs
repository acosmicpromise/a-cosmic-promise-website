/**
 * Cross-chart consistency checks for D1 and D9.
 * Compares supplied chart builders with longitude-derived planetary profiles.
 * It does not calculate placements or interpret the charts.
 */
function indexUnique(rows,label){
 const map=new Map();
 for(const row of rows){
  if(!row||typeof row.name!=='string'||!row.name.trim()) throw new TypeError(label+' must contain named planet rows');
  if(map.has(row.name)) throw new TypeError(label+' contains duplicate planet '+row.name);
  map.set(row.name,row);
 }
 return map;
}
const rules=require('./interpretation-rules.cjs');\nconst SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];\nfunction compareD1D9WithPlanetaryProfiles({d1,d9,planetaryProfiles}){
 if(!d1||!Array.isArray(d1.planets)||!d9||!Array.isArray(d9.planets)||!Array.isArray(planetaryProfiles)) throw new TypeError('D1, D9 and planetary profile arrays are required');
 const profiles=indexUnique(planetaryProfiles,'Planetary profiles');
 const d1Rows=indexUnique(d1.planets,'D1');
 const d9Rows=indexUnique(d9.planets,'D9');
 const names=[...new Set([...profiles.keys(),...d1Rows.keys(),...d9Rows.keys()])];
 const comparisons=names.map(name=>{
  const profile=profiles.get(name),rasi=d1Rows.get(name),navamsa=d9Rows.get(name),mismatches=[];
  if(!profile||!rasi||!navamsa) mismatches.push('Planet is missing from one or more chart/profile inputs.');
  if(profile&&(!Number.isInteger(profile.house)||typeof profile.sign!=='string'||typeof profile.navamsaSign!=='string'||typeof profile.ascendantSign!=='string'||typeof profile.navamsaAscendantSign!=='string')) mismatches.push('Longitude-derived profile is missing required D1/D9 comparison fields.');
  if(profile&&rasi&&profile.sign!==rasi.sign) mismatches.push('D1 sign differs from longitude-derived planetary profile.');
  if(profile&&navamsa&&profile.navamsaSign!==navamsa.navamsaSign) mismatches.push('D9 sign differs from longitude-derived planetary profile.');\n  if(profile&&navamsa&&d9.ascendant&&Number.isInteger(d9.ascendant.signIndex)&&SIGNS.includes(profile.navamsaSign)){\n   const expectedD9House=rules.houseForSign(SIGNS.indexOf(profile.navamsaSign),d9.ascendant.signIndex);\n   if(navamsa.house!==expectedD9House) mismatches.push('D9 whole-sign house differs from Navamsa sign and D9 ascendant.');\n  }
  if(profile&&rasi&&Number.isInteger(profile.house)&&profile.house!==rasi.house) mismatches.push('D1 whole-sign house differs from longitude-derived planetary profile.');
  return {planet:name,status:mismatches.length?'FAIL':'PASS',mismatches};
 });
 const failed=comparisons.some(x=>x.status==='FAIL');
 return {module:'cross-chart-consistency',status:failed?'FAIL':'PASS',comparisons,issues:ascendantIssues,limitations:['This check compares supplied outputs; it does not independently validate birth time, ephemeris or ayanamsa','Ascendant signs are compared when all planetary profiles include their longitude-derived ascendant fields; the input longitude and ephemeris are not independently verified','A PASS establishes internal consistency only, not astronomical accuracy or interpretive validity']};
}
module.exports={compareD1D9WithPlanetaryProfiles};
