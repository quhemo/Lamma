/* Lamma four-game stage: everything the player sees and touches in كملها, اكشفها and وش قالوا؟.
   A round is drawn once and then patched, so the keyboard, focus and running motion survive every guess.
   Rules, scores and the network live in lamma-four.js; this file only reads the state and sends the player's action. */
let LM4_VIEW={key:''},LM4_HOST_T=0;
const lm4Still=()=>document.hidden||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const lm4Move=(el,frames,ms,easing='cubic-bezier(.2,.9,.25,1)',more={})=>!el||!el.animate||lm4Still()?null:el.animate(frames,{duration:ms,easing,...more});
const lm4Buzz=p=>{try{if(!lm4Still())navigator.vibrate?.(p)}catch(e){}};
const lm4Total=g=>g.id==='ikshifha'?30:g.id==='qaloo'?(g.faceStage==='choose'?10:15):25;
const lm4Won=g=>g.winner>=0&&g.earned>0;
const lm4Times=g=>g.i===g.deck.length-1?2:1;
const lm4Can=g=>g.id!=='qaloo'||!g.online&&!g.ai||lm4Mine(g)===g.turn;
const lm4ActiveTeam=g=>g.id==='qaloo'?(g.faceStage==='buzz'?-1:g.turn):lm4Mine(g);
const lm4ControlKey=g=>[lm4Can(g),g.turn,g.faceStage||'',g.faceTries||0].join('|');
function lm4FaceControls(g,q){
 if(!g.faceStage||g.phase!=='play')return '';
 if(g.faceStage==='buzz'){
  const ps=!g.online&&!g.ai?[0,1]:[lm4Mine(g)];
  return '<div class="lm4-duel" role="group" aria-label="مواجهة الجرس"><p>مين أسرع؟ اضغط الجرس قبل الخصم!</p><div class="lm4-bells">'+ps.map(p=>'<button type="button" class="dh-bell lm4-bell" style="--team:'+COL[p%5]+';--dark:#1b362c" onclick="lm4FacePress('+p+')"><span aria-hidden="true">🔔</span><b>'+esc(g.names[p])+'</b><small>اضغط الجرس</small></button>').join('')+'</div></div>';
 }
 if(g.faceStage==='choose')return '<div class="lm4-duel"><p>'+esc(g.names[g.turn])+' فاز بالمواجهة.</p>'+(lm4Can(g)?'<div class="lm4-bells"><button type="button" class="big" onclick="lm4Send(\'play\')">نكمل الجولة</button><button type="button" class="big x" onclick="lm4Send(\'pass\')">نمرّرها</button></div>':'<p class="msg">بانتظار اختيار الفريق…</p>')+'</div>';
 return '<div class="lm4-duel"><p>'+esc(g.faceStage==='first'?'الإجابة الأولى لـ '+g.names[g.turn]:'فرصة '+g.names[g.turn]+' يجيب أعلى')+'</p>'+lm4Controls(g,q)+'</div>';
}
const lm4Gaps=q=>Math.max(1,(q.prompt.match(/…/g)||[]).length);
/* Two blanks: the last word fills the second one unless the entry says otherwise. */
const lm4Pieces=q=>{if(lm4Gaps(q)<2)return [q.answers[0]];if(q.fill)return q.fill;const w=q.answers[0].split(' ');return [w.slice(0,-1).join(' '),w.at(-1)]};
const lm4Knots=q=>'<span class="lm4-knots" aria-hidden="true">'+'<i></i>'.repeat(q.points/100)+'</span>';

