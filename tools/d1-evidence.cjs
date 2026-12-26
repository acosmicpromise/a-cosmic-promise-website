/**
 * Build auditable D1 chart facts for the future report writer.
 * No predictive prose is generated here. The output records placements,
 * lords, occupants and configured aspect targets so narrative claims can cite them.
 */
const rules=require('./interpretation-rules.cjs');
const SIGN_NAMES=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
function signIndexFromName(name){
 const i=SIGN_NAMES.indexOf(name);
 if(i<0) throw new RangeError('Unknown zodiac sign: '+name);
 return i;
}
function buildD1Evidence({ascendantSign,planets}){
 if(!Array.isArray(planets)) throw new TypeError('planets must be an array');
 const asc=signIndexFromName(ascendantSign);
 const seen=new Set();
 const normalized=planets.map(p=>{
  if(!p||typeof p.name!=='string'||seen.has(p.name)) throw new Error('Planet names must be present and unique');
  seen.add(p.name);
  const sign=signIndexFromName(p.sign);
  return {...p,house:rules.houseForSign(sign,asc),signIndex:sign};
 });
 const houses=Array.from({length:12},(_,i)=>{
  const house=i+1, signIndex=rules.signForHouse(house,asc);
  const occupants=normalized.filter(p=>p.house===house).map(p=>p.name);
  const lord=rules.lordOfHouse(house,asc);
  const lordPlanet=normalized.find(p=>p.name===lord);
  return {house,sign:SIGN_NAMES[signIndex],lord, lordPlacement:lordPlanet?{sign:lordPlanet.sign,house:lordPlanet.house}:null,occupants};
 });
 const aspects=rules.aspectNetwork(normalized).map(a=>({...a,targetSign:SIGN_NAMES[rules.signForHouse(a.targetHouse,asc)]}));
 const aspectsReceived=houses.map(h=>({...h,received:aspects.filter(a=>a.targetHouse===h.house)}));
 return {
  ruleProfile:'parashari-classical-v1',
  ascendant:{sign:ascendantSign,signIndex:asc},
  planets:normalized.map(({name,sign,house,...rest})=>({name,sign,house,...rest,aspectsCast:aspects.filter(a=>a.planet===name)})),
  houses:aspectsReceived,
  aspects,
  limitations:['D1 whole-sign facts only','No dignity, combustion, yoga, dosha, Shadbala or prediction is inferred by this module','Rahu and Ketu aspects excluded by default profile']
 };
}
module.exports={buildD1Evidence};
