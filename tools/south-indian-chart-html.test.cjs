const test=require('node:test');
const assert=require('node:assert/strict');
const {SIGN_LAYOUT,PLANET_COLOURS,renderSouthIndianChart}=require('./south-indian-chart-html.cjs');
test('uses the standard fixed-sign South Indian perimeter',()=>{
 assert.deepEqual(SIGN_LAYOUT[0],['Pisces','Aries','Taurus','Gemini']);
 assert.deepEqual(SIGN_LAYOUT[3],['Sagittarius','Scorpio','Libra','Virgo']);
 assert.equal(SIGN_LAYOUT[1][0],'Aquarius');
 assert.equal(SIGN_LAYOUT[2][0],'Capricorn');
 assert.equal(SIGN_LAYOUT[1][3],'Cancer');
 assert.equal(SIGN_LAYOUT[2][3],'Leo');
});
test('renders one central brand label and coloured planet labels',()=>{
 const html=renderSouthIndianChart({placements:{Libra:['Sun','Moon']}});
 assert.equal((html.match(/A COSMIC PROMISE/g)||[]).length,1);
 assert.match(html,/--planet:#F0783F/);
 assert.match(html,/--planet:#E9E9F5/);
 assert.match(html,/<tr>/);
 assert.match(html,/rowspan="2" colspan="2"/);
 assert.equal((html.match(/class="chart-centre"/g)||[]).length,1);
});
test('escapes sign and planet labels',()=>{
 const html=renderSouthIndianChart({title:'<script>',placements:{Aries:['<img>']}});
 assert.match(html,/&lt;script&gt;/);
 assert.match(html,/&lt;img&gt;/);
});
test('retains retrograde marker only when supplied',()=>{
 const html=renderSouthIndianChart({placements:{Cancer:[{name:'Jupiter',retrograde:true}]}});
 assert.match(html,/℞/);
 assert.ok(PLANET_COLOURS.Rahu);
});
