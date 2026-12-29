/* لفّقها (Laffaq): one phone, 3 to 8 players. Everyone privately writes a believable lie for the blank, then everyone privately
   votes for the truth. Local group only: no online path, no AI, no network. Authors and the true answer never reach the DOM before
   every vote is in; each private screen sits behind a hand-over screen and closes itself when the phone is locked or the tab is hidden. */
'use strict';
const LF_CFG={n:4,rounds:5,theme:'all',names:Array(8).fill('')},LF_MAX=32,LF_SAVE='lamma-lf-game';
let LFG=null,lfSaved=null,lfDraft='',lfSel=-1;
const lfById=new Map(LF_ITEMS.map(x=>[x.id,x]));
const lfTheme=v=>v==='all'||v in LF_THEMES?v:'all',lfIsNum=item=>/^[\d.]+$/.test(item.a);
const lfDigits=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g,'.').replace(/[٬,]/g,'');
const lfNum=v=>Number(v).toLocaleString('ar-EG',{useGrouping:false});
const lfTruth=item=>lfIsNum(item)?lfNum(item.a):item.a;
const lfItem=g=>lfById.get(g.ids[g.round-1]);
const lfWho=(g,step=g.step)=>(g.phase[0]==='v'?g.voters[step]:(g.round-1+step)%g.n); // a different player starts each round

/* ---------- Text checks ---------- */
const lfClean=s=>String(s??'').normalize('NFKC').replace(/[\u0000-\u001f\u007f\u061c\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g,' ').replace(/\s+/g,' ').replace(/^[\s.،,!؟?:؛'"«»\-_]+|[\s.،,!؟?:؛'"«»\-_]+$/g,'');
const lfNorm=s=>norm(lfDigits(lfClean(s)).replace(/[^\p{L}\p{M}\p{N}. ]/gu,' ').replace(/ؤ/g,'و').replace(/ئ/g,'ي')).replace(/(\p{L})\1{2,}/gu,'$1').trim();
function lfNear(a,b){ // same word, allowing one slip in longer words
 a=a.replace(/ /g,'');b=b.replace(/ /g,'');if(a===b)return true;if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false;
 let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);return x.slice(1)===y.slice(1)||x.slice(1)===y||x===y.slice(1);
}
function lfIsTruth(item,text){
 if(lfIsNum(item))return Number(text)===Number(item.a);
 const t=lfNorm(text);return [item.a,...item.alias].some(a=>{const v=lfNorm(a);return lfNear(t,v)||v.length>2&&(' '+t+' ').includes(' '+v+' ')});
}
/* The same words cover "that is the truth" and "someone already wrote that", so a refusal never tells the writer which one it was. */
const LF_NO='هذي ما تنفع هالمرة. اكتب كذبة ثانية.';
function lfCheck(item,raw,others){
 const text=lfClean(raw);if(!text)return {err:'اكتب كذبتك أول، أو تخطَّ.'};if([...text].length>LF_MAX)return {err:'طويلة شوي. خلّها '+num(LF_MAX)+' حرف أو أقل.'};
 if(lfIsNum(item)){
  const v=lfDigits(text);if(!/^\d{1,7}(\.\d{1,2})?$/.test(v))return {err:'هنا نبي رقم بس، بدون كلام.'};
  return lfIsTruth(item,v)||others.some(o=>Number(lfDigits(o))===Number(v))?{err:LF_NO}:{text:lfNum(v)};
 }
 if(!lfNorm(text))return {err:'اكتب كلمة مفهومة.'};
 return lfIsTruth(item,text)||others.some(o=>lfNear(lfNorm(o),lfNorm(text)))?{err:LF_NO}:{text:text.replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])};
}

