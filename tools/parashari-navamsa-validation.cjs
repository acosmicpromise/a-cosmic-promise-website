const RASHIS=['Mesha','Vrishabha','Mithuna','Karka','Simha','Kanya','Tula','Vrischika','Dhanu','Makara','Kumbha','Meena'];
const RASHI_SPAN=30;
const NAVAMSA_SPAN=RASHI_SPAN/9;
function navamsaIndex(siderealLon){
 if(!Number.isFinite(siderealLon)) throw new TypeError('siderealLon must be finite.');
 const lon=((siderealLon%360)+360)%360;
 const signIndex=Math.floor(lon/RASHI_SPAN);
 const withinSign=lon-signIndex*RASHI_SPAN;
 // Compensate only for floating-point representation noise at mathematically exact boundaries.\n const segment=Math.min(8,Math.floor((withinSign+1e-12)/NAVAMSA_SPAN));
 const startOffset=[0,8,4][signIndex%3];
 return (signIndex+startOffset+segment)%12;
}
function navamsaSign(siderealLon){return RASHIS[navamsaIndex(siderealLon)];}
module.exports={RASHIS,RASHI_SPAN,NAVAMSA_SPAN,navamsaIndex,navamsaSign};
