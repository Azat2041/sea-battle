(function(root){
const SIZES=[4,3,3,2,2,2,1,1,1,1];
function place(i,len,vertical){if(!Number.isInteger(i)||i<0||i>99||(vertical?Math.floor(i/10):i%10)+len>10)return null;return Array.from({length:len},(_,n)=>i+n*(vertical?10:1))}
function valid(c,fleet){return !!c&&!fleet.some(s=>s.some(a=>c.some(b=>Math.abs(a%10-b%10)<=1&&Math.abs(Math.floor(a/10)-Math.floor(b/10))<=1)))}
function validFleet(f){if(!Array.isArray(f)||f.length!==10)return false;const prev=[];for(let n=0;n<10;n++){let s=f[n];if(!Array.isArray(s)||s.length!==SIZES[n]||!s.every(Number.isInteger)||!s.every(i=>i>=0&&i<100)||new Set(s).size!==s.length)return false;let a=[...s].sort((a,b)=>a-b);if(![false,true].some(v=>JSON.stringify(place(a[0],a.length,v))===JSON.stringify(a))||!valid(a,prev))return false;prev.push(a)}return true}
function randomFleet(){for(;;){let f=[];for(let len of SIZES){let found=false;for(let t=0;t<500;t++){let c=place(Math.floor(Math.random()*100),len,Math.random()<.5);if(valid(c,f)){f.push(c);found=true;break}}if(!found)break}if(f.length===10)return f}}
function create({roulette=true}={}){return {fleets:[null,null],shots:[[],[]],turn:0,winner:null,last:null,roulette,reason:null}}
function ready(g,p,f){if(![0,1].includes(p)||g.fleets[p]||!validFleet(f))return false;g.fleets[p]=f.map(s=>s.slice());return true}
function shoot(g,p,i,rng=Math.random){
 if(![0,1].includes(p)||!g.fleets.every(Boolean)||g.winner!==null||g.turn!==p||!Number.isInteger(i)||i<0||i>=100||g.shots[p].includes(i))return false;
 const victim=1-p,enemy=g.fleets[victim],shots=g.shots[p];
 const isSunk=s=>s.every(c=>shots.includes(c));
 const processed=new Set(enemy.filter(isSunk));
 shots.push(i);
 const ship=enemy.find(s=>s.includes(i)),sunk=ship&&isSunk(ship);
 g.last={player:p,i,result:ship?(sunk?'sunk':'hit'):'miss',roulette:[]};
 if(g.roulette&&sunk){
  let next;
  while((next=enemy.find(s=>isSunk(s)&&!processed.has(s)))){
   processed.add(next);
   const roll=Math.floor(rng()*6)+1,event={owner:victim,roll,lost:roll===1,blasts:[],newSunk:0};
   g.last.roulette.push(event);
   if(event.lost){g.winner=p;g.reason='roulette';break}
   const available=Array.from({length:100},(_,n)=>n).filter(n=>!shots.includes(n));
   const sunkBefore=enemy.filter(isSunk).length;
   for(let n=0;n<5&&available.length;n++){
    const index=Math.floor(rng()*available.length),cell=available.splice(index,1)[0];
    shots.push(cell);event.blasts.push({i:cell,hit:enemy.some(s=>s.includes(cell))});
   }
   event.newSunk=enemy.filter(isSunk).length-sunkBefore;
  }
 }
 if(g.winner===null&&enemy.every(isSunk)){g.winner=p;g.reason='fleet'}
 if(!ship)g.turn=victim;
 return true;
}
function view(g,p){let enemy=g.fleets[1-p];return {ready:g.fleets.map(Boolean),fleet:g.fleets[p],incoming:g.shots[1-p],outgoing:g.shots[p].map(i=>({i,hit:enemy.some(s=>s.includes(i))})),sunk:enemy?enemy.filter(s=>s.every(c=>g.shots[p].includes(c))):[],turn:g.turn,winner:g.winner,last:g.last,roulette:g.roulette,reason:g.reason}}
const api={SIZES,place,valid,validFleet,randomFleet,create,ready,shoot,view};if(typeof module!=='undefined')module.exports=api;else root.Battle=api;
})(globalThis);