const LM4_SAY={
 kamilha:{easy:'هذي على لسان جدتي كل يوم.',medium:'أول المثل طار، من يرجّعه؟',hard:'فراغين! كل واحد له خانته.',meaning:'اكتب المثل كامل، مو معناه.',trap:'فيه كلمة دخيلة، بدّلها بس.'},
 ikshifha:{flags:'ركّز على الألوان وترتيبها.',brands:'شعار تشوفه كثير…',clubs:'دقّق في شكل الشعار.',people:'وجه معروف، لا تستعجل.'},
 qaloo:{play:'فكّر باللي يقوله أغلب الناس.',steal:'الرصيد كله على إجابة وحدة!',hit:'موجودة على اللوحة!'},
 wrong:['قريبة؟ لا والله بعيدة.','مو هي، خذ نفس.','المجلس ساكت… مو هي.'],late:'باقي خمس ثواني!',type:'أسمعك، كمّل…'
};
const lm4Line=(g,q)=>g.id==='kamilha'?LM4_SAY.kamilha[q.kind]:g.id==='ikshifha'?LM4_SAY.ikshifha[q.category]:g.faceStage==='buzz'?'استعدوا للجرس!':g.faceStage==='choose'?'اختاروا تكملون أو تمررون!':g.faceStage?'نبغى الإجابة الأعلى!':g.steal?LM4_SAY.qaloo.steal:LM4_SAY.qaloo.play;
/* Misnad sits beside the answer box, listens while you type and reacts to the real verdict. */
function lm4Host(mood,line,ms=1500){
 const box=$('#lm4-host');if(!box)return;const face=box.querySelector('.ms-wrap'),say=$('#lm4-say');clearTimeout(LM4_HOST_T);
 if(face&&face.dataset.mood!==mood)face.dataset.mood=mood;
 if(line&&say&&say.textContent!==line){say.textContent=line;lm4Move(say,[{transform:'scale(.94)',opacity:.4},{transform:'none',opacity:1}],200)}
 if(ms)LM4_HOST_T=setTimeout(()=>{if(face&&face.isConnected)face.dataset.mood='idle'},ms);
}

/* ---------- Input ---------- */
function lm4Select(p){if(LM4?.online||LM4?.ai||LM4?.id==='qaloo')return;LM4.selected=p;lm4Draw();lm4Paint(LM4);$('#lm4-answer')?.focus()}
const lm4Fields=()=>[...document.querySelectorAll('[data-lm4-in]')];
function lm4Input(e){
 e?.preventDefault();const g=LM4,els=lm4Fields();if(!g||!els.length||lm4Now(g)<g.cool[lm4Mine(g)])return;
 const empty=els.find(x=>!x.value.trim());if(empty){empty.focus();return}
 const v=els.map(x=>x.value.trim()).join(' ');els.forEach(x=>{x.value=''});lm4Send('guess',v);
 if(g.online&&!OL.host)app.querySelectorAll('.lm4-gap').forEach(x=>x.classList.add('is-sent')); // the host decides; never show a verdict early
 else if(LM4===g&&g.phase==='play')lm4Snap();
 if(els[0].isConnected)els[0].focus({preventScroll:true});
}
/* What the player types is woven straight into the blank. */
function lm4Mirror(){
 const g=LM4;if(!g||g.phase!=='play')return;const els=lm4Fields();
 if(g.id==='kamilha')els.forEach((el,i)=>{const gap=app.querySelector('[data-gap="'+i+'"]');if(!gap)return;const t=el.value.trim();gap.classList.remove('is-sent');if(gap.textContent!==t)gap.textContent=t;gap.classList.toggle('is-typed',!!t)});
 if(els.some(e=>e.value.trim())&&app.querySelector('#lm4-host .ms-wrap')?.dataset.mood==='idle')lm4Host('think',LM4_SAY.type,1300);
}
/* A wrong word snaps in two and falls out of the blank. */
function lm4Snap(){
 app.querySelectorAll('.lm4-gap').forEach(gap=>{
  const t=gap.textContent;gap.textContent='';gap.classList.remove('is-typed','is-sent');if(!t||lm4Still())return;
  const bit=document.createElement('span');bit.className='lm4-bit';bit.setAttribute('aria-hidden','true');bit.innerHTML='<i>'+esc(t)+'</i><i>'+esc(t)+'</i>';gap.append(bit);setTimeout(()=>bit.remove(),620);
 });
}

