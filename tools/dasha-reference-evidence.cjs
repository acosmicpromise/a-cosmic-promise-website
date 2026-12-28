const DATE_TOLERANCE_DEFAULT_MS=1000;
const validDate=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
function comparePeriodLists(reference,engine,{level,toleranceMs,issues,rows,parentId='root'}){
 if(!Array.isArray(reference)||!Array.isArray(engine)||reference.length!==engine.length){issues.push(level+' period count differs or is missing under '+parentId+'.');return [];}
 const rowsOut=[];
 for(let i=0;i<reference.length;i++){
  const r=reference[i],e=engine[i],id=parentId+'/'+level+'/'+i;
  if(!r||!e||!r.lord||!e.lord||!validDate(r.start)||!validDate(r.end)||!validDate(e.start)||!validDate(e.end)||Date.parse(r.end)<=Date.parse(r.start)||Date.parse(e.end)<=Date.parse(e.start)){
   issues.push('Invalid '+level+' period record at '+id+'.');rowsOut.push({id,status:'INVALID'});continue;
  }
  const startDiff=Math.abs(Date.parse(r.start)-Date.parse(e.start)),endDiff=Math.abs(Date.parse(r.end)-Date.parse(e.end));
  const row={id,referenceLord:r.lord,engineLord:e.lord,startDifferenceMs:startDiff,endDifferenceMs:endDiff,status:r.lord===e.lord&&startDiff<=toleranceMs&&endDiff<=toleranceMs?'PASS':'MISMATCH'};
  if(row.status==='MISMATCH')issues.push(level+' lord or boundary mismatch at '+id+'.');
  rowsOut.push(row);
  if(level==='Mahadasha')row.children=comparePeriodLists(r.antardashas,e.antardashas,{level:'Antardasha',toleranceMs,issues,rows,parentId:id});
  if(level==='Antardasha'&&Array.isArray(r.pratyantardashas)&&Array.isArray(e.pratyantardashas))row.children=comparePeriodLists(r.pratyantardashas,e.pratyantardashas,{level:'Pratyantardasha',toleranceMs,issues,rows,parentId:id});
  else if(level==='Antardasha'&&(r.pratyantardashas||e.pratyantardashas))issues.push('Pratyantardasha presence differs at '+id+'.');
 }
 return rowsOut;
}
function validateDashaReferenceEvidence({reference,engine,metadata,maximumBoundaryDifferenceMs=DATE_TOLERANCE_DEFAULT_MS}={}){
 const issues=[];
 if(!reference||!engine)return {status:'REVIEW',issues:['Reference and engine timelines are both required.'],rows:[],limitations:['No timeline comparison performed.']};
 for(const k of ['referenceSource','referenceVersion','ayanamsa','ayanamsaModel','yearConvention','timezoneConvention','birthInputFingerprint'])if(!metadata?.[k])issues.push('Missing Dasha comparison metadata: '+k+'.');
 if(metadata?.yearConvention!=='365.25-day year')issues.push('Reference and engine year convention must be explicitly aligned to the engine 365.25-day-year convention.');
 if(!Number.isFinite(maximumBoundaryDifferenceMs)||maximumBoundaryDifferenceMs<0)issues.push('Boundary tolerance must be a non-negative finite number.');
 const rows=comparePeriodLists(reference.mahadashas,engine.mahadashas,{level:'Mahadasha',toleranceMs:maximumBoundaryDifferenceMs,issues});
 const hasFailure=rows.some(function walk(r){return r.status==='INVALID'||r.status==='MISMATCH'||(r.children||[]).some(walk);});
 const incomplete=issues.length>0||!metadata?.birthInputFingerprint;
 return {status:hasFailure?'FAIL':incomplete?'REVIEW':'PASS',metadata:metadata??null,maximumBoundaryDifferenceMs,rows,issues,limitations:['This compares supplied timelines and does not authenticate the independent reference provider.','Birth input fingerprint should be a non-reversible digest, never raw birth data.','Agreement validates only the selected Vimshottari date convention, not the correctness of the Moon ephemeris or ayanamsa.']};
}
module.exports={validateDashaReferenceEvidence};
