/* رتّبها (Tartib): original four-card ordering game for Lamma. Local group, local AI and online rooms (NG2 transport).
   Loaded before the main script; shared helpers (app, esc, num, shuf, scr, OL...) are resolved when the game opens.
   Fairness: every team orders its own set from the same series, and nothing is revealed until the whole round is locked. */
'use strict';
const TB_SIZE=4;
/* Topic filter. Every group has several series of 16 sets, enough for 8 rounds x 4 teams without a repeat. */
const TB_GROUPS=[['all','كل المواضيع'],['sport','رياضة'],['science','علوم وفضاء'],['world','ثقافة وتاريخ']];
/* Items are listed from first to last; `v` is the strict sort value; `g` is the topic group. Facts and sources: QUESTION-SOURCES.md. */
const TB_SERIES={
 sun:{g:'science',q:'رتّبوا الكواكب حسب قربها من الشمس',first:'الأقرب للشمس',last:'الأبعد عن الشمس',src:'https://science.nasa.gov/solar-system/planets/planet-sizes-and-locations-in-our-solar-system/',
  show:v=>'الكوكب رقم '+tbNum(v),items:[['عطارد',1],['الزهرة',2],['الأرض',3],['المريخ',4],['المشتري',5],['زحل',6],['أورانوس',7],['نبتون',8]],
  sets:'0246 1357 0145 2367 0257 1346 0347 1256 0136 2457 0235 1467 0127 3456 0167 2345'},
 size:{g:'science',q:'رتّبوا الكواكب حسب القطر',first:'الأصغر قطراً',last:'الأكبر قطراً',src:'https://science.nasa.gov/solar-system/planets/planet-sizes-and-locations-in-our-solar-system/',
  show:v=>tbNum(v)+' كم',items:[['عطارد',4880],['المريخ',6792],['الزهرة',12104],['الأرض',12756],['نبتون',49528],['أورانوس',51118],['زحل',120536],['المشتري',142984]],
  sets:'0246 1357 0145 2367 0257 1346 0347 1256 0136 2457 0235 1467 0127 3456 0167 2345'},
 host:{g:'sport',q:'رتّبوا الدول حسب أول مرة استضافت كأس العالم للرجال',first:'الأقدم استضافة',last:'الأحدث استضافة',src:'https://www.archives.fifa.com/fifa_world_cup',
  show:v=>tbNum(v),items:[['الأوروغواي',1930],['إيطاليا',1934],['فرنسا',1938],['البرازيل',1950],['سويسرا',1954],['السويد',1958],['تشيلي',1962],['إنجلترا',1966],['المكسيك',1970],['الأرجنتين',1978],['إسبانيا',1982],['الولايات المتحدة',1994],['جنوب أفريقيا',2010],['روسيا',2018],['قطر',2022]],
  sets:'048c 159d 26ae 037b 148e 25ad 069c 17be 28cd 03ad 149b 257e 368c 47ad 05be 139e'},
 heritage:{g:'world',q:'رتّبوا المواقع السعودية حسب سنة تسجيلها في التراث العالمي',first:'الأقدم تسجيلاً',last:'الأحدث تسجيلاً',src:'https://whc.unesco.org/en/statesparties/SA',
  show:v=>tbNum(v),items:[['الحِجر (مدائن صالح)',2008],['حي الطريف بالدرعية',2010],['جدة التاريخية',2014],['الفنون الصخرية في حائل',2015],['واحة الأحساء',2018],['حِمى الثقافية',2021],['عروق بني معارض',2023],['الفاو الأثرية',2024]],
  sets:'0246 1357 0145 2367 0257 1346 0347 1256 0136 2457 0235 1467 0127 3456 0167 2345'},
 atom:{g:'science',q:'رتّبوا العناصر حسب العدد الذري',first:'أصغر عدد ذري',last:'أكبر عدد ذري',src:'https://iupac.org/what-we-do/periodic-table-of-elements/',
  show:v=>'العدد الذري '+tbNum(v),items:[['هيدروجين',1],['هيليوم',2],['ليثيوم',3],['كربون',6],['نيتروجين',7],['أكسجين',8],['فلور',9],['نيون',10],['صوديوم',11],['مغنيسيوم',12],['ألمنيوم',13],['سيليكون',14],['فوسفور',15],['كبريت',16],['كلور',17],['أرغون',18],['بوتاسيوم',19],['كالسيوم',20],['حديد',26],['نحاس',29],['زنك',30],['فضة',47],['ذهب',79],['زئبق',80],['رصاص',82],['يورانيوم',92]],
  sets:'05im 1ajp 3bgl 5eko 08hn 2cim 4djl 7fmp 6ahk 1glo 9ein 3fjm 0dkp 5bhl 8cgo 4iln'},
 /* Added 29 Dec 2026. New series go below this line so earlier IDs and their order never move. */
 olympic:{g:'sport',q:'رتّبوا المدن حسب أول ألعاب أولمبية صيفية استضافتها',first:'الأقدم استضافة',last:'الأحدث استضافة',src:'https://stillmed.olympics.com/media/Document%20Library/Museum/Visit/TOM-Schools/Teaching-Resources/Information-Kit-on-the-Olympic-Games/Information-Kit-on-the-Olympic-Games-EN.pdf#page=70',
  show:v=>tbNum(v),items:[['أثينا',1896],['باريس',1900],['سانت لويس',1904],['لندن',1908],['ستوكهولم',1912],['أنتويرب',1920],['أمستردام',1928],['لوس أنجلوس',1932],['برلين',1936],['هلسنكي',1952],['ملبورن',1956],['طوكيو',1964],['مكسيكو سيتي',1968]],
  sets:'048c 159b 26ac 037a 148b 259c 0369 17ac 28bc 135c 046b 259a 139c 068a 247b 357c'},
 wcwin:{g:'sport',q:'رتّبوا المنتخبات حسب أول لقب لها في كأس العالم للرجال',first:'الأقدم لقباً',last:'الأحدث لقباً',src:'https://www.fifa.com/en/tournaments/mens/worldcup/articles/world-cup-champions-1930-1978-uruguay-italy-germany-brazil-england-argentina',refs:['https://www.fifa.com/en/tournaments/mens/worldcup/articles/world-cup-champions-1982-2026-italy-argentina-germany-brazil-france-spain'],
  show:v=>'أول لقب '+tbNum(v),items:[['الأوروغواي',1930],['إيطاليا',1934],['ألمانيا',1954],['البرازيل',1958],['إنجلترا',1966],['الأرجنتين',1978],['فرنسا',1998],['إسبانيا',2010]],
  sets:'0246 1357 0145 2367 0257 1346 0347 1256 0136 2457 0235 1467 0127 3456 0167 2345'},
 euro:{g:'sport',q:'رتّبوا المنتخبات حسب أول لقب لها في كأس أمم أوروبا',first:'الأقدم لقباً',last:'الأحدث لقباً',src:'https://www.uefa.com/uefaeuro/history/news/0253-0d81c56ff408-45bf000cd5b6-1000--uefa-european-championship-roll-of-honour/',
  show:v=>'أول لقب '+tbNum(v),items:[['الاتحاد السوفيتي',1960],['إسبانيا',1964],['إيطاليا',1968],['ألمانيا',1972],['تشيكوسلوفاكيا',1976],['فرنسا',1984],['هولندا',1988],['الدنمارك',1992],['اليونان',2004],['البرتغال',2016]],
  sets:'0369 1479 2589 0258 1368 0479 2357 1469 0137 2468 3589 0246 1578 3679 0148 2569'},
 afcon:{g:'sport',q:'رتّبوا المنتخبات حسب أول لقب لها في كأس أمم أفريقيا',first:'الأقدم لقباً',last:'الأحدث لقباً',src:'https://www.cafonline.com/afcon2025/news/before-morocco-2025-the-champions-who-built-afcon-s-legacy/',
  show:v=>'أول لقب: نسخة '+tbNum(v),items:[['مصر',1957],['إثيوبيا',1962],['غانا',1963],['الكونغو الديمقراطية',1968],['السودان',1970],['المغرب',1976],['نيجيريا',1980],['الكاميرون',1984],['الجزائر',1990],['ساحل العاج',1992],['جنوب أفريقيا',1996],['تونس',2004],['زامبيا',2012],['السنغال',2021]],
  sets:'048d 159c 26ad 037b 148c 259d 036a 17bd 28cd 135b 046c 279b 13ad 068b 24ac 357d'},
 wave:{g:'science',q:'رتّبوا الموجات حسب طول الموجة',first:'الأقصر موجة',last:'الأطول موجة',src:'https://science.nasa.gov/ems/01_intro/',
  show:v=>'الترتيب '+tbNum(v)+' من الأقصر',items:[['أشعة غاما',1],['الأشعة السينية',2],['الأشعة فوق البنفسجية',3],['الضوء المرئي',4],['الأشعة تحت الحمراء',5],['موجات الميكروويف',6],['موجات الراديو',7]],
  sets:'0246 1356 0145 2356 0256 1346 0346 1245 0136 2456 0235 1456 0125 3456 0156 1234'},
 prefix:{g:'science',q:'رتّبوا بادئات القياس حسب قيمتها',first:'الأصغر قيمة',last:'الأكبر قيمة',src:'https://www.bipm.org/en/measurement-units/si-prefixes',
  show:v=>'١٠ أُس '+(v<0?'سالب ':'')+tbNum(Math.abs(v)),items:[['نانو',-9],['ميكرو',-6],['ملّي',-3],['سنتي',-2],['ديسي',-1],['ديكا',1],['هكتو',2],['كيلو',3],['ميغا',6],['غيغا',9],['تيرا',12],['بيتا',15]],
  sets:'037b 148b 259a 036b 147a 258b 0469 138a 257b 0158 249b 136a 0279 358b 1467 069b'},
 melt:{g:'science',q:'رتّبوا المعادن حسب درجة الانصهار',first:'ينصهر عند أقل حرارة',last:'ينصهر عند أعلى حرارة',src:'https://periodic-table.rsc.org/',refs:[80,50,82,30,13,47,79,29,26,78,74].map(n=>'https://periodic-table.rsc.org/element/'+n),
  show:v=>'نحو '+(v<0?tbNum(-v)+' تحت الصفر':tbNum(v)+' درجة مئوية'),items:[['الزئبق',-39],['القصدير',232],['الرصاص',327],['الزنك',420],['الألمنيوم',660],['الفضة',962],['الذهب',1064],['النحاس',1085],['الحديد',1538],['البلاتين',1768],['التنغستن',3414]],
  sets:'037a 148a 259a 0369 147a 258a 0479 136a 2568 0157 249a 1358 0268 379a 1469 0358'},
 space:{g:'science',q:'رتّبوا رحلات الفضاء حسب سنة الإطلاق',first:'الأقدم إطلاقاً',last:'الأحدث إطلاقاً',src:'https://www.nasa.gov/history/dawn-of-the-space-age/',
  refs:['https://nssdc.gsfc.nasa.gov/planetary/chrono_astronaut.html','https://jpl.nasa.gov/about/history.php','https://science.nasa.gov/mission/hubble/overview/hubble-timeline/hubble-history-timeline-full-text/','https://science.nasa.gov/resource/cassini-huygens-launch/','https://science.nasa.gov/mission/new-horizons/','https://science.nasa.gov/planetary-science/programs/mars-exploration/mission-timeline/','https://science.nasa.gov/mission/webb/webb-mission-timeline/'],
  show:v=>'انطلقت '+tbNum(v),items:[['سبوتنيك ١',1957],['إكسبلورر ١',1958],['أبولو ١١',1969],['فوياجر ١',1977],['تلسكوب هابل',1990],['كاسيني إلى زحل',1997],['نيو هورايزنز إلى بلوتو',2006],['كيوريوسيتي إلى المريخ',2011],['بيرسفيرنس إلى المريخ',2020],['تلسكوب جيمس ويب',2021]],
  sets:'0369 1479 2589 0258 1368 0479 2357 1469 0137 2468 3589 0246 1578 3679 0148 2569'},
 arabun:{g:'world',q:'رتّبوا الدول العربية حسب سنة انضمامها للأمم المتحدة',first:'الأقدم انضماماً',last:'الأحدث انضماماً',src:'https://www.un.org/en/about-us/growth-in-un-membership',refs:['https://www.un.org/sites/un2.un.org/files/un_member_states_2025.pdf'],
  show:v=>'انضمت '+tbNum(v),items:[['الأردن',1955],['المغرب',1956],['الصومال',1960],['موريتانيا',1961],['الجزائر',1962],['الكويت',1963],['البحرين',1971],['جزر القمر',1975],['جيبوتي',1977]],
  sets:'0246 1357 2468 0358 1478 0257 1368 0478 2356 0137 1458 2678 0348 1256 0567 3478'},
 nobel:{g:'world',q:'رتّبوا الأسماء حسب سنة أول جائزة نوبل لها',first:'الأقدم جائزة',last:'الأحدث جائزة',src:'https://www.nobelprize.org/prizes/lists/all-nobel-prizes/all/',
  show:v=>'نوبل '+tbNum(v),items:[['فيلهلم رونتغن',1901],['ماري كوري',1903],['إرنست رذرفورد',1908],['ألبرت أينشتاين',1921],['ألكسندر فليمنغ',1945],['الأم تيريزا',1979],['نجيب محفوظ',1988],['نيلسون مانديلا',1993],['أحمد زويل',1999],['عمر ياغي',2025]],
  sets:'0369 1479 2589 0258 1368 0479 2357 1469 0137 2468 3589 0246 1578 3679 0148 2569'},
 landmark:{g:'world',q:'رتّبوا المعالم حسب سنة تسجيلها في التراث العالمي',first:'الأقدم تسجيلاً',last:'الأحدث تسجيلاً',src:'https://whc.unesco.org/en/list/',refs:[1,114,252,307,326,438,545,668,166].map(n=>'https://whc.unesco.org/en/list/'+n+'/'),
  show:v=>'سُجّل '+tbNum(v),items:[['جزر غالاباغوس',1978],['برسبوليس',1979],['تاج محل',1983],['تمثال الحرية',1984],['البتراء',1985],['سور الصين العظيم',1987],['الكرملين والساحة الحمراء',1990],['أنغكور',1992],['دار أوبرا سيدني',2007]],
  sets:'0246 1357 2468 0358 1478 0257 1368 0478 2356 0137 1458 2678 0348 1256 0567 3478'},
 kings:{g:'world',q:'رتّبوا ملوك المملكة العربية السعودية حسب تولّي الحكم',first:'الأول',last:'الأحدث',src:'https://saudipedia.com/en/list-of-kings-of-saudi-arabia',refs:['https://mofa.gov.sa/en/ksa/Pages/history.aspx'],
  show:v=>'الترتيب '+tbNum(v),items:[['الملك عبدالعزيز',1],['الملك سعود',2],['الملك فيصل',3],['الملك خالد',4],['الملك فهد',5],['الملك عبدالله',6],['الملك سلمان',7]],
  sets:'0246 1356 0145 2356 0256 1346 0346 1245 0136 2456 0235 1456 0125 3456 0156 1234'},
 dense:{g:'science',q:'رتّبوا العناصر حسب الكثافة',first:'الأقل كثافة',last:'الأعلى كثافة',src:'https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/CSV',
  show:v=>tbNum(v)+' غم/سم³',items:[['ليثيوم',0.534],['بوتاسيوم',0.89],['صوديوم',0.97],['مغنيسيوم',1.74],['ألمنيوم',2.7],['تيتانيوم',4.5],['زنك',7.134],['حديد',7.874],['نحاس',8.933],['فضة',10.501],['رصاص',11.342],['زئبق',13.534],['ذهب',19.282],['بلاتين',21.46]],
  sets:'048d 159c 26ad 037b 148c 259d 036a 17bd 28cd 135b 046c 279b 13ad 068b 24ac 357d'},
 boil:{g:'science',q:'رتّبوا العناصر حسب درجة الغليان',first:'يغلي عند أقل حرارة',last:'يغلي عند أعلى حرارة',src:'https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/CSV',
  show:v=>tbNum(v)+' كلفن',items:[['هيليوم',4.22],['هيدروجين',20.28],['نيتروجين',77.36],['أكسجين',90.2],['كلور',239.11],['بروم',331.95],['يود',457.55],['زئبق',629.88],['كبريت',717.75],['صوديوم',1156],['مغنيسيوم',1363],['رصاص',2022],['فضة',2435],['ذهب',3129]],
  sets:'048d 159c 26ad 037b 148c 259d 036a 17bd 28cd 135b 046c 279b 13ad 068b 24ac 357d'},
 arabsite:{g:'world',q:'رتّبوا المواقع العربية حسب سنة تسجيلها في التراث العالمي',first:'الأقدم تسجيلاً',last:'الأحدث تسجيلاً',src:'https://whc.unesco.org/en/list/',refs:['https://whc.unesco.org/en/list/20/','https://whc.unesco.org/en/list/23/','https://whc.unesco.org/en/list/170/','https://whc.unesco.org/en/list/192/','https://whc.unesco.org/en/list/294/','https://whc.unesco.org/en/list/331/','https://whc.unesco.org/en/list/385/','https://whc.unesco.org/en/list/433/','https://whc.unesco.org/en/list/499/','https://whc.unesco.org/en/list/565/','https://whc.unesco.org/en/list/611/','https://whc.unesco.org/en/list/836/','https://whc.unesco.org/en/list/1186/','https://whc.unesco.org/en/list/1377/'],
  show:v=>'سُجّل '+tbNum(v),items:[['دمشق القديمة',1979],['تدمر',1980],['فاس القديمة',1981],['شبام',1982],['بعلبك',1984],['مراكش',1985],['صنعاء القديمة',1986],['قلعة بهلاء',1987],['القيروان',1988],['قصبة الجزائر',1992],['زبيد',1993],['وليلي',1997],['وادي الحيتان',2005],['وادي رم',2011]],
  sets:'048d 159c 26ad 037b 148c 259d 036a 17bd 28cd 135b 046c 279b 13ad 068b 24ac 357d'}
,oscarsclassic:{"g":"world","q":"رتّبوا الأفلام حسب سنة حفل الأوسكار الذي فازت فيه بأفضل فيلم","first":"الأقدم فوزًا","last":"الأحدث فوزًا","src":"https://awardsdatabase.oscars.org/","items":[["لورنس العرب",1963],["صوت الموسيقى",1966],["العراب",1973],["روكي",1977],["عربات النار",1982],["أماديوس",1985],["صمت الحملان",1992],["تايتانيك",1998]],"sets":"0246 1357 0145 2367 0257 1346 0347 1256 0136 2457 0235 1467 0127 3456 0167 2345",show:v=>tbNum(v)},
f1first:{"g":"sport","q":"رتّبوا سائقي الفورمولا ١ حسب سنة أول لقب عالمي للسائقين","first":"الأسبق لقبًا","last":"الأحدث لقبًا","src":"https://www.fia.com/sites/default/files/imola_-_media_kit_-_2025.pdf","items":[["إيمرسون فيتيبالدي",1972],["نيكي لاودا",1975],["جيمس هانت",1976],["ماريو أندريتي",1978],["آلان جونز",1980],["نيلسون بيكيه",1981],["كيكي روزبرغ",1982],["آلان بروست",1985]],"sets":"0246 1357 0145 2367 0257 1346 0347 1256 0136 2457 0235 1467 0127 3456 0167 2345",show:v=>tbNum(v)}
,winterfirst:{"g":"sport","q":"رتّبوا المدن حسب أول استضافة للألعاب الأولمبية الشتوية","first":"الأقدم استضافة","last":"الأحدث استضافة","src":"https://stillmed.olympics.com/media/Document%20Library/OlympicOrg/Documents/Document-Set-Teachers-The-Main-Olympic-Topics/The-Modern-Olympic-Games.pdf#page=22","items":[["شاموني",1924],["سان موريتز",1928],["ليك بلاسيد",1932],["غارميش بارتنكيرشن",1936],["أوسلو",1952],["كورتينا دامبيتسو",1956],["سكوا فالي",1960],["إنسبروك",1964],["غرونوبل",1968],["سابورو",1972],["سراييفو",1984],["كالغاري",1988],["ألبيرفيل",1992],["ليلّهامر",1994],["ناغانو",1998],["سولت ليك سيتي",2002],["تورينو",2006],["فانكوفر",2010]],"sets":"0139 01ab 027g 036g 046f 057e 069f 07eg 0adh 128e 137g 148a 159d 16cd 18bg 1cef 23ch 24eg 269d 27ef 2adg 34bh 368d 37df 3adf 45dh 47de 4adh 57af 5acf 68df 78dh",show:v=>tbNum(v)+' م'}
,olynoc:{"g":"sport","q":"رتّبوا نسخ الألعاب الأولمبية الصيفية حسب عدد اللجان الأولمبية الوطنية المشاركة","first":"الأقل عدداً","last":"الأكبر عدداً","src":"https://stillmed.olympics.com/media/Documents/Olympic-Games/Factsheets/The-Games-of-the-Olympiad.pdf","items":[["سانت لويس 1904",12],["أثينا 1896",14],["لندن 1908",22],["باريس 1900",24],["ستوكهولم 1912",28],["أنتويرب 1920",29],["لوس أنجلوس 1932",37],["باريس 1924",44],["برلين 1936",49],["لندن 1948",59],["هلسنكي 1952",69],["موسكو 1980",80],["روما 1960",83],["مونتريال 1976",92],["طوكيو 1964",93],["لوس أنجلوس 1984",140],["سيول 1988",159],["برشلونة 1992",169],["أتلانتا 1996",197],["سيدني 2000",199],["لندن 2012",204],["ريو 2016",205]],"sets":"05bh 16ci 27dj 38ek 49fl 05ag 16bh 27ci 38dj 49ek 5afl 06bg 17ch 28di 39ej 4afk"}
};
const tbNum=v=>v.toLocaleString('ar-EG',{useGrouping:false});
/* Each character is a base-36 index into the series items. Append sets only at the end so IDs stay stable. */
const TB_SETS=Object.entries(TB_SERIES).flatMap(([series,s])=>s.sets.split(' ').map((code,i)=>({
 id:'tb-'+series+'-'+String(i+1).padStart(2,'0'),series,items:[...code].map(c=>{const [name,value]=s.items[parseInt(c,36)];return {name,value}})
})));
const tbSetById=id=>TB_SETS.find(s=>s.id===id);

