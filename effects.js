(function(){
let layer=null,frame=0,timer=0;
const presets={hit:{text:'ПРЯМО В ЦЕЛЬ!',colors:['#ffbd59','#ff7144','#ffe6a0'],count:80},sunk:{text:'НА ДНО! 🚢',colors:['#ff9154','#ffd175','#7be8e3'],count:130},miss:{text:'БУЛЬК! 💦',colors:['#75dbff','#c2f5ff','#3392cd'],count:65},blast:{text:'ПЯТЬ ВЗРЫВОВ!',colors:['#ff954d','#ffe2a0','#ff6158'],count:150},cuffs:{text:'ХОД ПОД АРЕСТОМ! ⛓',colors:['#d4edff','#8ab8d2','#75dfbd'],count:85},splash:{text:'ТЬФУ-ТЬФУ! 💦',colors:['#71d6ff','#a4f5fa','#5b9ee5'],count:80},out:{text:'КАПИТАН ЗА БОРТОМ!',colors:['#79d8f2','#ffc596','#ac8df4'],count:110},win:{text:'КОРОЛЬ ОКЕАНА! 👑',colors:['#ffdc69','#7aefc5','#f3a1fa','#84c9ff'],count:160}};
function stop(){cancelAnimationFrame(frame);clearTimeout(timer);layer?.remove();layer=null;document.body.classList.remove('battle-shake')}
function point(i){const cell=document.querySelectorAll('.grid .cell')[i];if(!cell)return null;const r=cell.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}}
function play(type,origin){const p=presets[type];if(!p)return;stop();const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
layer=document.createElement('div');layer.className='battle-fx fx-'+type+(reduced?' fx-reduced':'');layer.setAttribute('aria-hidden','true');const canvas=document.createElement('canvas');layer.append(canvas);const label=document.createElement('div');label.className='fx-caption';label.textContent=p.text;layer.append(label);
if(type==='blast'){const gun=document.createElement('div');gun.className='fx-gun';gun.textContent='🔫';layer.append(gun)}
if(type==='cuffs'){const chain=document.createElement('div');chain.className='fx-chain';chain.textContent='⛓';layer.append(chain)}
const ring=document.createElement('div');ring.className='fx-ring';layer.append(ring);document.body.append(layer);
if(!reduced&&['sunk','blast','out'].includes(type))document.body.classList.add('battle-shake');
const duration=reduced?650:type==='win'?2100:1350;
timer=setTimeout(stop,duration);if(reduced)return;
const w=window.innerWidth,h=window.innerHeight,dpr=Math.min(window.devicePixelRatio||1,2),ctx=canvas.getContext('2d');canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);
const x=origin?.x??w/2,y=origin?.y??h*.48;ring.style.left=x+'px';ring.style.top=y+'px';
const particles=Array.from({length:p.count},(_,n)=>{const a=Math.random()*Math.PI*2,s=2+Math.random()*9,confetti=type==='win';return {x:confetti?Math.random()*w:x,y:confetti?-Math.random()*h*.6:y,vx:confetti?(Math.random()-.5)*5:Math.cos(a)*s,vy:confetti?3+Math.random()*5:Math.sin(a)*s-2,size:3+Math.random()*8,spin:Math.random()*6,color:p.colors[n%p.colors.length]}});
let start=0,previous=0;function draw(now){if(!start)start=now;const dt=Math.min((now-(previous||now))/16.67,2);previous=now;const age=now-start;ctx.clearRect(0,0,w,h);ctx.globalAlpha=Math.max(0,1-age/duration);for(const a of particles){a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=(type==='win'?.025:.12)*dt;a.spin+=.08*dt;ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.spin);ctx.fillStyle=a.color;if(type==='miss'||type==='splash'){ctx.beginPath();ctx.ellipse(0,0,a.size*.5,a.size,0,0,Math.PI*2);ctx.fill()}else ctx.fillRect(-a.size/2,-a.size/2,a.size,type==='win'?a.size*.45:a.size);ctx.restore()}if(age<duration)frame=requestAnimationFrame(draw)}frame=requestAnimationFrame(draw);
}
window.FX={play,point,stop};window.addEventListener('pagehide',stop);
})();
