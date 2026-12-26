const wrap=x=>((x%360)+360)%360;
const mod12=x=>((x%12)+12)%12;
function classifyParashariVarga(longitude,division){
 if(!Number.isFinite(longitude)||longitude<0||longitude>=360)throw new RangeError('Longitude must be in [0,360).');
 const rules={D3:{parts:3,start:(sign,part)=>sign+part*4},D7:{parts:7,start:(sign,part)=>sign+(sign%2===0?0:6)+part},D10:{parts:10,start:(sign,part)=>sign+(sign%2===0?0:8)+part},D12:{parts:12,start:(sign,part)=>sign+part}};
 const rule=rules[division];if(!rule)throw new RangeError('Supported divisions: D3, D7, D10, D12.');
 const sign=Math.floor(longitude/30),within=longitude%30,part=Math.min(rule.parts-1,Math.floor(within/(30/rule.parts)));
 return {division,signIndex:mod12(rule.start(sign,part)),partIndex:part};
}
function validateVargaEvidence({fixtures,metadata}={}){
 const issues=[];
 if(!Array.isArray(fixtures)||!fixtures.length)return {status:'REVIEW',fixtureCount:0,rows:[],issues:['No independent varga fixtures supplied.'],limitations:['No varga comparison performed.']};
 if(metadata?.scheme!=='Parashari'||!metadata?.source||!metadata?.version)issues.push('Parashari scheme and independent source/version are required.');
 const seen=new Set(),rows=[];
 for(let i=0;i<fixtures.length;i++){
  const f=fixtures[i],id=f?.id??String(i),row={id};
  if(seen.has(id)){row.status='INVALID';issues.push('Duplicate fixture '+id+'.');rows.push(row);continue;}seen.add(id);
  if(!f||!['D3','D7','D10','D12'].includes(f.division)||!Number.isFinite(f.longitude)||f.longitude<0||f.longitude>=360||!Number.isInteger(f.referenceSignIndex)||f.referenceSignIndex<0||f.referenceSignIndex>11||!Number.isInteger(f.engineSignIndex)||f.engineSignIndex<0||f.engineSignIndex>11||!f.sourceRecord||!f.calculationId){row.status='INVALID';issues.push('Fixture '+id+' is invalid or incomplete.');rows.push(row);continue;}
  row.expected=classifyParashariVarga(f.longitude,f.division);
  row.engineSelfConsistent=f.engineSignIndex===row.expected.signIndex;
  row.referenceAgreement=f.referenceSignIndex===row.expected.signIndex;
  row.status=!row.engineSelfConsistent?'FAIL':row.referenceAgreement?'PASS':'MISMATCH';
  if(!row.engineSelfConsistent||!row.referenceAgreement)issues.push('Varga sign mismatch at '+id+'.');
  rows.push(row);
 }
 const failed=rows.some(r=>['INVALID','FAIL','MISMATCH'].includes(r.status));
 return {status:failed?'FAIL':issues.length?'REVIEW':'PASS',fixtureCount:rows.length,metadata:metadata??null,rows,issues,limitations:['Only D3, D7, D10 and D12 sign assignment are checked.','No independent reference fixture set is bundled.','D30 and other varga-specific schemes are intentionally not approximated.']};
}
module.exports={classifyParashariVarga,validateVargaEvidence};