const TB_CFG={play:'group',lvl:2,teams:2,rounds:5,time:45,topic:'all',names:['','','','']};
let TB=null,tbTick=0,tbDrag=null,tbDragEnd=-1e4;
const tbTopic=v=>TB_GROUPS.some(([id])=>id===v)?v:'all';
const tbNow=()=>Date.now()+(TB?.online?tbNet.offset:0); // online deadlines are written in server time
const tbPerm=o=>Array.isArray(o)&&o.length===TB_SIZE&&[0,1,2,3].every(r=>o.includes(r));
/* Online cards freeze once locked, sent, or past the deadline. Local play has no such states. */
const tbCanMove=g=>!!g&&g.phase==='play'&&!(g.online&&(g.done[OL.me]||g.sent||tbNow()>=g.deadline));

const tbReduced=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const tbLimit=n=>[3,5,8].includes(+n)?+n:5;
const tbTeam=g=>g.online?OL.me:g.ai?0:(g.round-1+g.step)%g.n; // local teams rotate who starts; index 1 is the AI
const tbSet=(g,team=tbTeam(g))=>tbSetById(g.plan[g.round-1][team]);
const tbHits=order=>order.reduce((n,rank,slot)=>n+(rank===slot?1:0),0);
/* No card starts in its own place, so leaving the cards untouched never earns a point. */
function tbDeal(){let a;do{a=shuf([0,1,2,3])}while(tbHits(a));return a}

