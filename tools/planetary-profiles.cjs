/**
 * Derive traditional longitude-based planetary descriptors.
 * Sign, Nakshatra, Pada and Navamsa are arithmetic outputs only;
 * this module does not infer dignity, combustion, yogas or predictions.
 */
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const NAKSHATRAS=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishtha','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const NAK=360/27, PADA=360/108, SIGN=30;
function derivePlanetProfile({name,longitude,ascendantLongitude,retrograde}){
 if(typeof name!=='string'||!name.trim()) throw new TypeError('Planet name is required');
 if(!Number.isFinite(longitude)||longitude<0||longitude>=360) throw new RangeError('Sidereal longitude must be in [0,360)');
 if(!Number.isFinite(ascendantLongitude)||ascendantLongitude<0||ascendantLongitude>=360) throw new RangeError('Ascendant longitude must be in [0,360)');
 if(typeof retrograde!=='boolean') throw new TypeError('Retrograde status must be explicitly supplied by the ephemeris');
 const signIndex=Math.floor(longitude/SIGN), withinSign=longitude-signIndex*SIGN;
 const nakshatraIndex=Math.floor(longitude/NAK);
 const pada=Math.floor((longitude-nakshatraIndex*NAK)/PADA)+1;
 const navamsaIndex=Math.floor(longitude/(SIGN/9))%12;
 const ascSignIndex=Math.floor(ascendantLongitude/SIGN);
 return {
  name,longitude,
  sign:SIGNS[signIndex],
  degreeInSign:withinSign,
  house:((signIndex-ascSignIndex+12)%12)+1,
  nakshatra:NAKSHATRAS[nakshatraIndex],pada,
  navamsaSign:SIGNS[navamsaIndex],\n  ascendantSign:SIGNS[ascSignIndex],\n  navamsaAscendantSign:SIGNS[Math.floor(ascendantLongitude/(SIGN/9))%12],
  retrograde,
  derivation:{sign:'floor(longitude / 30°)',house:'whole-sign from Ascendant sign',nakshatra:'27 equal segments of 13°20′',pada:'four equal quarters per Nakshatra',navamsa:'nine equal divisions per sign'},
  ruleProfile:'longitude-derived-v1'
 };
}
module.exports={derivePlanetProfile,SIGNS,NAKSHATRAS};
