const SUPPORTED_BODIES=new Set(['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']);
function generatePublicEngineSamples({fixtures,core}={}){
 if(!Array.isArray(fixtures)||fixtures.length===0)throw new TypeError('fixtures must be a non-empty array');
 if(!core||typeof core!=='object')throw new TypeError('A built Tattva Astro Core module is required');
 for(const name of ['Body','sunTropicalElongation','moonTropicalEcliptic','planetTropicalEcliptic']){
  if(name==='Body'?!core.Body:typeof core[name]!=='function')throw new TypeError('Core export missing: '+name);
 }
 const seen=new Set();
 return fixtures.map((fixture,index)=>{
  if(!fixture||typeof fixture!=='object'||!SUPPORTED_BODIES.has(fixture.body)||typeof fixture.id!=='string'||seen.has(fixture.id)||typeof fixture.utc!=='string'||!/^\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d:\\d\\d(?:\\.\\d{1,9})?Z$/.test(fixture.utc)||!Number.isFinite(Date.parse(fixture.utc)))throw new TypeError('Invalid public fixture at index '+index);
  seen.add(fixture.id);
  const date=new Date(fixture.utc);
  let position;
  if(fixture.body==='Sun')position={lon:core.sunTropicalElongation(date),lat:null};
  else if(fixture.body==='Moon')position=core.moonTropicalEcliptic(date);
  else {
   const body=core.Body[fixture.body];
   if(body===undefined)throw new TypeError('Core Body enum missing '+fixture.body);
   position=core.planetTropicalEcliptic(body,date);
  }
  if(!position||!Number.isFinite(position.lon)||(fixture.body!=='Sun'&&!Number.isFinite(position.lat))||(fixture.body==='Sun'&&position.lat!==null))throw new TypeError('Core returned invalid coordinates for '+fixture.id);
  return {id:fixture.id,body:fixture.body,utc:fixture.utc,engineLongitudeDeg:((position.lon%360)+360)%360,engineLatitudeDeg:position.lat};
 });
}
module.exports={generatePublicEngineSamples};
