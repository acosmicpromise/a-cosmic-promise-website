const test=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {parseHorizonsVectorResponse}=require('./parse-horizons-vector-response.cjs');
const report='Target body name: Mars (499)\\nCenter body name: Earth (399)\\nCenter-site name: GEOCENTRIC\\n$$SOE\\n2460000.500000000, 1.0, 2.0, 3.0\\n$$EOE\\n';
const payload=()=>Buffer.from(JSON.stringify({signature:{source:'NASA/JPL Horizons API',version:'1.3'},result:report}));
test('parses a synthetic JSON wrapper and preserves report text',()=>{
 const raw=payload(),out=parseHorizonsVectorResponse({rawBytes:raw});
 assert.equal(out.status,'PASS');
 assert.equal(out.responseSha256,crypto.createHash('sha256').update(raw).digest('hex'));
 assert.equal(out.resultText,report);
 assert.equal(out.headerFields['Target body name'],'Mars (499)');
 assert.equal(out.headerFields['Center body name'],'Earth (399)');
 assert.equal(out.headerFields['Reference frame'],null);
 assert.equal(out.rowCount,1);
});
test('rejects parsed objects instead of exact raw bytes',()=>assert.equal(parseHorizonsVectorResponse({rawBytes:{signature:{},result:report}}).status,'FAIL'));
test('rejects malformed JSON',()=>assert.equal(parseHorizonsVectorResponse({rawBytes:Buffer.from('{bad')}).status,'FAIL'));
test('rejects an API signature source mismatch',()=>{
 const raw=Buffer.from(JSON.stringify({signature:{source:'Other',version:'1.3'},result:report}));
 assert.equal(parseHorizonsVectorResponse({rawBytes:raw}).status,'FAIL');
});
test('rejects an unpinned API signature version',()=>{
 const raw=Buffer.from(JSON.stringify({signature:{source:'NASA/JPL Horizons API',version:'9.9'},result:report}));
 assert.equal(parseHorizonsVectorResponse({rawBytes:raw}).status,'FAIL');
});
test('rejects a Horizons error field',()=>{
 const raw=Buffer.from(JSON.stringify({signature:{source:'NASA/JPL Horizons API',version:'1.3'},error:'Invalid target'}));
 assert.equal(parseHorizonsVectorResponse({rawBytes:raw}).status,'FAIL');
});
test('does not extract rows without exact SOE and EOE markers',()=>{
 const raw=Buffer.from(JSON.stringify({signature:{source:'NASA/JPL Horizons API',version:'1.3'},result:'Target body name: Mars'}));
 const out=parseHorizonsVectorResponse({rawBytes:raw});
 assert.equal(out.status,'REVIEW');
 assert.equal(out.ephemerisText,undefined);
});
test('rejects reversed SOE and EOE markers',()=>{
 const raw=Buffer.from(JSON.stringify({signature:{source:'NASA/JPL Horizons API',version:'1.3'},result:'$$EOE\\n$$SOE'}));
 assert.equal(parseHorizonsVectorResponse({rawBytes:raw}).status,'FAIL');
});
test('synthetic fixture is explicitly only a parser test, not real ephemeris evidence',()=>{
 const out=parseHorizonsVectorResponse({rawBytes:payload()});
 assert.match(out.limitations.join(' '),/not an astronomical accuracy certification/);
});
