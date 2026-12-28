/**
 * Versioned yoga-rule evaluator.
 * Rules and cancellation definitions are supplied as reviewed declarative
 * definitions. This module does not ship guessed yoga definitions or
 * cancellations; unconfigured rules cannot pass.
 */
function evaluateYogaCancellation({yoga,profile,condition,planets,houses}){
 if(!yoga||typeof yoga.id!=='string'||!yoga.id.trim()) throw new TypeError('Yoga result is required');
 if(yoga.status!=='PRESENT') return {status:'NOT_APPLICABLE',reason:'Cancellation is evaluated only for a yoga whose formation is PRESENT.'};
 if(!profile) return {status:'NOT_ASSESSED',reason:'No reviewed cancellation profile was supplied.'};
 if(typeof profile.id!=='string'||!profile.id.trim()||!profile.source) throw new TypeError('Named source-backed cancellation profile is required');
 if(!Array.isArray(planets)||!Array.isArray(houses)) throw new TypeError('Planet and house evidence arrays are required');
 if(typeof condition!=='function') return {status:'NOT_ASSESSED',ruleProfile:profile.id,reason:'No executable reviewed cancellation condition was supplied.'};
 const result=condition({planets,houses,yoga});
 if(typeof result!=='boolean') throw new TypeError('Yoga cancellation condition must return a boolean');
 return {status:result?'CANCELLED':'NOT_CANCELLED',ruleProfile:profile.id,source:profile.source,evidence:{planetNames:planets.map(p=>p.name),houseCount:houses.length},limitations:['Only the supplied reviewed cancellation condition is evaluated','Strength, partial cancellation, activation and results require separate reviewed rules','No prediction is generated']};
}
function evaluateYoga({id,name,profile,planets,houses,condition,cancellationProfile,cancellationCondition}){
 if(typeof id!=='string'||!id.trim()||typeof name!=='string'||!name.trim()) throw new TypeError('Yoga id and name are required');
 if(!profile||typeof profile.id!=='string'||!profile.source) throw new TypeError('Named source-backed yoga profile is required');
 if(!Array.isArray(planets)||!Array.isArray(houses)) throw new TypeError('Planet and house evidence arrays are required');
 if(typeof condition!=='function') return {id,name,status:'NOT_ASSESSED',ruleProfile:profile.id,reason:'No executable reviewed condition was supplied.',cancellationStatus:'NOT_ASSESSED'};
 const result=condition({planets,houses});
 if(typeof result!=='boolean') throw new TypeError('Yoga condition must return a boolean');
 const yoga={id,name,status:result?'PRESENT':'ABSENT',ruleProfile:profile.id,source:profile.source,evidence:{planetNames:planets.map(p=>p.name),houseCount:houses.length}};
 const cancellation=evaluateYogaCancellation({yoga,profile:cancellationProfile,condition:cancellationCondition,planets,houses});
 return {...yoga,cancellationStatus:cancellation.status,cancellation,limitations:['Only the supplied yoga formation condition is evaluated','Cancellation, strength, activation and result require separate reviewed rules','No prediction is generated']};
}
function evaluateRegistry({registry,planets,houses}){
 if(!Array.isArray(registry)) throw new TypeError('Yoga registry must be an array');
 return registry.map(rule=>evaluateYoga({...rule,planets,houses}));
}
module.exports={evaluateYoga,evaluateYogaCancellation,evaluateRegistry};