/* ---------- Markup ---------- */
function lm4Score(g){
 const pick=!g.online&&!g.ai&&g.id!=='qaloo'&&g.phase==='play',on=g.phase==='play'?(lm4ActiveTeam(g)):g.phase==='reveal'&&lm4Won(g)?g.winner:-1,tag=pick?'button':'div';
 return '<div class="sb lm4-sb">'+g.names.map((n,i)=>'<'+tag+(pick?' type="button" aria-pressed="'+(on===i)+'" onclick="lm4Select('+i+')"':'')+' class="tm'+(on===i?' on':'')+'" style="--c:'+COL[i%5]+'"><span>'+esc(n)+'</span><b>'+num(g.score[i])+'</b></'+tag+'>').join('')+'</div>';
}
function lm4Prompt(q,g){
 const reveal=g.phase==='reveal',parts=reveal?lm4Pieces(q):[],cls='lm4-gap'+(reveal?lm4Won(g)?' is-right':' is-missed':'');
 const gap=(i,wide)=>'<span class="'+cls+(wide?' is-wide':'')+'" data-gap="'+i+'">'+(reveal?esc(parts[i]):'')+'</span>';
 if(q.kind==='meaning')return '<h2 class="lm4-saying is-riddle">'+esc(q.prompt)+'</h2><p class="lm4-weft">'+gap(0,true)+'</p>';
 if(q.kind==='trap'){const [a,bad,z]=q.prompt.replace(/^بدّل الكلمة الغلط:\s*/,'').split(/[«»]/);return '<h2 class="lm4-saying">'+esc(a)+'<span class="lm4-swap"><s>'+esc(bad)+'</s>'+gap(0)+'</span>'+esc(z||'')+'</h2>'}
 let i=0;return '<h2 class="lm4-saying">'+q.prompt.split('…').map(esc).reduce((a,b)=>a+gap(i++)+b)+'</h2>';
}
/* The rug that hides the picture is one weave: every piece shows its own part and leaves through the nearest edge. */
function lm4Tiles(open){
 return Array.from({length:12},(_,i)=>{const c=i%4,r=Math.floor(i/4),side=c<2?-1:1;return '<span aria-hidden="true" data-lm4-tile="'+i+'" class="'+(open.includes(i)?'open':'')+'" style="--x:'+(c/3*100).toFixed(1)+'%;--y:'+r*50+'%;--dx:'+side*(r===1?125:70)+'%;--dy:'+(r-1)*125+'%;--r:'+side*(9+(i*5)%11)+'deg"></span>'}).join('');
}
const lm4Face=(g,a)=>'<em>'+esc(a.text)+'</em><b>'+num(a.points*lm4Times(g))+'</b>';
/* An unopened card carries no answer text at all, so nothing leaks to the page source or a screen reader. */
const lm4Slot=(g,q,i,open)=>'<li class="lm4-slot'+(open?' open':'')+(g.opened.includes(i)?'':' is-late')+'" data-slot="'+i+'"><div class="lm4-flip"><span class="lm4-front"><i><u>'+num(i+1)+'</u></i></span><span class="lm4-back">'+(open?lm4Face(g,q.answers[i]):'')+'</span></div></li>';
const lm4Strikes=g=>[0,1,2].map(i=>'<i class="'+(i<g.strikes?'hit':'')+'">✕</i>').join('');
const lm4TurnText=g=>g.faceStage==='buzz'?'مواجهة الجرس':g.faceStage==='choose'?'الاختيار لـ '+g.names[g.turn]:g.faceStage?'المواجهة · '+g.names[g.turn]:(g.steal?'فرصة السرقة لـ ':'الدور على ')+g.names[g.turn];
const lm4Ladder=n=>Array.from({length:11},(_,i)=>'<i class="'+(i>=12-n?'off':'')+'"></i>').join('');
function lm4Board(g,q){
 const reveal=g.phase==='reveal';
 if(g.id==='kamilha')return '<div class="lm4-tag"><span>'+LM4_KINDS[q.kind]+'</span>'+lm4Knots(q)+'<b class="lm4-src">'+num(q.points)+'</b></div>'+lm4Prompt(q,g);
 if(g.id==='ikshifha'){
  const n=reveal?LM4_VIEW.shown||12:lm4Shown(g),open=reveal&&lm4Still()?g.tile:g.tile.slice(0,n);
  return '<div class="lm4-tag"><span>'+LM4_CATS[q.category]+'</span><span class="lm4-ladder" aria-hidden="true">'+lm4Ladder(n)+'</span><b class="lm4-src" id="lm4-value">'+num(reveal?g.earned:lm4Pts(g))+'</b></div><h2>'+(reveal?esc(q.name):{people:'مين في الصورة؟',flags:'علم أي دولة؟'}[q.category]||'وش هالشعار؟')+'</h2><div class="lm4-picture"><img draggable="false" alt="'+(reveal?esc(q.name):'صورة التحدي تنكشف بالتدريج')+'" src="'+esc(q.image)+'"><div class="lm4-tiles">'+lm4Tiles(open)+'</div></div>';
 }
 return '<h2>'+esc(q.prompt)+'</h2>'+(!reveal?'<div id="lm4-face-controls" data-k="'+lm4ControlKey(g)+'">'+lm4FaceControls(g,q)+'</div>':'')+'<div class="lm4-pot"><small>رصيد الجولة'+(lm4Times(g)>1?' · دبل':'')+'</small><b class="lm4-src" id="lm4-pot">'+num(g.pot)+'</b><span id="lm4-strikes" role="img" aria-label="الأخطاء '+num(g.strikes)+' من ٣">'+lm4Strikes(g)+'</span></div><ol class="lm4-board">'+q.answers.map((_,i)=>lm4Slot(g,q,i,(LM4_VIEW.opened||g.opened).includes(i)||reveal&&lm4Still())).join('')+'</ol>'+(reveal?'':'<p class="lm4-turn" id="lm4-turn">'+esc(lm4TurnText(g))+'</p>');
}
function lm4Controls(g,q){
 const can=lm4Can(g),control=!g.online||OL.host,two=g.id==='kamilha'&&lm4Gaps(q)>1;
 const field=(i,label)=>'<input '+(i?'':'id="lm4-answer" ')+'data-lm4-in="'+i+'" maxlength="'+(two?48:100)+'" placeholder="'+label+'" aria-label="'+label+'" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="'+(two&&!i?'next':'done')+'" oninput="lm4Mirror()">';
 const one=g.id==='kamilha'?{meaning:'اكتب المثل كامل',trap:'الكلمة الصحيحة'}[q.kind]||'كمّل الفراغ':'اكتب إجابتك';
 return (can?'<form class="gs lm4-form'+(two?' is-two':'')+'" onsubmit="lm4Input(event)">'+(two?field(0,'الفراغ الأول')+field(1,'الفراغ الثاني'):field(0,one))+'<button class="n" id="lm4-submit" type="submit">تأكيد</button></form>':'<p class="msg">بانتظار '+esc(g.names[g.turn])+'…</p>')+
  ((g.id==='qaloo'?can:control)?'<button type="button" class="big x" onclick="lm4Send(\'pass\')">'+(g.id==='qaloo'?'تخطي المحاولة':'تخطي السؤال')+'</button>':'');
}

