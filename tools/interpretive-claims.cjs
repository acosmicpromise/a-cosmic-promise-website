/**
 * Traceable interpretive claim registry.
 * Claims are authored as reviewed rules and link to evidence ids. No claim text
 * is inferred from planetary positions by this registry.
 */
function evaluateInterpretiveClaim({id,topic,text,rule,ruleProfile,evidence,review}){
 if(typeof id!=='string'||!id.trim()||typeof topic!=='string'||!topic.trim()) throw new TypeError('Claim id and topic are required');
 if(typeof text!=='string'||!text.trim()) throw new TypeError('Claim text is required');
 if(!rule||typeof rule.id!=='string'||typeof rule.evaluate!=='function') throw new TypeError('A named executable interpretation rule is required');
 if(!ruleProfile||typeof ruleProfile.id!=='string'||!ruleProfile.source) throw new TypeError('A source-backed interpretation profile is required');
 const refs=Array.isArray(evidence)?evidence.filter(e=>e&&typeof e.id==='string'&&typeof e.module==='string'):[];
 if(!refs.length) return {id,topic,text,status:'REVIEW',reason:'No traceable evidence supplied',ruleId:rule.id,ruleProfile:ruleProfile.id,evidenceRefs:[],reviewStatus:'NOT_REVIEWED'};
 const result=rule.evaluate(refs);
 if(typeof result!=='boolean') throw new TypeError('Interpretation rule must return boolean');
 const reviewStatus=review==='APPROVED'?'APPROVED':'NOT_REVIEWED';
 return {id,topic,text,status:result&&reviewStatus==='APPROVED'?'APPROVED':result?'REVIEW':'NOT_SUPPORTED',ruleId:rule.id,ruleProfile:ruleProfile.id,source:ruleProfile.source,evidenceRefs:refs.map(e=>({id:e.id,module:e.module})),reviewStatus,limitations:['This registry does not establish the truth of a tradition','A true rule condition without human review remains REVIEW','Claims must not be expressed as guaranteed events']};
}
module.exports={evaluateInterpretiveClaim};
