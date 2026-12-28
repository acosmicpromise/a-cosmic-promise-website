/**
 * Evidence-linked Vimshottari Dasha interpretation framework.
 * Consumes an independently calculated and validated Dasha timeline; it does
 * not calculate planetary periods or predict events.
 */
const PLANETS=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
function assessDashaPeriod({period,planetaryProfiles,houseEvidence,conditionDossier,aspectEvidence,ruleProfile}){
 if(!period||!PLANETS.includes(period.lord)||!period.start||!period.end) throw new TypeError('A validated period lord and date range are required');
 if(!ruleProfile||typeof ruleProfile.id!=='string'||!ruleProfile.source) throw new TypeError('A named, source-backed Dasha interpretation profile is required');
 const profile=Array.isArray(planetaryProfiles)?planetaryProfiles.find(p=>p.name===period.lord):null;
 const houses=Array.isArray(houseEvidence)?houseEvidence.filter(h=>h.lord===period.lord||Array.isArray(h.lords)&&h.lords.includes(period.lord)):[];
 const condition=Array.isArray(conditionDossier)?conditionDossier.find(p=>p.planet===period.lord||p.name===period.lord):null;
 const aspects=Array.isArray(aspectEvidence)?aspectEvidence.filter(a=>a.caster===period.lord||a.receiver===period.lord):[];
 const missing=[];
 if(!profile) missing.push('planetary profile');
 if(!houses.length) missing.push('house ownership evidence');
 if(!condition) missing.push('planetary condition dossier');
 if(!aspectEvidence) missing.push('aspect evidence');
 return {period:{lord:period.lord,start:period.start,end:period.end,type:period.type||'UNSPECIFIED'},status:missing.length?'REVIEW':'EVIDENCE_READY',ruleProfile:ruleProfile.id,planetaryProfile:profile||null,houseOwnershipEvidence:houses,conditionDossier:condition||null,aspectEvidence:aspects,missingEvidence:missing,interpretationStatus:'NOT_CONFIGURED',subperiodSynthesisStatus:'NOT_ASSESSED',eventPredictionStatus:'NOT_GENERATED',limitations:['Period dates must come from a separately validated Dasha calculator','This module assembles evidence only; it does not generate predictions','Antardasha and Pratyantardasha require their own validated timeline records','Transit triggers, divisional-chart weighting and tradition-specific rules are not inferred']};
}
function assessDashaTimeline({periods,asOf,planetaryProfiles,houseEvidence,conditionDossier,aspectEvidence,ruleProfile}){
 if(!Array.isArray(periods)||!periods.length) throw new TypeError('A non-empty validated Dasha timeline is required');
 return {asOf:asOf||null,periods:periods.map(period=>assessDashaPeriod({period,planetaryProfiles,houseEvidence,conditionDossier,aspectEvidence,ruleProfile})),timelineCalculation:'NOT_PERFORMED'};
}
module.exports={PLANETS,assessDashaPeriod,assessDashaTimeline};
