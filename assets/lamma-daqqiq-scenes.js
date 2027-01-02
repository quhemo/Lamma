/* دقّق (Daqqiq) scenes: 240 original vector scenes, 10 places x 24, drawn and questioned from a stable ID.
   The same ID gives the same picture, the same 3 questions and the same option order on every phone.
   Append places or raise DQ_PER only; changing a drawing pool, a zone or the generator changes shipped scenes. */
'use strict';
const DQ_PER=24,DQ_W=360,DQ_H=320;
const DQ_INK='#16301f',DQ_CREAM='#fff6df',DQ_GOLD='#f1c44f';
const DQ_COLORS={red:['أحمر','#db4b40'],blue:['أزرق','#4aa3e0'],yellow:['أصفر','#f6cb3c'],green:['أخضر','#3fa564'],purple:['بنفسجي','#7450bd']};
/* Red and green are never offered against each other, so the most common colour blindness does not decide a point. */
const DQ_CLASH={red:'green',green:'red'};

/* kind: [name, definite name, asks about colour, drawing]. Every piece stands on y=0 and stays inside 44 x 50. */
const dqP=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`,dqO=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,dqL=(d,s=DQ_INK,w=3)=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round"/>`;
const DQ_KINDS={
 dallah:['دلة','الدلة',1,c=>dqL('M-10-25q-12 1-9 15l8 4')+dqP('M9-20q11-4 12-17l-15 9Z',c)+dqP('M-10 0h20l3-17-7-14H-6l-7 14Z',c)+dqP('M-7-31H7L0-45Z',DQ_GOLD)],
 finjan:['فنجان','الفنجان',1,c=>dqP('M-13-22h26L8 0H-8Z',c)+dqP('M-12-16h24l-1.500 6h-21Z',DQ_CREAM)],
 mabkhara:['مبخرة','المبخرة',1,c=>dqL('M0-30q-7-5 0-9t0-9','#fff',2.5)+dqP('M-13 0h26l-7-12H-6Z',c)+dqP('M-15-28h30l-6 16H-9Z',c)+dqP('m0-25 4 5-4 5-4-5Z',DQ_CREAM)],
 cushion:['مخدة','المخدة',1,c=>dqP('M-20-26q20 5 40 0-4 13 0 26-20-5-40 0 4-13 0-26Z',c)+dqP('m0-21 8 8-8 8-8-8Z',DQ_CREAM)],
 lantern:['فانوس','الفانوس',1,c=>dqL('M-5-37a5 6 0 0 1 10 0',DQ_INK,2)+dqP('M-9-28H9L0-39Z',c)+dqP('M-12-6-8-28H8l4 22Z',DQ_GOLD)+dqP('M-14 0v-6h28v6Z',c)+dqP('M-3-6v-22h6v22Z',c)],
 dates:['صحن تمر','صحن التمر',0,()=>[-10,0,10,-5,5].map((x,i)=>`<ellipse cx="${x}" cy="${i<3?-13:-20}" rx="6.500" ry="5" fill="#8a4a22"/>`).join('')+dqP('M-21-10h42Q17 0 7 0H-7q-10 0-14-10Z',DQ_CREAM)],
 book:['كتاب','الكتاب',1,c=>dqP('M-15 0v-36h26q4 0 4 4V0Z',c)+dqP('M-15-6h30v6h-30Z',DQ_CREAM)+dqL('M-7-27H7M-7-20H3',DQ_CREAM)],
 clock:['ساعة منبّه','ساعة المنبّه',1,c=>dqL('m-9-3-4 3M9-3l4 3')+dqO(-9,-36,5,c)+dqO(9,-36,5,c)+dqO(0,-19,17,c)+dqO(0,-19,11.5,DQ_CREAM)+dqL('M0-19v-7M0-19h6',DQ_INK,2)],
 mug:['كوب','الكوب',1,c=>dqL('M11-22h5q5 6 0 13h-6',DQ_INK,3)+dqP('M-13-28h26l-2 28h-22Z',c)+dqP('M-12.500-20h25l-.7 6h-23.600Z',DQ_CREAM)],
 laptop:['لابتوب','اللابتوب',0,()=>dqP('M-16-31h32v25h-32Z','#33485a')+dqP('M-12.500-27.500h25v18h-25Z','#a9e0ee')+dqP('M-21-6h42l-2 6h-38Z','#c9d2d6')],
 camera:['كاميرا','الكاميرا',1,c=>dqP('M-8-26l3-6H5l3 6Z',DQ_INK)+dqP('M-19-26h38V0h-38Z',c)+dqO(0,-13,9.5,DQ_CREAM)+dqO(0,-13,5.5,DQ_INK)+dqO(14,-21,2,DQ_GOLD)],
 plant:['زرعة','الزرعة',0,()=>dqP('M0-16q-18-5-17-22 15 1 17 22Zm0 0q18-5 17-22-15 1-17 22Z','#3fa564')+dqP('M0-14q-9-16 0-32 9 16 0 32Z','#6cc07c')+dqP('M-11-15h22L8 0H-8Z','#c97845')],
 cat:['قطة','القطة',0,()=>dqL('M11-5q12-3 7-17','#e59a4c',5)+dqP('M-12 0q-2-20 10-22T12 0Z','#e59a4c')+dqP('M-14-38l3-8 6 5h7l6-5 2 8q1 14-12 14t-12-14Z','#e59a4c')+dqO(-6,-33,1.6,DQ_INK)+dqO(4,-33,1.6,DQ_INK)],
 ball:['كرة قدم','كرة القدم',0,()=>dqO(0,-17,17,'#fff')+dqP('m0-25 8 6-3 9h-10l-3-9Z',DQ_INK)+dqL('M0-25v-8M8-19l8-3M5-10l5 7M-5-10l-5 7M-8-19l-8-3',DQ_INK,2)],
 basket:['سلة','السلة',0,()=>dqL('M-15-20Q0-52 15-20','#8a5a2b',3.5)+dqP('M-19-21h38L14 0h-28Z','#d09a55')+dqL('M-16-14h32M-14-7h28M-6-20v19M6-20v19','#8a5a2b',1.6)],
 melon:['بطيخة','البطيخة',0,()=>`<ellipse cx="0" cy="-15" rx="21" ry="15" fill="#3d8f4f"/>`+dqL('M-10-27q-5 12 0 24M0-29q-4 14 0 28M10-27q5 12 0 24','#205a33',3)],
 fish:['سمكة','السمكة',1,c=>dqP('M10-13 22-24v22Z',c)+dqP('M-21-13Q-6-32 12-13-6 6-21-13Z',c)+dqO(-12,-15,2.2,DQ_INK)+dqL('M-3-21q4 8 0 16',DQ_CREAM,2)],
 umbrella:['شمسية','الشمسية',1,c=>dqL('M0-24v20q0 4 5 3',DQ_INK,2.5)+dqP('M-21-24Q-19-47 0-47t21 23Z',c)+dqP('M-8-24Q-7-42 0-47q7 5 8 23Z',DQ_CREAM)],
 kite:['طيارة ورقية','الطيارة الورقية',1,c=>dqL('M0-10q-10 4-3 10',DQ_INK,2)+dqP('M0-48 16-30 0-9-16-30Z',c)+dqL('M0-48V-9M-16-30h32',DQ_CREAM,2)],
 thermos:['ترمس','الترمس',1,c=>dqL('M11-28q9 1 8 10t-8 9')+dqP('M-11-34h22V0h-22Z',c)+dqP('M-8-34v-10H8v10Z',DQ_CREAM)+dqP('M-11-22h22v7h-22Z',DQ_CREAM)],
 bag:['شنطة','الشنطة',1,c=>dqL('M-8-28v-8H8v8')+dqP('M-19-28h38V0h-38Z',c)+dqP('M-19-19h38v5h-38Z',DQ_CREAM)+dqP('M-4-21h8v9h-8Z',DQ_GOLD)],
 trophy:['كأس بطولة','كأس البطولة',0,()=>dqL('M-11-38h-8q0 13 10 14M11-38h8q0 13-10 14','#c5922a',3)+dqP('M-12-42h24q0 24-12 25-12-1-12-25Z',DQ_GOLD)+dqP('M-3-18h6v10h-6Z',DQ_GOLD)+dqP('M-11 0v-8h22v8Z','#7a4a20')],
 whistle:['صافرة','الصافرة',1,c=>dqP('M-2-26h22v9H6Z',c)+dqO(-6,-13,13,c)+dqO(-6,-13,5,DQ_CREAM)],
 shoe:['جزمة','الجزمة',1,c=>dqP('M-19-25h15l4 9 15 5q5 2 5 8h-39Z',c)+dqP('M-19-4h39v4h-39Z',DQ_CREAM)+dqL('M-2-18l5-3M4-14l4-3',DQ_CREAM,2)],
 glove:['قفاز','القفاز',1,c=>dqP('M-11-9v-18q0-6 5-6v-7q3-4 6 0 3-4 6 0 3-3 5 1v15l7-6q5 1 3 6L11-9Z',c)+dqP('M-12-9h24v9h-24Z',DQ_CREAM)],
 drum:['طبل','الطبل',1,c=>dqP('M-19-25V-6Q0 6 19-6v-19Z',c)+dqL('m-17-20 9 17L0-18l8 15 9-17',DQ_CREAM,2)+`<ellipse cx="0" cy="-26" rx="19" ry="7" fill="${DQ_CREAM}"/>`],
 bird:['عصفور','العصفور',1,c=>dqL('M-3-5v5M4-5v5',DQ_INK,2)+dqP('M10-12 22-20 18-6Z',c)+dqP('M-15-25q1-12 12-12 9 0 11 10l8 9q-3 14-17 14-15 0-14-21Z',c)+dqP('m-15-27-7 4 8 3Z',DQ_GOLD)+dqO(-7,-28,2,DQ_INK)],
 butterfly:['فراشة','الفراشة',1,c=>dqP('M0-22Q-20-46-20-26-20-15 0-19-16-14-14-4-7 3 0-15 7 3 14-4 16-14 0-19 20-15 20-26 20-46 0-22Z',c)+dqL('M0-32V-7',DQ_INK,4)+dqL('m0-32-5-8m5 8 5-8',DQ_INK,1.6)],
 flower:['وردة','الوردة',1,c=>dqL('M0 0v-20M0-6q9 0 10-9','#2f7d4a',3.5)+[0,72,144,216,288].map(a=>`<circle cx="0" cy="-39" r="7.500" fill="${c}" transform="rotate(${a} 0 -30)"/>`).join('')+dqO(0,-30,5.5,DQ_CREAM)],
 can:['مرشّ ماء','مرشّ الماء',1,c=>dqL('M-9-25q0-14 12-12 8 3 7 12M10-8l12-15')+dqP('M-14-25h25V0h-25Z',c)+dqP('m17-27 8 6-4 4-7-5Z',DQ_CREAM)],
 snail:['حلزون','الحلزون',0,()=>dqP('M-19 0q-3-9 4-16 5-2 5 5l25 6q6 1 6 5Z','#e8c88c')+dqO(4,-17,13,'#b0703c')+dqL('M4-17q5-5 7 1t-8 7q-9-2-7-11',DQ_CREAM,2.4)+dqL('m-15-16-4-8m7 7 0-9',DQ_INK,1.8)],
 key:['مفتاح','المفتاح',0,()=>dqL('M-3-13h22v8M11-13v7',DQ_INK,6.5)+dqL('M-3-13h22v8M11-13v7',DQ_GOLD,3.4)+dqO(-10,-13,10,DQ_GOLD)+dqO(-10,-13,4,DQ_CREAM)],
 phone:['جوال','الجوال',0,()=>`<rect x="-10" y="-38" width="20" height="38" rx="4" fill="#27343c"/><rect x="-7.500" y="-34" width="15" height="28" rx="1.500" fill="#a9e0ee"/>`+dqL('M-3-3h6','#fff',1.6)],
 glasses:['نظارة','النظارة',0,()=>dqL('M-18-13l-3-7M18-13l3-7',DQ_INK,2.6)+dqO(-10,-10,8.5,'#8fc3d8')+dqO(10,-10,8.5,'#8fc3d8')+dqL('M-2-12q2-3 4 0',DQ_INK,2.6)],
 hat:['قبعة','القبعة',1,c=>dqP('M-13-8q0-24 13-24T13-8Z',c)+dqP('M-22-8h44q0 8-22 8t-22-8Z',c)+dqP('M-13-14h26v6h-26Z',DQ_CREAM)],
 car:['سيارة لعبة','السيارة اللعبة',1,c=>dqP('M-12-17l5-11H7l6 11Z','#cdeaf3')+dqP('M-21-17h42V-5h-42Z',c)+dqO(-11,-5,5.5,DQ_INK)+dqO(11,-5,5.5,DQ_INK)+dqO(-11,-5,2,DQ_CREAM)+dqO(11,-5,2,DQ_CREAM)],
 shell:['صدفة','الصدفة',0,()=>dqP('M-6 0q-14-8-12-20 8-13 18-13t18 13Q20-8 6 0Z','#f6cdb8')+dqL('M-3-2-10-25M0-2v-28M3-2l7-23','#b9775c',2)],
 crab:['سلطعون','السلطعون',0,()=>dqL('m-13-6-7 5M13-6l7 5M-14-13l-6-9M14-13l6-9','#a83a24',3)+dqO(-18,-27,5.5,'#e8694a')+dqO(18,-27,5.5,'#e8694a')+`<ellipse cx="0" cy="-12" rx="16" ry="11" fill="#e8694a"/>`+dqO(-5,-24,3,'#fff')+dqO(5,-24,3,'#fff')+dqO(-5,-24,1.4,DQ_INK)+dqO(5,-24,1.4,DQ_INK)],
 camel:['مجسّم جمل','مجسّم الجمل',0,()=>dqL('M-10-14v12M-4-14v12M7-14v12M13-14v12','#a9773a',3.6)+dqP('M-15-13q-1-12 9-12Q1-41 8-25q6 0 6 3l3-16 4-3 2 6q0 3-3 3l-3 14q-2 5-6 5Z','#d5a25b')],
 cake:['كيكة','الكيكة',0,()=>dqL('M0-29v-9',DQ_CREAM,3)+dqO(0,-41,2.8,DQ_GOLD)+dqP('M-18-18h36V0h-36Z','#a5623a')+dqP('M-18-28h36v11q-4 6-9 0-4 6-9 0-5 6-9 0-5 6-9 0Z','#ffd9e2')],
 apple:['تفاحة','التفاحة',0,()=>dqL('M0-29q0-8 5-11',DQ_INK,2.4)+dqP('M2-32q10-8 14 0-8 6-14 0Z','#3fa564')+dqP('M0-29q-17-7-17 10Q-16 0-6 0q4 0 6-1 2 1 6 1 10 0 11-19 0-17-17-10Z','#db4b40')],
 bucket:['سطل','السطل',1,c=>dqL('M-15-27Q0-48 15-27',DQ_INK,2.4)+dqP('M-17-27h34L12 0h-24Z',c)+dqP('M-15.500-20h31l-1 6h-29Z',DQ_CREAM)],
 flag:['راية','الراية',1,c=>dqL('M-13 0v-48',DQ_INK,3.5)+dqP('M-12-47q14-6 32 1-6 9 0 19-18-6-32 0Z',c)+dqP('m2-42 5 6-5 6-5-6Z',DQ_CREAM)],
 balloon:['بالون','البالون',1,c=>dqL('M0-14q-6 6 0 14',DQ_INK,1.6)+dqP('M0-14q-16-9-15-22Q-13-49 0-49t15 13Q16-23 0-14Z',c)+dqL('M-7-40q2-4 6-4','#fff',2.4)],
 headphones:['سماعة','السماعة',1,c=>dqL('M-15-14v-6Q-14-40 0-40t15 20v6',DQ_INK,4)+dqP('M-21-19h10V0h-10Z',c)+dqP('M11-19h10V0H11Z',c)],
 pencil:['قلم رصاص','قلم الرصاص',1,c=>`<g transform="rotate(18 0 -20)">${dqP('M-5.500-34h11V-9h-11Z',c)}${dqP('M-5.500-9h11L0 1Z',DQ_CREAM)}${dqP('M-5.500-40h11v6h-11Z','#f0a3b4')}${dqP('m-1.800-2.400 3.600 0L0 1Z',DQ_INK)}</g>`]
};

