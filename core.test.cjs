const assert=require('node:assert/strict'),B=require('./core');
for(let n=0;n<300;n++)assert(B.validFleet(B.randomFleet()));
assert.equal(B.place(9,2,false),null);assert.equal(B.validFleet(Array(10).fill([0])),false);
const g=B.create({roulette:false});assert.equal(B.shoot(g,0,0),false);let a=B.randomFleet(),b=B.randomFleet();assert(B.ready(g,0,a));assert(B.ready(g,1,b));assert.equal(B.ready(g,0,a),false);assert.equal(B.shoot(g,1,0),false);assert.equal(B.shoot(g,0,100),false);
const target=b.flat()[0];assert(B.shoot(g,0,target));assert.equal(g.turn,0);assert.equal(B.shoot(g,0,target),false);let miss=Array.from({length:100},(_,i)=>i).find(i=>!b.flat().includes(i));assert(B.shoot(g,0,miss));assert.equal(g.turn,1);
const v=B.view(g,0);assert.equal(v.fleet.length,10);assert.equal(v.sunk.length,0);assert.equal(v.outgoing.filter(s=>s.hit).length,1);assert.equal(v.fleets,undefined);
let h=B.create({roulette:false});B.ready(h,0,a);B.ready(h,1,b);for(const i of b.flat())assert(B.shoot(h,0,i));assert.equal(h.winner,0);assert.equal(B.view(h,0).sunk.length,10);assert.equal(B.shoot(h,0,miss),false);
console.log('Passed: 300 fleets, placement, readiness, turn validation, repeats, hits, misses, hidden fleet, victory.');
