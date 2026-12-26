/**
 * Cross-chart consistency checks for D1 and D9.
 * Compares the supplied chart builders with the longitude-derived planetary
 * profile registry. It does not calculate placements or interpret the charts.
 */
function compareD1D9WithPlanetaryProfiles({d1,d9,planetaryProfiles}){
 if(!d1||!Array.isArray(d1.planets)||!d9||!Array.isArray(d9.planets)||!Array.isArray(planetaryProfiles)) throw new TypeError('D1, D9 and planetary profile arrays are required');
 const profiles=new Map();
 const issues=[];
 for(const p of planetaryProfiles){
  if(!p||typeof p.name!=='string'||!p.name.trim()||profiles.has(p.name)) {issues.push('Planetary profiles must have unique named planets.');continue;}
  profiles.set(p.name,p);
 }
 const d1Rows=new Map(d1.planets.map(p=>[p.name,p]));
 const d9Rows=new Map(d9.planets.map(p=>[p.name,p]));
 const names=[...new Set([...profiles.keys(),...d1Rows.keys(),...d9Rows.keys()])];
 const comparisons=names.map(name=>{
  const profile=profiles.get(name),rasi=d1Rows.get(name),navamsa=d9Rows.get(name),mismatches=[];
  if(!profile||!rasi||!navamsa) mismatches.push('Planet is missing from one or more chart/profile inputs.');
  if(profile&&rasi&&profile.sign!==rasi.sign) mismatches.push('D1 sign differs from longitude-derived planetary profile.');
  if(profile&&navamsa&&profile.navamsaSign!==navamsa.navamsaSign) mismatches.push('D9 sign differs from longitude-derived planetary profile.');
  if(profile&&rasi&&Number.isInteger(profile.house)&&profile.house!==rasi.house) mismatches.push('D1 whole-sign house differs from longitude-derived planetary profile.');
  return {planet:name,status:mismatches.length?'FAIL':'PASS',mismatches};
 });
 const failed=comparisons.some(x=>x.status==='FAIL')||issues.length>0;
 return {module:'cross-chart-consistency',status:failed?'FAIL':'PASS',comparisons,issues,limitations:['This check compares supplied outputs; it does not independently validate birth time, ephemeris or ayanamsa','D1/D9 ascendants are not cross-checked unless separately supplied as profile evidence','A PASS establishes internal consistency only, not astronomical accuracy or interpretive validity']};
}
module.exports={compareD1D9WithPlanetaryProfiles};
