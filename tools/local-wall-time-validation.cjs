function partsAt(formatter,ms){
 const parts=Object.fromEntries(formatter.formatToParts(new Date(ms)).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
 return {year:parts.year,month:parts.month,day:parts.day,hour:parts.hour,minute:parts.minute,second:parts.second};
}
function localWallTimeCandidates({date,time,timezone}){
 if(typeof date!=='string'||typeof time!=='string'||typeof timezone!=='string') return {status:'INVALID',candidates:[],reason:'Date, local time and IANA timezone are required.'};
 const dm=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
 const tm=/^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time);
 if(!dm||!tm) return {status:'INVALID',candidates:[],reason:'Expected YYYY-MM-DD and HH:MM or HH:MM:SS.'};
 const [year,month,day]=dm.slice(1).map(Number),hour=Number(tm[1]),minute=Number(tm[2]),second=tm[3]===undefined?0:Number(tm[3]);
 if(year<1) return {status:'INVALID',candidates:[],reason:'The supplied civil year must be at least 0001.'};
 const wall=new Date(0);
 wall.setUTCHours(hour,minute,second,0);
 wall.setUTCFullYear(year,month-1,day);
 if(wall.getUTCFullYear()!==year||wall.getUTCMonth()+1!==month||wall.getUTCDate()!==day||hour>23||minute>59||second>59) return {status:'INVALID',candidates:[],reason:'The supplied civil date or clock time is invalid.'};
 let formatter;
 try{formatter=new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});formatter.format(new Date(0));}
 catch{return {status:'INVALID',candidates:[],reason:'The supplied IANA timezone is invalid.'};}
 const target=[year,month,day,hour,minute,second];
 const offsets=new Set();
 for(let delta=-36;delta<=36;delta+=3){
  const sample=wall.getTime()+delta*3600000,p=partsAt(formatter,sample);
  const asUtcDate=new Date(0);
  asUtcDate.setUTCHours(Number(p.hour),Number(p.minute),Number(p.second),0);
  asUtcDate.setUTCFullYear(Number(p.year),Number(p.month)-1,Number(p.day));
  const asUtc=asUtcDate.getTime();
  offsets.add(asUtc-Math.floor(sample/1000)*1000);
 }
 const candidates=[];
 for(const offset of offsets){
  const instant=wall.getTime()-offset,p=partsAt(formatter,instant);
  const actual=[p.year,p.month,p.day,p.hour,p.minute,p.second].map(Number);
  if(actual.every((value,index)=>value===target[index])&&!candidates.includes(instant)) candidates.push(instant);
 }
 candidates.sort((a,b)=>a-b);
 return {status:candidates.length===1?'VALID':candidates.length===0?'NONEXISTENT':'AMBIGUOUS',candidates:candidates.map(ms=>new Date(ms).toISOString()),reason:candidates.length===1?'Local wall time resolves to exactly one UTC instant.':candidates.length===0?'Local wall time does not exist in this timezone because of a clock transition.':'Local wall time maps to multiple UTC instants because of a clock transition.'};
}
module.exports={localWallTimeCandidates};
