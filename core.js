(function(root){
const SIZES=[4,3,3,2,2,2,1,1,1,1];
function place(i,len,vertical){if(!Number.isInteger(i)||i<0||i>99||(vertical?Math.floor(i/10):i%10)+len>10)return null;return Array.from({length:len},(_,n)=>i+n*(vertical?10:1))}
function valid(c,fleet){return !!c&&!fleet.some(s=>s.some(a=>c.some(b=>Math.abs(a%10-b%10)<=1&&Math.abs(Math.floor(a/10)-Math.floor(b/10))<=1)))}
function validFleet(f){if(!Array.isArray(f)||f.length!==10)return false;const prev=[];for(let n=0;n<10;n++){let s=f[n];if(!Array.isArray(s)||s.length!==SIZES[n]||!s.every(Number.isInteger)||!s.every(i=>i>=0&&i<100)||new Set(s).size!==s.length)return false;let a=[...s].sort((a,b)=>a-b);if(![false,true].some(v=>JSON.stringify(place(a[0],a.length,v))===JSON.stringify(a))||!valid(a,prev))return false;prev.push(a)}return true}
function randomFleet(){for(;;){let f=[];for(let len of SIZES){let found=false;for(let t=0;t<500;t++){let c=place(Math.floor(Math.random()*100),len,Math.random()<.5);if(valid(c,f)){f.push(c);found=true;break}}if(!found)break}if(f.length===10)return f}}
function closeWater(shots,ship){for(const cell of ship){const x=cell%10,y=Math.floor(cell/10);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&nx<10&&ny>=0&&ny<10){const i=ny*10+nx;if(!shots.includes(i))shots.push(i)}}}}
function create({roulette=true}={}){return {fleets:[null,null],shots:[[],[]],turn:0,winner:null,last:null,roulette,reason:null,pending:[],pendingOwner:null}}
function ready(g,p,f){if(![0,1].includes(p)||g.fleets[p]||!validFleet(f))return false;g.fleets[p]=f.map(s=>s.slice());return true}
function shoot(g,p,i){
 if(![0,1].includes(p)||!g.fleets.every(Boolean)||g.winner!==null||g.pending.length||g.turn!==p||!Number.isInteger(i)||i<0||i>=100||g.shots[p].includes(i))return false;
 const victim=1-p,enemy=g.fleets[victim],shots=g.shots[p];shots.push(i);
 const ship=enemy.find(s=>s.includes(i)),sunk=ship&&ship.every(c=>shots.includes(c));
 g.last={player:p,i,result:ship?(sunk?'sunk':'hit'):'miss',roulette:[]};if(sunk)closeWater(shots,ship);
 if(enemy.every(s=>s.every(c=>shots.includes(c)))){g.winner=p;g.reason='fleet'}
 else if(g.roulette&&sunk){g.pending=[enemy.indexOf(ship)];g.pendingOwner=victim}
 if(!ship)g.turn=victim;
 return true;
}
function trigger(g,owner,rng=Math.random){
 if(g.winner!==null||!g.pending.length||g.pendingOwner!==owner)return false;
 g.pending.shift();const attacker=1-owner,enemy=g.fleets[owner],shots=g.shots[attacker];
 const isSunk=s=>s.every(c=>shots.includes(c)),before=enemy.map((s,i)=>isSunk(s)?i:-1).filter(i=>i>=0);
 const available=Array.from({length:100},(_,i)=>i).filter(i=>!shots.includes(i));
 const event={owner,roll:6,lost:false,blasts:[],newSunk:0};
 for(let n=0;n<5&&available.length;n++){const i=available.splice(Math.floor(rng()*available.length),1)[0];shots.push(i);event.blasts.push({i,hit:enemy.some(s=>s.includes(i))})}
 enemy.forEach((s,i)=>{if(isSunk(s)&&!before.includes(i)){g.pending.push(i);event.newSunk++}});
 for(const s of enemy)if(isSunk(s))closeWater(shots,s);g.last.roulette.push(event);
 if(enemy.every(isSunk)){g.winner=attacker;g.reason='fleet';g.pending=[]}
 if(!g.pending.length)g.pendingOwner=null;
 return true;
}
function view(g,p){let enemy=g.fleets[1-p];return {ready:g.fleets.map(Boolean),fleet:g.fleets[p],incoming:g.shots[1-p],outgoing:g.shots[p].map(i=>({i,hit:enemy.some(s=>s.includes(i))})),sunk:enemy?enemy.filter(s=>s.every(c=>g.shots[p].includes(c))):[],turn:g.turn,winner:g.winner,last:g.last,roulette:g.roulette,reason:g.reason,pendingOwner:g.pendingOwner}}
const api={SIZES,place,valid,validFleet,randomFleet,create,ready,shoot,trigger,view};if(typeof module!=='undefined')module.exports=api;else root.Battle=api;
})(globalThis);