/* ---------- Drawing ---------- */
const lm4Seen=g=>({opened:g.opened.slice(),strikes:g.strikes,miss:(g.miss||[]).slice(),steal:g.steal,faceStage:g.faceStage,shown:g.id==='ikshifha'?lm4Shown(g):0,late:false});
const lm4ViewKey=(g,phase=g.phase)=>[g.id,g.mid,g.i,phase].join('|');
function lm4Draw(){
 const g=LM4;if(!lm4Active(g))return;const key=lm4ViewKey(g),panel=$('#lm4-panel');
 if(!g.online&&!g.ai&&g.id==='qaloo')g.selected=g.turn;
 if(LM4_VIEW.key===key&&(g.phase==='end'?app.querySelector('.win'):panel?.dataset.key===key)){if(g.phase==='play')lm4Patch(g);return} // a repeated snapshot never replays an ending
 const q=lm4Q(g),mode=g.ai?'ai':g.online?'online':'local',control=!g.online||OL.host,face=mood=>window.Misnad?Misnad.markup(mood,mode):'';
 clearTimeout(LM4_HOST_T);scr(g.id+'-'+g.phase+(g.phase==='end'?'':'-'+g.i));
 if(g.phase==='end'){
  LM4_VIEW={key};const max=Math.max(...g.score),w=g.names.filter((_,i)=>g.score[i]===max);
  app.innerHTML=ng2Banner(g)+'<h1>انتهت اللعبة</h1>'+lm4Score(g)+'<div class="win">'+(g.ai?aiEndTxt(g.score[0],g.score[1]):w.length>1?'🤝 تعادل بين '+w.map(esc).join(' و '):'🏆 فاز '+esc(w[0]))+'</div>'+(control?'<button class="big" onclick="lm4Send(\'restart\')">العب مرة ثانية</button>':'<p class="msg">بانتظار المضيف</p>')+(g.online?'<button class="big x" onclick="olLeave()">خروج</button>':'<button class="big x" onclick="location.hash=\'\'">كل الألعاب</button>');
  if(g.online)olRec(g.names,g.score,w);return;
 }
 const reveal=g.phase==='reveal';
 // An ending starts from what was already on the table; joining in the middle of one shows it finished.
 LM4_VIEW=reveal?LM4_VIEW.key===lm4ViewKey(g,'play')?{...LM4_VIEW,key}:{key,shown:12,opened:lm4Q(g).answers.map((_,i)=>i)}:{key,...lm4Seen(g)};
 const top='<div id="lm4-ban">'+ng2Banner(g)+'</div>'+lm4Score(g)+'<p class="lm4-round"><b>'+LM4_META[g.id].name+'</b><span>الجولة '+num(g.i+1)+' من '+num(g.deck.length)+'</span></p>'+
  '<section class="lm4-panel is-'+g.id+(g.id==='kamilha'?' k-'+q.kind:'')+(reveal?' is-reveal':g.steal?' is-steal':'')+'" id="lm4-panel" data-key="'+esc(key)+'">'+(reveal?'':'<div class="lm4-time"><b id="lm4-clock"></b><span class="lm4-fuse" aria-hidden="true"><i id="lm4-fuse"></i></span></div>')+lm4Board(g,q)+'</section>';
 if(reveal){
  const won=lm4Won(g),rival=won&&(g.ai?g.winner===1:g.online&&g.winner!==OL.me);
  app.innerHTML=top+'<section class="lm4-verdict'+(won?' is-won':'')+'" role="status"><div class="lm4-face" aria-hidden="true">'+face(won?rival?'idle':'happy':'sad')+'</div><div><h2>'+esc(g.note)+'</h2>'+(won?'<p>'+esc(g.names[g.winner])+' <strong>+'+num(g.earned)+'</strong></p>':'<p>بدون نقاط هالجولة</p>')+'</div></section>'+(control?'<button class="big" onclick="lm4Send(\'next\')">'+(g.i+1===g.deck.length?'النتيجة النهائية':'الجولة التالية')+'</button>':'<p class="msg">بانتظار المضيف</p>');
  lm4Ending(g,q);return;
 }
 app.innerHTML=top+'<div class="lm4-host" id="lm4-host"><div class="lm4-face" aria-hidden="true">'+face(g.steal?'think':'idle')+'</div><p id="lm4-say">'+lm4Line(g,q)+'</p></div><p id="lm4-feedback" role="status">'+esc(g.note||(!g.online&&!g.ai&&g.id!=='qaloo'?'اضغط اسم فريقك فوق، ثم جاوب':''))+'</p><div id="lm4-controls" data-k="'+lm4ControlKey(g)+'">'+(g.id==='qaloo'&&g.faceStage?'':lm4Controls(g,q))+'</div>';
 const next=g.id==='ikshifha'&&LM4_REVEAL[g.deck[g.i+1]];if(next&&typeof Image==='function')new Image().src=next.image;
}
/* Compares the drawn round with the new state: works the same for the host, a guest and the AI's move. */
function lm4Patch(g){
 const was=LM4_VIEW,q=lm4Q(g),panel=$('#lm4-panel'),mine=lm4Mine(g),active=lm4ActiveTeam(g),rows=app.querySelectorAll('.lm4-sb>.tm');
 rows.forEach((e,i)=>{e.classList.toggle('on',i===active);if(e.hasAttribute('aria-pressed'))e.setAttribute('aria-pressed',String(i===active))});
 const ban=$('#lm4-ban'),html=g.online?ng2Banner(g):'';if(ban&&g.online&&ban.dataset.html!==html){ban.dataset.html=html;ban.innerHTML=html}
 const fb=$('#lm4-feedback');if(fb&&g.note&&fb.textContent!==g.note)fb.textContent=g.note;
 const missed=(g.miss||[]).findIndex((v,i)=>v>(was.miss?.[i]||0));
 if(missed>=0){
  fb?.classList.add('is-wrong');lm4Host('sad',LM4_SAY.wrong[(g.miss[missed]+missed)%3]);
  lm4Move(rows[missed],[{transform:'none'},{transform:'translateX(-6px)'},{transform:'translateX(5px)'},{transform:'none'}],260,'ease-out');
  if(missed===mine){lm4Buzz(35);if(g.online&&!OL.host)lm4Snap()}
 }
 if(g.id==='qaloo'){
  const box=$('#lm4-controls'),faceBox=$('#lm4-face-controls'),ck=lm4ControlKey(g),shared=!g.online&&!g.ai;
  if(faceBox&&faceBox.dataset.k!==ck){faceBox.dataset.k=ck;faceBox.innerHTML=lm4FaceControls(g,q)}
  if(box&&box.dataset.k!==ck){box.dataset.k=ck;if(g.faceStage||was.faceStage||!shared)box.innerHTML=g.faceStage?'':lm4Controls(g,q)}
  if(was.faceStage==='buzz'&&g.faceStage==='first'){lm4Buzz([25,40,25]);if(typeof lmSfxPlay==='function')lmSfxPlay('bell');lm4Host('think',lm4Line(g,q),0)}
  if(was.faceStage!==g.faceStage&&!(was.faceStage==='buzz'&&g.faceStage==='first'))lm4Host('idle',lm4Line(g,q),0);
  const turn=$('#lm4-turn');if(turn)turn.textContent=lm4TurnText(g);
  g.opened.filter(i=>!was.opened?.includes(i)).forEach(i=>{lm4Flip(g,q,i,0);lm4Host('happy',LM4_SAY.qaloo.hit);lm4Buzz(18)});
  const pot=$('#lm4-pot');if(pot&&pot.textContent!==num(g.pot)){pot.textContent=num(g.pot);lm4Move(pot,[{transform:'scale(1)'},{transform:'scale(1.32)'},{transform:'scale(1)'}],340,'cubic-bezier(.2,1.4,.4,1)',{delay:260})}
  if(g.strikes>(was.strikes||0)){
   const s=$('#lm4-strikes');if(s){s.innerHTML=lm4Strikes(g);s.setAttribute('aria-label','الأخطاء '+num(g.strikes)+' من ٣')}
   lm4Stamp(panel,g.strikes,g.tried?.t);if(!g.steal)lm4Host('sad',LM4_SAY.wrong[g.strikes%3]);
  }
  if(g.steal&&!was.steal){panel.classList.add('is-steal');lm4Host('think',LM4_SAY.qaloo.steal,0)}
 }
 LM4_VIEW={key:was.key,...lm4Seen(g),shown:was.shown,late:was.late};
}