/* Same series for everyone in a round; a set is never dealt twice in one match. */
function tbPlan(rounds,n,topic='all'){
 const series=shuf(Object.keys(TB_SERIES).filter(k=>topic==='all'||TB_SERIES[k].g===topic)),used=new Set();let seen=bankSeenRead('tartib');
 const plan=Array.from({length:rounds},(_,r)=>{
  const all=TB_SETS.filter(s=>s.series===series[r%series.length]&&!used.has(s.id));
  const fresh=shuf(all.filter(s=>!seen.includes(s.id)));
  if(fresh.length<n){const ids=new Set(all.map(s=>s.id));seen=seen.filter(id=>!ids.has(id))}
  const pick=fresh.concat(shuf(all.filter(s=>!fresh.includes(s)))).slice(0,n).map(s=>s.id);
  pick.forEach(id=>used.add(id));seen=seen.concat(pick);return pick;
 });
 bankSeenWrite('tartib',seen);return plan;
}
/* The AI only blurs its own set's ranks by level. It never reads the player's order. */
function tbAiOrder(level){
 const blur=[0,3.4,2,1][level]||2;
 return [0,1,2,3].map(rank=>({rank,at:rank+(Math.random()-Math.random())*blur})).sort((a,b)=>a.at-b.at).map(x=>x.rank);
}

