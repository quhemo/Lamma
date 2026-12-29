/* Misnad (مِسند): Lamma's host. Reacts near the screen to real correct answers and wins. A living Sadu armrest cushion from the majlis.
   Presentation only: reads the DOM, never writes game state, timers, focus, audio, storage or network. */
(()=>{'use strict';
const app=document.getElementById('app');if(!app)return;
const mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
const canMove=()=>!mq.matches&&!document.hidden;
const GOLD='#f1c44f',GOLD_D='#a9781f',INK='#1d1433',CREAM='#fff6df',CORAL='#ef8f86';

/* ---------- Drawing ---------- */
const tassel=(x,y,angle,s=1)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})"><path d="M-4.500 3-8 20q8 4 16 0L4.500 3Z" fill="${GOLD}"/><path d="M-2.500 9-4 20M0 9v12.500M2.500 9 4 20" stroke="${GOLD_D}" stroke-width="1.300" stroke-linecap="round"/><rect x="-5.500" y="3" width="11" height="4" rx="1.500" fill="${CORAL}"/><circle r="5.200" fill="${GOLD}"/><path d="M-3 2.500A4.500 4.500 0 0 0 4 2" stroke="${GOLD_D}" stroke-width="1.400" fill="none"/></g>`;
const cord=d=>`<path d="${d}" stroke="${GOLD_D}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${GOLD}" stroke-width="4.500" stroke-linecap="round" stroke-dasharray="4 2.500" fill="none"/>`;
const BODY='M50 26Q92 14 134 26Q146 72 140 118Q92 130 44 118Q38 72 50 26Z';
/* The Sadu belt follows the belly of the cushion instead of lying flat on it. */
const belt=Array.from({length:7},(_,i)=>{const x=50+i*14,y=104+5.500*(1-((x-92)/50)**2);return `<path d="m${x} ${(y-7.500).toFixed(1)} 6 7.500-6 7.500-6-7.500Z" fill="${i%2?GOLD:CREAM}"/><path d="m${x} ${(y-3).toFixed(1)} 2.400 3-2.400 3-2.400-3Z" fill="${i%2?'#3b2a6e':CORAL}"/>`}).join('');
const DRAWING=`<svg class="ms" viewBox="0 0 184 146" aria-hidden="true" focusable="false">
<ellipse class="ms-shadow" cx="92" cy="138" rx="50" ry="6" fill="#04140d" opacity=".45"/>
<g class="ms-all">
<path d="M58 118h22v13q-11 6-22 0ZM104 118h22v13q-11 6-22 0Z" fill="#3b2a6e"/><path d="M58 128q11 5 22 0M104 128q11 5 22 0" stroke="${GOLD}" stroke-width="3" fill="none"/>
<g class="ms-ear ms-ear-l">${cord('M50 27Q43 20 38 23')}${tassel(37,24,10,.85)}</g>
<g class="ms-ear ms-ear-r">${cord('M134 27Q141 20 146 23')}${tassel(147,24,-10,.85)}</g>
<g class="ms-arm ms-arm-r">${cord('M140 80Q159 84 159 98')}${tassel(159,99,-6)}</g>
<g class="ms-body">
<path d="${BODY}" transform="translate(0 5)" fill="#33235f" stroke="#33235f" stroke-width="7" stroke-linejoin="round"/>
<path d="${BODY}" fill="#8c71d2" stroke="${GOLD}" stroke-width="5" stroke-linejoin="round"/>
<path d="M134 26Q146 72 140 118Q130 121 120 122.500Q130 72 120 22.500Q127 24 134 26Z" fill="#33235f" opacity=".2"/>
<path d="M54 34Q92 23 128 33M52 42Q92 31 130 41" stroke="#fff" stroke-width="1.600" stroke-dasharray="5 4" opacity=".3" fill="none"/>
<path d="M42.500 93Q92 104 141.500 93L140.500 114.500Q92 126 43.500 114.500Z" fill="#3b2a6e"/>${belt}
<path d="M42.500 93Q92 104 141.500 93M43.500 114.500Q92 126 140.500 114.500" stroke="${CORAL}" stroke-width="2.600" fill="none"/>
<path d="m57 70 6 5.500-6 5.500-6-5.500ZM127 70l6 5.500-6 5.500-6-5.500Z" fill="${CORAL}" opacity=".9"/>
<g class="ms-eyes"><ellipse cx="74" cy="59" rx="12.500" ry="13.500" fill="${CREAM}"/><ellipse cx="110" cy="59" rx="12.500" ry="13.500" fill="${CREAM}"/><g class="ms-look"><circle cx="75" cy="60" r="7.300" fill="${INK}"/><circle cx="109" cy="60" r="7.300" fill="${INK}"/><circle cx="77.500" cy="57" r="2.500" fill="#fff"/><circle cx="111.500" cy="57" r="2.500" fill="#fff"/></g></g>
<path class="ms-joy" d="M63 62q11-15 22 0M99 62q11-15 22 0" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>
<path class="ms-brow ms-brow-l" d="m60 45 24-6 1.500 5.500-24 6Z" fill="${INK}"/><path class="ms-brow ms-brow-r" d="m124 45-24-6-1.500 5.500 24 6Z" fill="${INK}"/>
<g class="ms-smile"><path d="M80 76q12 5 24 0-1 15-12 15T80 76Z" fill="${INK}"/><path d="M85 87q7-6 14 0-3 4-7 4t-7-4Z" fill="${CORAL}"/></g>
<path class="ms-frown" d="M83 87q9-9 18 0" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"/><path class="ms-flat" d="M84 83q8-4 17 1" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"/>
</g>
<g class="ms-arm ms-arm-l">${cord('M43 82Q22 91 17 76')}
<g class="ms-prop ms-prop-local"><rect x="1" y="34" width="20" height="28" rx="3.500" transform="rotate(-16 11 48)" fill="${CORAL}" stroke="#7c332d" stroke-width="1.500"/><rect x="10" y="33" width="20" height="28" rx="3.500" transform="rotate(9 20 47)" fill="${CREAM}" stroke="#7c6a3d" stroke-width="1.500"/><path d="m20 39 5 7.500-5 7.500-5-7.500Z" fill="#7a5fc4"/></g>
<g class="ms-prop ms-prop-online"><rect x="6" y="32" width="20" height="33" rx="4" fill="#0e231a" stroke="${CREAM}" stroke-width="1.800"/><rect x="9" y="37" width="14" height="21" rx="1.500" fill="#8ed1ef"/><path d="m16 41 4 5.500-4 5.500-4-5.500Z" fill="${GOLD}"/><path class="ms-signal" d="M9 26q7-6 14 0M4.500 20q11.500-9.500 23 0" stroke="#8ed1ef" stroke-width="3" stroke-linecap="round" fill="none"/></g>
<g class="ms-prop ms-prop-ai"><path d="M16 38v-8" stroke="#dbeef5" stroke-width="2.500"/><circle cx="16" cy="28.500" r="3.200" fill="${CORAL}"/><rect x="2" y="38" width="28" height="22" rx="6" fill="#8ed1ef" stroke="#1d4657" stroke-width="2"/><path d="M9 46v5M23 46v5" stroke="#1d4657" stroke-width="4" stroke-linecap="round"/><path d="M12 55.500h8" stroke="#1d4657" stroke-width="2" stroke-linecap="round"/></g>
<g class="ms-hand">${tassel(17,75,176)}</g></g>
</g></svg>`;
const MOODS=['idle','hello','think','happy','cheer','sad','tie'],MODES=['local','online','ai'];
const safe=(list,value,fallback)=>list.includes(value)?value:fallback;
const markup=(mood,mode)=>`<span class="ms-wrap" data-mood="${safe(MOODS,mood,'idle')}" data-mode="${safe(MODES,mode,'')}" aria-hidden="true">${DRAWING}</span>`;
function element(mood,mode){const t=document.createElement('template');t.innerHTML=markup(mood,mode);return t.content.firstChild}
window.Misnad={markup,element};

