/* دقّق (Daqqiq): look at one scene, lose it, then answer three questions about it.
   Local: 2 to 4 teams on one phone. Online: 2 to 4 phones through the existing room code (OL + NG2 hooks).
   Nothing is scored or shown until every team has locked, or the online deadline has passed. */
'use strict';
const DQ_CFG={teams:2,rounds:5,look:8,names:['','','','']},DQ_LOOKS=[8,10,12],DQ_TIMES=[20,30,45],DQ_LEAD=2500;
let DQ=null,dqTick=0;
const dqNet={offset:0,ref:null,seq:0};
const dqNow=()=>Date.now()+(DQ?.online?dqNet.offset:0); // online times are written in server time
const dqRounds=n=>limitRounds([3,5,8].includes(+n)?+n:5),dqLook=n=>DQ_LOOKS.includes(+n)?+n:8;
const dqTeam=g=>g.online?OL.me:(g.round-1+g.step)%g.n; // local teams rotate who answers first
const dqOf=g=>dqScene(g.plan[g.round-1]);
const dqPicks=a=>Array.isArray(a)&&a.length===3&&a.every(v=>Number.isInteger(v)&&v>=-1&&v<=3);
const dqScore=(scene,picks)=>scene.questions.reduce((n,q,i)=>n+(picks[i]===q.a?1:0),0);
/* Online keeps one published phase, "play"; each phone derives the step from the shared times, so no transition message can be lost. */
const dqStage=g=>g.phase!=='play'?g.phase:dqNow()<g.start?'wait':dqNow()<g.lookEnd?'look':'ask';
const dqOpenFor=g=>!!g&&dqStage(g)==='ask'&&!(g.online&&(g.done[OL.me]||g.sent||dqNow()>=g.deadline));

/* Unseen scenes only, each round in a different place, taking the places with most unseen scenes first so variety lasts 30 full matches. */
function dqPlan(rounds){
 let seen=bankSeenRead('daqqiq').filter(id=>DQ_KNOWN.has(id));if(DQ_IDS.length-seen.length<rounds)seen=[];
 const old=new Set(seen),left=shuf(Object.keys(DQ_PLACES)).map(p=>shuf(DQ_IDS.filter(id=>id.split('-')[1]===p&&!old.has(id)))).sort((a,b)=>b.length-a.length);
 const plan=shuf(left.filter(a=>a.length).slice(0,rounds).map(a=>a.pop()));while(plan.length<rounds)plan.push(left.find(a=>a.length).pop());
 bankSeenWrite('daqqiq',seen.concat(plan));return plan;
}

/* ---------- Setup ---------- */
const DQ_RULES=[['الفكرة','مشهد مرسوم يطلع لكم ثواني ويختفي. بعدها ثلاثة أسئلة عن اللي شفتوه.'],
 ['سير الجولة',['الكل يطالع المشهد مع بعض.','يختفي المشهد، ويمر الجوال على الفرق فريق فريق. كل فريق يجاوب بسرية.','ما ينكشف شيء إلا بعد ما يثبّت آخر فريق، ثم يرجع المشهد ومعه الإجابات.']],
 ['النقاط','كل إجابة صحيحة بنقطة، والحد الأعلى ٣ نقاط بالجولة. الغلط ما ينقّص.'],
 ['أونلاين','من ٢ إلى ٤ لاعبين، نفس المشهد على كل جوال بنفس الوقت. إذا خلص وقت الإجابة تنحسب آخر اختيارات وصلت للمضيف.'],
 ['الفوز','الأعلى نقاط بعد آخر جولة، والتعادل يبقى تعادل.']];