/* ---------- Match plan: unseen first, themes spread out, spoilers kept apart ---------- */
function lfPlan(rounds,theme){
 const pool=LF_ITEMS.filter(x=>theme==='all'||x.theme===theme);let seen=bankSeenRead('laffaq');
 if(pool.filter(x=>!seen.includes(x.id)).length<rounds*2){const ids=new Set(pool.map(x=>x.id));seen=seen.filter(id=>!ids.has(id))}
 const fresh=shuf(pool.filter(x=>!seen.includes(x.id))),plan=[],clusters=new Set(),themes={};
 while(plan.length<rounds){
  const open=fresh.filter(x=>!clusters.has(x.cluster));if(!open.length)break;
  const least=Math.min(...open.map(x=>themes[x.theme]||0)),x=open.find(y=>(themes[y.theme]||0)===least);
  plan.push(x.id);clusters.add(x.cluster);themes[x.theme]=(themes[x.theme]||0)+1;
 }
 bankSeenWrite('laffaq',seen.concat(plan));return shuf(plan);
}

/* ---------- Setup and saving ---------- */
const LF_RULES=[['الفكرة','معلومة حقيقية ناقصها كلمة. كل واحد يلفّق لها جواب يقنع الباقين، وبعدها تدوّرون الصح بين الكذبات.'],
 ['سير الجولة',['الجوال يمر عليكم واحد واحد، وكل لاعب يكتب كذبته بسرية.','ما تقدر تكتب الجواب الصحيح ولا كذبة مكررة، وتقدر تتخطى.','تنخلط الكذبات مع الجواب الصحيح، وكل لاعب يصوّت بسرية مرة وحدة. ما تقدر تصوّت لكذبتك.','بعد آخر صوت ينكشف الجواب الصحيح ومين لفّق إيش.']],
 ['النقاط',['لقيت الجواب الصحيح: نقطتين.','كل لاعب صدّق كذبتك: نقطة لك.']],
 ['حالات خاصة','إذا ما أحد كتب كذبة ينكشف الجواب بدون نقاط. وإذا كانت كذبتك الوحيدة ما تصوّت، لأن الجواب صار مكشوف لك.'],
 ['الفوز','الأعلى نقاط بعد آخر جولة، والتعادل يبقى تعادل.']];
