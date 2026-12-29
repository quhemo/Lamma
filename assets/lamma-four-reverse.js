/* اعكسها: motion for the reversed rounds only. The word turns over when it arrives, picked letters travel to their slot,
   a wrong try rattles the frame, and at the end every letter walks back from its reversed place to the right one.
   Presentation only: reads LTG and the DOM; never writes state, scores, timers, focus, storage or network. The original الحروف المبعثرة rounds are left alone. */
(()=>{'use strict';
const app=document.getElementById('app');if(!app||typeof MutationObserver==='undefined'||typeof requestAnimationFrame!=='function')return;
const still=()=>document.hidden||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const game=()=>{try{return app.dataset.view==='lt'&&/^(ol-)?lt-/.test(app.dataset.screen||'')&&!/setup|end/.test(app.dataset.screen)&&LTG&&ltReverseRound(LTG)?LTG:null}catch{return null}};
const misses=g=>Array.isArray(g.atts)?g.atts.reduce((a,b)=>a+b,0):g.att||0;
let queued=false,tap=null,was={key:'',miss:0,hints:0};
/* Letter j of the answer was standing at place n-1-j a moment ago. */
const from=(j,n)=>n-1-j;
window.LammaReverse={from};
const run=(el,frames,ms,more={})=>el&&el.animate&&!still()?el.animate(frames,{duration:ms,easing:'cubic-bezier(.2,.9,.25,1)',...more}):null;
function travel(slot){
 if(!slot||!tap||performance.now()-tap.at>400)return;const a=tap.r,b=slot.getBoundingClientRect();tap=null;if(!b.width)return;
 slot.style.animation='none'; // the flight replaces the stock drop
 run(slot,[{transform:`translate(${a.left+a.width/2-b.left-b.width/2}px,${a.top+a.height/2-b.top-b.height/2}px) scale(1.25)`},{transform:'none'}],230);
}
function home(won){
 const slots=[...app.querySelectorAll('.lt-ans .lt-s.ok')],n=slots.length;if(!n)return;
 slots.forEach(s=>s.classList.add(won?'is-home':'is-shown'));if(still())return;
 const at=slots.map(s=>s.getBoundingClientRect());
 slots.forEach((s,j)=>{const a=at[from(j,n)],b=at[j],dx=a.left-b.left,dy=a.top-b.top,lift=j%2?-16:16;
  run(s,[{transform:`translate(${dx}px,${dy}px) scaleX(-1)`,offset:0},{transform:`translate(${dx}px,${dy}px) scaleX(-1)`,offset:.22},{transform:`translate(${dx/2}px,${dy/2+lift}px) scaleX(.1)`,offset:.6},{transform:'none',offset:1}],820,{delay:Math.min(j,9)*28,fill:'backwards',easing:'ease-in-out'})});
}
function update(){
 queued=false;const g=game();if(!g){was.key='';return}
 const key=[g.names.join(),g.i,g.ph].join('|'),fresh=key!==was.key,miss=misses(g),hints=g.hs.length;
 if(g.ph==='play'){
  const clue=app.querySelector('.lm-lt-reverse-clue');if(clue&&fresh)clue.classList.add('is-fresh');
  travel(app.querySelector('.lt-s.new'));
  if(!fresh&&miss>was.miss)run(app.querySelector('.lm-lt-clue-frame'),[{transform:'none'},{transform:'translateX(-8px) rotate(-.6deg)'},{transform:'translateX(7px) rotate(.6deg)'},{transform:'translateX(-3px)'},{transform:'none'}],320,{easing:'ease-out'});
  if(!fresh&&hints>was.hints){run(app.querySelector('.lm-lt-reverse-icon'),[{transform:'rotate(0)'},{transform:'rotate(360deg)'}],480);run([...app.querySelectorAll('.lt-hs .wh-c')].pop(),[{transform:'rotateX(80deg)',opacity:.2},{transform:'none',opacity:1}],320)}
 }
 if(g.ph==='reveal'&&fresh)home(g.res?.w>=0);
 was={key,miss,hints};
}
const queue=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
app.addEventListener('click',ev=>{const t=ev.target.closest?.('.lt-t');if(t&&!t.disabled&&game())tap={r:t.getBoundingClientRect(),at:performance.now()}},{capture:true,passive:true});
new MutationObserver(queue).observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['data-view','data-screen']});
queue();
})();
