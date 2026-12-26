const test=require('node:test');
const assert=require('node:assert/strict');
const d=require('./dasha-integrity.cjs');
const entries=[
 {period:'Sun',startDate:'2020-01-01T00:00:00Z',endDate:'2021-01-01T00:00:00Z'},
 {period:'Moon',startDate:'2021-01-01T00:00:00Z',endDate:'2022-01-01T00:00:00Z'}
];
test('validates chronological contiguous Mahadasha sequence',()=>{
 assert.equal(d.validateSequence(entries).status,'PASS');
 assert.equal(d.activePeriod(entries,'2021-06-01T00:00:00Z').period.period,'Moon');
});
test('flags timeline gaps and overlapping periods',()=>{
 assert.equal(d.validateSequence([entries[0],{...entries[1],startDate:'2021-02-01T00:00:00Z'}]).status,'REVIEW');
 assert.equal(d.validateSequence([entries[0],{...entries[1],startDate:'2020-12-01T00:00:00Z'}]).status,'REVIEW');
});
test('validates Antardasha containment and active-period ambiguity',()=>{
 const parent={period:'Sun',startDate:'2020-01-01',endDate:'2021-01-01'};
 const child=[{period:'Sun-Moon',startDate:'2020-01-01',endDate:'2020-06-01'},{period:'Sun-Mars',startDate:'2020-06-01',endDate:'2021-01-01'}];
 assert.equal(d.validateAntardashas(parent,child).status,'PASS');
 assert.equal(d.validateAntardashas(parent,[{...child[0],startDate:'2019-01-01'}]).status,'REVIEW');
 assert.equal(d.activePeriod([...entries,{period:'Mars',startDate:'2021-06-01',endDate:'2021-12-01'}],'2021-07-01').status,'REVIEW');
});