function lfStore(){try{LFG&&LFG.phase!=='end'?localStorage.setItem(LF_SAVE,JSON.stringify(LFG)):localStorage.removeItem(LF_SAVE)}catch(e){}}
function lfRestore(){
 try{
  const g=JSON.parse(localStorage.getItem(LF_SAVE)||'null'),int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,list=(a,ok)=>Array.isArray(a)&&a.every(ok);
  if(!g||!list(g.names,x=>typeof x==='string'&&x.length<=30)||!int(g.names.length,3,8)||g.n!==g.names.length||!int(g.rounds,1,8)||!int(g.round,1,g.rounds)||!list(g.ids,x=>lfById.has(x))||g.ids.length!==g.rounds)return null;
  if(!list(g.sc,v=>int(v,0,99))||g.sc.length!==g.n||!list(g.gain,v=>int(v,0,9))||!list(g.fakes,x=>x===null||typeof x==='string'&&x.length<=LF_MAX)||g.fakes.length>g.n)return null;
  if(!list(g.options,o=>o&&typeof o.text==='string'&&int(o.by,-1,g.n-1))||!list(g.voters,v=>int(v,0,g.n-1))||!list(g.votes,v=>v===null||int(v,-1,g.options.length-1)))return null;
  if(g.phase==='write')g.phase='pass';if(g.phase==='vote')g.phase='vpass'; // never reopen on a private screen
  if(!['pass','vpass','reveal'].includes(g.phase)||!int(g.step,0,g.phase==='vpass'?g.voters.length-1:g.n-1)||g.phase==='vpass'&&g.options.length<2||g.phase==='reveal'&&g.gain.length!==g.n)return null;
  return g;
 }catch(e){return null}
}
function lfOpen(){lfSaved=lfRestore();lfSetup()}
function lfResume(){if(!lfSaved)return;LFG=lfSaved;lfSaved=null;lfDraft='';lfSel=-1;lfDraw()}
function lfGrab(){document.querySelectorAll('.lf-name').forEach((el,i)=>{LF_CFG.names[i]=el.value})}
function lfSet(k,v){lfGrab();LF_CFG[k]=k==='theme'?lfTheme(v):+v;lfSetup()}
function lfSetup(){
 LFG=null;RULES.laffaq=LF_RULES;scr('laffaq-setup');const c=LF_CFG;
 const row=(k,list)=>`<div class="ch">${list.map(([v,l])=>`<button type="button" class="${c[k]===v?'on':''}" onclick="lfSet('${k}','${v}')">${l}</button>`).join('')}</div>`;
 app.innerHTML=`<h1>لفّقها</h1><p>اكتب كذبة تنبلع، واصطد الحقيقة بين كذباتهم.</p>${rulesBox('laffaq')}${selectedModeBadge('group')}
${lfSaved?`<button type="button" class="big" onclick="lfResume()">كمّلوا اللعبة السابقة (الجولة ${num(lfSaved.round)})</button>`:''}
<h3>عدد اللاعبين</h3>${row('n',[3,4,5,6,7,8].map(v=>[v,num(v)]))}
<h3>أسماء اللاعبين</h3><div class="lf-names">${Array.from({length:c.n},(_,i)=>`<input class="lf-name" maxlength="16" value="${esc(c.names[i]||'')}" placeholder="اللاعب ${num(i+1)}" autocomplete="off">`).join('')}</div>
<h3>التصنيف</h3>${row('theme',[['all','الكل'],...Object.entries(LF_THEMES)])}
<h3>عدد الجولات</h3>${row('rounds',[[3,'٣'],[5,'٥'],[8,'٨']])}
<button type="button" class="big" onclick="lfStart()">ابدأ اللعب</button>`;
}
function lfStart(){
 lfGrab();const c=LF_CFG,n=Math.min(8,Math.max(3,c.n)),ids=lfPlan(limitRounds([3,5,8].includes(c.rounds)?c.rounds:5),lfTheme(c.theme));
 let names=Array.from({length:n},(_,i)=>lfClean(c.names[i]).slice(0,16)||'اللاعب '+num(i+1));names=names.map((x,i)=>names.indexOf(x)<i?x+' '+num(i+1):x);
 lfSaved=null;LFG={names,n,sc:names.map(()=>0),rounds:ids.length,ids,round:0};lfRound();
}
function lfRound(){Object.assign(LFG,{round:LFG.round+1,step:0,phase:'pass',fakes:[],options:[],voters:[],votes:[],gain:[]});lfDraft='';lfSel=-1;lfGo()}
function lfGo(){lfStore();lfDraw()}

/* ---------- Writing ---------- */
function lfWrite(){const g=LFG;if(!g||g.phase!=='pass')return;g.phase='write';lfGo()}
function lfSubmit(skip=false){
 const g=LFG;if(!g||g.phase!=='write')return;let text=null;
 if(!skip){
  const el=document.getElementById('lf-in'),r=lfCheck(lfItem(g),el?el.value:lfDraft,g.fakes.filter(x=>typeof x==='string'));
  if(r.err){const er=document.getElementById('lf-err');if(er)er.textContent=r.err;el?.focus();return}text=r.text;
 }
 g.fakes[lfWho(g)]=text;lfDraft='';g.step++;
 if(g.step<g.n){g.phase='pass';lfGo();return}
 lfDeal();
}
function lfDeal(){
 const g=LFG,made=g.fakes.map((text,by)=>({text,by})).filter(x=>x.text);g.step=0;
 if(!made.length){lfScore();return} // nobody wrote anything: show the truth, no points, move on
 g.options=shuf([{text:lfTruth(lfItem(g)),by:-1},...made]);
 // A player left with one possible choice would already know the answer, so they sit this vote out.
 g.voters=g.names.map((_,i)=>(g.round-1+i)%g.n).filter(p=>g.options.filter(o=>o.by!==p).length>1);g.phase='vpass';lfGo();
}

