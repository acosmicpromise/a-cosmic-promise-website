/**
 * Versioned planetary avastha evidence assessor.
 * Avastha definitions are supplied as reviewed, source-backed rules. No
 * traditional state boundaries are silently assumed by this module.
 */
function assessAvastha({planet,longitude,ruleProfile,rules}){
 if(typeof planet!=='string'||!planet.trim()) throw new TypeError('Planet is required');
 if(!Number.isFinite(longitude)||longitude<0||longitude>=360) throw new TypeError('Longitude must be in [0,360)');
 if(!ruleProfile||typeof ruleProfile.id!=='string'||!ruleProfile.source) throw new TypeError('Named source-backed avastha profile is required');
 if(!Array.isArray(rules)||!rules.length) return {planet,longitude,status:'NOT_ASSESSED',ruleProfile:ruleProfile.id,reason:'No reviewed avastha rules configured.'};
 const matches=[];
 for(const rule of rules){
  if(!rule||typeof rule.id!=='string'||typeof rule.classify!=='function') throw new TypeError('Each avastha rule requires an id and classifier');
  const result=rule.classify({planet,longitude});
  if(result!==null&&result!==undefined){
   if(typeof result!=='string') throw new TypeError('Avastha classifier must return a string or null');
   matches.push({ruleId:rule.id,state:result});
  }
 }
 return {planet,longitude,status:matches.length?'ASSESSED':'NOT_CLASSIFIED',ruleProfile:ruleProfile.id,source:ruleProfile.source,states:matches,conflictStatus:new Set(matches.map(x=>x.state)).size>1?'REVIEW':'CLEAR',limitations:['Only supplied rules are evaluated','Planet-specific applicability must be encoded in each reviewed rule','Avastha strength and predictive effects are not calculated']};
}
module.exports={assessAvastha};
