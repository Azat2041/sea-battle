const assert=require('node:assert/strict'),B=require('./core');
const fleet=[[0,1,2,3],[20,21,22],[40,41,42],[6,7],[26,27],[46,47],[60],[64],[68],[90]];
assert(B.validFleet(fleet));
function game(){let g=B.create();B.ready(g,0,fleet);B.ready(g,1,fleet);return g}
let g=game();assert(B.shoot(g,0,0,()=>{throw Error('No roulette for a hit')}));assert.equal(g.last.roulette.length,0);assert(B.shoot(g,0,10,()=>{throw Error('No roulette for a miss')}));assert.equal(g.turn,1);
g=game();assert(B.shoot(g,0,60,()=>0));assert.equal(g.winner,0);assert.equal(g.reason,'roulette');assert.equal(g.last.roulette.length,1);assert.equal(g.last.roulette[0].owner,1);assert.equal(g.last.roulette[0].blasts.length,0);assert.equal(B.shoot(g,0,64),false);
for(let chamber=1;chamber<6;chamber++){g=game();let calls=0;assert(B.shoot(g,0,60,()=>calls++===0?(chamber+.01)/6:.999));assert.equal(g.last.roulette[0].roll,chamber+1);assert.equal(g.winner,null);assert.equal(g.shots[0].length,6);assert.equal(new Set(g.shots[0]).size,6);assert.equal(g.last.roulette[0].blasts.length,5);assert.equal(g.turn,0)}
g=game();let targets=[64,65,66,67,69],call=0;B.shoot(g,0,60,()=>{call++;if(call===1)return .2;if(call===7)return 0;let target=targets.shift();let available=Array.from({length:100},(_,n)=>n).filter(n=>!g.shots[0].includes(n));return (available.indexOf(target)+.01)/available.length});assert.equal(g.last.roulette.length,2);assert.equal(g.last.roulette[0].newSunk,1);assert.equal(g.last.roulette[1].lost,true);assert.equal(g.winner,0);assert.deepEqual(g.shots[1],[]);
// Previously sunk ships never restart roulette on a later non-sinking hit.
g=game();B.shoot(g,0,60,()=>.999);B.shoot(g,0,0,()=>{throw Error('Old sunk ship rerolled')});assert.equal(g.last.roulette.length,0);
// When fewer than five unexplored cells remain, use only those cells, without repeats.
g=game();g.shots[0]=Array.from({length:100},(_,i)=>i).filter(i=>![60,98,99].includes(i));B.shoot(g,0,60,()=>.999);assert.equal(g.last.roulette.length,1);assert.deepEqual(g.last.roulette[0].blasts.map(b=>b.i).sort((a,b)=>a-b),[98,99]);assert.equal(g.winner,0);assert.equal(g.reason,'fleet');
const v=B.view(g,0);assert.equal(v.roulette,true);assert.equal(v.fleets,undefined);
console.log('Passed: all 6 roulette outcomes, owner damage, 5 unique fresh cells, chain reaction, no repeated sinks, terminal state, limited cells and hidden fleet.');