/* ---------- Voting ---------- */
function lfVote(){const g=LFG;if(!g||g.phase!=='vpass')return;g.phase='vote';lfSel=-1;lfGo()}
const lfAllowed=(g,i)=>Number.isInteger(i)&&i>=0&&i<g.options.length&&g.options[i].by!==lfWho(g);
function lfPick(i){const g=LFG;if(!g||g.phase!=='vote'||!lfAllowed(g,i))return;lfSel=i;document.querySelectorAll('.lf-opt').forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-pressed',String(k===i))});const b=document.getElementById('lf-cast');if(b)b.disabled=false}
function lfCast(skip=false){
 const g=LFG;if(!g||g.phase!=='vote'||!skip&&!lfAllowed(g,lfSel))return;
 g.votes[lfWho(g)]=skip?-1:lfSel;lfSel=-1;g.step++;if(g.step<g.voters.length){g.phase='vpass';lfGo()}else lfScore();
}
function lfScore(){
 const g=LFG;if(!g||g.phase==='reveal'||g.phase==='end')return;g.gain=g.names.map(()=>0);g.votes=g.names.map((_,p)=>Number.isInteger(g.votes[p])?g.votes[p]:-1);
 g.votes.forEach((v,p)=>{const o=g.options[v];if(!o||o.by===p)return;if(o.by<0)g.gain[p]+=2;else g.gain[o.by]+=1});
 g.gain.forEach((v,p)=>{g.sc[p]+=v});g.phase='reveal';lfGo();
}
function lfNext(){const g=LFG;if(!g||g.phase!=='reveal')return;if(g.round>=g.rounds){g.phase='end';lfGo()}else lfRound()}
/* Locking the phone or switching apps closes a private screen; the unsent text is kept for its writer only. */
function lfShield(){const g=LFG;if(!g||!['write','vote'].includes(g.phase))return;if(g.phase==='write')lfDraft=document.getElementById('lf-in')?.value??lfDraft;g.phase=g.phase==='write'?'pass':'vpass';lfSel=-1;lfGo()}

/* ---------- Drawing ---------- */
const lfSentence=(item,fill='')=>item.q.split('____').map(esc).join(fill?`<mark>${esc(fill)}</mark>`:'<span class="lf-gap" aria-label="فراغ"></span>');
const lfBoard=g=>`<div class="sb lf-sb">${g.names.map((n,i)=>`<div class="tm" style="--c:${COL[i%5]}"><span>${esc(n)}</span><b>${num(g.sc[i])}</b></div>`).join('')}</div>`;
function lfDraw(){
 const g=LFG;if(!g||location.hash!=='#laffaq')return;scr('laffaq-'+(g.phase==='end'?'end':g.phase+'-'+g.round+'-'+g.step));
 const focus=id=>{try{document.getElementById(id)?.focus({preventScroll:true})}catch(e){}};
 if(g.phase==='end'){
  const top=Math.max(...g.sc),w=g.sc.map((v,i)=>v===top?i:-1).filter(i=>i>=0);
  app.innerHTML=`<h1>انتهت اللعبة</h1>${lfBoard(g)}<div class="win">${w.length>1?'🤝 تعادل بين '+w.map(i=>esc(g.names[i])).join(' و '):'🏆 فاز '+esc(g.names[w[0]])}</div><button type="button" class="big" onclick="lfStart()">العبوا من جديد</button><button type="button" class="big x" onclick="lfSetup()">رجوع للإعدادات</button><a href="#" class="big cta x">كل الألعاب</a>`;return;
 }
 const item=lfItem(g),head=`<p>الجولة ${num(g.round)} من ${num(g.rounds)}</p>`,tag=`<span class="tb-tag">${LF_THEMES[item.theme]}</span>`;
 if(g.phase==='pass'||g.phase==='vpass'){
  const p=lfWho(g),vote=g.phase==='vpass',all=vote?g.voters.length:g.n;
  app.innerHTML=`${head}<div class="lf-pass" style="--c:${COL[p%5]}"><small>${vote?'التصويت السري':'الكتابة السرية'} · ${num(g.step+1)} من ${num(all)}</small><p>${g.step?'مرّروا الجوال إلى':'يبدأ'}</p><b>${esc(g.names[p])}</b><i aria-hidden="true"></i><p>لا أحد يطالع الشاشة غيره.</p></div><button type="button" class="big" id="lf-go" onclick="${vote?'lfVote()':'lfWrite()'}">أنا ${esc(g.names[p])}، افتح</button>`;focus('lf-go');return;
 }
 if(g.phase==='write'){
  const n=lfIsNum(item);
  app.innerHTML=`${head}<div class="lf-paper">${tag}<p>${lfSentence(item)}</p></div><form class="lf-form" onsubmit="lfSubmit();return false"><label for="lf-in">${n?'لفّق رقم يقنعهم':'لفّق جواب يقنعهم'}</label><input id="lf-in" maxlength="${LF_MAX}" ${n?'inputmode="decimal"':''} autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" dir="auto" value="${esc(lfDraft)}" aria-describedby="lf-err"><p id="lf-err" class="lf-err" role="alert"></p><button type="submit" class="big">خبّيت كذبتي</button></form><button type="button" class="big x" onclick="lfSubmit(true)">ما عندي فكرة، أتخطى</button>`;focus('lf-in');return;
 }
 if(g.phase==='vote'){
  const p=lfWho(g);
  app.innerHTML=`${head}<div class="lf-paper">${tag}<p>${lfSentence(item)}</p></div><h3>${esc(g.names[p])}، وين الحقيقة؟</h3><div class="lf-opts">${g.options.map((o,i)=>o.by===p?`<button type="button" class="lf-opt" disabled aria-pressed="false"><span>${esc(o.text)}</span><small>كذبتك</small></button>`:`<button type="button" class="lf-opt" aria-pressed="false" onclick="lfPick(${i})"><span>${esc(o.text)}</span></button>`).join('')}</div><button type="button" class="big" id="lf-cast" disabled onclick="lfCast()">ثبّت صوتي</button><button type="button" class="big x" onclick="lfCast(true)">أتخطى التصويت</button>`;return;
 }
 const fans=i=>g.votes.map((v,p)=>v===i?g.names[p]:null).filter(Boolean),order=g.options.map((o,i)=>i).sort((a,b)=>g.options[a].by<0?-1:g.options[b].by<0?1:fans(b).length-fans(a).length);
 app.innerHTML=`${lfBoard(g)}${head}<div class="lf-paper is-open">${tag}<p>${lfSentence(item,lfTruth(item))}</p></div>${g.options.length?`<ol class="lf-out">${order.map((i,k)=>{const o=g.options[i],f=fans(i),t=o.by<0;return `<li class="${t?'ok':''}" style="--n:${k};--c:${t?'#2f9a68':COL[o.by%5]}"><b>${esc(o.text)}</b><small>${t?'الجواب الصحيح':'لفّقها '+esc(g.names[o.by])}</small><em>${f.length?(t?'عرفها: ':'صدّقها: ')+f.map(esc).join('، '):t?'ما أحد عرفها':'ما صدّقها أحد'}</em></li>`}).join('')}</ol>`:'<p class="msg">ما أحد كتب كذبة هالجولة، فما فيه نقاط.</p>'}<button type="button" class="big" onclick="lfNext()">${g.round>=g.rounds?'النتيجة النهائية':'الجولة التالية'}</button>`;
}
(()=>{
 document.addEventListener('visibilitychange',()=>{if(document.hidden)lfShield()});
 addEventListener('hashchange',()=>{if(location.hash!=='#laffaq'){LFG=null;lfDraft='';lfSel=-1}});
})();
