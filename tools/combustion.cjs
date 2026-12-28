/**
 * Combustion evaluator with mandatory, caller-supplied tradition profile.
 * No universal orb is hard-coded: traditions and authorities differ, and
 * Mercury/Venus may use motion-specific limits. The report must expose the
 * exact profile and threshold used.
 */
function angularSeparation(a,b){
 if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||a>=360||b<0||b>=360) throw new RangeError('Longitudes must be finite values in [0,360)');
 const d=Math.abs(a-b)%360;
 return Math.min(d,360-d);
}
function assessCombustion({planet,longitude,sunLongitude,retrograde,profile}){
 if(typeof planet!=='string'||!planet.trim()) throw new TypeError('Planet name is required');
 if(planet==='Sun') return {planet,status:'NOT_APPLICABLE',reason:'The Sun cannot be combust by itself.'};
 const separation=angularSeparation(longitude,sunLongitude);
 if(typeof retrograde!=='boolean') throw new TypeError('Explicit retrograde status is required');
 if(!profile||typeof profile.id!=='string'||!profile.thresholds||!Number.isFinite(profile.thresholds[planet])) {
  return {planet,separationDegrees:separation,retrograde,status:'NOT_ASSESSED',reason:'No approved combustion threshold is configured for this planet and convention.',ruleProfile:profile?.id??null};
 }
 const normal=profile.thresholds[planet];
 const retro=profile.retrogradeThresholds?.[planet];
 const threshold=retrograde&&Number.isFinite(retro)?retro:normal;
 if(!Number.isFinite(threshold)||threshold<=0||threshold>30) throw new RangeError('Combustion threshold must be >0 and <=30 degrees');
 return {
  planet,separationDegrees:Number(separation.toFixed(8)),retrograde,
  thresholdDegrees:threshold,
  thresholdType:retrograde&&Number.isFinite(retro)?'retrograde-specific':'standard',
  status:separation<=threshold?'COMBUST':'NOT_COMBUST',
  ruleProfile:profile.id,
  ruleId:profile.id+':'+planet.toLowerCase(),
  explanation:separation<=threshold?'Angular separation from the Sun is within the selected profile threshold.':'Angular separation from the Sun exceeds the selected profile threshold.',
  limitations:['Combustion classification only; it is not a complete strength assessment','No effect size or cancellation is inferred','Profile authority and source must be recorded in the report']
 };
}
module.exports={angularSeparation,assessCombustion};
