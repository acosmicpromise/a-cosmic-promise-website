/**
 * Declarative dosha-rule evaluator.
 * Only named, source-backed rules may be evaluated. Presence, cancellation and
 * severity are independent states; no fear-based or deterministic prediction.
 */
function evaluateDosha({id,name,profile,planets,houses,formation,cancellation}){
 if(typeof id!=='string'||!id.trim()||typeof name!=='string'||!name.trim()) throw new TypeError('Dosha id and name are required');
 if(!profile||typeof profile.id!=='string'||!profile.source) throw new TypeError('Named source-backed dosha profile is required');
 if(!Array.isArray(planets)||!Array.isArray(houses)) throw new TypeError('Planet and house evidence arrays are required');
 const formed=typeof formation==='function'?formation({planets,houses}):null;
 if(typeof formed!=='boolean') return {id,name,status:'NOT_ASSESSED',cancellationStatus:'NOT_ASSESSED',ruleProfile:profile.id,reason:'No reviewed formation rule supplied.'};
 let cancellationStatus='NOT_ASSESSED';
 let cancellationEvidence=null;
 if(formed&&typeof cancellation==='function'){
  const result=cancellation({planets,houses});
  if(typeof result!=='boolean') throw new TypeError('Cancellation rule must return a boolean');
  cancellationStatus=result?'CANCELLED':'NOT_CANCELLED';
  cancellationEvidence={ruleId:profile.id+':cancellation',result};
 }
 return {id,name,status:formed?'PRESENT':'ABSENT',cancellationStatus,ruleProfile:profile.id,source:profile.source,evidence:{planetNames:planets.map(p=>p.name),houseCount:houses.length},cancellationEvidence,severity:'NOT_ASSESSED',limitations:['Formation and cancellation are distinct rules','Severity requires a separately sourced method','No deterministic harm or life-event prediction is made']};
}
module.exports={evaluateDosha};
