/**
 * Deterministic D1 whole-sign and classical Parashari aspect helpers.
 * This file deliberately does not assign dignity, combustion, yogas or doshas.
 */
const SIGN_LORDS = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const ASPECT_OFFSETS = {
  Sun:[7], Moon:[7], Mars:[4,7,8], Mercury:[7], Jupiter:[5,7,9],
  Venus:[7], Saturn:[3,7,10]
};
function mod12(n){ return ((n%12)+12)%12; }
function houseForSign(signIndex, ascendantSignIndex){
  if(!Number.isInteger(signIndex)||signIndex<0||signIndex>11||!Number.isInteger(ascendantSignIndex)||ascendantSignIndex<0||ascendantSignIndex>11) throw new RangeError('Sign indexes must be integers from 0 to 11');
  return mod12(signIndex-ascendantSignIndex)+1;
}
function signForHouse(house, ascendantSignIndex){
  if(!Number.isInteger(house)||house<1||house>12||!Number.isInteger(ascendantSignIndex)||ascendantSignIndex<0||ascendantSignIndex>11) throw new RangeError('House must be 1..12 and Ascendant sign 0..11');
  return mod12(ascendantSignIndex+house-1);
}
function lordOfHouse(house, ascendantSignIndex){
  return SIGN_LORDS[signForHouse(house,ascendantSignIndex)];
}
function aspectsFromHouse(planet, sourceHouse){
  if(!Number.isInteger(sourceHouse)||sourceHouse<1||sourceHouse>12) throw new RangeError('Source house must be 1..12');
  const offsets=ASPECT_OFFSETS[planet];
  if(!offsets) return [];
  return offsets.map(offset=>({planet,sourceHouse,targetHouse:mod12(sourceHouse+offset-2)+1,offset,ruleProfile:'parashari-classical-v1'}));
}
function aspectNetwork(planets){
  const rows=[];
  for(const p of planets){
    if(!Number.isInteger(p.house)||p.house<1||p.house>12) throw new RangeError('Every planet needs a whole-sign house from 1 to 12');
    rows.push(...aspectsFromHouse(p.name,p.house));
  }
  return rows;
}
module.exports={SIGN_LORDS,ASPECT_OFFSETS,houseForSign,signForHouse,lordOfHouse,aspectsFromHouse,aspectNetwork};