/* ---------- Setup ---------- */
const TB_RULES=[['الفكرة','أربع بطاقات مخلوطة، ومهمتكم ترجعونها لترتيبها الصحيح حسب المطلوب فوق اللوحة.'],
 ['سير الجولة',['لكل فريق بطاقات مختلفة من نفس الموضوع، عشان ما ينكشف الجواب لأحد.','اضغطوا بطاقة ثم بطاقة ثانية وتتبادل أماكنها، أو اسحبوها من المقبض. من الكيبورد استخدموا السهم فوق وتحت.','بعد ما يثبّت الكل ترتيبهم، تنكشف القيم والأماكن الصحيحة مرة وحدة.']],
 ['النقاط',['كل بطاقة في مكانها الصحيح بنقطة وحدة، والحد الأعلى ٤ نقاط بالجولة.','كل البطاقات تبدأ في غير مكانها الصحيح.']],
 ['الوقت','يبدأ العد لما يضغط الفريق «جاهزين». وإذا خلص الوقت يتثبّت ترتيبكم الحالي كما هو.'],
 ['أونلاين','من ٢ إلى ٤ لاعبين، كل واحد يرتّب على جواله بنفس الوقت. ما يظهر ترتيب أحد قبل الكشف، وإذا خلص الوقت ينحسب آخر ترتيب وصل للمضيف.'],
 ['الفوز','الأعلى نقاط بعد آخر جولة، والتعادل يبقى تعادل.']];
