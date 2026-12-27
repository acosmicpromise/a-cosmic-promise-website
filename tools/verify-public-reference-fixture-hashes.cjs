const crypto=require('node:crypto');

function sha256(bytes){
 if(!Buffer.isBuffer(bytes)&&!(bytes instanceof Uint8Array))throw new TypeError('Raw response must be Buffer or Uint8Array bytes.');
 return crypto.createHash('sha256').update(bytes).digest('hex');
}

function verifyPublicReferenceFixtureHashes(pack,rawResponses){
 const issues=[];
 if(!pack||!Array.isArray(pack.fixtures)||pack.fixtures.length===0)return {status:'FAIL',verifiedCount:0,issues:['Pack fixtures must be a non-empty array.']};
 if(!rawResponses||typeof rawResponses!=='object'||Array.isArray(rawResponses))return {status:'FAIL',verifiedCount:0,issues:['Raw responses must be supplied as an object keyed by fixture id.']};
 let verifiedCount=0;
 const seen=new Set();
 for(const fixture of pack.fixtures){
  const id=fixture?.id;
  if(typeof id!=='string'||!id.trim()){
   issues.push('<missing id>: fixture id must be a non-empty string.');
   continue;
  }
  if(seen.has(id)){
   issues.push(id+': duplicate fixture id.');
   continue;
  }
  seen.add(id);
  if(!Object.prototype.hasOwnProperty.call(rawResponses,id)){
   issues.push(id+': raw response bytes were not supplied.');
   continue;
  }
  const bytes=rawResponses[id];
  if(!Buffer.isBuffer(bytes)&&!(bytes instanceof Uint8Array)){
   issues.push(id+': raw response must be Buffer or Uint8Array bytes.');
   continue;
  }
  const actual=sha256(bytes);
  if(typeof fixture.rawResponseSha256!=='string'||!/^[a-f0-9]{64}$/i.test(fixture.rawResponseSha256)||actual!==fixture.rawResponseSha256.toLowerCase()){
   issues.push(id+': SHA-256 does not match the exact retained raw response bytes.');
   continue;
  }
  verifiedCount++;
 }
 for(const id of Object.keys(rawResponses))if(!pack.fixtures.some(f=>f?.id===id))issues.push(id+': raw response does not correspond to a fixture.');
 return {status:issues.length?'FAIL':'PASS',verifiedCount,fixtureCount:pack.fixtures.length,issues,limitations:['Digest matching proves only that supplied bytes match the declared digest; it does not authenticate the source, validate the source response semantics, or prove ephemeris values are correct.','The caller is responsible for securely retaining the exact unmodified response bytes and ensuring the response corresponds to the fixture metadata.']};
}
module.exports={sha256,verifyPublicReferenceFixtureHashes};
