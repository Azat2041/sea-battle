(function(){
const letters='АБВГДЕЖЗИК';
function render(events,label){if(!events?.length)return '';return '<section class="roulette" aria-label="Результат рулетки"><h3>Русская рулетка</h3>'+events.map((e,n)=>'<div class="roulette-round"><div class="cylinder" aria-hidden="true">'+Array.from({length:6},(_,i)=>'<span class="chamber '+(i===0?'danger ':'')+(i+1===e.roll?'selected':'')+'" style="--n:'+i+'"></span>').join('')+'</div><div><strong>'+label(e.owner)+(events.length>1?' · раунд '+(n+1):'')+'</strong><p>'+(e.lost?'Выпала опасная камера — мгновенное поражение.':'Щелчок! Взрывы: '+e.blasts.map(b=>letters[b.i%10]+(Math.floor(b.i/10)+1)+(b.hit?' — попадание':' — вода')).join(', ')+'.'+(e.newSunk?' Ещё потоплено кораблей: '+e.newSunk+'. Рулетка повторяется.':''))+'</p></div></div>').join('')+'</section>'}
window.RouletteUI={render};
})();