function dqGrab(){document.querySelectorAll('.dq-name').forEach((el,i)=>{DQ_CFG.names[i]=el.value})}
function dqSet(k,v){dqGrab();DQ_CFG[k]=+v;dqSetup()}
function dqSetup(){
 dqStop();DQ=null;RULES.daqqiq=DQ_RULES;scr('daqqiq-setup');const c=DQ_CFG;
 const row=(k,list)=>`<div class="ch">${list.map(([v,l])=>`<button type="button" class="${c[k]===v?'on':''}" onclick="dqSet('${k}',${v})">${l}</button>`).join('')}</div>`;
 app.innerHTML=`<h1>دقّق</h1><p>شوفوا المشهد زين، لأنه بيختفي.</p>${rulesBox('daqqiq')}${selectedModeBadge('group')}
<h3>عدد الفرق</h3>${row('teams',[[2,'٢'],[3,'٣'],[4,'٤']])}
<h3>أسماء الفرق</h3>${Array.from({length:c.teams},(_,i)=>`<input class="dq-name" maxlength="20" value="${esc(c.names[i]||'')}" placeholder="الفريق ${num(i+1)}">`).join('')}
<h3>عدد الجولات</h3>${row('rounds',[[3,'٣'],[5,'٥'],[8,'٨']])}
<h3>مدة ظهور المشهد</h3>${row('look',DQ_LOOKS.map(v=>[v,dqSecs(v)]))}
<button type="button" class="big" onclick="dqStart()">ابدأ اللعب</button>`;
}
function dqStart(){
 dqGrab();dqStop();const c=DQ_CFG,n=Math.min(4,Math.max(2,c.teams)),rounds=dqRounds(c.rounds);
 let names=Array.from({length:n},(_,i)=>(c.names[i]||'').trim()||'الفريق '+num(i+1));names=names.map((x,i)=>names.indexOf(x)<i?x+' '+num(i+1):x);
 DQ={online:false,names,n,sc:names.map(()=>0),rounds,look:dqLook(c.look),plan:dqPlan(rounds),round:1,step:0,phase:'ready',picks:[-1,-1,-1],locked:[],gain:[],late:[],lookEnd:0};dqDraw();
}