/* ---------- Hub host ---------- */
const STORY=['أنا مِسند، متّكأ هالمجلس من زمان.','سمعت كل السوالف، ولا طلّعت سر.','اللي يفوز اليوم يجلس جنبي.','محتارين؟ خلّوا الاختيار علي.'];
const MODE_LINE={local:'قرّبوا من بعض، جوال واحد يكفي.',online:'أرسلوا الكود، ومكانهم محجوز.',ai:'الذكاء واثق من نفسه. ورّوه!'};
let storyAt=0,moodTimer=0,sayTimer=0,wakeTimer=0,wakeAt=-1,arrival=null,queued=false;
const host=()=>document.getElementById('lm-misnad'),face=()=>host()?.querySelector('.ms-wrap');
function mood(name,ms=1500){
 const el=face();if(!el)return;clearTimeout(moodTimer);
 el.dataset.mood='idle';void el.offsetWidth;el.dataset.mood=name; // restart when the same mood repeats
 if(ms)moodTimer=setTimeout(()=>{if(el.isConnected)el.dataset.mood='idle'},ms);
}
function say(line,spoken){
 const el=document.getElementById('lm-say');if(!el)return;clearTimeout(sayTimer);
 el.setAttribute('aria-live',spoken?'polite':'off');el.textContent=line;
 if(canMove()&&el.animate)el.animate([{transform:'scale(.94)',opacity:.5},{transform:'scale(1)',opacity:1}],{duration:200,easing:'cubic-bezier(.2,1.3,.4,1)'});
}
function look(target){
 const svg=face()?.querySelector('.ms');if(!svg)return;
 if(!target){svg.style.removeProperty('--lx');svg.style.removeProperty('--ly');return}
 const a=svg.getBoundingClientRect(),b=target.getBoundingClientRect(),dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height*.4,d=Math.hypot(dx,dy)||1;
 svg.style.setProperty('--lx',(dx/d*3.6).toFixed(1)+'px');svg.style.setProperty('--ly',(dy/d*4).toFixed(1)+'px');
}