/* ---------- Moments ---------- */
function lm4Flip(g,q,i,delay){
 const slot=app.querySelector('[data-slot="'+i+'"]');if(!slot||slot.classList.contains('open'))return;
 slot.classList.toggle('is-late',!g.opened.includes(i));slot.querySelector('.lm4-back').innerHTML=lm4Face(g,q.answers[i]);
 slot.style.setProperty('--wait',delay+'ms');slot.classList.add('open');
}
/* Big crosses land on the board, then lift. Never blocks input. */
function lm4Stamp(panel,n,text){
 if(!panel)return;panel.querySelector('.lm4-stamp')?.remove();lm4Buzz([30,40,30]);
 const box=document.createElement('div');box.className='lm4-stamp';box.setAttribute('aria-hidden','true');box.innerHTML='<div>'+'<i>✕</i>'.repeat(n)+'</div>'+(text?'<small>«'+esc(String(text))+'»</small>':'');
 panel.append(box);lm4Move(panel,[{transform:'none'},{transform:'translate(-7px,2px)'},{transform:'translate(6px,-2px)'},{transform:'translate(-3px,1px)'},{transform:'none'}],300,'ease-out');
 setTimeout(()=>box.remove(),1050);
}
/* Clock, fuse, falling value and the next loose tile. Writes to the DOM only when something really changed. */
function lm4Paint(g){
 const now=lm4Now(g),ms=Math.max(0,g.deadline-now),left=Math.ceil(ms/1000),clock=$('#lm4-clock'),text=num(left)+' ث';
 if(clock&&clock.textContent!==text){clock.textContent=text;$('#lm4-panel')?.classList.toggle('is-urgent',left<=5)}
 const fuse=$('#lm4-fuse');if(fuse)fuse.style.transform='scaleX('+Math.min(1,ms/1000/lm4Total(g)).toFixed(3)+')';
 if(left<=5&&left>0&&!LM4_VIEW.late){LM4_VIEW.late=true;lm4Host('think',LM4_SAY.late,0)}
 else if(left>5&&LM4_VIEW.late){LM4_VIEW.late=false;if(!g.steal)lm4Host('idle',lm4Line(g,lm4Q(g)),0)}
 if(g.id==='ikshifha'){
  const n=lm4Shown(g,now),soon=lm4Shown(g,now+650)>n?g.tile[n]:-1;
  app.querySelectorAll('[data-lm4-tile]').forEach(e=>{const i=+e.dataset.lm4Tile,open=g.tile.indexOf(i)<n;if(e.classList.contains('open')!==open)e.classList.toggle('open',open);if(e.classList.contains('loose')!==(i===soon))e.classList.toggle('loose',i===soon)});
  const value=$('#lm4-value'),pts=num(lm4Pts(g,now));
  if(value&&value.textContent!==pts){value.textContent=pts;app.querySelectorAll('.lm4-ladder i').forEach((e,i)=>e.classList.toggle('off',i>=12-n));lm4Move(value,[{transform:'translateY(-7px)',opacity:.3},{transform:'none',opacity:1}],220)}
  LM4_VIEW.shown=n;
 }
 app.querySelectorAll('.lm4-bell').forEach(b=>{b.disabled=!left});
 const b=$('#lm4-submit');if(b){const busy=now<g.cool[lm4Mine(g)],off=busy||!left,label=busy?'مقفول':'تأكيد';if(b.disabled!==off)b.disabled=off;if(b.textContent!==label){b.textContent=label;if(!busy)$('#lm4-feedback')?.classList.remove('is-wrong')}}
 if(g.id!=='qaloo')app.querySelectorAll('.lm4-sb>.tm').forEach((e,i)=>{const lock=now<g.cool[i];if(e.classList.contains('is-locked')!==lock)e.classList.toggle('is-locked',lock)});
 return left;
}
/* Round ending: open what is left, then hand the points to the team that earned them. */
function lm4Ending(g,q){
 const panel=$('#lm4-panel');
 requestAnimationFrame(()=>{
  if(!panel?.isConnected)return;
  if(g.id==='ikshifha')g.tile.forEach((t,k)=>{const e=panel.querySelector('[data-lm4-tile="'+t+'"]');if(e&&!e.classList.contains('open')){e.style.setProperty('--wait',Math.max(0,k-(LM4_VIEW.shown||0))*45+'ms');e.classList.add('open')}});
  if(g.id==='qaloo'){let k=0;g.opened.forEach(i=>lm4Flip(g,q,i,0));q.answers.forEach((_,i)=>{if(!g.opened.includes(i))lm4Flip(g,q,i,260+k++*120)});if(g.how==='held')lm4Stamp(panel,1,g.tried?.t)}
  if(lm4Won(g)){lm4Buzz([18,40,18]);lm4Coins(panel.querySelector('.lm4-src'),app.querySelectorAll('.lm4-sb>.tm')[g.winner])}
 });
}
/* Real points travel from the board to the winner's card. */
function lm4Coins(from,to){
 if(!from||!to||lm4Still()||!document.body.animate)return;const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();if(!a.width||!b.width)return;
 const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
 for(let i=0;i<5;i++){
  const c=document.createElement('i'),bend=(i-2)*26;c.className='lm4-coin';c.setAttribute('aria-hidden','true');c.style.left=a.left+a.width/2-9+'px';c.style.top=a.top+a.height/2-9+'px';document.body.append(c);
  c.animate([{transform:'rotate(45deg) scale(.4)',opacity:0},{transform:`translate(${dx*.35+bend}px,${dy*.35+Math.abs(bend)*.3}px) rotate(135deg) scale(1.1)`,opacity:1,offset:.4},{transform:`translate(${dx}px,${dy}px) rotate(225deg) scale(.5)`,opacity:.9}],{duration:560,delay:120+i*55,easing:'cubic-bezier(.4,0,.3,1)',fill:'both'});
  setTimeout(()=>c.remove(),760+i*55);
 }
}
