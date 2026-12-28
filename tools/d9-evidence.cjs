/**
 * D9/Navamsa evidence builder. Uses longitude-derived Navamsa signs and a
 * supplied Navamsa Ascendant sign; does not infer marriage predictions.
 */
const rules=require('./interpretation-rules.cjs');
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
function index(name){const i=SIGNS.indexOf(name);if(i<0)throw new RangeError('Unknown zodiac sign: '+name);return i;}
function buildD9Evidence({navamsaAscendantSign,planets}){
 if(!Array.isArray(planets)) throw new TypeError('planets must be an array');
 const asc=index(navamsaAscendantSign),seen=new Set();
 const rows=planets.map(p=>{
  if(!p||typeof p.name!=='string'||seen.has(p.name))throw new Error('Planet names must be present and unique');
  seen.add(p.name);
  const signIndex=index(p.navamsaSign);
  return {name:p.name,navamsaSign:p.navamsaSign,signIndex,house:rules.houseForSign(signIndex,asc)};
 });
 const houses=Array.from({length:12},(_,i)=>{
  const house=i+1,signIndex=rules.signForHouse(house,asc),lord=rules.lordOfHouse(house,asc);
  const lordPlanet=rows.find(p=>p.name===lord);
  return {house,sign:SIGNS[signIndex],lord,lordPlacement:lordPlanet?{sign:lordPlanet.navamsaSign,house:lordPlanet.house}:null,occupants:rows.filter(p=>p.house===house).map(p=>p.name)};
 });
 const aspects=rules.aspectNetwork(rows.map(p=>({name:p.name,house:p.house}))).map(a=>({...a,targetSign:SIGNS[rules.signForHouse(a.targetHouse,asc)]}));
 return {chart:'D9',ruleProfile:'d9-whole-sign-parashari-v1',ascendant:{sign:navamsaAscendantSign,signIndex:asc},planets:rows.map(p=>({...p,aspectsCast:aspects.filter(a=>a.planet===p.name)})),houses:houses.map(h=>({...h,received:aspects.filter(a=>a.targetHouse===h.house)})),aspects,limitations:['D9 placements are derived from supplied longitude-derived Navamsa signs','Whole-sign houses and configured classical aspects only','No marriage outcome, dignity, yoga or prediction is inferred']};
}
module.exports={buildD9Evidence};
