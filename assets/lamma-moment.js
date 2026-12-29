/* لحظة الجولة (Lamma moment): the match is woven as it is played.
   1) The round rail becomes a thread; each finished round is a knot in the colour of the team that really scored most in it.
   2) A small stitched tag on the score card shows the real change, and "خطف الصدارة" when the sole leader really changed.
   3) The final screen shows the whole thread, only when every round was actually observed.
   Presentation only: reads snapshots and the DOM; never writes game state, timers, focus, sound, storage or network. */
(()=>{'use strict';
const TAG_MS=2600;
const CLOSED={reveal:1,result:1,roundend:1};
const PHASES={play:'اللعب',guess:'التخمين',ready:'الاستعداد',bid:'المزايدة',board:'اختيار الحرف',buzz:'الجرس',answer:'الإجابة',reveal:'كشف الجواب',result:'النتيجة',roundend:'نهاية الجولة',look:'المشاهدة',ask:'الإجابة السرية',pass:'تمرير الجوال',write:'الكتابة السرية',vpass:'التصويت السري',vote:'التصويت السري'};
const soleLeader=score=>{const top=Math.max(...score),at=score.map((v,i)=>v===top?i:-1).filter(i=>i>=0);return at.length===1?at[0]:-1};
const fresh=(s,opening)=>({match:s.match,i:0,n:0,base:{},own:{},score:s.score.slice(),lead:soleLeader(s.score),opening,ended:false,tags:null});
/* own[i]: team index, -1 when nobody won the round alone; undefined when the round was not fully observed. */
function closeRound(h,i,score){
 const base=h.base[i];if(!base)return;
 const gain=score.map((v,k)=>v-base[k]),top=Math.max(...gain);h.own[i]=top>0?soleLeader(gain):-1;
}
/* Pure step: previous memory + one real snapshot + the round counter on screen ([i,n] or null). */
function step(prev,s,count,now){
 if(!s||!Array.isArray(s.score)||s.score.length<2||!s.score.every(Number.isFinite))return null;
 let h=prev;
 if(!h||h.match!==s.match||h.score.length!==s.score.length||h.ended&&s.phase!=='end'||count&&count[0]<h.i)
  h=fresh(s,s.phase!=='end'&&s.score.every(v=>v===0)); // joined midway: earlier rounds stay unknown
 const delta=s.score.map((v,k)=>v-h.score[k]);
 if(delta.some(Boolean)){
  const lead=soleLeader(s.score),took=lead>=0&&h.lead>=0&&lead!==h.lead?lead:-1;
  h.tags={delta,took,until:now+TAG_MS};if(lead>=0)h.lead=lead;h.score=s.score.slice();
 }
 if(count&&count[0]!==h.i){
  const [i,n]=count;
  if(h.i&&i===h.i+1)closeRound(h,h.i,s.score);
  // A first sighting is trusted only at a true start: round one with every score at zero.
  if(h.i?i===h.i+1:i===1&&h.opening&&s.score.every(v=>v===0))h.base[i]=s.score.slice();
  h.i=i;h.n=n;
 }
 if(h.i&&(s.phase==='end'||CLOSED[s.phase]&&!(s.id==='darb'&&s.phase==='result')))closeRound(h,h.i,s.score);
 if(s.phase==='end'){h.ended=true;h.tags=null}
 return h;
}
function streak(h){
 const who=h.own[h.i];if(!(who>=0))return null;let n=0;for(let i=h.i;i>0&&h.own[i]===who;i--)n++;return n>1?{who,n}:null;
}
const complete=h=>!!h&&h.ended&&h.n>1&&h.i===h.n&&Array.from({length:h.n},(_,k)=>h.own[k+1]).every(v=>v!==undefined);
window.LammaMoment={step,streak,complete};

const app=document.getElementById('app');if(!app||typeof MutationObserver==='undefined'||typeof requestAnimationFrame!=='function')return;
let memory=null,colors=[],queued=false,tagTimer=0,tagTimerFor=0;
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const ar=n=>Number(n).toLocaleString('ar-EG');
const read=()=>{try{return typeof lmSfxSnapshot==='function'?lmSfxSnapshot():null}catch{return null}};
const toNum=t=>{const v=String(t??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\u066c,\u061c\u200e\u200f]/g,'').replace('−','-').trim();return /^-?\d+$/.test(v)?Number(v):null};
const roundsText=n=>n===1?'جولة':n===2?'جولتين':ar(n)+' جولات';
/* Score cards count only when they match the snapshot one by one, so a tag can never land on the wrong team. */
function liveRows(s){
 const board=app.querySelector('.sb,.dh-teams');if(!board)return null;
 const rows=[...board.querySelectorAll(':scope>.tm,:scope>.dh-team')];
 return rows.length===s.score.length&&rows.every((r,i)=>toNum((r.querySelector('.dh-score')||r.querySelector('b'))?.textContent)===s.score[i])?rows:null;
}
function clearTags(){app.querySelectorAll('.lm-delta,.lm-took').forEach(e=>e.remove());app.querySelectorAll('.lm-tagged').forEach(e=>e.classList.remove('lm-tagged'))}
function drawTags(rows,now){
 const t=memory.tags;if(!t)return;
 if(now>=t.until){memory.tags=null;clearTags();return}
 rows.forEach((row,i)=>{
  if(!t.delta[i]&&t.took!==i||row.dataset.lmTag===String(t.until))return;
  row.querySelectorAll('.lm-delta,.lm-took').forEach(e=>e.remove());row.dataset.lmTag=String(t.until);row.classList.add('lm-tagged');
  const add=(cls,text)=>{const e=make('em',cls,text);e.setAttribute('aria-hidden','true');row.append(e)};
  if(t.delta[i])add('lm-delta'+(t.delta[i]<0?' is-down':''),(t.delta[i]>0?'+':'−')+ar(Math.abs(t.delta[i])));
  if(t.took===i)add('lm-took','خطف الصدارة');
 });
 if(tagTimerFor!==t.until){tagTimerFor=t.until;clearTimeout(tagTimer);tagTimer=setTimeout(()=>{if(memory?.tags?.until===t.until)memory.tags=null;clearTags()},Math.max(0,t.until-now))}
}
function drawRail(rail,s){
 rail.classList.add('lm-weave');
 [...rail.querySelectorAll('i')].forEach((knot,k)=>{
  const who=memory.own[k+1],color=who>=0?colors[who]||'':'';
  if(knot.dataset.own===(color?String(who):''))return;
  knot.dataset.own=color?String(who):'';knot.classList.toggle('is-won',!!color);color?knot.style.setProperty('--knot',color):knot.style.removeProperty('--knot');
 });
 // Words come from the real phase and from the one card the game itself highlighted.
 const turn=app.querySelectorAll('.sb>.tm.on,.dh-teams>.choosing'),name=turn.length===1&&turn[0].querySelector(turn[0].matches('.dh-team')?'b':'span')?.textContent.trim();
 const run=CLOSED[s.phase]?streak(memory):null;
 const text=run?(s.names[run.who]||'')+' كسب '+roundsText(run.n)+' ورا بعض':PHASES[s.phase]?PHASES[s.phase]+(name&&!CLOSED[s.phase]?' · '+name:''):'';
 let label=rail.querySelector('.lm-weave-now');
 if(!text){label?.remove();return}
 if(!label){label=make('small','lm-weave-now');rail.append(label)}
 if(label.textContent!==text)label.textContent=text;
}
function drawStory(s){
 if(!complete(memory)||app.querySelector('.lm-weave-story'))return;
 const board=app.querySelector('.sb,.dh-teams');if(!board)return;
 const box=make('section','lm-weave-story'),line=make('ol'),key=make('p'),wins={};
 box.append(make('b','','نسيج المباراة'),line,key);
 for(let i=1;i<=memory.n;i++){
  const who=memory.own[i],li=make('li',who>=0?'is-won':''),mark=make('i'),n=make('span','',ar(i));
  if(who>=0){wins[who]=(wins[who]||0)+1;li.style.setProperty('--knot',colors[who]||'')}
  li.setAttribute('aria-label','الجولة '+ar(i)+': '+(who>=0?s.names[who]:'بدون فائز وحيد'));li.append(mark,n);line.append(li);
 }
 Object.entries(wins).sort((a,b)=>b[1]-a[1]).forEach(([who,n])=>{const e=make('span','',(s.names[who]||'')+' · '+roundsText(n));e.style.setProperty('--knot',colors[who]||'');key.append(e)});
 if(Object.keys(wins).length)(app.querySelector('.lm-result-share')||board).after(box);
}
function update(){
 queued=false;const s=read();if(!s){memory=null;return}
 const rail=app.querySelector('.lm-match-rail'),count=rail?.dataset.count?.split('/').map(Number)||null,now=Date.now();
 memory=step(memory,s,count,now);if(!memory)return;
 if(s.phase==='end'){drawStory(s);return}
 const rows=liveRows(s);
 if(rows){colors=rows.map(r=>(r.style.getPropertyValue('--c')||r.style.getPropertyValue('--team')).trim());drawTags(rows,now)}
 if(rail)drawRail(rail,s);
}
const queue=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
new MutationObserver(queue).observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['data-screen','data-view']});
addEventListener('hashchange',()=>{if(!read())memory=null});
queue();
})();