function tbOpen(){TB_CFG.play=hubFilter==='ai'?'ai':'group';tbSetup()}
function tbGrab(){document.querySelectorAll('.tb-name').forEach((el,i)=>{TB_CFG.names[i]=el.value})}
function tbSetOption(k,v){tbGrab();TB_CFG[k]=k==='topic'?tbTopic(v):+v;tbSetup()}
function tbSetup(){
 tbStop();TB=null;RULES.tartib=TB_RULES;scr('tartib-setup');const c=TB_CFG,ai=c.play==='ai';
 const row=(k,list)=>`<div class="ch">${list.map(([v,l])=>`<button type="button" class="${c[k]===v?'on':''}" onclick="tbSetOption('${k}','${v}')">${l}</button>`).join('')}</div>`;
 app.innerHTML=`<h1>رتّبها</h1><p>أربع بطاقات مخلوطة. رجّعوها لترتيبها الصحيح.</p>${rulesBox('tartib')}
${selectedModeBadge(c.play)}${ai?`<h3>مستوى الذكاء الاصطناعي</h3>${aiLevels(c.lvl,v=>`tbSetOption('lvl',${v})`)}`:`<h3>عدد الفرق</h3>${row('teams',[[2,'٢'],[3,'٣'],[4,'٤']])}`}
<h3>${ai?'اسمك':'أسماء الفرق'}</h3>${Array.from({length:ai?1:c.teams},(_,i)=>`<input class="tb-name" maxlength="20" value="${esc(c.names[i]||'')}" placeholder="${ai?'أنت':'الفريق '+num(i+1)}">`).join('')}
<h3>التصنيف</h3>${row('topic',TB_GROUPS)}
<h3>عدد الجولات</h3>${row('rounds',[[3,'٣'],[5,'٥'],[8,'٨']])}
<h3>وقت الترتيب</h3>${row('time',[[30,'٣٠ ثانية'],[45,'٤٥ ثانية'],[60,'دقيقة'],[0,'بدون وقت']])}
<button type="button" class="big" onclick="tbStart()">ابدأ اللعب</button>`;
}
function tbStart(){
 tbGrab();tbStop();const c=TB_CFG,ai=c.play==='ai',n=ai?2:Math.min(4,Math.max(2,c.teams)),rounds=limitRounds(tbLimit(c.rounds));
 let names=Array.from({length:n},(_,i)=>(c.names[i]||'').trim()||(ai?'أنت':'الفريق '+num(i+1)));
 names=names.map((x,i)=>names.indexOf(x)<i?x+' '+num(i+1):x);if(ai)names[1]=aiNm(c.lvl);
 TB={ai:ai?c.lvl:0,names,n,sc:names.map(()=>0),rounds,time:c.time,plan:tbPlan(rounds,n,tbTopic(c.topic)),round:1,step:0,i:0,phase:'ready',locked:[],gain:[],order:[],sel:-1,deadline:0,late:[],say:''};
 ai?tbReady():tbDraw();
}

/* ---------- Turn flow ---------- */
function tbStop(){if(tbTick){clearInterval(tbTick);tbTick=0}tbDragCancel()}
function tbLeft(g){return g.deadline?Math.min(g.time,Math.max(0,Math.ceil((g.deadline-tbNow())/1000))):0}
function tbTicker(g){
 tbStop();
 tbTick=setInterval(()=>{
  if(TB!==g||g.phase!=='play'||g.online&&!OL.on){tbStop();return}
  const left=tbLeft(g),el=document.getElementById('tb-time');
  if(el&&el.textContent!==num(left)){el.textContent=num(left);el.parentElement.classList.toggle('urgent',left<=5)}
  if(left<=0)g.online?tbNetTimeUp(g):tbConfirm(true);
 },200);
}
function tbReady(){
 const g=TB;if(!g||g.phase!=='ready')return;
 g.phase='play';g.order=tbDeal();g.sel=-1;g.say='';g.deadline=g.time?Date.now()+g.time*1000:0;tbDraw();
 if(g.deadline)tbTicker(g);
}
function tbSwap(a,b){
 const g=TB;if(!tbCanMove(g)||a===b||![a,b].every(x=>Number.isInteger(x)&&x>=0&&x<TB_SIZE))return false;
 const before=[a,b].map(tbRect),items=tbSet(g).items;
 [g.order[a],g.order[b]]=[g.order[b],g.order[a]];g.sel=-1;g.say='تبادلت «'+items[g.order[a]].name+'» و«'+items[g.order[b]].name+'»';
 tbList();tbFocus(b);if(g.online)tbNetSend('draft');
 if(!tbReduced())[[b,before[0]],[a,before[1]]].forEach(([slot,from])=>{
  const el=tbCard(slot),to=el?.getBoundingClientRect();if(!el?.animate||!from||!to)return;
  el.animate([{transform:`translateY(${from.top-to.top}px) scale(1.03)`},{transform:'none'}],{duration:230,easing:'cubic-bezier(.2,1.15,.4,1)'});
 });
 return true;
}
function tbTap(slot){
 const g=TB;if(!tbCanMove(g))return;
 if(g.sel<0){g.sel=slot;g.say='اختاروا البطاقة اللي تتبادل مع «'+tbSet(g).items[g.order[slot]].name+'»'}
 else if(g.sel===slot){g.sel=-1;g.say=''}
 else{tbSwap(g.sel,slot);return}
 tbList();tbFocus(slot);
}
function tbConfirm(late=false){
 const g=TB;if(!g||g.phase!=='play')return;if(g.online){tbNetLock();return}tbStop();
 const team=tbTeam(g);g.locked[team]=g.order.slice();if(late===true)g.late.push(team);g.step++;g.i++;g.sel=-1;
 if(g.ai&&g.step<g.n){g.locked[1]=tbAiOrder(g.ai);g.step=g.n}
 if(g.step>=g.n)tbReveal();else{g.phase='ready';tbDraw()}
}
function tbReveal(){
 const g=TB;if(!g||g.phase!=='play')return; // the phase change below makes scoring happen exactly once
 g.phase='reveal';g.gain=g.locked.map(tbHits);g.gain.forEach((v,i)=>{g.sc[i]+=v});if(g.online)tbNetSync();tbDraw();
}
function tbNext(){
 const g=TB;if(!g||g.phase!=='reveal'||g.online)return; // online rounds advance through tbNetNext
 if(g.round>=g.rounds){g.phase='end';tbDraw();return}
 Object.assign(g,{round:g.round+1,step:0,i:g.i+1,phase:'ready',locked:[],gain:[],late:[],order:[]});
 // Alternate who goes first in local play; against the AI the player always acts and nothing is shown early.
 if(g.ai){tbReady()}else tbDraw();
}