/* ---------- Turn flow ---------- */
function dqStop(){if(dqTick){clearInterval(dqTick);dqTick=0}}
function dqLeft(g){const s=dqStage(g),to=s==='wait'?g.start:s==='look'?g.lookEnd:g.online?g.deadline:0;return to?Math.max(0,Math.ceil((to-dqNow())/1000)):0}
function dqTicker(g){
 dqStop();let stage=dqStage(g);
 dqTick=setInterval(()=>{
  if(DQ!==g||!['look','play'].includes(g.phase)||g.online&&!OL.on){dqStop();return}
  if(!g.online){if(dqNow()>=g.lookEnd){dqStop();g.phase='pass';dqDraw()}else dqClock(g);return}
  if(dqStage(g)!==stage){stage=dqStage(g);dqDraw()}else dqClock(g);
  if(dqNow()>=g.deadline){if(OL.host)dqNetExpire();else if(!g.shut){g.shut=true;dqNetStatus()}}
 },150);
}
function dqClock(g){
 const left=dqLeft(g),el=document.getElementById('dq-time');if(!el||el.textContent===num(left))return;
 el.textContent=num(left);el.parentElement.classList.toggle('urgent',left<=3);
}
function dqShow(){const g=DQ;if(!g||g.online||g.phase!=='ready')return;g.phase='look';g.lookEnd=Date.now()+g.look*1000;dqDraw();dqTicker(g)}
function dqAnswer(){const g=DQ;if(!g||g.online||g.phase!=='pass')return;g.picks=[-1,-1,-1];g.phase='ask';dqDraw()}
function dqPick(q,o){
 const g=DQ;if(!dqOpenFor(g)||![0,1,2].includes(q)||![0,1,2,3].includes(o))return;g.picks[q]=o;
 document.querySelectorAll('.dq-opt[data-q="'+q+'"]').forEach(b=>{const on=+b.dataset.o===o;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
 dqLockUI(g);if(g.online)dqNetSend('draft');
}
function dqLockUI(g){const b=document.getElementById('dq-lock'),n=g.picks.filter(v=>v>=0).length;if(!b)return;b.disabled=!dqOpenFor(g)||n<3;b.textContent=n<3?`جاوبتوا ${num(n)} من ٣`:g.online?'ثبّت إجاباتي':'ثبّتوا الإجابات'}
function dqLock(){
 const g=DQ;if(!dqOpenFor(g)||g.picks.some(v=>v<0))return;if(g.online){dqNetLock();return}
 g.locked[dqTeam(g)]=g.picks.slice();g.picks=[-1,-1,-1];g.step++;
 if(g.step>=g.n)dqReveal();else{g.phase='pass';dqDraw()}
}
function dqReveal(){
 const g=DQ;if(!g||!['ask','play'].includes(g.phase))return; // leaving these phases makes scoring happen exactly once
 dqStop();g.phase='reveal';g.gain=g.locked.map(p=>dqScore(dqOf(g),p));g.gain.forEach((v,i)=>{g.sc[i]+=v});if(g.online)dqNetSync();dqDraw();
}
function dqNext(){
 const g=DQ;if(!g||g.online||g.phase!=='reveal')return;
 if(g.round>=g.rounds)g.phase='end';else Object.assign(g,{round:g.round+1,step:0,phase:'ready',picks:[-1,-1,-1],locked:[],gain:[],late:[]});dqDraw();
}

/* ---------- Drawing ---------- */
const dqBoard=(g,on=-1)=>`<div class="sb">${g.names.map((n,i)=>`<div class="tm ${i===on?'on':''}" style="--c:${COL[i]}"><span>${esc(n)}</span><b>${num(g.sc[i])}</b></div>`).join('')}</div>`;
const dqTimer=(g,label)=>`<div class="dq-clock" role="timer" aria-label="${label}"><small>${label}</small><b id="dq-time">${num(dqLeft(g))}</b></div>`;
const dqAsk=(g,s)=>s.questions.map((q,i)=>`<fieldset class="dq-q"><legend><i>${num(i+1)}</i>${q.text}</legend><div>${q.opts.map((o,k)=>`<button type="button" class="dq-opt ${g.picks[i]===k?'on':''}" data-q="${i}" data-o="${k}" aria-pressed="${g.picks[i]===k}" onclick="dqPick(${i},${k})">${q.type==='count'?num(+o):o}</button>`).join('')}</div></fieldset>`).join('');
function dqReview(g,s){
 const word=(q,o)=>o<0?'بدون إجابة':q.type==='count'?num(+q.opts[o]):q.opts[o];
 return s.questions.map((q,i)=>`<section class="dq-rev"><h3><i>${num(i+1)}</i>${q.text}</h3><b class="dq-truth">${word(q,q.a)}</b><ul>${g.names.map((n,t)=>{const o=g.locked[t][i],ok=o===q.a;return `<li class="${ok?'ok':'no'}" style="--c:${COL[t]}"><span>${esc(n)}</span><em>${ok?'✓ صح':'✗ '+word(q,o)}</em></li>`}).join('')}</ul></section>`).join('');
}
function dqDraw(){
 const g=DQ;if(!g||location.hash!=='#daqqiq')return;const stage=dqStage(g);scr('daqqiq-'+(stage==='end'?'end':stage+'-'+g.round+'-'+g.step));
 const top=g.online?dqNetHead(g):'',head=`<p>الجولة ${num(g.round)} من ${num(g.rounds)}</p>`;
 if(stage==='end'){
  const best=Math.max(...g.sc),w=g.sc.map((v,i)=>v===best?i:-1).filter(i=>i>=0);
  app.innerHTML=`${top}<h1>انتهت اللعبة</h1>${dqBoard(g)}<div class="win">${w.length>1?'🤝 تعادل':'🏆 فاز '+esc(g.names[w[0]])}</div>${g.online?(OL.host?'<button type="button" class="big" onclick="dqNetNext()">العبوا من جديد</button>':'<p class="ng2-wait" role="status">بانتظار المضيف إذا يبي يعيدها…</p>')+'<button type="button" class="big x" onclick="olLeave()">خروج</button>':'<button type="button" class="big" onclick="dqStart()">العبوا من جديد</button><button type="button" class="big x" onclick="dqSetup()">رجوع للإعدادات</button><a href="#" class="big cta x">كل الألعاب</a>'}`;
  if(g.online)olRec(g.names,g.sc,w.length===1?w:[]);return;
 }
 const s=dqOf(g),net=g.online?'<div id="dq-net" class="tb-net" aria-label="من ثبّت إجاباته"></div>':'',focus=id=>{try{document.getElementById(id)?.focus({preventScroll:true})}catch(e){}};
 if(stage==='ready'||stage==='wait'){
  app.innerHTML=`${top}${dqBoard(g)}${head}<div class="dq-card"><small>المشهد الجاي</small><b>${s.name}</b><p>${g.online?'جهّز عيونك، بيطلع عند الكل بنفس اللحظة.':`كلكم طالعوا الشاشة. بيختفي بعد ${dqSecs(g.look)}.`}</p>${g.online?dqTimer(g,'يبدأ بعد'):''}</div>${g.online?'':'<button type="button" class="big" id="dq-go" onclick="dqShow()">ورّونا المشهد</button>'}`;focus('dq-go');return;
 }
 if(stage==='look'){
  app.innerHTML=`${top}${head}<div class="dq-frame is-live">${dqSvg(s)}<span class="dq-fuse" style="animation-duration:${Math.max(0,g.lookEnd-dqNow())}ms"></span></div>${dqTimer(g,'دقّقوا، باقي')}`;return;
 }
 if(stage==='pass'){
  const t=dqTeam(g);app.innerHTML=`${dqBoard(g,t)}${head}<div class="dq-card" style="--c:${COL[t]}"><small>${g.step?'انحفظت الإجابات. مرّروا الجوال إلى':'اختفى المشهد. مرّروا الجوال إلى'}</small><b>${esc(g.names[t])}</b><p>ثلاثة أسئلة، والباقين ما يطالعون.</p></div><button type="button" class="big" id="dq-go" onclick="dqAnswer()">معنا الجوال، ابدأ</button>`;focus('dq-go');return;
 }
 if(stage==='ask'){
  app.innerHTML=`${top}${head}${g.online?dqTimer(g,'الوقت المتبقي')+net:`<p class="dq-who" style="--c:${COL[dqTeam(g)]}">يجاوب: <b>${esc(g.names[dqTeam(g)])}</b></p>`}<div class="dq-qs">${dqAsk(g,s)}</div><p id="dq-say" class="tb-say" role="status"></p><button type="button" class="big" id="dq-lock" onclick="dqLock()"></button>`;dqLockUI(g);if(g.online)dqNetStatus();return;
 }
 const marks={};s.questions.forEach((q,i)=>q.focus.forEach(k=>{marks[k]=num(i+1)}));
 app.innerHTML=`${top}${dqBoard(g)}${head}${g.late.length?`<p class="tb-late">خلص الوقت على ${g.late.map(t=>esc(g.names[t])).join(' و ')}، وانحسبت آخر اختيارات وصلت.</p>`:''}<div class="dq-frame">${dqSvg(s,marks)}</div><div class="dq-revs">${dqReview(g,s)}</div>${g.online&&!OL.host?'<p class="ng2-wait" role="status">بانتظار المضيف يكمل…</p>':`<button type="button" class="big" onclick="${g.online?'dqNetNext':'dqNext'}()">${g.round>=g.rounds?'النتيجة النهائية':'الجولة التالية'}</button>`}`;
}

/* ---------- Online ----------
   The host deals, times, validates, scores and publishes. Guests send only their own three choices in the NG2 envelope {m,r,q,v}.
   Honest limit: this is client-only. A modified client could rebuild the scene from its ID or read the raw room. The interface itself
   never shows the scene after its time, nor another player's choices before the reveal. */
function dqNetClock(){
 if(dqNet.ref===OL.ref)return;const ref=dqNet.ref=OL.ref;dqNet.offset=0;
 try{OL.db.ref('.info/serverTimeOffset').once('value').then(x=>{
  const v=Number(x.val())||0;if(dqNet.ref!==ref||!v)return;dqNet.offset=v;const g=DQ;if(!g?.online||g.phase!=='play')return;
  if(OL.host){g.start+=v;g.lookEnd+=v;g.deadline+=v;dqNetSync()}else g.shut=false;dqDraw();
 }).catch(()=>{})}catch(e){}
}
const dqNetHead=g=>`<div id="dq-net-head">${ng2Banner(g)}</div>`;
function dqNetCfg(){dqNetClock();return '<h3>عدد الجولات</h3>'+olCh('rounds',[[3,'٣'],[5,'٥'],[8,'٨']])+'<h3>مدة ظهور المشهد</h3>'+olCh('look',[[8,'٨ ثواني'],[10,'١٠ ثواني'],[12,'١٢ ثانية']])+'<h3>وقت الإجابة</h3>'+olCh('time',[[20,'٢٠ ثانية'],[30,'٣٠ ثانية'],[45,'٤٥ ثانية']])}
const dqSecs=v=>num(v)+(v>10?' ثانية':' ثواني');
const dqTime=v=>DQ_TIMES.includes(+v)?+v:30;
const dqNetBrief=c=>'المشهد '+dqSecs(dqLook(c.look))+' · الإجابة '+num(dqTime(c.time))+' ثانية · ';
function dqNetGo(){
 if(!OL.on||!OL.host||OL.g!=='daqqiq'||!OL.room||!OL.ref)return false;
 const ps=Object.entries(OL.room.pl||{}).sort((a,b)=>a[1].i-b[1].i),n=ps.length;if(n<2||n>4)return false;
 if(ps.some(([,x],i)=>x.i!==i)){const seats={};ps.forEach(([u,x],i)=>{seats[u]={n:x.n,i}});OL.ref.child('pl').set(seats)} // close a seat freed in the lobby
 dqStop();dqNetClock();OL.mid=Math.max(Date.now(),(Number(OL.mid)||0)+1);OL.me=0;app.dataset.view='daqqiq';
 let names=ps.map(([,x])=>String(x.n||'لاعب').slice(0,20));names=names.map((x,i)=>names.indexOf(x)<i?x+' '+num(i+1):x);const rounds=dqRounds(OL.cfg.rounds);
 DQ={online:true,mid:OL.mid,uids:ps.map(([u])=>u),names,n,sc:names.map(()=>0),rounds,look:dqLook(OL.cfg.look),time:dqTime(OL.cfg.time),plan:dqPlan(rounds),round:0,step:0};
 dqNetRound(DQ);return true;
}
function dqNetRound(g){
 const start=dqNow()+DQ_LEAD,lookEnd=start+g.look*1000;
 Object.assign(g,{round:g.round+1,phase:'play',key:Math.random().toString(36).slice(2,8).padEnd(6,'0'),start,lookEnd,deadline:lookEnd+g.time*1000,
  picks:[-1,-1,-1],drafts:[],seq:g.names.map(()=>0),done:g.names.map(()=>false),locked:[],gain:[],late:[],sent:false,shut:false});
 dqNetSync();dqDraw();dqTicker(g);
}
/* While anyone is still answering, only who has locked is published, never what they chose. */
function dqNetSync(){
 const g=DQ;if(!g?.online||!OL.on||!OL.host||!OL.ref)return;
 const {mid,names,n,sc,rounds,look,time,round,phase,key,start,lookEnd,deadline,done,locked,gain,late}=g,open=phase==='play';
 OL.ref.update({ph:'play',mid,st:JSON.stringify({online:true,mid,names,n,sc,rounds,look,time,round,phase,key,start,lookEnd,deadline,done,scene:g.plan[round-1],locked:open?[]:locked,gain:open?[]:gain,late:open?[]:late})}).catch(()=>{});
}
function dqNetDecode(x){
 const need=(ok,why)=>{if(!ok)throw Error('bad state: '+why)},int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 need(x&&x.online===true&&Array.isArray(x.names)&&int(x.names.length,2,4)&&x.names.every(v=>typeof v==='string'),'names');
 const n=x.names.length,full=a=>Array.isArray(a)&&a.length===n;
 need(int(x.rounds,1,8)&&int(x.round,1,x.rounds)&&['play','reveal','end'].includes(x.phase)&&Number.isFinite(x.mid)&&typeof x.key==='string','round');
 need(DQ_KNOWN.has(x.scene)&&full(x.sc)&&x.sc.every(v=>int(v,0,24))&&full(x.done),'table');
 need([x.start,x.lookEnd,x.deadline].every(Number.isFinite)&&x.start<x.lookEnd&&x.lookEnd-x.start<=12000&&x.lookEnd<x.deadline&&x.deadline-x.lookEnd<=45000,'times');
 if(x.phase!=='play')need(full(x.locked)&&x.locked.every(dqPicks)&&full(x.gain)&&Array.isArray(x.late)&&x.late.every(v=>int(v,0,n-1)),'reveal');
 const plan=[];plan[x.round-1]=x.scene;return {...x,n,plan,step:0,picks:[-1,-1,-1],sent:false,shut:false};
}
/* The guest's unlocked choices survive a reload on the same phone. */
const DQ_DRAFT='lamma-dq-draft';
function dqKeep(g){try{sessionStorage.setItem(DQ_DRAFT,JSON.stringify({k:g.mid+g.key,p:g.picks}))}catch(e){}}
function dqKept(g){try{const x=JSON.parse(sessionStorage.getItem(DQ_DRAFT)||'null');return x?.k===g.mid+g.key&&dqPicks(x.p)?x.p:null}catch(e){return null}}
function dqNetView(serialized){
 let g;try{g=dqNetDecode(JSON.parse(serialized))}catch(e){g=null}
 if(!g||!Number.isInteger(OL.me)||OL.me<0||OL.me>=g.n){dqStop();DQ=null;app.innerHTML=(OL.ban||'')+'<p class="er">تعذر مزامنة الجولة. تأكدوا أن الكل يستخدم آخر نسخة من لمّة.</p><button type="button" class="big x" onclick="olLeave()">رجوع</button>';return}
 dqNetClock();app.dataset.view='daqqiq';const old=DQ,same=!!old?.online&&old.mid===g.mid&&old.key===g.key&&old.phase==='play';
 if(same&&g.phase==='play'){Object.assign(old,{done:g.done,start:g.start,lookEnd:g.lookEnd,deadline:g.deadline});dqNetStatus();return} // never redraw the question being tapped
 g.picks=(same?old.picks:dqKept(g)||g.picks).slice();g.sent=same&&old.sent;DQ=g;dqDraw();g.phase==='play'?dqTicker(g):dqStop();
}
function dqNetStatus(){
 const g=DQ;if(!g?.online||g.phase!=='play')return;const put=(id,html)=>{const el=document.getElementById(id);if(el&&el.lmHtml!==html){el.lmHtml=html;el.innerHTML=html}};
 put('dq-net-head',ng2Banner(g));put('dq-net',g.names.map((x,i)=>`<span class="${g.done[i]?'is-in':''}" style="--c:${COL[i]}">${esc(x)}<b>${g.done[i]?'ثبّت ✓':'يجاوب…'}</b></span>`).join(''));
 const off=!dqOpenFor(g),mine=g.done[OL.me]||g.sent;document.querySelectorAll('.dq-opt').forEach(b=>{b.disabled=off});dqLockUI(g);
 const b=document.getElementById('dq-lock'),say=document.getElementById('dq-say');if(b&&mine)b.textContent='انحفظت إجاباتك';if(say)say.textContent=mine?'ننتظر الباقين.':off?'خلص الوقت، وانحسبت آخر اختيارات وصلت للمضيف.':g.say||'';
}
/* Whoever has not locked is scored on the last choices that reached the host; silence scores zero. The round always ends. */
function dqNetExpire(){
 const g=DQ;if(!OL.host||!g?.online||g.phase!=='play'||dqNow()<g.deadline)return false;
 g.names.forEach((_,p)=>{if(!g.done[p]){g.locked[p]=(g.drafts[p]||[-1,-1,-1]).slice();g.done[p]=true;g.late.push(p)}});dqReveal();return true;
}
function dqNetSend(a){
 const g=DQ;if(!g?.online||!OL.on||!OL.ref)return false;dqNet.seq=Math.max(dqNet.seq+1,Date.now());dqKeep(g);
 const data=JSON.stringify({m:g.mid,r:g.round,q:null,v:[g.key,olUid(),dqNet.seq,g.picks.map(v=>v<0?'x':v).join('')].join('|')});
 if(OL.host)return dqNetHost(OL.me,a,data);
 OL.ref.child('acts').push({p:OL.me,a,v:data}).catch(()=>{if(a!=='lock'||DQ!==g||g.phase!=='play')return;g.sent=false;g.say='ما وصلت إجاباتك للمضيف. جرّب تثبّتها مرة ثانية.';dqNetStatus()});return true;
}
function dqNetLock(){const g=DQ;if(!g?.online||!dqOpenFor(g))return;if(!OL.host)g.sent=true;dqNetSend('lock');if(DQ===g&&g.phase==='play')dqNetStatus()}
/* The only door for player input. Returns true only when the message really changed the match. */
function dqNetHost(p,a,data){
 const g=DQ;if(!OL.on||!OL.host||OL.g!=='daqqiq'||!g?.online||!Number.isInteger(p)||p<0||p>=g.n||!['draft','lock'].includes(a)||typeof data!=='string'||data.length>240)return false;
 let x;try{x=JSON.parse(data)}catch(e){return false}
 if(!x||x.m!==g.mid||x.r!==g.round||typeof x.v!=='string')return false;                    // another match or round
 const part=x.v.split('|'),[key,uid,rawSeq,raw]=part,seq=Number(rawSeq);
 if(part.length!==4||key!==g.key||uid!==g.uids[p]||g.phase!=='play'||g.done[p])return false; // stale deal, wrong seat, already locked
 if(dqNow()>=g.deadline){dqNetExpire();return false}
 if(dqNow()<g.lookEnd||!Number.isSafeInteger(seq)||seq<=g.seq[p]||!(a==='lock'?/^[0-3]{3}$/:/^[0-3x]{3}$/).test(raw))return false; // before the questions, replayed or malformed
 const picks=[...raw].map(c=>c==='x'?-1:+c);g.seq[p]=seq;g.drafts[p]=picks;if(a==='draft')return true;
 g.locked[p]=picks;g.done[p]=true;if(g.done.every(Boolean))dqReveal();else{dqNetSync();dqNetStatus()}return true;
}
function dqNetNext(){
 const g=DQ;if(!g?.online||!OL.on||!OL.host)return false;if(g.phase==='end')return dqNetGo();if(g.phase!=='reveal')return false;
 if(g.round>=g.rounds){g.phase='end';dqNetSync();dqDraw()}else dqNetRound(g);return true;
}
(()=>{
 const leave=()=>{if(location.hash!=='#daqqiq'){dqStop();DQ=null}};
 addEventListener('hashchange',()=>{DQ?.online?setTimeout(leave,0):leave()}); // the room's exit guard may restore the hash first
})();
