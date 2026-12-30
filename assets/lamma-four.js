/* Lamma: original three-game engine. Host-authoritative online, same-device and simulated AI. */
const LM4_IDS=['kamilha','ikshifha','qaloo'];
const LM4_META={
  kamilha:{name:'كملها',desc:'كمّل المثل أو صحّح الكلمة الغلط. أسرع إجابة صحيحة تكسب النقاط.'},
  ikshifha:{name:'اكشفها',desc:'الصورة تنكشف مربعًا بعد مربع. جاوب بدري واكسب نقاط أكثر!'},
  qaloo:{name:'وش قالوا؟',desc:'اضغطوا الجرس أول! الإجابة الأعلى ترتيبًا تحسم المواجهة، ثم ثلاث أخطاء تعطي الخصم فرصة السرقة.'}
};
const LM4_KINDS={all:'متنوعة',easy:'سهل',medium:'متوسط',hard:'صعب',meaning:'من المعنى',trap:'مثل ملغوم'};
const LM4_CATS={all:'الكل',flags:'أعلام',brands:'شركات',clubs:'أندية',people:'شخصيات'};
let LM4_OFFSET=0;
const lm4Now=g=>Date.now()+(g?.online&&!OL.host?LM4_OFFSET:0);
let LM4=null,LM4_SET={rounds:5,teams:2,cat:'all'},LM4_AI=null,LM4_TICK=null,LM4_SEQ=0;
const lm4Key=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
/* Forgiving matching: exact words first, then without «ال» or hamza seats, then one slip in a long answer when only one entry fits. */
const lm4Bare=k=>k.replace(/ؤ/g,'و').replace(/ئ/g,'ي').split(' ').map(w=>w.length>3&&w!=='الله'&&w.startsWith('ال')?w.slice(2):w).join('');
function lm4Near(a,b){
 if(Math.min(a.length,b.length)<6||Math.abs(a.length-b.length)>1||a[0]!==b[0]||/\d/.test(a+b))return false;
 let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);
 return x.slice(1)===y.slice(1)||x.slice(1)===y||x===y.slice(1)||x.length>1&&x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2);
}
/* rows: accepted spellings per entry; taken: other real answers that never count as a slip. Returns the entry index or -1. */
function lm4Find(rows,text,taken=[]){
 const k=lm4Key(text),b=lm4Bare(k);if(!k)return -1;const keys=rows.map(r=>r.map(lm4Key).filter(Boolean));
 let ix=keys.findIndex(r=>r.includes(k));if(ix<0)ix=keys.findIndex(r=>r.some(t=>lm4Bare(t)===b));if(ix>=0)return ix;
 if(taken.some(t=>lm4Bare(lm4Key(t))===b))return -1;
 const near=keys.map((r,i)=>r.some(t=>lm4Near(lm4Bare(t),b))?i:-1).filter(i=>i>=0);return near.length===1?near[0]:-1;
}
const lm4Trap=q=>q.kind==='trap'?[(q.prompt.match(/«([^»]+)»/)||[])[1]||'']:[];
const lm4Right=(g,q,v)=>lm4Find([q.answers||[]],v,g.id==='ikshifha'?LM4_REVEAL.filter(x=>x!==q).flatMap(x=>x.answers):lm4Trap(q))===0;
const lm4Shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const lm4Bank=id=>id==='kamilha'?LM4_PROVERBS:id==='qaloo'?LM4_FEUD:LM4_REVEAL;
const lm4Pts=(g,now=lm4Now(g))=>Math.max(100,600-50*(lm4Shown(g,now)-1));
const lm4Shown=(g,now=lm4Now(g))=>Math.min(12,Math.max(1,1+Math.floor((now-g.started)/2000)));
/* Unseen challenges first; once the chosen category runs dry it starts over. */
function lm4Deck(id,b,all,n,cat){
 const seen=bankSeenRead('lm4-'+id),fresh=all.filter(i=>!seen.includes(String(i))),dry=fresh.length<n,own=new Set(all.map(String)),deck=lm4Deal(id,b,dry?all:fresh,n,cat);
 bankSeenWrite('lm4-'+id,(dry?seen.filter(x=>!own.has(x)):seen).concat(deck.map(String)));return deck;
}
function lm4Deal(id,b,pool,n,cat){
 if(cat!=='all'||id==='qaloo')return lm4Shuffle(pool).slice(0,n);
 const group=id==='ikshifha'?'category':'kind',groups={};pool.forEach(i=>(groups[b[i][group]]??=[]).push(i));
 const buckets=lm4Shuffle(Object.values(groups)).map(lm4Shuffle),out=[];
 while(out.length<n&&buckets.some(x=>x.length)){for(const xs of buckets){if(xs.length&&out.length<n)out.push(xs.pop())}}
 return out;
}
const lm4Q=g=>lm4Bank(g.id)[g.deck[g.i]];
const lm4Mine=g=>g.online?OL.me:g.ai?0:g.selected;
const lm4Active=g=>g&&app.dataset.view===g.id&&(!g.online||OL.on&&OL.g===g.id);
const lm4Stop=()=>{clearInterval(LM4_TICK);clearTimeout(LM4_AI);LM4_TICK=LM4_AI=null};
function lm4Choices(id){return id==='ikshifha'?LM4_CATS:LM4_KINDS}
function lm4Set(k,v){LM4_SET[k]=v;lm4Setup(LM4_SET.id,true)}
function lm4Setup(id,keep=false){
  lm4Stop();if(!keep)LM4_SET={id,rounds:5,teams:2,cat:'all',names:['الفريق الأول','الفريق الثاني','الفريق الثالث','الفريق الرابع']};
  const s=LM4_SET,ai=hubFilter==='ai',two=id==='qaloo'||ai;
  app.dataset.view=id;scr(id+'-setup');
  const chips=(k,opts)=>'<div class="ch">'+opts.map(([v,l])=>'<button class="'+(s[k]==v?'on':'')+'" onclick="lm4SaveNames();lm4Set(\''+k+'\','+JSON.stringify(v).replace(/"/g,'&quot;')+')">'+l+'</button>').join('')+'</div>';
  app.innerHTML='<h1 class="lm-game-heading" data-lm-done="1"><span class="lm-heading-art" aria-hidden="true">'+(ART[id]||'')+'</span>'+LM4_META[id].name+'</h1><p>'+LM4_META[id].desc+'</p>'+ng2SetupMode()+
    '<h3>عدد الجولات</h3>'+chips('rounds',[[3,'٣'],[5,'٥'],[8,'٨']])+
    (id!=='qaloo'?'<h3>نوع التحدي</h3>'+chips('cat',Object.entries(lm4Choices(id))):'<p class="msg">إجابات لمّة مرتبة تحريريًا، وليست نتائج استطلاع حقيقي. اضغط الجرس ثم حاول تجيب الأعلى ترتيبًا. الجولة الأخيرة دبل.</p>')+
    (!two?'<h3>عدد الفرق</h3>'+chips('teams',[[2,'٢'],[3,'٣'],[4,'٤']]):'')+
    '<h3>'+ (ai?'اسمك':'أسماء الفرق')+'</h3>'+Array.from({length:ai?1:two?2:s.teams},(_,i)=>'<input id="lm4-name-'+i+'" maxlength="20" value="'+esc(s.names[i])+'" aria-label="اسم الفريق '+num(i+1)+'">').join('')+'<button class="big" onclick="lm4Start()">ابدأوا</button>'+(id==='ikshifha'?'<p class="lm4-credit"><a href="assets/lamma-four-reveal-sources.md" target="_blank" rel="noopener">مصادر الصور والتراخيص</a></p>':'');
}
function lm4SaveNames(){for(let i=0;i<4;i++){let e=$('#lm4-name-'+i);if(e)LM4_SET.names[i]=e.value.trim().slice(0,20)||'فريق '+num(i+1)}}
function lm4Cfg(id){return '<h3>عدد الجولات</h3>'+olCh('rounds',[[3,'٣'],[5,'٥'],[8,'٨']])+(id==='qaloo'?'<p class="msg">ترتيب تحريري لإجابات لمّة · مواجهة الجرس · آخر جولة دبل</p>':'<h3>نوع التحدي</h3>'+olCh('cat',Object.entries(lm4Choices(id))))}
function lm4Start(){lm4SaveNames();let s=LM4_SET,ai=hubFilter==='ai';lm4New(s.id,ai?[s.names[0],'الذكاء الاصطناعي']:s.names.slice(0,s.id==='qaloo'?2:s.teams),s,false,ai)}
function lm4NetGo(id){if(!OL.host||!OL.on)return;let ps=Object.values(OL.room?.pl||{}).sort((a,b)=>a.i-b.i);if(ps.length<2||ps.some((p,i)=>p.i!==i))return;lm4New(id,ps.map(p=>String(p.n).slice(0,20)),OL.cfg,true,false)}
function lm4New(id,names,cfg,online,ai){
  lm4Stop();const b=lm4Bank(id),cat=cfg.cat||'all',pool=b.map((q,i)=>i).filter(i=>cat==='all'||(id==='ikshifha'?b[i].category:b[i].kind)===cat);
  if(!pool.length){app.innerHTML='<h1>لا توجد تحديات في هذا التصنيف بعد</h1><button class="big" onclick="location.hash=\'\'">رجوع</button>';return}
  LM4={id,online,ai,level:ng2Level,names,score:names.map(()=>0),i:0,deck:lm4Deck(id,b,pool,limitRounds(cfg.rounds,5),cat),mid:online?OL.mid:Date.now(),rev:0,phase:'play',selected:0};
  app.dataset.view=id;lm4Round();
}
function lm4Round(){const g=LM4;Object.assign(g,{phase:'play',rev:g.rev+1,started:Date.now(),deadline:Date.now()+(g.id==='ikshifha'?30000:g.id==='qaloo'?15000:25000),tile:lm4Shuffle(Array.from({length:12},(_,i)=>i)),cool:g.names.map(()=>0),turn:g.i%2,opened:[],strikes:0,pot:0,steal:false,winner:-1,earned:0,note:'',seq:g.names.map(()=>-1),miss:g.names.map(()=>0),tried:null,how:'',selected:0,aiDue:0,faceStage:g.id==='qaloo'?'buzz':'',faceFirst:-1,faceRank:-1,faceTries:0});if(g.id==='qaloo')g.deadline=Date.now()+15000;lm4Commit()}
function lm4Commit(){const g=LM4;if(!lm4Active(g))return;if(g.online&&OL.host&&OL.ref){OL.ref.update({ph:'play',mid:g.mid,st:JSON.stringify(g)}).catch(()=>{const e=$('#lm4-feedback');if(e)e.textContent='تعذر مزامنة الجولة، تحقق من الاتصال'})}lm4Draw();lm4Schedule()}
function lm4Valid(g,id){return g&&g.id===id&&g.online===true&&Array.isArray(g.names)&&g.names.length>=2&&g.names.length<=(id==='qaloo'?2:4)&&g.names.every(x=>typeof x==='string'&&x.length<=20)&&Array.isArray(g.score)&&g.score.length===g.names.length&&g.score.every(Number.isFinite)&&Array.isArray(g.deck)&&g.deck.length>=1&&g.deck.length<=8&&g.deck.every(i=>Number.isInteger(i)&&lm4Bank(id)[i])&&Number.isInteger(g.i)&&g.i>=0&&g.i<g.deck.length&&['play','reveal','end'].includes(g.phase)&&Array.isArray(g.tile)&&g.tile.length===12&&new Set(g.tile).size===12&&g.tile.every(i=>Number.isInteger(i)&&i>=0&&i<12)&&Number.isFinite(g.deadline)&&Number.isFinite(g.started)&&Array.isArray(g.cool)&&g.cool.length===g.names.length&&Array.isArray(g.opened)&&g.opened.every(i=>Number.isInteger(i)&&i>=0&&i<8)&&Number.isInteger(g.turn)&&g.turn>=0&&g.turn<g.names.length&&(id!=='qaloo'||g.faceStage===undefined||['','buzz','first','second','choose'].includes(g.faceStage)&&Number.isInteger(g.faceFirst)&&g.faceFirst>=-1&&g.faceFirst<2&&Number.isInteger(g.faceRank)&&g.faceRank>=-1&&g.faceRank<8&&Number.isInteger(g.faceTries)&&g.faceTries>=0&&g.faceTries<=2)}
function lm4NetView(id,raw){try{const g=JSON.parse(raw);if(!lm4Valid(g,id)||g.mid!==Number(OL.room?.mid))throw Error('state');LM4=g;app.dataset.view=id;lm4Draw();lm4Schedule()}catch(e){app.innerHTML='<p class="er">تعذر مزامنة اللعبة. تأكدوا من استخدام نفس الإصدار.</p><button class="big x" onclick="olLeave()">رجوع</button>'}}
function lm4Send(a,v=''){let g=LM4;if(!lm4Active(g))return;let p=lm4Mine(g);if(g.online){let data=JSON.stringify({m:g.mid,r:g.rev,i:g.i,v:String(v).slice(0,100),s:Date.now()*1000+(LM4_SEQ++%1000)});if(OL.host)lm4NetHost(p,a,data);else OL.ref.child('acts').push({p,a,v:data}).catch(()=>{})}else lm4Action(g,p,a,v)}
function lm4NetHost(p,a,raw){const g=LM4;if(!OL.host||!lm4Active(g)||!g.online||!Number.isInteger(p)||p<0||p>=g.names.length)return;let x;try{x=JSON.parse(raw)}catch(e){return}if(x.m!==g.mid||x.i!==g.i||x.r!==g.rev||typeof x.v!=='string'||x.v.length>100||!Number.isSafeInteger(x.s)||x.s<=(g.seq[p]??-1))return;g.seq[p]=x.s;lm4Action(g,p,a,x.v)}
/* Qaloo face-off: only the host resolves the first bell. A phase revision
   invalidates any late/duplicate action from a prior buzz, answer or choice. */
const lm4FaceTime=g=>g.faceStage==='choose'?10:15;
function lm4FaceStage(g,stage,turn,note){
 g.faceStage=stage;g.turn=turn;g.note=note;g.rev++;g.aiDue=0;g.deadline=Date.now()+lm4FaceTime(g)*1000;g.tried=null;lm4Commit();
}
function lm4FacePress(p){
 const g=LM4;if(!lm4Active(g)||g.id!=='qaloo'||g.phase!=='play'||g.faceStage!=='buzz')return;
 if(g.online||g.ai){if(p===lm4Mine(g))lm4Send('buzz')}else lm4Action(g,p,'buzz','');
}
function lm4FaceAward(g,p){
 lm4FaceStage(g,'choose',p,g.names[p]+' فاز بالمواجهة! يختار يلعب أو يمرّر.');
}
function lm4FaceRetry(g){
 if(++g.faceTries>=2){lm4Finish(g,-1,0,'ما انكشفت أي إجابة في المواجهة','skip');return}
 g.faceFirst=-1;g.faceRank=-1;
 lm4FaceStage(g,'buzz',g.i%2,'ولا إجابة على اللوحة! جولة جرس جديدة.');
}
function lm4FaceGuess(g,p,ix){
 const q=lm4Q(g);
 if(ix>=0&&!g.opened.includes(ix)){g.opened.push(ix);g.pot+=q.answers[ix].points*(g.i===g.deck.length-1?2:1)}
 if(g.faceStage==='first'){
  g.faceRank=ix;
  if(ix===0){lm4FaceAward(g,p);return}
  lm4FaceStage(g,'second',1-p,ix>=0?'إجابة موجودة! هل يجيب الخصم أعلى؟':'الإجابة غير موجودة؛ فرصة للفريق الثاني');
 }else{
  if(ix<0&&g.faceRank<0){lm4FaceRetry(g);return}
  // Lower index = a higher-ranked answer. Identical answers are rejected before here.
  lm4FaceAward(g,ix>=0&&(g.faceRank<0||ix<g.faceRank)?p:g.faceFirst);
 }
}
function lm4FaceAction(g,p,a,v){
 if(g.faceStage==='buzz'){
  if(a!=='buzz')return;
  g.faceFirst=p;g.faceRank=-1;
  lm4FaceStage(g,'first',p,g.names[p]+' ضغط الجرس أول!');
  return;
 }
 if(p!==g.turn)return;
 if(g.faceStage==='choose'){
  if(a==='play'||a==='pass')lm4FaceStage(g,'',a==='play'?p:1-p,a==='play'?'كمّلوا باقي الإجابات!':'تم تمرير الجولة للفريق الثاني');
  return;
 }
 if(!['first','second'].includes(g.faceStage)||!['guess','pass'].includes(a))return;
 const q=lm4Q(g),k=lm4Key(v);if(a==='guess'&&!k)return;
 let ix=a==='pass'?-1:lm4Find(q.answers.map(x=>[x.text,...(x.aliases||[])]),v);
 if(ix>=0&&g.opened.includes(ix)){g.note='الإجابة مفتوحة من قبل، جرّب غيرها';lm4Commit();return}
 lm4FaceGuess(g,p,ix);
}
function lm4Action(g,p,a,v){
  if(!lm4Active(g)||!Number.isInteger(p)||p<0||p>=g.names.length)return;
  if(g.phase==='end'){if(a==='restart'&&(!g.online||p===0)){if(g.online)lm4NetGo(g.id);else lm4Setup(g.id,LM4_SET.id===g.id)}return}
  if(g.phase==='reveal'){if(a==='next'&&(!g.online||p===0)){if(g.i===g.deck.length-1){g.phase='end';lm4Commit()}else{g.i++;lm4Round()}}return}
  if(Date.now()>=g.deadline){lm4Timeout(g);return}
  if(g.ai&&p===1)g.aiDue=0;
  if(g.id==='qaloo'){
    if(g.faceStage){lm4FaceAction(g,p,a,v);return}
    if(p!==g.turn||!['guess','pass'].includes(a))return;const q=lm4Q(g),k=lm4Key(v);if(a==='guess'&&!k)return;
    const ix=a==='pass'?-1:lm4Find(q.answers.map(x=>[x.text,...(x.aliases||[])]),v);g.tried=a==='pass'?null:{p,t:String(v).trim().slice(0,40)};
    if(ix>=0&&g.opened.includes(ix)){g.note='الإجابة مفتوحة من قبل، جرّب غيرها';lm4Commit();return}
    if(g.steal){if(ix>=0){g.opened.push(ix);lm4Finish(g,p,g.pot,'سرقة ناجحة!','steal')}else lm4Finish(g,1-p,g.pot,'لم تنجح السرقة','held');return}
    if(ix>=0){g.opened.push(ix);g.pot+=q.answers[ix].points*(g.i===g.deck.length-1?2:1);g.note='✓ أحسنت!';if(g.opened.length===q.answers.length){lm4Finish(g,p,g.pot,'كل الإجابات!','clear');return}}else{g.strikes++;g.note='✗ إجابة غير موجودة';if(g.strikes===3){g.steal=true;g.turn=1-p;g.note='فرصة السرقة للفريق المنافس!'}}
    g.deadline=Date.now()+15000;lm4Commit();return;
  }
  if(a==='pass'&&(!g.online||p===0)){lm4Finish(g,-1,0,'تم التخطي','skip');return}
  if(a!=='guess'||Date.now()<g.cool[p])return;
  let q=lm4Q(g),k=lm4Key(v);if(!k)return;
  if(lm4Right(g,q,v)){lm4Finish(g,p,g.id==='kamilha'?q.points:lm4Pts(g),'✓ إجابة صحيحة!','solve');return}
  g.cool[p]=Date.now()+3000;(g.miss??=g.names.map(()=>0))[p]++;g.note='✗ '+g.names[p]+': مو هي، قفل ثلاث ثوانٍ';lm4Commit()
}
function lm4Timeout(g){if(g.phase!=='play')return;if(g.id!=='qaloo'){lm4Finish(g,-1,0,'انتهى الوقت','time');return}if(g.faceStage==='buzz'){lm4Finish(g,-1,0,'انتهى وقت الجرس','time');return}
 if(g.faceStage==='choose'){lm4FaceStage(g,'',g.turn,'انتهى وقت الاختيار، الفريق الفائز يكمل الجولة');return}
 if(g.faceStage){lm4FaceGuess(g,g.turn,-1);return}
 g.tried=null;if(g.steal){lm4Finish(g,1-g.turn,g.pot,'انتهت فرصة السرقة','held');return}g.strikes++;if(g.strikes===3){g.steal=true;g.turn=1-g.turn;g.note='فرصة السرقة!'}else g.note='انتهى الوقت · محاولة خاطئة';g.deadline=Date.now()+15000;lm4Commit()}
function lm4Finish(g,p,pts,note,how=''){if(g.phase!=='play')return;g.phase='reveal';g.faceStage='';g.how=how;g.winner=p;g.earned=pts;g.note=note;g.rev++;if(p>=0)g.score[p]+=pts;lm4Commit()}
function lm4Schedule(){lm4Stop();let g=LM4;if(!lm4Active(g)||g.phase!=='play')return;lm4Paint(g);LM4_TICK=setInterval(()=>{if(!lm4Active(g)||LM4!==g){lm4Stop();return}if(!lm4Paint(g)&&(!g.online||OL.host))lm4Timeout(g)},150);
 if(g.ai&&(g.id!=='qaloo'||g.faceStage==='buzz'||g.turn===1)){if(!g.aiDue)g.aiDue=Date.now()+(g.id==='qaloo'&&g.faceStage==='buzz'?[2400,1500,700][g.level]+Math.random()*900:g.id==='qaloo'&&g.faceStage==='choose'?900:[8500,5500,3200][g.level]+Math.random()*2200);let delay=Math.max(50,g.aiDue-Date.now());LM4_AI=setTimeout(()=>{if(LM4!==g||!lm4Active(g)||g.phase!=='play')return;if(g.id==='qaloo'&&g.faceStage==='buzz'){lm4Action(g,1,'buzz','');return}if(g.id==='qaloo'&&g.faceStage==='choose'){lm4Action(g,1,'play','');return}let q=lm4Q(g),correct=Math.random()<[.42,.67,.87][g.level],v='تخمين غير صحيح';if(correct){if(g.id==='qaloo'){let opts=q.answers.filter((_,i)=>!g.opened.includes(i));v=opts[Math.floor(Math.random()*opts.length)]?.text||'غير معروف'}else v=q.answers[0]}lm4Action(g,1,'guess',v)},delay)}
}
addEventListener('hashchange',()=>{if(LM4&&!lm4Active(LM4))lm4Stop()});