/* ---------- Drawing ---------- */
const tbCard=slot=>document.querySelector('.tb-card[data-slot="'+slot+'"]');
const tbRect=slot=>tbCard(slot)?.getBoundingClientRect();
const tbFocus=slot=>{try{tbCard(slot)?.focus({preventScroll:true})}catch(e){}};
const tbBoard=(g,on=-1)=>`<div class="sb">${g.names.map((n,i)=>`<div class="tm ${i===on?'on':''}" style="--c:${COL[i]}"><span>${esc(n)}</span><b>${num(g.sc[i])}</b></div>`).join('')}</div>`;
const tbEdge=(cls,text)=>`<div class="tb-edge ${cls}"><i aria-hidden="true"></i>${text}</div>`;
function tbList(){
 const g=TB,list=document.getElementById('tb-list'),say=document.getElementById('tb-say');if(!g||!list)return;
 const items=tbSet(g).items,off=tbCanMove(g)?'':'disabled';
 list.classList.toggle('is-dealt',!list.childElementCount); // the drop-in plays on the first deal only, not on every swap
 list.innerHTML=g.order.map((rank,slot)=>`<li style="--n:${slot}"><span class="tb-slot" aria-hidden="true">${num(slot+1)}</span><button type="button" ${off} class="tb-card ${g.sel===slot?'is-picked':''}" data-slot="${slot}" aria-pressed="${g.sel===slot}" aria-label="المكان ${num(slot+1)}: ${items[rank].name}"><span>${items[rank].name}</span><i class="tb-grip" aria-hidden="true"></i></button></li>`).join('');
 if(say)say.textContent=off?(g.done[OL.me]||g.sent?'انحفظ ترتيبك. ننتظر الباقين.':'خلص الوقت، وانحسب آخر ترتيب وصل للمضيف.'):g.say||'اضغطوا بطاقتين تتبادل أماكنها.';
}
function tbResult(g,team){
 const set=tbSet(g,team),show=TB_SERIES[set.series].show,order=g.locked[team];
 return `<section class="tb-panel" style="--c:${COL[team]}"><h2><span>${esc(g.names[team])}</span><b>+${num(g.gain[team])}</b></h2>${g.late.includes(team)?'<p class="tb-late">خلص الوقت، وانحسب الترتيب الموجود.</p>':''}<ol>${set.items.map((it,slot)=>{const ok=order[slot]===slot;
  return `<li class="tb-row ${ok?'ok':'no'}" style="--n:${slot}"><span class="tb-slot">${num(slot+1)}</span><span class="tb-fact"><b>${it.name}</b><small>${show(it.value)}</small></span><span class="tb-mark">${ok?'✓ في مكانها':'✗ وضعتم: '+set.items[order[slot]].name}</span></li>`}).join('')}</ol></section>`;
}
function tbDraw(){
 const g=TB;if(!g||location.hash!=='#tartib')return;scr('tartib-'+(g.phase==='end'?'end':g.phase+'-'+g.i));
 if(g.phase==='end'){
  const top=Math.max(...g.sc),w=g.sc.map((v,i)=>v===top?i:-1).filter(i=>i>=0);
  if(g.online){
   app.innerHTML=`${tbNetHead(g)}<h1>انتهت اللعبة</h1>${tbBoard(g)}<div class="win">${w.length>1?'🤝 تعادل':'🏆 فاز '+esc(g.names[w[0]])}</div>
${OL.host?'<button type="button" class="big" onclick="tbNetNext()">العبوا من جديد</button>':'<p class="ng2-wait" role="status">بانتظار المضيف إذا يبي يعيدها…</p>'}<button type="button" class="big x" onclick="olLeave()">خروج</button>`;
   olRec(g.names,g.sc,w.length===1?w:[]);return;
  }
  app.innerHTML=`<h1>انتهت اللعبة</h1>${tbBoard(g)}<div class="win">${g.ai?aiEndTxt(g.sc[0],g.sc[1]):w.length>1?'🤝 تعادل':'🏆 فاز '+esc(g.names[w[0]])}</div>
<button type="button" class="big" onclick="tbStart()">العبوا من جديد</button><button type="button" class="big x" onclick="tbSetup()">رجوع للإعدادات</button><a href="#" class="big cta x">كل الألعاب</a>`;return;
 }
 const head=`<p>الجولة ${num(g.round)} من ${num(g.rounds)}</p>`,series=TB_SERIES[tbSet(g,0).series];
 const tag=`<span class="tb-tag is-${series.g}">${TB_GROUPS.find(([id])=>id===series.g)[1]}</span>`;
 if(g.phase==='ready'){
  const name=esc(g.names[tbTeam(g)]);
  app.innerHTML=`${tbBoard(g,tbTeam(g))}${head}<div class="tb-ready"><small>${g.step?'انحفظ الترتيب، والنتيجة بعد آخر فريق':'موضوع الجولة'}</small>${tag}<b>${series.q}</b><p>الدور على <strong>${name}</strong>${g.time?`، ومعكم ${num(g.time)} ثانية`:''}</p></div>
<button type="button" class="big" id="tb-go" onclick="tbReady()">جاهزين</button>`;
  try{document.getElementById('tb-go').focus({preventScroll:true})}catch(e){}return;
 }
 if(g.phase==='play'){
  app.innerHTML=`${g.online?tbNetHead(g):''}${tbBoard(g,g.online?-1:tbTeam(g))}${head}<div class="au-q">${tag}${series.q}</div>${g.online?'<div id="tb-net" class="tb-net" aria-label="من ثبّت ترتيبه"></div>':''}
${g.deadline?`<div class="tb-clock" role="timer" aria-label="الوقت المتبقي"><b id="tb-time">${num(tbLeft(g))}</b> ثانية</div>`:''}
<div class="tb-table">${tbEdge('is-first',series.first)}<ol id="tb-list" class="tb-list" aria-label="من ${series.first} إلى ${series.last}"></ol>${tbEdge('is-last',series.last)}</div>
<p id="tb-say" class="tb-say" role="status"></p><button type="button" class="big" id="tb-lock" onclick="tbConfirm()">${g.online?'ثبّت ترتيبي':'ثبّتوا الترتيب'}</button>`;tbList();if(g.online)tbNetStatus();return;
 }
 app.innerHTML=`${g.online?tbNetHead(g):''}${tbBoard(g)}${head}<div class="au-q">${series.q}<small>من ${series.first} إلى ${series.last}</small></div><div class="tb-panels">${g.names.map((_,i)=>tbResult(g,i)).join('')}</div>
${g.online&&!OL.host?'<p class="ng2-wait" role="status">بانتظار المضيف يكمل…</p>':`<button type="button" class="big" onclick="${g.online?'tbNetNext':'tbNext'}()">${g.round>=g.rounds?'النتيجة النهائية':'الجولة التالية'}</button>`}`;
}

/* ---------- Online: 2 to 4 phones through the existing room code (OL + NG2 hooks) ----------
   The host deals, times, scores and publishes. Guests send only their own order, in the same {m,r,q,v} envelope as NG2.
   Honest limit: this is client-only. The host validates every message, but a modified client could still read the
   public question bank or the raw room; the interface itself never shows another player's order before the reveal. */
