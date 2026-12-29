/* Lamma visual sequence library. Actual game state only; no writes, no network/game logic changes. */
(()=>{'use strict';
const app=document.getElementById('app');if(!app)return;
const asset=new URL('./',document.currentScript.src),url=p=>new URL(p,asset).href;
const mq=matchMedia('(prefers-reduced-motion: reduce)'),allowed=()=>!mq.matches&&!document.hidden;
let gs=null,lot=null,rv=null,queueId=0,lastStage='',lastGrid='',previous=null,lastQuestion='',lastEnd='',lastView='',lastPhase='',reactTimer=0,heroTimer=0;
const loaders=new Map(),animations=new Map(),runs=new Set(),marked=new WeakSet();
const lottieVisibility=new IntersectionObserver(entries=>{for(const e of entries){const a=animations.get(e.target);if(!a||!a.loop)continue;if(e.isIntersecting&&allowed())a.play();else a.pause()}},{threshold:.05});
function loadScript(name){if(!loaders.has(name))loaders.set(name,new Promise((ok,no)=>{const e=document.createElement('script');e.src=url(name);e.async=true;e.onload=ok;e.onerror=no;document.head.append(e)}).catch(()=>null));return loaders.get(name)}
async function gsap(){if(!gs){await loadScript('gsap.min.js');gs=window.gsap||null}return gs}
async function lottie(){if(!lot){await loadScript('lottie_light.min.js');lot=window.lottie||null}return lot}
async function rive(){if(!rv){await loadScript('rive.js');rv=window.rive||null;if(rv)rv.RuntimeLoader.setWasmUrl(url('rive.wasm'))}return rv}
const stage=()=>app.dataset.screen||'',view=()=>app.dataset.view||'';
const snapshot=()=>{try{return typeof lmSfxSnapshot==='function'?lmSfxSnapshot():null}catch{return null}};
const cueBetween=(a,b)=>{try{return typeof lmSfxCue==='function'?lmSfxCue(a,b):null}catch{return null}};
const live=e=>e?.isConnected&&e.getBoundingClientRect().width>0;
function cleanupRuns(){for(const a of [...runs]){try{a.revert()}catch{}runs.delete(a)}}
function cleanupLottie(){for(const [el,item] of animations){if(!el.isConnected){lottieVisibility.unobserve(el);item.destroy();animations.delete(el)}}}
async function sequence(nodes,kind='enter'){
 const targets=nodes.filter(live).slice(0,10);if(!targets.length||!allowed())return;
 const engine=await gsap();if(!engine||!allowed())return;
 const shown=targets.filter(live);if(!shown.length)return;
 const opts=kind==='grid'?{duration:.39,y:12,stagger:.028,ease:'power3.out'}:kind==='result'?{duration:.52,y:16,stagger:.07,ease:'back.out(1.35)'}:{duration:.30,y:7,stagger:.025,ease:'power2.out'};
 let t;const c=engine.context(()=>{t=engine.timeline({onComplete:()=>{c.revert();runs.delete(c)}});t.fromTo(shown,{y:opts.y,opacity:.76},{y:0,opacity:1,duration:opts.duration,stagger:opts.stagger,ease:opts.ease,overwrite:'auto'})});
 runs.add(c);app.dataset.motionGsap=kind;
}
async function lottieHost(host,file,{loop=false,original=null}={}){
 if(!host?.isConnected||marked.has(host)||!allowed())return;marked.add(host);
 const engine=await lottie();if(!engine||!host.isConnected||!allowed())return;
 host.classList.add('lm-motion-lottie-host');
 if(original)original.classList.add('lm-motion-original');
 const box=document.createElement('span');box.className='lm-motion-lottie';box.setAttribute('aria-hidden','true');host.append(box);
 const item=engine.loadAnimation({container:box,renderer:'svg',loop,autoplay:allowed(),path:url(file+'.json'),rendererSettings:{preserveAspectRatio:'xMidYMid meet'}});
 animations.set(box,item);if(loop)lottieVisibility.observe(box);
 item.addEventListener('DOMLoaded',()=>{if(!box.isConnected)return;box.dataset.loaded='1';host.dataset.motionLoaded='1';host.dataset.motionArt=file;if(!allowed())item.goToAndStop(35,true);});
 item.addEventListener('data_failed',()=>{item.destroy();animations.delete(box);box.remove();delete host.dataset.motionLoaded});
}
let mascotCanvas=null,mascot=null,mascotReady=false,homeHost=null,toaster=null,mascotInit=null,pendingMood=null;
function canvas(){if(!mascotCanvas){mascotCanvas=document.createElement('canvas');mascotCanvas.width=128;mascotCanvas.height=128;mascotCanvas.setAttribute('aria-hidden','true')}return mascotCanvas}
function park(){clearTimeout(reactTimer);toaster?.remove();toaster=null;if(homeHost?.isConnected&&allowed()){homeHost.append(canvas());if(mascotReady){homeHost.classList.add('lm-motion-ready');mascot.resizeDrawingSurfaceToCanvas();setMood('idle')}}else if(mascotReady){mascot.pause();canvas().remove()}}
function setMood(name){if(!mascotReady){pendingMood=name;return}if(!mascot.animationNames.includes(name))return;mascot.stop();mascot.play(name);canvas().dataset.mood=name}
async function ensureMascot(){
 if(mascotInit)return mascotInit;
 mascotInit=(async()=>{const R=await rive();if(!R||!allowed())return false;return new Promise(resolve=>{
   try{mascot=new R.Rive({src:url('companion.riv'),canvas:canvas(),artboard:'Avatar 2',animations:'idle',autoplay:false,layout:new R.Layout({fit:R.Fit.Contain,alignment:R.Alignment.Center}),onLoad:()=>{
    mascotReady=true;canvas().dataset.rive='ready';if(canvas().isConnected)mascot.resizeDrawingSurfaceToCanvas();if(canvas().isConnected)setMood(pendingMood||'idle');else mascot.pause();resolve(true)
   },onLoadError:()=>resolve(false)});setTimeout(()=>resolve(mascotReady),7000)}catch{resolve(false)}
 })})();return mascotInit
}
function home(){
 // Warm the Rive runtime while the main menu is idle; the avatar only appears when it reacts.
 if(!window.Misnad&&!mascotInit&&!heroTimer){heroTimer=setTimeout(()=>{heroTimer=0;if(stage()==='hub'&&allowed())ensureMascot()},1250)}
 const icon=app.querySelector('#hub-random i');if(icon&&!icon.closest('.lm-motion-dice')){
   const holder=document.createElement('span');holder.className='lm-motion-dice';holder.setAttribute('aria-hidden','true');icon.replaceWith(holder);holder.append(icon);lottieHost(holder,'dice',{loop:true,original:icon});
 }
}
function mood(cue,cur){
 if(!allowed()||!['correct','wrong','win','tie','timeout','bell'].includes(cue))return;
 if(window.Misnad?.reacts&&['correct','win'].includes(cue))return; // Misnad owns celebrations: one per event.
 if(cue==='bell')return; // leave the bell itself visually quiet while timing matters.
 if(cur.phase==='end'&&cue==='win')return; // the result artwork and confetti take priority.
 const moodName=cue==='correct'?'happy':cue==='wrong'||cue==='timeout'?'sad':'idle';
 const text=cue==='correct'?'إجابة صحيحة!':cue==='wrong'?'حاولوا مرة ثانية':cue==='timeout'?'انتهى الوقت':'جولة جديدة';
 // Misnad is inline SVG; the Rive runtime is only fetched if his script is missing.
 const host=window.Misnad,myStage=stage();(host?Promise.resolve(true):ensureMascot()).then(ok=>{
  if(!ok||!allowed()||stage()!==myStage||!snapshot())return;
  clearTimeout(reactTimer);toaster?.remove();
  const box=document.createElement('div');box.className='lm-motion-rive-reaction';box.setAttribute('aria-hidden','true');
  const face=document.createElement('div');face.className='lm-motion-avatar';face.append(host?host.element(moodName):canvas());const copy=document.createElement('span');copy.textContent=text;const small=document.createElement('small');small.textContent='لمّة الربع';copy.append(small);box.append(copy,face);
  // Anchor reactions to existing feedback where possible, not on top of the scores or timers.
  const feedback=[...app.querySelectorAll('.sh-result,.sh-note,.vd,.au-box,.dh-status')].filter(e=>live(e)&&!e.querySelector('button,input')&&/إجابة|أجاب|خطأ|صحيح|يحصل|نقطة|انتهى الوقت|غلط|الوقت/.test(e.textContent)).at(-1);
  if(feedback){box.classList.add('lm-motion-inline');copy.remove();feedback.prepend(box)}else{document.body.append(box);box.classList.add('lm-motion-fallback')}toaster=box;
  if(!host){mascot.resizeDrawingSurfaceToCanvas();setMood(moodName)}app.dataset.motionReaction=moodName;
  gsap().then(g=>{if(!box.isConnected)return;if(!g){box.style.opacity='1';return}g.fromTo(box,{opacity:0,y:-8,scale:.94},{opacity:1,y:0,scale:1,duration:.21,ease:'power2.out'})});
  reactTimer=setTimeout(()=>{if(box!==toaster)return;park()},1450)
 })
}
function update(){
 queueId=0;cleanupLottie();if(!allowed())return;
 const currStage=stage(),cur=snapshot();const changed=currStage!==lastStage;
 if(changed){cleanupRuns();park();lastStage=currStage;}
 if(view()!==lastView||(!cur&&previous)){lastView=view();lastQuestion='';lastGrid='';lastEnd='';lastPhase='';}
 if(currStage==='hub'){
   home();const grid=app.querySelector('#hub-grid');const k=grid&&[...grid.querySelectorAll('.gc')].map(e=>e.dataset.game).join('|');
   if(k&&k!==lastGrid){lastGrid=k;sequence([...grid.querySelectorAll('.gc')],'grid')}
   if(changed)sequence([...app.querySelectorAll('.welcome,.hub-heading')])
 }else if(/lobby/.test(currStage)){
   const heading=app.querySelector('h1');if(heading&&!window.Misnad&&!app.querySelector('.lm-motion-lobby')){const n=document.createElement('span');n.className='lm-motion-lobby';heading.after(n);lottieHost(n,'lobby',{loop:true})}
   if(changed)sequence([...app.querySelectorAll('h1,h3,.ol-card,.room-card')])
 }else if(cur?.phase==='end'||app.querySelector('.lm-victory')){
   const end=app.querySelector('.lm-victory'),art=end?.querySelector('.lm-victory-art');
   if(end&&art){const key=(cur?.match||currStage)+'|'+(cur?.score||[]).join(',');if(key!==lastEnd){lastEnd=key;const tie=end.classList.contains('lm-victory-tie'),lost=end.classList.contains('lm-victory-neutral')||/خسرت|فاز الذكاء/.test(end.textContent);if(!lost)lottieHost(art,tie?'tie':'trophy',{original:art.querySelector('svg')});sequence([end,...app.querySelectorAll('.lm-podium>*,.sb>.tm')],'result')}}
 }else if(cur){
   const question=cur.match+'|'+cur.round+'|'+cur.q;
   if(question!==lastQuestion){lastQuestion=question;
    const nodes=[...app.querySelectorAll('h1,.dh-question,.sh-question-card,.qcard,.q-question,.qtxt,.nr-question,.au-q,.wq,.lt-ans,.qg,.card.question')].filter(e=>!e.closest('.sb,.dh-teams')).slice(0,3);sequence(nodes);
   }
   const phaseKey=question+'|'+cur.phase;
   if(phaseKey!==lastPhase){lastPhase=phaseKey;if(cur.phase==='reveal'||cur.phase==='result')sequence([...app.querySelectorAll('.sh-result,.au-bid.pop,.vd,.dh-status')].filter(live).slice(0,2));}
   const c=cueBetween(previous,cur);if(c)mood(c,cur)
 }else if(changed){sequence([...app.querySelectorAll(':scope>h1,:scope>.rules,:scope>.sh-kind-grid,:scope>.au-mode-grid')].slice(0,4))}
 previous=cur;
}
function queue(){if(!queueId)queueId=requestAnimationFrame(update)}
function sleep(){if(!allowed()){cleanupRuns();park();for(const [box,a] of animations){if(box.isConnected)a.pause()}if(mascotReady)mascot.pause()}else{for(const [box,a] of animations)if(box.isConnected&&a.loop)a.play();queue()}}
new MutationObserver(queue).observe(app,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-screen','data-view']});
document.addEventListener('visibilitychange',sleep);mq.addEventListener?.('change',sleep);
window.addEventListener('resize',()=>{if(mascotReady&&canvas().isConnected)mascot.resizeDrawingSurfaceToCanvas()},{passive:true});queue();
})();