/* zone: [spoken place, first x, last x, y, slots]. Tints vary the light, never a fact that is asked about. */
const dqR=(x,y,w,h,f,r=0,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
const dqSadu=(x,y,w,h)=>`<g stroke="none">${dqR(x,y,w,h,'#7a2f2a')}${Array.from({length:Math.floor(w/18)},(_,i)=>`<path d="m${x+9+i*18} ${y+2} 7 ${h/2-2}-7 ${h/2-2}-7-${h/2-2}Z" fill="${i%2?'#f1c44f':'#fff6df'}"/>`).join('')}</g>`;
const dqWall=(f,g)=>dqR(0,0,360,216,f)+dqR(0,216,360,104,g);
const DQ_PLACES={
 majlis:{name:'المجلس',kinds:'dallah finjan mabkhara cushion lantern dates book clock plant cat phone glasses key camel hat apple'.split(' '),
  zones:[['على الرف',34,140,84,3],['عند الشباك',226,330,102,3],['على الجلسة',38,322,190,5],['على السجادة',50,310,292,4]],
  bg:t=>dqWall(['#e9d2a4','#dcc9b4','#cfd6b8'][t],'#a9764a')+dqR(18,84,140,9,'#7a4a20',3)+dqR(210,18,134,84,['#a8dcef','#f7b98a','#3f5687'][t],6)+dqL('M277 18v84M210 60h134','#7a4a20',5)+dqR(202,102,150,10,'#7a4a20',3)+dqR(0,150,360,42,'#a33c36')+dqSadu(0,142,360,14)+dqR(0,190,360,32,'#7f2b28')+dqP('M34 238h292l22 74H12Z','#2f5d6e')+dqP('M52 246h256l16 58H36Z','#c6573f')},
 desk:{name:'المكتب',kinds:'book clock mug laptop camera plant cat phone glasses key headphones pencil lantern trophy bag car'.split(' '),
  zones:[['على الرف العلوي',44,316,74,5],['على المكتب',34,212,184,4],['فوق الأدراج',268,330,170,2],['على الأرض',46,314,300,4]],
  bg:t=>dqWall(['#bcd7cf','#d6cde8','#ecd0b8'][t],'#8f6a48')+dqR(18,74,324,9,'#6b4526',3)+dqL('M50 83v14M310 83v14','#6b4526',5)+dqR(12,184,222,12,'#c98b45',3)+dqR(22,196,12,62,'#8a5a2b')+dqR(212,196,12,62,'#8a5a2b')+dqR(248,170,102,88,'#a96c33',5)+dqL('M256 212h86',DQ_INK,2)+dqO(299,192,4,DQ_GOLD)+dqO(299,234,4,DQ_GOLD)+dqP('M20 280h320l12 34H8Z','#3b6f78')},
 market:{name:'السوق',kinds:'basket melon apple dates fish hat bag lantern cushion cat dallah shoe drum key balloon mabkhara'.split(' '),
  zones:[['على الرف المعلّق',216,330,82,3],['على البسطة',36,170,158,4],['على العربة',222,324,192,3],['على الأرض',44,316,300,4]],
  bg:t=>dqWall(['#f0d9ad','#e4c3a0','#c9d9d6'][t],'#c9a26d')+Array.from({length:6},(_,i)=>dqP(`M${12+i*30} 26h30v26q-15 12-30 0Z`,i%2?DQ_CREAM:'#d9574b')).join('')+dqL('M18 52v106M186 52v106','#7a4a20',5)+dqR(12,158,182,14,'#a96c33',3)+dqR(18,172,170,48,'#7a4a20')+dqR(200,82,146,8,'#7a4a20',3)+dqR(206,192,136,14,'#3f8a72',4)+dqO(230,224,17,'#7a4a20')+dqO(318,224,17,'#7a4a20')+dqO(230,224,5,DQ_CREAM)+dqO(318,224,5,DQ_CREAM)},
 picnic:{name:'الكشتة',kinds:'thermos finjan dallah lantern basket melon cushion camera kite ball hat bird cat drum glasses camel'.split(' '),
  zones:[['عند الخيمة',40,176,176,4],['على الصخرة',246,326,166,2],['على الفرشة',36,200,294,4],['عند الشبّة',246,336,266,3]],
  bg:t=>dqR(0,0,360,150,['#a9dcea','#f6bf93','#35466f'][t])+dqO(306,44,18,t===2?DQ_CREAM:DQ_GOLD)+dqP('M0 118q90-44 190-6t170-14v222H0Z','#e2b777','stroke="none"')+dqP('M20 140 106 40l88 100Z','#4a342b')+dqP('m106 40 26 100H80Z',DQ_GOLD)+dqP('M20 140h174v36H20Z','#e2b777','stroke="none"')+dqP('M214 200q2-32 30-34h84q22 6 24 34Z','#9b7b62')+dqP('M26 250h184l12 54H8Z','#7450bd')+dqSadu(14,296,198,12)+dqP('M240 299q46-18 104 0-50 16-104 0Z','#7a4a20')+dqP('M276 303q-14-11 2-25 1 7 7 9 1-9 9-14 3 8 9 11 4-3 4-8 12 16-1 27Z','#ef7d3a')+dqP('M285 303q-6-7 5-15 9 8 3 15Z',DQ_GOLD)},
 stadium:{name:'الملعب',kinds:'ball trophy whistle shoe glove drum flag hat bag camera clock phone balloon headphones thermos umbrella'.split(' '),
  zones:[['على المدرج',40,320,88,5],['على دكّة البدلاء',36,150,186,3],['داخل المرمى',236,326,190,3],['على العشب',44,316,298,4]],
  bg:t=>dqR(0,0,360,130,['#8fb7cf','#c9a7c0','#4d5f86'][t])+dqR(0,88,360,16,'#d9d2bf')+dqR(0,104,360,16,'#b7af9b')+dqR(0,120,360,14,'#958d7c')+Array.from({length:5},(_,i)=>dqR(i*72,134,72,186,i%2?'#3f9a56':'#37884b',0,'stroke="none"')).join('')+dqR(14,186,160,10,'#2f6fa8',3)+dqL('M28 196v18M160 196v18',DQ_INK,5)+dqR(14,142,160,12,'#2f6fa8',3)+dqL('M216 194v-60h130v60','#fff',6)+dqL('M238 137v54M260 137v54M282 137v54M304 137v54M326 137v54M219 155h124M219 174h124','#ffffff90',1.4)+dqL('M0 238h360','#ffffffb0',3)},
 garden:{name:'الحديقة',kinds:'flower butterfly bird snail can basket plant cat kite ball book hat bucket balloon lantern apple'.split(' '),
  zones:[['على السور',40,320,86,5],['على الكرسي',34,142,176,3],['عند النافورة',224,326,208,3],['على العشب',44,316,300,4]],
  bg:t=>dqR(0,0,360,120,['#b5e3ef','#fbd3a2','#8aa5cf'][t])+dqR(0,86,360,54,'#d8a878')+dqL('M0 104h360M0 122h360M60 86v18M150 86v18M240 86v18M330 86v18M105 104v18M195 104v18M285 104v18','#a9764a',2)+dqR(0,140,360,180,'#79b85c')+dqR(18,176,142,10,'#a96c33',3)+dqR(18,146,142,10,'#a96c33',3)+dqL('M30 186v22M148 186v22M26 146v30M152 146v30','#6b4526',5)+dqL('M276 160q-22-16-30 10M276 160q22-16 30 10M276 160v-10','#d8f3fb',4)+dqP('M208 208h136q-8 26-34 26h-68q-26 0-34-26Z','#9fb4bb')+dqP('M8 252q170-26 344 0v10q-170-24-344 0Z','#e5cf9a')},
 beach:{name:'البحر',kinds:'fish crab shell bucket umbrella ball hat glasses camera bird thermos bag kite balloon shoe melon'.split(' '),
  zones:[['على القارب',48,160,92,3],['على الصخرة',236,328,120,3],['على الفرشة',38,162,292,4],['على الرمل',226,330,284,3]],
  bg:t=>dqR(0,0,360,70,['#aee3f2','#ffc79a','#6d7fb5'][t])+dqO(200,40,17,DQ_GOLD)+dqR(0,70,360,130,'#3d9ec0')+dqL('M10 150q14-8 28 0t28 0 28 0M200 172q14-8 28 0t28 0 28 0M120 176q12-7 24 0t24 0','#c9eef7',3)+dqP('M20 92h176l-22 34H42Z','#b5563b')+dqR(20,86,176,8,DQ_CREAM,3)+dqP('M206 156q2-34 34-36h84q24 6 28 36Z','#8d7f73')+dqP('M0 196q90-16 180 0t180 0v124H0Z','#eccf92')+dqP('M20 246h166l10 58H8Z','#4aa3e0')+dqL('M18 262h170M13 284h178',DQ_CREAM,5)},
 kitchen:{name:'المطبخ',kinds:'mug dallah thermos cake apple melon basket dates fish clock plant cat finjan key glasses bucket'.split(' '),
  zones:[['على الرف',38,190,80,4],['فوق الثلاجة',272,328,66,2],['على الرخام',34,212,180,4],['على طاولة الأكل',60,300,288,4]],
  bg:t=>dqWall(['#f2dcc0','#cfe2da','#e3d2e6'][t],'#b98d63')+dqL('M0 110h240M0 140h240M40 90v90M90 90v90M140 90v90M190 90v90','#ffffff80',2)+dqR(20,80,196,9,'#7a4a20',3)+dqR(16,180,216,12,'#ded6c8',3)+dqR(20,192,208,44,'#3f8a72')+dqL('M90 194v40M160 194v40',DQ_INK,2)+dqR(248,66,102,174,'#dfe8ea',8)+dqL('M250 124h98',DQ_INK,2.4)+dqL('M260 96v18M260 138v28','#7d8d93',5)+dqR(34,288,292,13,'#a96c33',5)+dqL('M60 301v18M300 301v18','#7a4a20',8)},
 airport:{name:'المطار',kinds:'bag camera headphones phone laptop book hat glasses key umbrella mug car cushion shoe balloon thermos'.split(' '),
  zones:[['على الكاونتر',38,152,86,3],['على كراسي الانتظار',214,328,116,3],['على السير',36,324,196,5],['على الأرض',46,314,300,4]],
  bg:t=>dqR(0,0,360,226,['#d5e5ec','#f4dcc0','#5b6d96'][t])+dqP('M206 40q40-16 78-8l34-18 8 4-18 20q18 2 16 7-60 10-118-5Z',DQ_CREAM)+dqR(18,86,150,11,'#a96c33',3)+dqR(26,97,134,38,'#2f6f73')+dqL('M200 116h142','#4c5b66',9)+dqL('M216 90v24M250 90v24M284 90v24M318 90v24','#4c5b66',4)+dqL('M220 122v18M322 122v18',DQ_INK,4)+dqR(10,196,340,22,'#38444d',10)+Array.from({length:9},(_,i)=>dqO(34+i*36.5,207,5,'#98a6ae')).join('')+dqR(0,232,360,88,'#c4b79c')+dqL('M0 262h360M90 232 60 320M270 232l30 88','#ffffff70',2)},
 classroom:{name:'الفصل',kinds:'book pencil clock bag glasses apple plant trophy drum laptop ball mug camera flag hat car'.split(' '),
  zones:[['تحت السبورة',44,226,112,4],['على طاولة المعلم',276,334,172,2],['على طاولة الطلاب',34,214,204,4],['على الأرض',46,314,302,4]],
  bg:t=>dqWall(['#efe0b9','#cadfe6','#e6cfd6'][t],'#a98258')+dqR(20,18,228,50,'#285843',4)+dqL('M40 36h70M40 50h44M150 34l16 18 16-18Z',DQ_CREAM,2.6)+dqR(16,112,238,8,'#7a4a20',3)+dqR(258,172,94,11,'#c98b45',3)+dqR(266,183,78,48,'#8a5a2b')+dqR(14,204,222,11,'#4aa3e0',3)+dqL('M28 215v34M222 215v34',DQ_INK,5)+dqL('M0 262h360','#ffffff60',2)}
};
const DQ_IDS=Object.keys(DQ_PLACES).flatMap(p=>Array.from({length:DQ_PER},(_,i)=>'dq-'+p+'-'+String(i+1).padStart(2,'0')));
DQ_IDS.push(...["dq-majlis-25","dq-majlis-26","dq-majlis-27","dq-majlis-28","dq-majlis-29","dq-majlis-30","dq-majlis-31","dq-majlis-32","dq-desk-25","dq-desk-26","dq-desk-27","dq-desk-28","dq-desk-29","dq-desk-30","dq-desk-31","dq-desk-32","dq-market-25","dq-market-26","dq-market-27","dq-market-28","dq-market-29","dq-market-30","dq-market-31","dq-market-32","dq-picnic-25","dq-picnic-26","dq-picnic-27","dq-picnic-28","dq-picnic-29","dq-picnic-30","dq-picnic-31","dq-picnic-32","dq-stadium-25","dq-stadium-26","dq-stadium-27","dq-stadium-28","dq-stadium-29","dq-stadium-30","dq-stadium-31","dq-stadium-32","dq-garden-25","dq-garden-26","dq-garden-27","dq-garden-28","dq-garden-29","dq-garden-30","dq-garden-31","dq-garden-32","dq-beach-25","dq-beach-26"]);
DQ_IDS.push(...["dq-kitchen-25","dq-airport-25","dq-classroom-25","dq-kitchen-26","dq-airport-26","dq-classroom-26","dq-beach-27","dq-kitchen-27","dq-airport-27","dq-classroom-27","dq-beach-28","dq-kitchen-28","dq-airport-28","dq-classroom-28","dq-beach-29","dq-kitchen-29","dq-airport-29","dq-classroom-29","dq-beach-30","dq-kitchen-30","dq-airport-30","dq-classroom-30","dq-beach-31","dq-kitchen-31","dq-airport-31","dq-classroom-31","dq-beach-32","dq-kitchen-32","dq-airport-32","dq-classroom-32","dq-majlis-33","dq-desk-33","dq-market-33","dq-picnic-33","dq-stadium-33","dq-garden-33","dq-beach-33","dq-kitchen-33","dq-airport-33","dq-classroom-33","dq-majlis-34","dq-desk-34","dq-market-34","dq-picnic-34","dq-stadium-34","dq-garden-34","dq-beach-34","dq-kitchen-34","dq-airport-34","dq-classroom-34"]);
DQ_IDS.push(...["dq-majlis-35","dq-majlis-36","dq-majlis-37","dq-majlis-38","dq-majlis-39","dq-majlis-40","dq-desk-35","dq-desk-36","dq-desk-37","dq-desk-38","dq-desk-39","dq-desk-40","dq-market-35","dq-market-36","dq-market-37","dq-market-38","dq-market-39","dq-market-40","dq-picnic-35","dq-picnic-36","dq-picnic-37","dq-picnic-38","dq-picnic-39","dq-picnic-40","dq-stadium-35","dq-stadium-36","dq-stadium-37","dq-stadium-38","dq-stadium-39","dq-stadium-40","dq-garden-35","dq-garden-36","dq-garden-37","dq-garden-38","dq-garden-39","dq-garden-40","dq-beach-35","dq-beach-36","dq-beach-37","dq-beach-38","dq-beach-39","dq-beach-40","dq-kitchen-35","dq-kitchen-36","dq-kitchen-37","dq-kitchen-38","dq-kitchen-39","dq-kitchen-40","dq-airport-35","dq-airport-36","dq-airport-37","dq-airport-38","dq-airport-39","dq-airport-40","dq-classroom-35","dq-classroom-36","dq-classroom-37","dq-classroom-38","dq-classroom-39","dq-classroom-40"]);
const DQ_KNOWN=new Set(DQ_IDS),dqCache=new Map();

function dqRandom(id){
 let h=2166136261;for(const ch of id)h=Math.imul(h^ch.charCodeAt(0),16777619);
 return ()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
}
function dqScene(id){
 if(!DQ_KNOWN.has(id))return null;if(dqCache.has(id))return dqCache.get(id);
 const place=id.split('-')[1],P=DQ_PLACES[place],rnd=dqRandom(id),int=n=>Math.floor(rnd()*n);
 const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=int(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const tint=int(3),pool=mix(P.kinds),many=[2+int(3),2+int(2)],present=pool.slice(0,8),absent=pool.slice(8);
 const slots=mix(P.zones.flatMap(([,x0,x1,y,n],z)=>Array.from({length:n},(_,k)=>({z,x:x0+(x1-x0)*k/(n-1),y}))));
 const colors=Object.keys(DQ_COLORS),items=[];
 present.forEach((kind,i)=>{for(let k=0;k<(many[i]||1);k++){
  const s=slots.pop();items.push({kind,color:DQ_KINDS[kind][2]?colors[int(5)]:null,zone:s.z,x:Math.round(s.x)+int(5)-2,y:s.y-int(3),size:94+int(13),flip:int(2)===1});
 }});
 items.sort((a,b)=>a.y-b.y||a.x-b.x);
 const count=k=>items.filter(i=>i.kind===k).length,one=k=>items.find(i=>i.kind===k),inZone=(k,z)=>items.some(i=>i.kind===k&&i.zone===z);
 /* A kind named in one question is never an option in another, so one question cannot answer the next. */
 const told=new Set(),free=list=>mix(list.filter(k=>!told.has(k))),say=ks=>ks.forEach(k=>told.add(k)),name=k=>DQ_KINDS[k][0];
 const ask=(type,text,right,wrong,focus)=>{const opts=type==='count'?[right,...wrong].sort((a,b)=>a-b):mix([right,...wrong]);return {type,text,opts:opts.map(String),a:opts.indexOf(right),focus}};
 const make={
  count(){const k=free(present).find(k=>count(k)>1);if(!k)return;say([k]);const c=count(k),from=Math.max(1,c-int(4));return ask('count','كم '+name(k)+' في المشهد؟',c,[0,1,2,3].map(i=>from+i).filter(v=>v!==c),[k])},
  color(){const k=free(present).find(k=>count(k)===1&&DQ_KINDS[k][2]);if(!k)return;say([k]);const c=one(k).color,word=x=>DQ_COLORS[x][0];return ask('color','وش لون '+DQ_KINDS[k][1]+'؟',word(c),mix(colors.filter(x=>x!==c&&x!==DQ_CLASH[c])).slice(0,3).map(word),[k])},
  where(){const k=free(present).find(k=>count(k)===1);if(!k)return;say([k]);const z=one(k).zone;return ask('where','وين مكان '+DQ_KINDS[k][1]+'؟',P.zones[z][0],P.zones.filter((_,i)=>i!==z).map(x=>x[0]),[k])},
  absent(){const no=free(absent)[0],yes=free(present).slice(0,3);if(!no||yes.length<3)return;say([no,...yes]);return ask('absent','أي شيء ما كان في المشهد؟',name(no),yes.map(name),[])},
  present(){const yes=free(present)[0],no=free(absent).slice(0,3);if(!yes||no.length<3)return;say([yes,...no]);return ask('present','أي شيء من هذي كان في المشهد؟',name(yes),no.map(name),[yes])},
  zone(){for(const k of free(present)){const z=one(k).zone,others=free(present).filter(x=>x!==k&&!inZone(x,z)).slice(0,3);if(others.length<3)continue;say([k,...others]);return ask('zone','أي شيء كان '+P.zones[z][0]+'؟',name(k),others.map(name),[k])}}
 };
 const questions=[];for(const type of mix(Object.keys(make))){if(questions.length===3)break;const q=make[type]();if(q)questions.push(q)}
 const scene={id,place,name:P.name,tint,items,questions};dqCache.set(id,scene);return scene;
}
const dqPrint=s=>s.place+'|'+s.items.map(i=>[i.kind,i.color,i.zone,i.x].join('.')).sort().join('|');
/* Spoken version for screen readers, from the same item list as the picture. */
function dqSpoken(s){return s.name+'. '+DQ_PLACES[s.place].zones.map(([z],i)=>{const list=s.items.filter(x=>x.zone===i).map(x=>DQ_KINDS[x.kind][0]+(x.color?' '+DQ_COLORS[x.color][0]:''));return list.length?z+': '+list.join('، '):''}).filter(Boolean).join('. ')}
function dqSvg(s,marks={}){
 const body=s.items.map((it,i)=>`<g class="dq-it" style="--n:${i}"><ellipse cx="${it.x}" cy="${it.y}" rx="17" ry="3.500" fill="${DQ_INK}" opacity=".28" stroke="none"/><g transform="translate(${it.x} ${it.y}) scale(${it.flip?-it.size/100:it.size/100} ${it.size/100})">${DQ_KINDS[it.kind][3](it.color?DQ_COLORS[it.color][1]:'')}</g></g>`).join('');
 const tags=s.items.filter(it=>marks[it.kind]).map(it=>`<g class="dq-mark"><circle cx="${it.x}" cy="${it.y-22}" r="27" fill="none" stroke="#fff" stroke-width="5"/><circle cx="${it.x}" cy="${it.y-22}" r="27" fill="none" stroke="#7450bd" stroke-width="2.500"/><circle cx="${it.x+19}" cy="${it.y-42}" r="9" fill="#7450bd" stroke="#fff"/><text x="${it.x+19}" y="${it.y-37.500}" font-size="13" font-weight="800" text-anchor="middle" fill="#fff" stroke="none">${marks[it.kind]}</text></g>`).join('');
 return `<svg class="dq-svg" viewBox="0 0 ${DQ_W} ${DQ_H}" role="img" aria-label="${dqSpoken(s)}"><g stroke="${DQ_INK}" stroke-width="1.700" stroke-linejoin="round">${DQ_PLACES[s.place].bg(s.tint)}${body}${tags}</g></svg>`;
}