const TB_NET_TIMES=[30,45,60];
const tbNet={offset:0,ref:null,seq:0};
/* Phones disagree about the time, so deadlines use Firebase's own server clock offset. */
function tbNetClock(){
 if(tbNet.ref===OL.ref)return;const ref=tbNet.ref=OL.ref;tbNet.offset=0;
 try{OL.db.ref('.info/serverTimeOffset').once('value').then(s=>{
  const v=Number(s.val())||0;if(tbNet.ref!==ref||!v)return;tbNet.offset=v;
  if(!TB?.online||TB.phase!=='play')return;
  if(OL.host){TB.deadline+=v;tbNetSync()}else{TB.shut=false;tbList();tbNetStatus()} // a fast phone clock may have frozen the cards early
 }).catch(()=>{})}catch(e){}
}
const tbNetHead=g=>`<div id="tb-net-head">${ng2Banner(g)}</div>`;
function tbNetCfg(){
 tbNetClock();
 return '<h3>التصنيف</h3>'+olCh('topic',TB_GROUPS)+'<h3>عدد الجولات</h3>'+olCh('rounds',[[3,'٣'],[5,'٥'],[8,'٨']])+'<h3>وقت الترتيب</h3>'+olCh('time',[[30,'٣٠ ثانية'],[45,'٤٥ ثانية'],[60,'دقيقة']]);
}
const tbNetBrief=c=>TB_GROUPS.find(([id])=>id===tbTopic(c.topic))[1]+' · '+num(TB_NET_TIMES.includes(+c.time)?+c.time:45)+' ثانية · ';
function tbNetGo(){
 if(!OL.on||!OL.host||OL.g!=='tartib'||!OL.room||!OL.ref)return false;
 const ps=Object.entries(OL.room.pl||{}).sort((a,b)=>a[1].i-b[1].i),n=ps.length;if(n<2||n>4)return false;
 // Someone may have left the lobby and freed a seat; close the gap before dealing.
 if(ps.some(([,x],i)=>x.i!==i)){const seats={};ps.forEach(([u,x],i)=>{seats[u]={n:x.n,i}});OL.ref.child('pl').set(seats)}
 tbStop();tbNetClock();OL.mid=Math.max(Date.now(),(Number(OL.mid)||0)+1);OL.me=0;app.dataset.view='tartib';
 let names=ps.map(([,x])=>String(x.n||'لاعب').slice(0,20));names=names.map((x,i)=>names.indexOf(x)<i?x+' '+num(i+1):x);
 const rounds=limitRounds(tbLimit(OL.cfg.rounds)),time=TB_NET_TIMES.includes(+OL.cfg.time)?+OL.cfg.time:45;
 TB={online:true,ai:0,mid:OL.mid,uids:ps.map(([u])=>u),names,n,sc:names.map(()=>0),rounds,time,plan:tbPlan(rounds,n,tbTopic(OL.cfg.topic)),round:0,step:0};
 tbNetRound(TB);return true;
}
function tbNetRound(g){
 const round=g.round+1;
 Object.assign(g,{round,i:round,phase:'play',key:Math.random().toString(36).slice(2,8).padEnd(6,'0'),deal:g.names.map(tbDeal),done:g.names.map(()=>false),
  drafts:[],seq:g.names.map(()=>0),locked:[],gain:[],late:[],sel:-1,say:'',sent:false,shut:false,deadline:tbNow()+g.time*1000});
 g.order=g.deal[OL.me].slice();tbNetSync();tbTicker(g);tbDraw();
}
/* Opponents' orders are not published while anyone is still arranging, only who has locked. */
function tbNetSync(){
 const g=TB;if(!g?.online||!OL.on||!OL.host||!OL.ref)return;
 const {mid,names,n,sc,rounds,time,round,phase,key,deal,done,late,gain,deadline}=g;
 const st0=JSON.stringify({online:true,mid,names,n,sc,rounds,time,round,phase,key,deal,done,deadline,row:g.plan[round-1],
  locked:phase==='play'?[]:g.locked,gain:phase==='play'?[]:gain,late:phase==='play'?[]:late});
 OL.ref.update({ph:'play',mid,st:st0}).catch(()=>{});
}
function tbNetDecode(raw){
 const bad=x=>{throw Error('bad state: '+x)},int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 if(!raw||raw.online!==true||!Array.isArray(raw.names)||!int(raw.names.length,2,4)||raw.names.some(x=>typeof x!=='string'))bad('names');
 const n=raw.names.length,full=a=>Array.isArray(a)&&a.length===n;
 if(!int(raw.rounds,1,8)||!int(raw.round,1,raw.rounds)||!['play','reveal','end'].includes(raw.phase)||!Number.isFinite(raw.mid)||typeof raw.key!=='string')bad('round');
 if(!full(raw.sc)||!raw.sc.every(v=>int(v,0,TB_SIZE*8))||!full(raw.done)||!full(raw.deal)||!raw.deal.every(tbPerm)||!Number.isFinite(raw.deadline))bad('table');
 if(!full(raw.row)||raw.row.some(id=>!tbSetById(id))||new Set(raw.row.map(id=>tbSetById(id).series)).size!==1)bad('sets');
 if(raw.phase!=='play'&&(!full(raw.locked)||!raw.locked.every(tbPerm)||!full(raw.gain)||!Array.isArray(raw.late)))bad('reveal');
 const plan=[];plan[raw.round-1]=raw.row;
 return {...raw,ai:0,n,plan,i:raw.round,step:0,sel:-1,say:'',sent:false,shut:false,order:[]};
}
/* The guest's own unsent-or-drafted order survives a page reload on the same phone. */
const TB_NET_DRAFT='lamma-tb-draft';
function tbNetKeep(g){try{sessionStorage.setItem(TB_NET_DRAFT,JSON.stringify({k:g.mid+g.key,o:g.order}))}catch(e){}}
function tbNetKept(g){try{const x=JSON.parse(sessionStorage.getItem(TB_NET_DRAFT)||'null');return x?.k===g.mid+g.key&&tbPerm(x.o)?x.o:null}catch(e){return null}}
function tbNetView(serialized){
 let g;try{g=tbNetDecode(JSON.parse(serialized))}catch(e){g=null}
 if(!g||!Number.isInteger(OL.me)||OL.me<0||OL.me>=g.n){
  tbStop();TB=null;app.innerHTML=(OL.ban||'')+'<p class="er">تعذر مزامنة الجولة. تأكدوا أن الكل يستخدم آخر نسخة من لمّة.</p><button type="button" class="big x" onclick="olLeave()">رجوع</button>';return;
 }
 tbNetClock();app.dataset.view='tartib';
 const old=TB,same=!!old?.online&&old.mid===g.mid&&old.key===g.key&&old.phase==='play';
 if(same&&g.phase==='play'&&document.getElementById('tb-list')){
  // Someone locked or the host's connection changed: refresh the status only, never the cards being dragged.
  const mine=old.done[OL.me];old.done=g.done;old.deadline=g.deadline;if(mine!==g.done[OL.me])tbList();tbNetStatus();return;
 }
 g.order=(same?old.order:tbNetKept(g)||g.deal[OL.me]).slice();g.sent=same&&old.sent;TB=g;
 g.phase==='play'?tbTicker(g):tbStop();tbDraw();
}
function tbNetStatus(){
 const g=TB;if(!g?.online||g.phase!=='play')return;
 const box=document.getElementById('tb-net'),lock=document.getElementById('tb-lock'),head=document.getElementById('tb-net-head');
 const put=(el,html)=>{if(el&&el.lmHtml!==html){el.lmHtml=html;el.innerHTML=html}};
 put(head,ng2Banner(g));
 put(box,g.names.map((x,i)=>`<span class="${g.done[i]?'is-in':''}" style="--c:${COL[i]}">${esc(x)}<b>${g.done[i]?'ثبّت ✓':'يرتّب…'}</b></span>`).join(''));
 if(lock)lock.disabled=!tbCanMove(g);
}
function tbNetTimeUp(g){
 if(OL.host){tbNetExpire();return}
 if(!g.shut){g.shut=true;tbDragCancel();tbList();tbNetStatus()} // wait for the host's verdict
}
/* Deadline: whoever has not locked is scored on the last order that reached the host, or the untouched deal (zero). */
function tbNetExpire(){
 const g=TB;if(!OL.host||!g?.online||g.phase!=='play'||tbNow()<g.deadline)return false;
 g.names.forEach((_,p)=>{if(!g.done[p]){g.locked[p]=(g.drafts[p]||g.deal[p]).slice();g.done[p]=true;g.late.push(p)}});
 tbStop();tbReveal();return true;
}
function tbNetSend(a){
 const g=TB;if(!g?.online||!OL.on||!OL.ref)return false;
 tbNet.seq=Math.max(tbNet.seq+1,Date.now());tbNetKeep(g);
 const data=JSON.stringify({m:g.mid,r:g.round,q:null,v:[g.key,olUid(),tbNet.seq,g.order.join('')].join('|')});
 if(OL.host)return tbNetHost(OL.me,a,data);
 OL.ref.child('acts').push({p:OL.me,a,v:data}).catch(()=>{if(a!=='lock'||TB!==g||g.phase!=='play')return;g.sent=false;g.say='ما وصل ترتيبك للمضيف. جرّب تثبّته مرة ثانية.';tbList();tbNetStatus()});
 return true;
}
function tbNetLock(){
 const g=TB;if(!g?.online||!tbCanMove(g))return;
 tbDragCancel();g.sel=-1;if(!OL.host)g.sent=true;
 tbNetSend('lock');if(TB===g&&g.phase==='play'){tbList();tbNetStatus()}
}
/* The only door for player input. Returns true only when the message really changed the match. */
function tbNetHost(p,a,data){
 const g=TB;if(!OL.on||!OL.host||OL.g!=='tartib'||!g?.online||!Number.isInteger(p)||p<0||p>=g.n||!['draft','lock'].includes(a))return false;
 if(typeof data!=='string'||data.length>240)return false;
 let x;try{x=JSON.parse(data)}catch(e){return false}
 if(!x||x.m!==g.mid||x.r!==g.round||typeof x.v!=='string')return false;          // another match or round
 const part=x.v.split('|'),[key,uid,rawSeq,rawOrder]=part,seq=Number(rawSeq);
 if(part.length!==4||key!==g.key||uid!==g.uids[p]||g.phase!=='play'||g.done[p])return false; // stale deal, wrong seat, already locked
 if(tbNow()>=g.deadline){tbNetExpire();return false}
 if(!Number.isSafeInteger(seq)||seq<=g.seq[p]||!/^[0-3]{4}$/.test(rawOrder))return false;   // replayed or malformed
 const order=[...rawOrder].map(Number);if(!tbPerm(order))return false;
 g.seq[p]=seq;g.drafts[p]=order;if(a==='draft')return true;
 g.locked[p]=order;g.done[p]=true;
 if(g.done.every(Boolean)){tbStop();tbReveal()}else{tbNetSync();tbNetStatus()}
 return true;
}
function tbNetNext(){
 const g=TB;if(!g?.online||!OL.on||!OL.host)return false;
 if(g.phase==='end')return tbNetGo();
 if(g.phase!=='reveal')return false;
 if(g.round>=g.rounds){g.phase='end';tbNetSync();tbDraw()}else tbNetRound(g);
 return true;
}

