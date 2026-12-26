/**
 * Versioned sign-dignity classifier for the seven classical grahas.
 * This is a limited sign-level dignity table, not a complete Bala/strength model.
 * Moolatrikona degrees, combustion, friendship, avasthas and node dignity are
 * intentionally NOT ASSESSED until their exact convention tables are approved.
 */
const PROFILE='classical-sign-dignity-v1';
const TABLE={
 Sun:{exaltation:'Aries',debilitation:'Libra',own:['Leo']},
 Moon:{exaltation:'Taurus',debilitation:'Scorpio',own:['Cancer']},
 Mars:{exaltation:'Capricorn',debilitation:'Cancer',own:['Aries','Scorpio']},
 Mercury:{exaltation:'Virgo',debilitation:'Pisces',own:['Gemini','Virgo']},
 Jupiter:{exaltation:'Cancer',debilitation:'Capricorn',own:['Sagittarius','Pisces']},
 Venus:{exaltation:'Pisces',debilitation:'Virgo',own:['Taurus','Libra']},
 Saturn:{exaltation:'Libra',debilitation:'Aries',own:['Capricorn','Aquarius']}
};
function classifySignDignity(planet,sign){
 const row=TABLE[planet];
 if(!row) return {planet,sign,status:'NOT_ASSESSED',ruleProfile:PROFILE,reason:'No sign-dignity table configured for this body.'};
 if(typeof sign!=='string'||!sign) throw new TypeError('A zodiac sign is required');
 let dignity='NEUTRAL';
 if(sign===row.exaltation) dignity='EXALTED';
 else if(sign===row.debilitation) dignity='DEBILITATED';
 else if(row.own.includes(sign)) dignity='OWN_SIGN';
 return {planet,sign,dignity,status:'ASSESSED',ruleProfile:PROFILE,ruleId:PROFILE+':'+planet.toLowerCase(),limitations:['Sign dignity only; not a complete planetary strength score','Moolatrikona degree ranges not assessed','Combustion and planetary war not assessed','Temporary/natural friendship not assessed','Retrogression is reported separately and is not converted into a strength score']};
}
function assessPlanetCondition(profile){
 if(!profile||typeof profile.name!=='string'||typeof profile.sign!=='string') throw new TypeError('A planetary profile with name and sign is required');
 return {
  planet:profile.name,sign:profile.sign,
  signDignity:classifySignDignity(profile.name,profile.sign),
  retrograde:typeof profile.retrograde==='boolean'?profile.retrograde:null,
  combustion:{status:'NOT_ASSESSED',reason:'A separately approved planet-specific orb convention is required.'},
  moolatrikona:{status:'NOT_ASSESSED',reason:'A separately approved degree-range convention is required.'},
  friendship:{status:'NOT_ASSESSED',reason:'A separately approved natural and temporary friendship convention is required.'}
 };
}
module.exports={PROFILE,TABLE,classifySignDignity,assessPlanetCondition};
