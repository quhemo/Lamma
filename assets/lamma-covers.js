/* Lamma cover scenes: original hand-written SVG, one tabletop scene per game mechanic.
   Pure markup, no game state. index.html merges LM_COVERS into ART and keeps its old art as fallback.
   Animated groups (class k-*) never carry a transform attribute, so CSS can move them safely. */
(()=>{'use strict';
const INK='#16301f',CREAM='#fff6df',GOLD='#f1c44f',GOLD_D='#a9781f',LAV='#c4b2ee',LAV_D='#7d66bd',GREEN='#2f9a68',CORAL='#e8786d',CORAL_D='#a8453d',BLUE='#7fc4de';
const FONT='font-family="IBM Plex Sans Arabic,Tahoma,sans-serif" font-weight="700" text-anchor="middle"';
const scene=body=>`<svg viewBox="0 0 200 96" aria-hidden="true" focusable="false">${body}</svg>`;
const shade=(cx,cy,rx,ry=5)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${INK}" opacity=".2"/>`;
const text=(x,y,size,fill,value)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${FONT}>${value}</text>`;
/* A solid game piece: a darker side below, a face, and one lit top edge. */
const block=(x,y,w,h,face,side,r=6,depth=5)=>`<rect x="${x}" y="${y+depth}" width="${w}" height="${h}" rx="${r}" fill="${side}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${face}"/><path d="M${x+r} ${y+1.8}h${w-2*r}" stroke="#fff" stroke-opacity=".5" stroke-width="1.8" stroke-linecap="round"/>`;
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');

/* Top 10: ranked planks; the hidden answers flip open in order. */
const plank=(x,y,w,rank,open)=>block(x,y,w,22,open?GREEN:'#224a37','#0d2118',6,4)
 +`<rect x="${x+w-27}" y="${y+3}" width="23" height="16" rx="4" fill="${open?GOLD:LAV}"/>`+text(x+w-15.5,y+16,13,INK,rank)
 +(open?`<path d="M${x+14} ${y+11}h${w-54}" stroke="${CREAM}" stroke-width="5" stroke-linecap="round"/>`
  :`<g class="k-flip"><rect x="${x+10}" y="${y+5}" width="${w-46}" height="12" rx="4" fill="#0f2a1e"/>${text(x+10+(w-46)/2,y+16,11,LAV,'؟ ؟ ؟')}</g>`);
const top10=scene(shade(100,91,84)+`<g class="k-rise">${plank(46,6,108,'١',true)}</g>`+plank(30,34,140,'٢',false)+plank(14,62,172,'٣',false));

/* Q&A: the category board, with one card leaving its slot. */
const qa=scene(shade(100,91,88)+block(10,14,180,68,'#1b4030','#0c2118',9,6)
 +range(8,i=>{const x=17+(i%4)*43,y=21+Math.floor(i/4)*29,v=i<4?'٢٠٠':'٤٠٠';
  return i===5?`<rect x="${x}" y="${y}" width="37" height="24" rx="5" fill="#0b2017"/>`:`<rect x="${x}" y="${y}" width="37" height="24" rx="5" fill="${i<4?LAV_D:'#2c5a44'}"/>`+text(x+18.5,y+17,13,CREAM,v)})
 +`<g class="k-pick"><g transform="rotate(-9 79 48)">${block(56,30,50,34,GOLD,GOLD_D,7,5)}${text(81,53,18,INK,'٦٠٠')}</g></g>`);

/* Auction: a gavel over its sounding block, and the raised bid. */
const au=scene(shade(66,90,56)+shade(158,91,24,4)
 +`<g class="k-bid"><path d="M158 52v38" stroke="#7a5320" stroke-width="7" stroke-linecap="round"/><circle cx="158" cy="35" r="26" fill="${LAV_D}"/><circle cx="158" cy="32" r="26" fill="${LAV}"/><circle cx="158" cy="32" r="20.5" fill="none" stroke="${CREAM}" stroke-width="1.8" stroke-dasharray="4 3"/>${text(158,42,28,INK,'٨')}</g>`
 +block(20,74,70,10,'#8a5a2b','#553315',5,5)
 +`<g class="k-gavel"><g transform="rotate(18 54 30)"><rect x="70" y="25.5" width="56" height="9" rx="4.5" fill="#c98b45"/><path d="M76 28h44" stroke="#fff" stroke-opacity=".45" stroke-width="1.8" stroke-linecap="round"/><rect x="36" y="7" width="36" height="46" rx="7" fill="#6e431c"/><rect x="36" y="7" width="30" height="46" rx="7" fill="#a96c33"/><rect x="34" y="13" width="40" height="6" rx="3" fill="${GOLD}"/><rect x="34" y="41" width="40" height="6" rx="3" fill="${GOLD}"/></g></g>`
 +`<path class="k-hit" d="M12 66 4 60M17 58l-5-9M98 66l9-5" stroke="${CREAM}" stroke-width="3.5" stroke-linecap="round" opacity="0"/>`);

/* Closest number: team pins settle on a ruler around the true value. */
const pin=(x,fill,side,cls)=>`<g class="${cls}"><path d="M${x} 62C${x-6} 50 ${x-13} 44 ${x-13} 33a13 13 0 0 1 26 0c0 11-7 17-13 29Z" fill="${side}"/><path d="M${x-1.5} 59C${x-7} 49 ${x-13} 43 ${x-13} 33a13 13 0 0 1 24 0c0 11-6 16-12.500 26Z" fill="${fill}"/><circle cx="${x-1}" cy="33" r="5.500" fill="${CREAM}"/></g>`;
const nr=scene(shade(100,92,90)+block(8,62,184,22,'#f7e3b4','#a9803a',5,5)
 +range(21,i=>`<path d="M${16+i*8.4} 63.500v${i%5?6:12}" stroke="${INK}" stroke-width="${i%5?1.5:2.500}"/>`)
 +`<path d="M116 22v41" stroke="${INK}" stroke-width="2.500" stroke-dasharray="4 4"/><path d="m116 3 4.300 8.700 9.600 1.400-7 6.700 1.700 9.500-8.600-4.500-8.600 4.500 1.700-9.500-7-6.700 9.600-1.400Z" fill="${CREAM}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
 +pin(40,CORAL,CORAL_D,'k-pin k-pin1')+pin(166,BLUE,'#38788f','k-pin k-pin2')+pin(94,LAV,LAV_D,'k-pin k-pin3'));

/* Out of the loop: four share the secret, one sits outside it. */
const guest=(x,y,fill,look)=>`<path d="M${x-15} ${y+31}c0-17 6-24 15-24s15 7 15 24Z" fill="${fill}"/><circle cx="${x}" cy="${y}" r="12" fill="${fill}"/><circle cx="${x-4+look}" cy="${y}" r="2.300" fill="${CREAM}"/><circle cx="${x+4+look}" cy="${y}" r="2.300" fill="${CREAM}"/>`;
const bs=scene(shade(128,90,66)+shade(27,90,21,4)
 +`<g class="k-whisper"><path d="M100 3h56a8 8 0 0 1 8 8v13a8 8 0 0 1-8 8h-20l-8 8-8-8h-20a8 8 0 0 1-8-8V11a8 8 0 0 1 8-8Z" fill="${CREAM}" stroke="${INK}" stroke-width="2"/><path d="m104 17.500 6-6 6 6-6 6Zm18 0 6-6 6 6-6 6Zm18 0 6-6 6 6-6 6Z" fill="${CORAL}"/></g>`
 +guest(84,57,'#234f3b',2)+guest(172,57,'#234f3b',-2)+guest(113,58,INK,1)+guest(143,58,INK,-1)
 +`<path d="M55 38v50" stroke="${INK}" stroke-width="2.500" stroke-dasharray="4 5" stroke-linecap="round"/><g class="k-out">${guest(27,57,LAV_D,3)}${text(27,37,24,INK,'؟')}</g>`);

/* Who am I: a covered portrait and clue cards, searched by a lens. */
const wh=scene(shade(100,91,86)
 +`<g transform="rotate(-5 66 46)">${block(28,8,76,74,CREAM,'#9d8a5e',7,5)}<rect x="35" y="15" width="62" height="60" rx="4" fill="#2a6079"/><path d="M41 75c0-19 10-27 25-27s25 8 25 27Z" fill="${INK}"/><circle cx="66" cy="37" r="14" fill="${INK}"/>${text(66,45,22,GOLD,'؟')}</g>`
 +range(3,i=>`<g class="k-clue k-clue${i+1}">${block(122+i*6,16+i*23,60-i*6,17,[GOLD,LAV,CREAM][i],[GOLD_D,LAV_D,'#9d8a5e'][i],5,4)}<path d="M${130+i*6} ${24.500+i*23}h${32-i*6}" stroke="${INK}" stroke-width="3.500" stroke-linecap="round" opacity=".6"/></g>`)
 +`<g class="k-lens"><path d="m107 67 14 17" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="m109 69 11 13.500" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/><circle cx="96" cy="54" r="17" fill="#e4f7ff" fill-opacity=".5" stroke="${INK}" stroke-width="5"/><path d="M86 51a11 11 0 0 1 8-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`);

/* Scrambled letters: tiles hop on a wooden rack. */
const tile=(x,y,rot,fill,side,char,cls)=>`<g class="${cls}"><g transform="rotate(${rot} ${x+16} ${y+18})">${block(x,y,32,36,fill,side,6,5)}${text(x+16,y+25,23,INK,char)}</g></g>`;
const lt=scene(shade(100,92,90)
 +tile(16,31,-8,CREAM,'#a89562','ح','k-tile k-tile1')+tile(50,24,7,GOLD,GOLD_D,'ف','k-tile k-tile2')+tile(84,31,-3,LAV,LAV_D,'ر','k-tile k-tile3')+tile(118,22,10,CREAM,'#a89562','و','k-tile k-tile4')+tile(152,31,-6,'#f2a65a','#a35d1c','؟','k-tile k-tile5')
 +block(8,70,184,13,'#a96c33','#603a17',5,6)+`<path d="M18 77h164" stroke="#603a17" stroke-width="2" opacity=".55"/>`);

/* Who's the player: a floodlit silhouette and the ball leaving the foot. */
const shadow=scene(`<path d="M42 0h38l64 88H12Z" fill="#fffbe9" opacity=".62"/><ellipse cx="96" cy="85" rx="90" ry="9" fill="#2f7d53"/><ellipse cx="96" cy="85" rx="58" ry="5.500" fill="none" stroke="${CREAM}" stroke-width="1.800" opacity=".75"/><path d="M78 85c-22 0-46 3-58 6 20 3 46 2 64-2Z" fill="${INK}" opacity=".4"/>`
 +`<g stroke="#0d1c14" stroke-linecap="round" stroke-linejoin="round" fill="none"><circle cx="70" cy="16" r="9.500" fill="#0d1c14" stroke="none"/><path d="m71 31 5 24" stroke-width="17"/><path d="m66 29-20 10-10-9M78 30l17 9 13-8" stroke-width="7"/><path d="m73 58-8 13-4 14" stroke-width="9.500"/><g class="k-kick"><path d="m80 57 17 6 17 11 8-3" stroke-width="9"/></g></g>`
 +`<g class="k-ball"><circle cx="146" cy="69" r="13" fill="${INK}"/><circle cx="145" cy="67.500" r="12" fill="${CREAM}"/><path d="m145 61 6 4.500-2.300 7h-7.400l-2.300-7Z" fill="${INK}"/><path d="M145 61v-5m6 9.500 5-1.500m-7.300 8.500 3 4.500m-10.400-4.500-3 4.500m.7-11.500-5-1.500" stroke="${INK}" stroke-width="1.800"/></g>`
 +`<path class="k-speed" d="M126 60h-9M124 69h-13M127 78h-9" stroke="${CREAM}" stroke-width="3" stroke-linecap="round" opacity="0"/>`);

/* Connect it: the lit cells form a path from edge to edge. */
const HEX='M0-16 13.900-8 13.900 8 0 16-13.900 8-13.900-8Z';
const cells=[[44,22,'ب'],[72,22,'س'],[100,22,'ل'],[128,22,'م'],[156,22,'ك'],[30,46,'ة'],[58,46,'ح'],[86,46,'ن'],[114,46,'و'],[142,46,'ر'],[170,46,'د'],[44,70,'ت'],[72,70,'ف'],[100,70,'ي'],[128,70,'ع'],[156,70,'ق']];
const route=[10,9,3,2,7,6,5],rival=[13,14,0];
const cell=([x,y,c],i)=>{const step=route.indexOf(i),foe=rival.includes(i),on=step>=0;
 return `<g${on?` class="k-hex" style="--n:${step}"`:''}><g transform="translate(${x} ${y})"><path d="${HEX}" transform="translate(0 4.500)" fill="${on?CORAL_D:foe?'#38788f':'#9d8a5e'}"/><path d="${HEX}" fill="${on?CORAL:foe?BLUE:CREAM}" stroke="${INK}" stroke-width="1.600"/><text y="6" font-size="15" fill="${on?'#fff':INK}" ${FONT}>${c}</text></g></g>`};
const order=cells.map((c,i)=>i).sort((a,b)=>route.includes(a)-route.includes(b));
const darb=scene(shade(100,91,80)+order.map(i=>cell(cells[i],i)).join(''));

/* Put in order: four cards climb a stand; the middle two trade places. */
const step=(x,y,h,fill,side,n)=>block(x,y,36,h,fill,side,6,5)+`<path d="m${x+18} ${y+h-15} 6 6-6 6-6-6Z" fill="${side}"/>`+text(x+18,y+24,20,INK,n);
const tartib=scene(shade(100,92,88)+step(150,34,40,CREAM,'#a89562','١')+step(18,7,67,'#f2a65a','#a35d1c','٤')
 +`<g class="k-swap1">${step(106,16,58,GOLD,GOLD_D,'٣')}</g><g class="k-swap2">${step(62,25,49,LAV,LAV_D,'٢')}</g>`
 +block(8,76,184,9,'#a96c33','#603a17',4,5));

/* Look closely: a shelf scene, one thing already gone, and a lens passing over it. */
const jar=(x,c,d)=>`<path d="M${x-11} 60c-3-13 1-20 6-25v-7h10v7c5 5 9 12 6 25Z" fill="${c}"/><path d="M${x+5} 35c5 5 9 12 6 25h-6Z" fill="${d}"/><rect x="${x-7}" y="22" width="14" height="7" rx="2.500" fill="${CREAM}"/>`;
const daqqiq=scene(shade(100,91,88)+block(10,60,180,15,'#a96c33','#603a17',5,6)
 +jar(34,CORAL,CORAL_D)+`<path d="M58 60c-1-14 5-22 13-22s14 8 13 22Z" fill="${GOLD}"/><circle cx="71" cy="34" r="4.500" fill="${GOLD_D}"/>`
 +`<path d="M92 60V32q0-6 6-6h12q6 0 6 6v28Z" fill="none" stroke="${INK}" stroke-width="2.500" stroke-dasharray="4 4"/>`+text(104,53,20,INK,'؟')
 +jar(136,BLUE,'#38788f')+`<path d="M156 60v-9h28v9Zm3-9v-9h22v9Zm3-9v-9h16v9Z" fill="${GREEN}"/><path d="M160 55h20M163 46h14M166 37h8" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/>`
 +`<g class="k-scan"><path d="m152 62 19 22" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="m154 65 16 18" stroke="${GOLD}" stroke-width="4.500" stroke-linecap="round"/><circle cx="136" cy="44" r="25" fill="#e9f8ff" fill-opacity=".5" stroke="${INK}" stroke-width="5.500"/><path d="M116 44q20-20 40 0-20 20-40 0Z" fill="${CREAM}" stroke="${INK}" stroke-width="2.500"/><circle cx="136" cy="44" r="8.500" fill="${LAV_D}"/><circle cx="136" cy="44" r="4" fill="${INK}"/><circle cx="139" cy="41" r="1.800" fill="#fff"/></g>`);

/* Make it up: a sentence with a hole, three slips that want to fill it, one of them in disguise. */
const slip=(x,y,rot,fill,side,body)=>`<g transform="rotate(${rot} ${x+25} ${y+15})">${block(x,y,50,30,fill,side,6,4)}${body}</g>`;
const laffaq=scene(shade(100,91,90)+block(14,5,172,36,CREAM,'#a89562',7,5)
 +`<path d="M130 17h42M136 29h36M28 17h32M28 29h44" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".55"/><rect x="72" y="11" width="50" height="24" rx="5" fill="#e3d8fb" stroke="${LAV_D}" stroke-width="2.500" stroke-dasharray="5 4"/>`
 +slip(16,54,-7,CORAL,CORAL_D,`<path d="M28 69h26" stroke="${CREAM}" stroke-width="4.500" stroke-linecap="round"/>`)+slip(134,54,7,BLUE,'#38788f',`<path d="M146 69h26" stroke="${CREAM}" stroke-width="4.500" stroke-linecap="round"/>`)
 +`<g class="k-slip">${slip(75,48,0,GOLD,GOLD_D,`<circle cx="91" cy="58" r="6" fill="${CREAM}" stroke="${INK}" stroke-width="2.500"/><circle cx="109" cy="58" r="6" fill="${CREAM}" stroke="${INK}" stroke-width="2.500"/><path d="M97 58h6" stroke="${INK}" stroke-width="2.500"/><circle cx="92" cy="58" r="2" fill="${INK}"/><circle cx="110" cy="58" r="2" fill="${INK}"/><path d="M100 68c-5-4-11-2-14 3 5 2 10 2 14-1 4 3 9 3 14 1-3-5-9-7-14-3Z" fill="${INK}"/>`)}</g>`);

/* Next game: a piece still on the loom. */
const soon=scene(`<path d="M34 6v84M166 6v84" stroke="#a96c33" stroke-width="7" stroke-linecap="round"/><path d="M26 14h148M26 84h148" stroke="#c98b45" stroke-width="7" stroke-linecap="round"/>`
 +range(17,i=>`<path d="M${50+i*6.250} 18v62" stroke="#dcd3b8" stroke-width="1.300" opacity=".55"/>`)
 +`<rect x="48" y="50" width="104" height="30" fill="${LAV_D}"/><path d="M48 52h104M48 78h104" stroke="${GOLD}" stroke-width="2.500"/>`
 +range(6,i=>`<path d="m${57+i*17.200} 57 7 8-7 8-7-8Z" fill="${i%2?CREAM:GOLD}"/>`)
 +`<path d="M60 40c10-7 70-7 80 0-10 7-70 7-80 0Z" fill="${GOLD}"/><path d="M82 40h36" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`);

/* Three new woven story cards, matching the existing miniature visual language. */
const kamilha=scene(shade(100,91,88)+block(17,10,166,68,CREAM,'#a89562',9,6)+
'<path d="M36 29h65M36 43h48M122 44h42" stroke="#385744" stroke-width="5" stroke-linecap="round"/>'+
'<rect x="91" y="34" width="28" height="19" rx="4" fill="#ddc6f0" stroke="#775aa6" stroke-width="2" stroke-dasharray="4 3"/>'+
'<g class="k-ask">'+text(105,49,15,INK,'؟')+'</g><g class="k-word">'+block(105,60,65,23,GOLD,GOLD_D,5,4)+
`<path class="k-ink" d="M121 71.500h33" stroke="${INK}" stroke-width="5" stroke-linecap="round" opacity="0"/>`+
'<g class="k-tick">'+text(137,76,15,INK,'✓')+'</g></g>');
const ikshifha=scene(shade(100,92,88)+block(22,8,156,75,CREAM,'#7aab99',8,5)+
'<path d="M30 18h140v56H30z" fill="#e6d8b3"/><path d="M30 18h140v18H30z" fill="#ef8f86"/><path d="M30 56h140v18H30z" fill="#327b58"/>'+
range(12,i=>i===2||i===6||i===7?'':`<rect x="${30+(i%4)*35}" y="${18+Math.floor(i/4)*18.667}" width="34" height="17.667" rx="2" fill="#26664f" stroke="#a0c8a9" stroke-width="1.1"/>`)+
'<g class="k-scan"><circle cx="143" cy="61" r="18" fill="#fff6df" fill-opacity=".7" stroke="#264936" stroke-width="4"/><path d="m156 74 17 17" stroke="#264936" stroke-width="7" stroke-linecap="round"/></g>');
/* Answered rows keep a closed face underneath, so the reveal flips over a real board slot. */
const feudRow=(i,open)=>`<rect x="32" y="${15+i*12}" width="136" height="10" rx="3" fill="${open?'#f1cf72':'#18372b'}" stroke="#729981"/><path d="M47 ${20+i*12}h${open?65:40}" stroke="${open?'#33533d':'#71907d'}" stroke-width="2.6" stroke-linecap="round"/>`;
const feudDot=i=>`<circle cx="157" cy="${20+i*12}" r="3.2" fill="#f5e5ad"/>`;
const qaloo=scene(shade(100,92,88)+block(20,6,160,78,'#23523c','#142e23',9,5)+
range(5,i=>feudRow(i,false)+(i<2?`<g class="k-row" style="--n:${i}">${feudRow(i,true)}</g><g class="k-dot" style="--n:${i}">${feudDot(i)}</g>`:feudDot(i)))+
text(100,90,14,INK,'✕  ✕  ○'));
window.LM_COVERS={top10,qa,au,nr,bs,wh,lt,shadow,darb,tartib,daqqiq,laffaq,soon,kamilha,ikshifha,qaloo};

/* Mode marks replace platform emoji, which rendered differently on every phone. */
const icon=body=>`<svg class="lm-mode-icon" viewBox="0 0 28 24" aria-hidden="true" focusable="false">${body}</svg>`;
window.LM_MODE_ICON={
 local:icon('<path d="M2 21c0-8 3-11 7-11s7 3 7 11Z" fill="currentColor"/><circle cx="9" cy="6.500" r="4.200" fill="currentColor"/><path d="M18.500 21c0-5-.8-8-2.300-10 .8-.6 1.800-1 3-1 4 0 7 3 7 11Z" fill="currentColor" opacity=".62"/><circle cx="19" cy="6.500" r="4.200" fill="currentColor" opacity=".62"/>'),
 online:icon('<rect x="8.500" y="8" width="11" height="15" rx="2.500" fill="currentColor"/><path d="M10.500 5.500a5 5 0 0 1 7 0M7.300 2.800a9.500 9.500 0 0 1 13.400 0" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>'),
 ai:icon('<path d="M14 6V2.500" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/><path fill-rule="evenodd" d="M8 6h12a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4Zm1.500 5v4h3v-4Zm6 0v4h3v-4Z" fill="currentColor"/>')
};
})();
