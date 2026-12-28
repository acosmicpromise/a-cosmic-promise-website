/**
 * Moolatrikona evaluator driven by an explicitly approved degree-range profile.
 * No default ranges are embedded because published conventions vary.
 */
function assessMoolatrikona({planet,sign,degreeInSign,profile}){
 if(typeof planet!=='string'||!planet.trim()||typeof sign!=='string'||!sign.trim()) throw new TypeError('Planet and sign are required');
 if(!Number.isFinite(degreeInSign)||degreeInSign<0||degreeInSign>=30) throw new RangeError('Degree within sign must be in [0,30)');
 const entry=profile?.ranges?.[planet];
 if(!profile||typeof profile.id!=='string'||!entry) return {planet,sign,degreeInSign,status:'NOT_ASSESSED',reason:'No approved Moolatrikona range is configured for this planet.',ruleProfile:profile?.id??null};
 if(entry.sign!==sign||!Number.isFinite(entry.start)||!Number.isFinite(entry.end)||entry.start<0||entry.end>30||entry.start>=entry.end) throw new RangeError('Configured Moolatrikona range is invalid or does not match the sign');
 const includeStart=entry.includeStart!==false,includeEnd=entry.includeEnd===true;
 const aboveStart=includeStart?degreeInSign>=entry.start:degreeInSign>entry.start;
 const belowEnd=includeEnd?degreeInSign<=entry.end:degreeInSign<entry.end;
 const isMT=aboveStart&&belowEnd;
 return {planet,sign,degreeInSign,status:'ASSESSED',moolatrikona:isMT,range:{sign:entry.sign,start:entry.start,end:entry.end,includeStart,includeEnd},ruleProfile:profile.id,ruleId:profile.id+':'+planet.toLowerCase(),source:profile.source??'Not specified',limitations:['Range classification only; no strength score is inferred','Overlapping dignity labels must be resolved by the selected tradition profile']};
}
module.exports={assessMoolatrikona};
