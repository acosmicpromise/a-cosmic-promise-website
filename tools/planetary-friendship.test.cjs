const test=require('node:test');
const assert=require('node:assert/strict');
const f=require('./planetary-friendship.cjs');
test('natural relationship table is applied in the configured profile',()=>{
 const x=f.classifyFriendship('Sun','Mars',0,1);
 assert.equal(x.natural,'FRIEND');
 assert.equal(x.temporary,'FRIEND');
 assert.equal(x.compound,'GREAT_FRIEND');
});
test('temporary friendship uses relative signs 2,3,4,10,11,12',()=>{
 for(const n of [2,3,4,10,11,12]) assert.equal(f.TEMP_FRIEND.includes(n),true);
 for(const n of [1,5,6,7,8,9]) assert.equal(f.TEMP_FRIEND.includes(n),false);
 assert.equal(f.classifyFriendship('Sun','Venus',0,1).compound,'NEUTRAL');
});
test('five-fold relationship combinations are classified',()=>{
 assert.equal(f.classifyFriendship('Sun','Mercury',0,6).compound,'ENEMY');
 assert.equal(f.classifyFriendship('Sun','Saturn',0,6).compound,'GREAT_ENEMY');
 assert.equal(f.classifyFriendship('Sun','Mercury',0,1).compound,'FRIEND');
});
test('unsupported nodes remain not assessed and invalid sign indexes rejected',()=>{
 assert.equal(f.classifyFriendship('Rahu','Sun',0,1).status,'NOT_ASSESSED');
 assert.throws(()=>f.relativeSign(-1,2),RangeError);
});
