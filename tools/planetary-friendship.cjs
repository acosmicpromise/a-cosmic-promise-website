/**
 * Parashari-style natural, temporary and five-fold planetary friendship.
 * Convention: temporary friends occupy the 2nd, 3rd, 4th, 10th, 11th or
 * 12th sign from the reference planet; remaining relative positions are enemies.
 * This is a named conventional profile, not a universal claim across all schools.
 */
const PROFILE='parashari-panchadha-maitri-v1';
const NATURAL={
 Sun:{friends:['Moon','Mars','Jupiter'],enemies:['Venus','Saturn'],neutral:['Mercury']},
 Moon:{friends:['Sun','Mercury'],enemies:[],neutral:['Mars','Jupiter','Venus','Saturn']},
 Mars:{friends:['Sun','Moon','Jupiter'],enemies:['Mercury'],neutral:['Venus','Saturn']},
 Mercury:{friends:['Sun','Venus'],enemies:['Moon'],neutral:['Mars','Jupiter','Saturn']},
 Jupiter:{friends:['Sun','Moon','Mars'],enemies:['Mercury','Venus'],neutral:['Saturn']},
 Venus:{friends:['Mercury','Saturn'],enemies:['Sun','Moon'],neutral:['Mars','Jupiter']},
 Saturn:{friends:['Mercury','Venus'],enemies:['Sun','Moon','Mars'],neutral:['Jupiter']}
};
const TEMP_FRIEND=[2,3,4,10,11,12];
function relativeSign(from,to){
 if(!Number.isInteger(from)||from<0||from>11||!Number.isInteger(to)||to<0||to>11) throw new RangeError('Sign indexes must be integers 0..11');
 return ((to-from+12)%12)+1;
}
function classifyFriendship(a,b,aSignIndex,bSignIndex){
 if(a===b) return {planetA:a,planetB:b,status:'SAME_PLANET',ruleProfile:PROFILE};
 const row=NATURAL[a];
 if(!row||!NATURAL[b]) return {planetA:a,planetB:b,status:'NOT_ASSESSED',ruleProfile:PROFILE,reason:'Friendship table is configured only for the seven classical grahas.'};
 if(!Number.isInteger(aSignIndex)||!Number.isInteger(bSignIndex)) throw new TypeError('Both sign indexes are required');
 const natural=row.friends.includes(b)?'FRIEND':row.enemies.includes(b)?'ENEMY':'NEUTRAL';
 const position=relativeSign(aSignIndex,bSignIndex);
 const temporary=TEMP_FRIEND.includes(position)?'FRIEND':'ENEMY';
 let compound;
 if(natural==='FRIEND'&&temporary==='FRIEND') compound='GREAT_FRIEND';
 else if(natural==='FRIEND'&&temporary==='ENEMY') compound='FRIEND';
 else if(natural==='NEUTRAL'&&temporary==='FRIEND') compound='FRIEND';
 else if(natural==='NEUTRAL'&&temporary==='ENEMY') compound='ENEMY';
 else if(natural==='ENEMY'&&temporary==='FRIEND') compound='NEUTRAL';
 else compound='GREAT_ENEMY';
 return {planetA:a,planetB:b,natural,temporary,compound,relativeSign:position,ruleProfile:PROFILE,ruleId:PROFILE+':'+a.toLowerCase()+'-'+b.toLowerCase()};
}
function friendshipMatrix(planets){
 if(!Array.isArray(planets)) throw new TypeError('planets must be an array');
 const rows=[];
 for(let i=0;i<planets.length;i++) for(let j=i+1;j<planets.length;j++){
  const a=planets[i],b=planets[j];
  rows.push(classifyFriendship(a.name,b.name,a.signIndex,b.signIndex));
  rows.push(classifyFriendship(b.name,a.name,b.signIndex,a.signIndex));
 }
 return {ruleProfile:PROFILE,relationships:rows,limitations:['Natural friendship table is the configured classical convention','Temporary friendship uses relative sign positions 2,3,4,10,11,12','This is not Shadbala or a standalone prediction','Nodes and non-classical bodies are not assessed']};
}
module.exports={PROFILE,NATURAL,TEMP_FRIEND,relativeSign,classifyFriendship,friendshipMatrix};