/* ---------- Input: tap, arrows, optional drag from the grip only so the page still scrolls ---------- */
function tbDragCancel(){if(!tbDrag)return;tbDrag.card.style.removeProperty('translate');tbDrag.card.classList.remove('is-dragged');document.querySelectorAll('.tb-card.is-target').forEach(e=>e.classList.remove('is-target'));tbDrag=null}
function tbDropSlot(y){for(let i=0;i<TB_SIZE;i++){const r=tbCard(i)?.closest('li').getBoundingClientRect();if(r&&y>=r.top&&y<=r.bottom)return i}return -1}
(()=>{
 const root=document.getElementById('app');if(!root)return;
 root.addEventListener('click',ev=>{const c=ev.target.closest?.('.tb-card');if(c&&performance.now()-tbDragEnd>90)tbTap(+c.dataset.slot)});
 root.addEventListener('keydown',ev=>{
  const c=ev.target.closest?.('.tb-card'),step=ev.key==='ArrowUp'?-1:ev.key==='ArrowDown'?1:0;if(!c||!step)return;
  ev.preventDefault();tbSwap(+c.dataset.slot,+c.dataset.slot+step);
 });
 root.addEventListener('pointerdown',ev=>{
  const grip=ev.target.closest?.('.tb-grip'),card=grip?.closest('.tb-card');if(!card||ev.button>0||tbDrag||!tbCanMove(TB))return;
  tbDrag={card,slot:+card.dataset.slot,y:ev.clientY,id:ev.pointerId,moved:false};
 });
 addEventListener('pointermove',ev=>{
  const d=tbDrag;if(!d||ev.pointerId!==d.id)return;if(!d.card.isConnected){tbDrag=null;return}
  const dy=ev.clientY-d.y;if(!d.moved&&Math.abs(dy)<6)return;d.moved=true;
  d.card.classList.add('is-dragged');d.card.style.translate='0 '+dy+'px';
  const over=tbDropSlot(ev.clientY);for(let i=0;i<TB_SIZE;i++)tbCard(i)?.classList.toggle('is-target',i===over&&i!==d.slot);
 },{passive:true});
 addEventListener('pointerup',ev=>{
  const d=tbDrag;if(!d||ev.pointerId!==d.id)return;const to=d.moved?tbDropSlot(ev.clientY):-1;if(d.moved)tbDragEnd=performance.now();
  tbDragCancel();if(to>=0&&to!==d.slot)tbSwap(d.slot,to);
 });
 addEventListener('pointercancel',ev=>{if(tbDrag?.id===ev.pointerId)tbDragCancel()});
 const leave=()=>{if(location.hash!=='#tartib'){tbStop();TB=null}};
 // Online, the room's own exit guard may cancel the first press and restore the hash, so decide after it has run.
 addEventListener('hashchange',()=>{TB?.online?setTimeout(leave,0):leave()});
})();
