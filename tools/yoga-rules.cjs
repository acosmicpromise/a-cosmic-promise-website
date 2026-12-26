/**
 * Versioned yoga-rule evaluator.
 * Rules are supplied as reviewed declarative definitions. This module does not
 * ship guessed yoga definitions or cancellations; unconfigured rules cannot pass.
 */
function evaluateYoga({id,name,profile,planets,houses,condition}){
 if(typeof id!=='string'||!id.trim()||typeof name!=='string'||!name.trim()) throw new TypeError('Yoga id and name are required');
 if(!profile||typeof profile.id!=='string'||!profile.source) throw new TypeError('Named source-backed yoga profile is required');
 if(!Array.isArray(planets)||!Array.isArray(houses)) throw new TypeError('Planet and house evidence arrays are required');
 if(typeof condition!=='function') return {id,name,status:'NOT_ASSESSED',ruleProfile:profile.id,reason:'No executable reviewed condition was supplied.'};
 const result=condition({planets,houses});
 if(typeof result!=='boolean') throw new TypeError('Yoga condition must return a boolean');
 return {id,name,status:result?'PRESENT':'ABSENT',ruleProfile:profile.id,source:profile.source,evidence:{planetNames:planets.map(p=>p.name),houseCount:houses.length},cancellationStatus:'NOT_ASSESSED',limitations:['Only the supplied yoga formation condition is evaluated','Cancellation, strength, activation and result require separate reviewed rules','No prediction is generated']};
}
function evaluateRegistry({registry,planets,houses}){
 if(!Array.isArray(registry)) throw new TypeError('Yoga registry must be an array');
 return registry.map(rule=>evaluateYoga({...rule,planets,houses}));
}
module.exports={evaluateYoga,evaluateRegistry};