/* One visible cover plays its mechanic at a time; nine loops at once would be noise. */
function wake(){
 if(!canMove()||document.body.classList.contains('sp')||app.dataset.view!=='hub')return;
 const cards=[...app.querySelectorAll('#hub-grid a.gc')].filter(c=>{const r=c.getBoundingClientRect();return r.top>-20&&r.bottom<innerHeight+30});
 if(!cards.length)return;
 wakeAt=(wakeAt+1)%cards.length;const card=cards[wakeAt];
 if(card.matches(':hover,:focus-visible'))return;
 card.classList.add('is-live');setTimeout(()=>card.classList.remove('is-live'),1700);
}
function hubLoop(on){if(on&&!wakeTimer)wakeTimer=setInterval(wake,2600);else if(!on&&wakeTimer){clearInterval(wakeTimer);wakeTimer=0;clearTimeout(moodTimer);clearTimeout(sayTimer)}}

/* The tapped cover travels to the next screen's heading. Navigation is never delayed. */
const remember=node=>{const r=node?.getBoundingClientRect();arrival=r?.width?{r,at:performance.now()}:null};
function land(){
 if(!arrival)return;
 if(performance.now()-arrival.at>1600){arrival=null;return}
 if(app.dataset.view==='hub')return;
 const art=app.querySelector('.lm-heading-art');if(!art)return;
 const from=arrival.r,to=art.getBoundingClientRect();arrival=null;
 if(!to.width||!canMove()||!art.animate)return;
 art.style.transformOrigin='0 0';
 art.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width})`,opacity:.7},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.9,.25,1)'});
}

document.addEventListener('click',ev=>{
 const el=ev.target.closest?.('#lm-misnad,[data-filter]');if(!el||!app.contains(el))return;
 if(el.id==='lm-misnad'){mood('happy');say(STORY[storyAt++%STORY.length],true);return}
 const f=face(),mode=el.getAttribute('aria-pressed')==='true'?el.dataset.filter:'';
 if(f&&mode){f.dataset.mode=mode;mood('hello',1300);say(MODE_LINE[mode])}
});
document.addEventListener('click',ev=>{
 const card=ev.target.closest?.('a.gc,#hub-last');if(card&&app.contains(card))remember(card.querySelector('.gi,.hlast-art')||card);
},{capture:true,passive:true});
addEventListener('lamma:pick',ev=>{
 if(mq.matches)return;const game=ev.detail;mood('think',0);say('لحظة، أشاور الزهر…');
 sayTimer=setTimeout(()=>{if(!face())return;mood('cheer',0);say('طلعت لكم: '+(game?.name||'لعبة')+'!',true);remember(host())},430);
});
const watch=ev=>{const card=ev.target.closest?.('a.gc,#hub-random,#hub-last,[data-filter]');if(app.dataset.view==='hub')look(card)};
app.addEventListener('pointerover',watch,{passive:true});app.addEventListener('focusin',watch,{passive:true});
app.addEventListener('pointerleave',()=>look(null),{passive:true});

/* ---------- Other screens ---------- */
const before=(node,cls,name,mode)=>{const box=document.createElement('div');box.className=cls;box.setAttribute('aria-hidden','true');box.innerHTML=markup(name,mode);node.prepend(box)};
function online(){return typeof OL!=='undefined'&&OL.on&&Number.isInteger(OL.me)}
function resultMood(win){
 if(win.classList.contains('lm-victory-tie'))return 'tie';
 if(win.classList.contains('lm-victory-neutral'))return 'sad';
 try{if(online()&&typeof lmSfxSnapshot==='function'){const s=lmSfxSnapshot()?.score||[];if(s.length>1&&s[OL.me]!==Math.max(...s))return 'sad'}}catch{}
 return 'cheer';
}

/* ---------- Celebrations: driven only by real state transitions, never by sound or button taps ---------- */
const PRAISE=['كفو!','يا سلام!','صح عليكم!','عاشوا!'];
let before_=null,cheerBox=null,cheerTimer=0,praiseAt=0,champAt=0;
const readState=()=>{try{return typeof lmSfxSnapshot==='function'?lmSfxSnapshot():null}catch{return null}};
function clearCheer(){clearTimeout(cheerTimer);cheerBox?.remove();cheerBox=null}
function cheer(size,title,detail){
 clearCheer();if(document.hidden)return;
 const box=document.createElement('div');box.className='lm-cheer'+(size?' is-'+size:'');box.setAttribute('aria-hidden','true');
 box.append(element(size==='calm'?'idle':'cheer'));
 if(size!=='small'){const line=document.createElement('div');line.className='lm-cheer-say';line.textContent=title;if(detail){const s=document.createElement('small');s.textContent=detail;line.append(s)}box.append(line)}
 document.body.append(box);cheerBox=box;cheerTimer=setTimeout(clearCheer,size==='small'?1300:1900);
}
/* Names come from the real score change (or the state's own verdict). Unknown scorer means neutral words. */
function observeState(){
 const prev=before_,cur=readState();before_=cur;
 if(!cur){clearCheer();return}
 if(!prev||prev.match!==cur.match||typeof lmSfxCue!=='function')return;
 const cue=lmSfxCue(prev,cur);
 if(cue==='win'&&cur.phase==='end'){clearCheer();champAt=performance.now();return}
 const round=cue==='win'||cue==='reveal'&&cur.phase!==prev.phase&&cur.lead?.length>0;
 if(cue!=='correct'&&!round){if(cur.phase!==prev.phase||cur.q!==prev.q||cur.round!==prev.round)clearCheer();return}
 const gained=cur.score.map((v,i)=>v>(prev.score[i]??v)?i:-1).filter(i=>i>=0);
 const who=round&&cur.lead?.length?cur.lead:cur.who?.length?cur.who:gained;
 const me=online()?OL.me:cur.ai?0:-1,names=who.length&&who.length<3?who.map(i=>cur.names?.[i]).filter(Boolean).join(' و '):'';
 // In برا السالفة points can come from someone else's wrong guess, so never call them a correct answer.
 const detail=cur.id==='bs'?(names?'النقاط لـ '+names:''):names?(round?'الجولة لـ ':'إجابة صحيحة من ')+names:round?'':'إجابة صحيحة';
 if(me>=0&&who.length&&!who.includes(me)){cheer('calm',detail);return} // the opponent scored: say so, no party
 if(!who.length&&cur.phase===prev.phase){cheer('small');return}        // one item inside a longer answer
 cheer('',PRAISE[praiseAt++%PRAISE.length],detail);
}
function crown(win){
 if(!champAt)return;const fresh=performance.now()-champAt<3000;champAt=0;if(!fresh)return;
 const s=readState(),top=Math.max(...(s?.score||[0]));if(s?.phase!=='end'||top<=0||s.score.filter(v=>v===top).length!==1)return;
 win.classList.add('lm-champ');const say=document.createElement('span');say.className='lm-champ-say';say.setAttribute('aria-hidden','true');say.textContent='مبروك الفوز، مكانكم جنبي!';
 win.querySelector('.lm-mis-result')?.after(say);
}
window.Misnad.reacts=true;
addEventListener('hashchange',()=>{before_=null;champAt=0;clearCheer()});

function dress(){
 queued=false;const view=app.dataset.view||'',stage=app.dataset.screen||'';hubLoop(view==='hub');observeState();
 if(view==='hub')return;
 if(stage==='ol-entry'||stage==='ol-lobby'){
  const h=app.querySelector(':scope>h1');
  if(h&&!h.dataset.lmDone&&window.LM_COVERS?.[view]){
   h.dataset.lmDone='1';h.classList.add('lm-game-heading');
   const art=document.createElement('span');art.className='lm-heading-art';art.setAttribute('aria-hidden','true');art.innerHTML=window.LM_COVERS[view];h.prepend(art);
  }
  const code=stage==='ol-lobby'&&app.querySelector('.lm-room-code');
  if(code&&!app.querySelector('.lm-mis-lobby')){const box=document.createElement('div');box.className='lm-mis-lobby';box.setAttribute('aria-hidden','true');box.innerHTML=markup('idle','online');code.before(box)}
 }
 const win=app.querySelector('.lm-victory');if(win&&!win.querySelector('.lm-mis-result')){const m=resultMood(win);before(win,'lm-mis-result',m);if(m==='cheer')crown(win);else champAt=0}
 const head=view==='lb'&&app.querySelector('.rank-head');if(head&&!head.querySelector('.lm-mis-rank'))before(head,'lm-mis-rank','happy');
 land();
}
const queue=()=>{if(!queued){queued=true;requestAnimationFrame(dress)}};
new MutationObserver(queue).observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['data-view','data-screen']});
/* The splash markup sits after this file, so greet once the page is parsed. */
document.addEventListener('DOMContentLoaded',()=>{const mark=document.querySelector('#sp .intro-mark');if(mark){mark.className='intro-misnad';mark.innerHTML=markup('hello')}});
queue();
})();
