/* ENGLISH_G2: first English for grade 2 (owner, Dec 2026) – kids who do not know the ABC yet.
   A path of short lessons, step by step: letters (upper and lower case, a word and a picture for each letter),
   reading short words (cat, pen, dog, sun …), colors and numbers, and small sentences.
   Every letter, word and sentence has a recorded clip in audio/en2 (Speko TTS, inworld-tts-2 "Ashley", speed 0.8):
   L<A-Z>.mp3 letter names, w_<word>.mp3 words, s<1-8>.mp3 sentences. Re-record a clip when its text changes.
   Lessons: ~10 short exercises, instant feedback with sounds, a wrong answer is never shown – the child tries again and the
   exercise comes back at the end; stars by mistakes, XP and a day streak. Progress in P.e2 {done:{id:stars}, acc:{id:%}, xp, days:[]}. */
const E2_LET=[["A","apple","🍎"],["B","ball","⚽"],["C","cat","🐱"],["D","dog","🐶"],["E","egg","🥚"],["F","fish","🐟"],["G","goat","🐐"],["H","hat","🎩"],
  ["I","ice cream","🍦"],["J","juice","🧃"],["K","kite","🪁"],["L","lion","🦁"],["M","moon","🌙"],["N","nose","👃"],["O","orange","🍊"],["P","pig","🐷"],
  ["Q","queen","👸"],["R","rabbit","🐰"],["S","sun","☀️"],["T","tree","🌳"],["U","umbrella","☂️"],["V","van","🚐"],["W","watermelon","🍉"],["X","box","📦"],
  ["Y","yo-yo","🪀"],["Z","zebra","🦓"]];
const E2_PIC={apple:"🍎",ball:"⚽",cat:"🐱",dog:"🐶",egg:"🥚",fish:"🐟",goat:"🐐",hat:"🎩","ice cream":"🍦",juice:"🧃",kite:"🪁",lion:"🦁",moon:"🌙",nose:"👃",
  orange:"🍊",pig:"🐷",queen:"👸",rabbit:"🐰",sun:"☀️",tree:"🌳",umbrella:"☂️",van:"🚐",watermelon:"🍉",box:"📦","yo-yo":"🪀",zebra:"🦓",
  bat:"🦇",rat:"🐀",map:"🗺️",bag:"🎒",man:"👨",pan:"🍳",can:"🥫",bed:"🛏️",pen:"🖊️",hen:"🐔",ten:"🔟",net:"🥅",web:"🕸️",six:"6",lip:"👄",pin:"📌",kid:"🧒",
  fox:"🦊",pot:"🍲",bus:"🚌",cup:"☕",bug:"🐛",nut:"🥜",red:"🔴",blue:"🔵",green:"🟢",yellow:"🟡",black:"⚫",white:"⚪",purple:"🟣",brown:"🟤",
  one:"1",two:"2",three:"3",four:"4",five:"5",seven:"7",eight:"8",nine:"9"};
E2_PIC.ten="10";
/* stages 10–17 (owner, Dec 2026: "more stages with words and sentences") */
Object.assign(E2_PIC,{cow:"🐄",horse:"🐴",duck:"🦆",sheep:"🐑",frog:"🐸",bird:"🐦",bee:"🐝",monkey:"🐒",mouse:"🐭",elephant:"🐘",
  mom:"👩",dad:"🧔",baby:"👶",boy:"👦",girl:"👧",grandma:"👵",grandpa:"👴",family:"👪",
  bread:"🍞",milk:"🥛",cake:"🍰",pizza:"🍕",banana:"🍌",cheese:"🧀",water:"💧",carrot:"🥕",grapes:"🍇",candy:"🍬",
  eye:"👁️",ear:"👂",hand:"✋",foot:"🦶",leg:"🦵",tooth:"🦷",hair:"💇",arm:"💪",
  book:"📖",pencil:"✏️",chair:"🪑",door:"🚪",house:"🏠",car:"🚗",clock:"⏰",phone:"📱","teddy bear":"🧸",school:"🏫",
  happy:"😀",sad:"😢",angry:"😠",tired:"😴",hot:"🥵",cold:"🥶"});
/* items that look or mean too much alike: never offered as each other's wrong option */
const E2_SAME=[["boy","kid"],["man","dad","grandpa"],["mouse","rat"],["bug","bee"],["girl","kid"],[2,10],[1,14],[11,16]];
const E2_HE={apple:"תפוח",ball:"כדור",cat:"חתול",dog:"כלב",egg:"ביצה",fish:"דג",goat:"עז",hat:"כובע","ice cream":"גלידה",juice:"מיץ",kite:"עפיפון",lion:"אריה",moon:"ירח",
  nose:"אף",orange:"תפוז",pig:"חזיר",queen:"מלכה",rabbit:"ארנב",sun:"שמש",tree:"עץ",umbrella:"מטרייה",van:"טנדר",watermelon:"אבטיח",box:"קופסה","yo-yo":"יו-יו",zebra:"זברה",
  bat:"עטלף",rat:"עכברוש",map:"מפה",bag:"תיק",man:"איש",pan:"מחבת",can:"פחית",bed:"מיטה",pen:"עט",hen:"תרנגולת",ten:"עשר",net:"רשת",web:"קורי עכביש",six:"שש",lip:"שפה",
  pin:"נעץ",kid:"ילד",fox:"שועל",pot:"סיר",bus:"אוטובוס",cup:"כוס",bug:"חרק",nut:"אגוז",red:"אדום",blue:"כחול",green:"ירוק",yellow:"צהוב",black:"שחור",white:"לבן",
  purple:"סגול",brown:"חום",one:"אחת",two:"שתיים",three:"שלוש",four:"ארבע",five:"חמש",seven:"שבע",eight:"שמונה",nine:"תשע",
  cow:"פרה",horse:"סוס",duck:"ברווז",sheep:"כבשה",frog:"צפרדע",bird:"ציפור",bee:"דבורה",monkey:"קוף",mouse:"עכבר",elephant:"פיל",
  mom:"אמא",dad:"אבא",baby:"תינוק",boy:"ילד",girl:"ילדה",grandma:"סבתא",grandpa:"סבא",family:"משפחה",
  bread:"לחם",milk:"חלב",cake:"עוגה",pizza:"פיצה",banana:"בננה",cheese:"גבינה",water:"מים",carrot:"גזר",grapes:"ענבים",candy:"סוכרייה",
  eye:"עין",ear:"אוזן",hand:"יד",foot:"כף רגל",leg:"רגל",tooth:"שן",hair:"שיער",arm:"זרוע",
  book:"ספר",pencil:"עיפרון",chair:"כיסא",door:"דלת",house:"בית",car:"מכונית",clock:"שעון",phone:"טלפון","teddy bear":"דובי",school:"בית ספר",
  happy:"שמח",sad:"עצוב",angry:"כועס",tired:"עייף",hot:"חם",cold:"קר"};
const E2_SENT=[null,["I see a cat.","👀🐱","אני רואה חתול."],["It is a big dog.","🐕","זה כלב גדול."],["The sun is yellow.","☀️💛","השמש צהובה."],["I have a red apple.","🍎","יש לי תפוח אדום."],
  ["This is my bag.","🎒","זה התיק שלי."],["The fish is in the box.","🐟📦","הדג בתוך הקופסה."],["I see two pigs.","🐷🐷","אני רואה שני חזירים."],["The bus is blue.","🚌💙","האוטובוס כחול."],
  ["I like pizza.","🍕❤️","אני אוהב/ת פיצה."],["I have a dog.","🙋🐶","יש לי כלב."],["I can swim.","🏊","אני יודע/ת לשחות."],["She is happy.","👧😀","היא שמחה."],
  ["He is my dad.","🧔","הוא אבא שלי."],["The cat is small.","🐈","החתול קטן."],["I eat a banana.","🍌","אני אוכל/ת בננה."],["The duck can swim.","🦆💧","הברווז יודע לשחות."],
  ["Where is the ball?","⚽❓","איפה הכדור?"],["The book is on the chair.","📖🪑","הספר על הכיסא."],["The frog is green.","🐸💚","הצפרדע ירוקה."],["My mom is tall.","👩📏","אמא שלי גבוהה."],
  ["I see three birds.","🐦🐦🐦","אני רואה שלוש ציפורים."],["It is a cow.","🐄","זו פרה."],["The baby is sad.","👶😢","התינוק עצוב."],["I have two hands.","✋✋","יש לי שתי ידיים."]];
const E2_UNITS=[
  {t:"האותיות A–F",d:"לומדים את האותיות הראשונות – גדולות וקטנות",c:"#f59f00",ls:[{k:"L",n:["A","B"]},{k:"L",n:["C","D"]},{k:"L",n:["E","F"]},{k:"R"}]},
  {t:"האותיות G–L",d:"עוד שש אותיות ומילה לכל אות",c:"#e8590c",ls:[{k:"L",n:["G","H"]},{k:"L",n:["I","J"]},{k:"L",n:["K","L"]},{k:"R"}]},
  {t:"האותיות M–R",d:"ממשיכים באלפבית",c:"#d6336c",ls:[{k:"L",n:["M","N"]},{k:"L",n:["O","P"]},{k:"L",n:["Q","R"]},{k:"R"}]},
  {t:"האותיות S–Z",d:"מסיימים את כל האותיות!",c:"#7048e8",ls:[{k:"L",n:["S","T"]},{k:"L",n:["U","V"]},{k:"L",n:["W","X"]},{k:"L",n:["Y","Z"]},{k:"R"}]},
  {t:"קוראים מילים עם a",d:"מחברים אותיות למילה: c + a + t = cat",c:"#1c7ed6",ls:[{k:"W",n:["cat","hat","bat"]},{k:"W",n:["rat","map","bag"]},{k:"W",n:["man","pan","can","van"]},{k:"R"}]},
  {t:"קוראים מילים עם e, i, o, u",d:"עוד מילים קצרות לקריאה",c:"#0ca678",ls:[{k:"W",n:["bed","pen","hen","net","web"]},{k:"W",n:["pig","six","lip","pin","kid"]},{k:"W",n:["dog","box","fox","pot"]},{k:"W",n:["sun","bus","cup","bug","nut"]},{k:"R"}]},
  {t:"צבעים",d:"red, blue, green …",c:"#e03131",ls:[{k:"W",n:["red","blue","green","yellow"]},{k:"W",n:["black","white","purple","brown","orange"]},{k:"R"}]},
  {t:"מספרים 1–10",d:"סופרים באנגלית",c:"#2f9e44",ls:[{k:"W",n:["one","two","three","four","five"]},{k:"W",n:["six","seven","eight","nine","ten"]},{k:"R"}]},
  {t:"משפטים קטנים",d:"מקשיבים, קוראים ומסדרים משפט",c:"#9c36b5",ls:[{k:"S",n:[1,2,3,4]},{k:"S",n:[5,6,7,8]},{k:"R"}]},
  {t:"בעלי חיים",d:"cow, horse, duck …",c:"#f08c00",ls:[{k:"W",n:["cow","horse","duck","sheep","frog"]},{k:"W",n:["bird","bee","monkey","mouse","elephant"]},{k:"R"}]},
  {t:"המשפחה שלי",d:"mom, dad, baby …",c:"#e64980",ls:[{k:"W",n:["mom","dad","baby","boy"]},{k:"W",n:["girl","grandma","grandpa","family"]},{k:"R"}]},
  {t:"אוכל",d:"bread, milk, pizza …",c:"#fd7e14",ls:[{k:"W",n:["bread","milk","cake","pizza","banana"]},{k:"W",n:["cheese","water","carrot","grapes","candy"]},{k:"R"}]},
  {t:"הגוף שלי",d:"eye, ear, hand …",c:"#1098ad",ls:[{k:"W",n:["eye","ear","hand","foot"]},{k:"W",n:["leg","tooth","hair","arm"]},{k:"R"}]},
  {t:"בבית ובבית הספר",d:"book, chair, house …",c:"#4c6ef5",ls:[{k:"W",n:["book","pencil","chair","door","school"]},{k:"W",n:["house","car","clock","phone","teddy bear"]},{k:"R"}]},
  {t:"איך אני מרגיש/ה?",d:"happy, sad, tired …",c:"#ae3ec9",ls:[{k:"W",n:["happy","sad","angry"]},{k:"W",n:["tired","hot","cold"]},{k:"R"}]},
  {t:"משפטים: I like, I have, I can",d:"משפטים על מה שאני אוהב/ת, מה יש לי ומה אני יודע/ת לעשות",c:"#7950f2",ls:[{k:"S",n:[9,10,11,12]},{k:"S",n:[13,14,15,16]},{k:"R"}]},
  {t:"משפטים על כל מה שלמדנו",d:"בעלי חיים, משפחה, גוף ועוד",c:"#5f3dc4",ls:[{k:"S",n:[17,18,19,20]},{k:"S",n:[21,22,23,24]},{k:"R"}]}
];
/* flat list of lessons: id, unit, kind, new items, items known so far */
const E2_LS=(()=>{const out=[];let kL=[],kW=[],kS=[];
  E2_UNITS.forEach((u,ui)=>{const unitItems=[];u.ls.forEach((l,li)=>{
    if(l.k==="L"){kL=[...kL,...l.n];unitItems.push(...l.n)}else if(l.k==="W"){kW=[...kW,...l.n];unitItems.push(...l.n)}else if(l.k==="S"){kS=[...kS,...l.n];unitItems.push(...l.n)}
    const kind=l.k==="R"?(u.ls[0].k):l.k;
    out.push({id:`e2u${ui+1}l${li+1}`,ui,li,k:l.k,kind,n:l.k==="R"?unitItems.slice():l.n,kL:kL.slice(),kW:kW.slice(),kS:kS.slice()})})});return out})();
const E2_ALLW=Object.keys(E2_PIC).filter(w=>!E2_LET.some(x=>x[1]===w)||E2_LS.some(l=>l.k==="W"&&l.n.includes(w)));
const e2Key=x=>/^[A-Z]$/.test(x)?"L"+x:typeof x==="number"?"s"+x:"w_"+x.replace(/ /g,"_").replace(/-/g,"");
/* the path being studied: grade ב English by default; another course (grade ה "אנגלית בשלבים") sets its own lessons, stages and exercises with setPathC */
let PATHC=null;
const PC=()=>PATHC||(PATHC={ls:E2_LS,units:E2_UNITS,build:l=>e2Build(l),abc:true,mascot:"🐝",tipT:"באזי הדבורה אומרת:",tip:"שיעור קטן כל יום – וככה לומדים אנגלית! 💪",play:null,bi:false});
function setPathC(c){PATHC=Object.assign({},PC(),c)}
/* stars = sum of the best stars of every lesson; stages = stages whose lessons are all done (both go to the results table) */
const E2P=()=>{const e=P.e2||(P.e2={});e.done=e.done||{};e.acc=e.acc||{};e.xp=e.xp||0;e.days=e.days||[];const c=PC();
  e.stars=c.ls.reduce((s,l)=>s+(+e.done[l.id]||0),0);e.stages=c.units.filter((u,ui)=>c.ls.every(l=>l.ui!==ui||e.done[l.id])).length;return e};
const e2DoneCount=()=>PC().ls.filter(l=>E2P().done[l.id]).length;
const e2Meter=()=>Math.floor(100*e2DoneCount()/PC().ls.length);
const e2Open=i=>{const L=PC().ls;return i===0||!!E2P().done[L[i].id]||!!E2P().done[L[i-1].id]};   // owner: a lesson (and so a stage) opens only after the one before it – for every profile
function e2Streak(){const d=new Set(E2P().days);let n=0,t=new Date();const f=x=>x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0");
  if(!d.has(f(t)))t.setDate(t.getDate()-1);while(d.has(f(t))){n++;t.setDate(t.getDate()-1)}return n}
function e2Merge(a,b){if(!a&&!b)return undefined;a=a||{};b=b||{};const done={...(b.done||{})};for(const [k,v] of Object.entries(a.done||{}))done[k]=Math.max(v,done[k]||0);
  const acc={...(b.acc||{})};for(const [k,v] of Object.entries(a.acc||{}))acc[k]=Math.max(v,acc[k]||0);
  return {done,acc,xp:Math.max(a.xp||0,b.xp||0),days:[...new Set([...(a.days||[]),...(b.days||[])])].sort().slice(-60)}}

/* ---------- sounds: recorded clips (fallback: the device voice), and short effects ---------- */
const E2_AUD={};let E2_NOW=null,E2_SEQ=0;
function e2Text(x){return typeof x==="number"?E2_SENT[x][0]:x}
function e2Play(items,done){if(PC().play)return PC().play(items,done);const seq=++E2_SEQ;const list=[].concat(items);if(E2_NOW){try{E2_NOW.pause()}catch(e){}}if(SAY_OK)try{speechSynthesis.cancel()}catch(e){}
  const next=i=>{if(seq!==E2_SEQ)return;if(i>=list.length){done&&done();return}
    const k=e2Key(list[i]);let a=E2_AUD[k];if(!a){a=E2_AUD[k]=new Audio("audio/en2/"+k+".mp3");a.preload="auto"}
    E2_NOW=a;a.currentTime=0;a.onended=()=>setTimeout(()=>next(i+1),250);
    a.play().catch(()=>{if(seq!==E2_SEQ)return;if(SAY_OK){const u=new SpeechSynthesisUtterance(e2Text(list[i]));u.lang="en-US";u.rate=.8;const v=enVoice();if(v)u.voice=v;u.onend=()=>next(i+1);speechSynthesis.speak(u)}else next(i+1)})};
  next(0)}
let E2_AC=null;
function e2Fx(ok){try{E2_AC=E2_AC||new (window.AudioContext||window.webkitAudioContext)();const ac=E2_AC,t=ac.currentTime;
  (ok?[[660,0],[880,.11]]:[[220,0],[180,.12]]).forEach(([f,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ok?"sine":"square";o.frequency.value=f;
    g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(ok?.25:.08,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.18);o.connect(g).connect(ac.destination);o.start(t+d);o.stop(t+d+.2)})}catch(e){}}

/* ---------- the path (home) ---------- */
/* line icons for the path (drawn here, white strokes on the stage colour) */
const E2_SVG={check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  words:'<rect x="3" y="7" width="13" height="14" rx="2.5"/><path d="M8 3.5h10.5A2.5 2.5 0 0 1 21 6v11"/><path d="M6.5 17l3-7 3 7M7.6 14.5h3.8"/>',
  pencil:'<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z"/><path d="M13.5 7l3.5 3.5"/>',
  book:'<path d="M3 5.5h6A3 3 0 0 1 12 8.5V20a2.5 2.5 0 0 0-2.5-2.5H3z"/><path d="M21 5.5h-6a3 3 0 0 0-3 3V20a2.5 2.5 0 0 1 2.5-2.5H21z"/>',
  headphones:'<path d="M4 15.5V12a8 8 0 0 1 16 0v3.5"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>',
  keyboard:'<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.01M10.5 10h.01M14.5 10h.01M18 10h.01M7.5 14h9"/>',
  file:'<path d="M6 2.5h8.5L19 7v14.5H6z"/><path d="M14 2.5V7.5h5M9 12.5h7M9 16.5h5"/>',
  trophy:'<path d="M8 3.5h8V9a4 4 0 0 1-8 0z"/><path d="M8 5.5H4.5V7A3.5 3.5 0 0 0 8 10.5M16 5.5h3.5V7a3.5 3.5 0 0 1-3.5 3.5M12 13v4.5M8.5 21h7M9.5 17.5h5V21h-5z"/>',
  chat:'<path d="M4 5.5h16v10H10l-5 4v-4H4z"/><path d="M8 10.5h8"/>',
  star:'<path d="M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 5.9L12 16.7l-5.3 2.9 1.1-5.9L3.4 9.5l6-.8z"/>'};
const e2Svg=(k,c)=>`<svg class="e2ico${c?" "+c:""}" viewBox="0 0 24 24" aria-hidden="true">${E2_SVG[k]}</svg>`;
/* ---------- decorations of the path (our own drawings): an owl beside the path, a treasure chest at the end of each stage,
   and in winter a snow cap on the stage cards and falling snow ---------- */
const E2_WINTER=[11,0,1].includes(new Date().getMonth());
function e2Owl(acc){const dk="fill:color-mix(in srgb,var(--uc) 68%,#000)",lt="fill:color-mix(in srgb,var(--uc) 35%,#fff)";
  const extra={book:'<g transform="rotate(-8 60 100)"><rect x="36" y="88" width="48" height="30" rx="3" fill="#fff"/><rect x="36" y="88" width="48" height="30" rx="3" fill="none" stroke="#c2255c" stroke-width="4"/><path d="M60 90v26" stroke="#c2255c" stroke-width="3"/><path d="M42 98h12M42 105h12M66 98h12M66 105h10" stroke="#adb5bd" stroke-width="2.4" stroke-linecap="round"/></g>',
    headphones:'<path d="M22 62a38 38 0 0 1 76 0" fill="none" stroke="#343a40" stroke-width="7" stroke-linecap="round"/><rect x="12" y="56" width="16" height="26" rx="7" fill="#f03e3e"/><rect x="92" y="56" width="16" height="26" rx="7" fill="#f03e3e"/>',
    star:'<path d="M101 14l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill="#fcc419" stroke="#f08c00" stroke-width="2" stroke-linejoin="round"/>',
    pencil:'<g transform="rotate(35 98 70)"><rect x="92" y="40" width="12" height="46" rx="2" fill="#fcc419"/><path d="M92 86h12l-6 12z" fill="#ffd8a8"/><path d="M96.5 94h3L98 98z" fill="#343a40"/><rect x="92" y="36" width="12" height="7" rx="2" fill="#f783ac"/></g>'}[acc]||"";
  return `<svg class="e2owl" viewBox="0 0 120 134" aria-hidden="true">
    <ellipse cx="60" cy="128" rx="36" ry="5" fill="rgba(0,0,0,.13)"/>
    <path d="M27 46 L29 16 L49 36Z" style="${dk}"/><path d="M93 46 L91 16 L71 36Z" style="${dk}"/>
    <ellipse cx="60" cy="80" rx="42" ry="46" style="fill:var(--uc)"/>
    <ellipse cx="22" cy="88" rx="11" ry="24" transform="rotate(14 22 88)" style="${dk}"/><ellipse cx="98" cy="88" rx="11" ry="24" transform="rotate(-14 98 88)" style="${dk}"/>
    <ellipse cx="60" cy="96" rx="27" ry="26" style="${lt}"/>
    <path d="M46 102q4-3 8 0M58 108q4-3 8 0M66 98q4-3 8 0" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="43" cy="62" r="16" fill="#fff"/><circle cx="77" cy="62" r="16" fill="#fff"/>
    <circle cx="45" cy="64" r="8" fill="#1b1d2e"/><circle cx="79" cy="64" r="8" fill="#1b1d2e"/><circle cx="48" cy="61" r="2.8" fill="#fff"/><circle cx="82" cy="61" r="2.8" fill="#fff"/>
    <path d="M53 76h14l-7 10z" fill="#ff922b"/>
    ${E2_WINTER?'<path d="M30 108q30 12 60 0v8q-30 12-60 0z" fill="#e03131"/><path d="M80 112l6 18 8-3-5-17z" fill="#c92a2a"/>':""}
    <ellipse cx="48" cy="126" rx="8" ry="4" fill="#ff922b"/><ellipse cx="72" cy="126" rx="8" ry="4" fill="#ff922b"/>${extra}</svg>`}
function e2Chest(open,lock){const w=lock?"#8f98aa":"#b5651d",wl=lock?"#a9b1c1":"#d9822b",b=lock?"#6c7486":"#7a3e12",g=lock?"#c4cad6":"#fcc419";
  return `<svg class="e2chs" viewBox="0 0 84 72" aria-hidden="true">${open?`<path d="M10 30L16 6h52l6 24z" fill="${wl}"/><path d="M14 28l4-16h48l4 16z" fill="${b}" opacity=".35"/>
    <ellipse cx="42" cy="32" rx="28" ry="6" fill="#ffe066"/><circle cx="32" cy="29" r="5" fill="#fcc419" stroke="#e67700" stroke-width="1.5"/><circle cx="44" cy="27" r="5" fill="#fcc419" stroke="#e67700" stroke-width="1.5"/><circle cx="54" cy="30" r="5" fill="#fcc419" stroke="#e67700" stroke-width="1.5"/>`
    :`<path d="M8 34V24A14 14 0 0 1 22 10h40a14 14 0 0 1 14 14v10z" fill="${wl}"/><rect x="20" y="10" width="8" height="24" fill="${b}"/><rect x="56" y="10" width="8" height="24" fill="${b}"/>`}
    <rect x="8" y="32" width="68" height="34" rx="5" fill="${w}"/><rect x="8" y="32" width="68" height="6" fill="${b}" opacity=".5"/>
    <rect x="20" y="32" width="8" height="34" fill="${b}"/><rect x="56" y="32" width="8" height="34" fill="${b}"/>
    <rect x="35" y="${open?36:28}" width="14" height="15" rx="3" fill="${g}"/><circle cx="42" cy="${open?42:34}" r="2.4" fill="${b}"/></svg>`}
function e2SnowHTML(){if(!E2_WINTER||matchMedia("(prefers-reduced-motion: reduce)").matches)return "";let h="";
  for(let k=0;k<20;k++){const x=(k*37+11)%100,d=7+(k*13)%9,dl=-((k*29)%17),sz=k%3?6+(k%4)*2:14;h+=`<i style="left:${x}%;--d:${d}s;animation-delay:${dl}s;--s:${sz}px"${k%3?"":' class="fl"'}></i>`}
  return `<div class="e2snow" aria-hidden="true">${h}</div>`}
/* ---------- the path as an illustrated map (owner, Dec 2026): every stage is its own world – meadow, snow, candy land, tropical islands –
   with a stream that flows, fish that swim and characters that move. All drawings are our own. Animations run only while the map is on screen
   (e2MapWatch) and never with reduced motion. ---------- */
const E2_TH=[
 {k:"meadow",water:["#3fb6ea","#74d3f5"],top:["#a9e36b","#74c947"],rim:"#f2d28b",side:"#c98d43",road:["#f8e7bd","#e2c27e"],plank:"#c8874a",node:["#74c0fc","#1c7ed6","#1257a0"],bg:"#86cf52"},
 {k:"snow",water:["#8fd0f3","#c9eafb"],top:["#ffffff","#e3eefa"],rim:"#cfe2f6",side:"#7ea7d1",road:["#d5e4f5","#a9c3e0"],plank:"#b98b5e",node:["#91a7ff","#4263eb","#2b3fb0"],bg:"#e6eff9"},
 {k:"candy",water:["#ff9fca","#ffd1e6"],top:["#c3fae8","#8ce99a"],rim:"#fff3bf",side:"#e599f7",road:["#fff0f6","#fcc2d7"],plank:"#d08bff",node:["#d0bfff","#7950f2","#5235ab"],bg:"#96e6b0"},
 {k:"tropic",water:["#15aabf","#66d9e8"],top:["#fff3bf","#ffe08a"],rim:"#fff9db",side:"#d9a441",road:["#fffbeb","#f0d68c"],plank:"#c8874a",node:["#66d9e8","#1098ad","#0b6a7a"],bg:"#ffe08a"}];
const e2Rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const E2M={   // drawings, each at the origin; p = id prefix of the stage
  sh:(rx)=>`<ellipse cx="2" cy="2" rx="${rx}" ry="${rx*.3}" fill="#000" opacity=".14"/>`,
  grad:(id,a,b)=>`<radialGradient id="${id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`,
  tree:(id,c)=>`<defs>${E2M.grad(id,c[0],c[1])}</defs>${E2M.sh(26)}<rect x="-5" y="-22" width="10" height="24" rx="4" fill="#9c5f2f"/><g class="an sway"><circle cy="-44" r="28" fill="url(#${id})"/><circle cx="-16" cy="-30" r="16" fill="url(#${id})"/><circle cx="16" cy="-30" r="17" fill="url(#${id})"/><ellipse cx="-9" cy="-58" rx="9" ry="6" fill="#fff" opacity=".35"/></g>`,
  pine:()=>`${E2M.sh(24)}<rect x="-5" y="-14" width="10" height="16" rx="3" fill="#8a5a33"/><g class="an sway"><path d="M0-92C10-70 26-52 34-34C18-28-18-28-34-34C-26-52-10-70 0-92Z" fill="#2f9e6e"/><path d="M0-70C12-50 30-26 38-10C18-2-18-2-38-10C-30-26-12-50 0-70Z" fill="#23885c"/><path d="M0-92C5-82 10-76 14-70C6-66-6-66-14-70C-10-76-5-82 0-92Z" fill="#fff"/><path d="M-30-34C-14-38 14-38 30-34C22-30-22-30-30-34Z" fill="#fff"/><path d="M-36-10C-16-16 16-16 36-10C26-5-26-5-36-10Z" fill="#fff"/></g>`,
  palm:()=>`${E2M.sh(24)}<path d="M-4 0C-2-30 6-60 18-80L26-77C14-58 8-30 6 0Z" fill="#b07a45"/><g class="an sway2">${[[-60,"#2f9e44"],[-20,"#40c057"],[20,"#37b24d"],[150,"#2b8a3e"],[200,"#40c057"]].map(([a,c])=>`<path d="M22-80q30-20 60 4q-32-6-60-4z" fill="${c}" transform="rotate(${a} 22 -80)"/>`).join("")}<circle cx="18" cy="-74" r="5" fill="#8d5524"/><circle cx="27" cy="-73" r="5" fill="#8d5524"/></g>`,
  lolli:c=>`${E2M.sh(16)}<rect x="-3" y="-40" width="6" height="42" rx="3" fill="#fff"/><g class="an spin"><circle cy="-56" r="22" fill="${c}"/><path d="M0-56m-14 0a14 14 0 1 1 14 14a8 8 0 1 1-8-8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/></g>`,
  cotton:(id,c)=>`<defs>${E2M.grad(id,"#fff",c)}</defs>${E2M.sh(24)}<rect x="-4" y="-20" width="8" height="22" rx="3" fill="#e599f7"/><g class="an sway"><circle cy="-44" r="26" fill="url(#${id})"/><circle cx="-16" cy="-32" r="15" fill="url(#${id})"/><circle cx="17" cy="-31" r="15" fill="url(#${id})"/></g>`,
  mush:c=>`${E2M.sh(13)}<path d="M-6 0V-12H6V0Z" fill="#fff4e6"/><path d="M-18-10C-18-26 18-26 18-10Z" fill="${c}"/><circle cx="-7" cy="-17" r="3" fill="#fff"/><circle cx="6" cy="-19" r="2.5" fill="#fff"/><circle cx="11" cy="-13" r="2" fill="#fff"/>`,
  flowers:c=>[[0,0],[14,6],[-12,8]].map(([x,y])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<circle cx="${(5*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(5*Math.sin(a*Math.PI/180)).toFixed(1)}" r="4" fill="${c}"/>`).join("")}<circle r="3" fill="#fcc419"/></g>`).join(""),
  rock:c=>`<path d="M-20 4C-22-8-10-16 0-16C12-16 22-8 20 4Z" fill="${c}"/><path d="M-20 4C-10 9 10 9 20 4V8C10 13-10 13-20 8Z" fill="#000" opacity=".2"/><ellipse cx="-6" cy="-9" rx="6" ry="3" fill="#fff" opacity=".4"/>`,
  snowman:()=>`${E2M.sh(18)}<circle cy="-14" r="16" fill="#fff"/><circle cy="-40" r="11" fill="#fff"/><circle cx="-4" cy="-42" r="1.8" fill="#222"/><circle cx="4" cy="-42" r="1.8" fill="#222"/><path d="M0-38l10 3-10 1z" fill="#ff922b"/><path d="M-11-31q11 6 22 0v4q-11 6-22 0z" fill="#e03131"/><g class="an wave"><path d="M14-22l18-14" stroke="#8a5a33" stroke-width="3" stroke-linecap="round"/></g><path d="M-14-22l-16-8" stroke="#8a5a33" stroke-width="3" stroke-linecap="round"/>`,
  gift:c=>`${E2M.sh(13)}<rect x="-11" y="-20" width="22" height="20" rx="3" fill="${c}"/><rect x="-2" y="-20" width="4" height="20" fill="#fff"/><path d="M0-20c-8-10-14-2-6 0M0-20c8-10 14-2 6 0" stroke="#fff" stroke-width="3" fill="none"/>`,
  igloo:()=>`${E2M.sh(28)}<path d="M-26 2C-26-26 26-26 26 2Z" fill="#fff"/><path d="M-20-8h40M-24-1h48M-12-18h24" stroke="#a5d8ff" stroke-width="2"/><path d="M-8 2V-8a8 8 0 0 1 16 0V2Z" fill="#74c0fc"/>`,
  cup:()=>`${E2M.sh(16)}<path d="M-14 0L-17-18H17L14 0Z" fill="#74c0fc"/><path d="M-18-18C-22-30-8-40 0-40C8-40 22-30 18-18Z" fill="#fff0f6"/><circle cy="-42" r="5" fill="#fa5252"/><path d="M-9-28h3M3-30h3M-2-23h3" stroke="#fcc419" stroke-width="2.5" stroke-linecap="round"/>`,
  cake:()=>`${E2M.sh(28)}<path d="M-28 0V-20h56V0Z" fill="#ffd8a8"/><path d="M-30-20C-30-34 30-34 30-20Z" fill="#f783ac"/><circle cx="-12" cy="-28" r="3" fill="#fff"/><circle cx="8" cy="-30" r="3" fill="#fcc419"/><rect x="-2" y="-46" width="4" height="14" fill="#74c0fc"/><path d="M0-52q4 4 0 7q-4-3 0-7z" fill="#ffa94d" class="an flick"/>`,
  umbrella:c=>`${E2M.sh(18)}<rect x="-1.5" y="-40" width="3" height="40" fill="#fff"/><path d="M-26-38C-22-56 22-56 26-38Z" fill="${c}"/><path d="M-9-50L-8-38H8L9-50C3-53-3-53-9-50Z" fill="#fff"/>`,
  starfish:c=>`<path transform="scale(.75)" d="M0-14l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="${c}"/>`,
  castle:()=>`${E2M.sh(24)}<path d="M-22 0V-18h44V0Z" fill="#f0c36d"/><path d="M-14-18V-32h28V-18Z" fill="#f5d28a"/><path d="M-22-18v-5h6v5M-6-18v-5h6v5M10-18v-5h6v5" fill="#f0c36d"/><path d="M0-32v-12" stroke="#868e96" stroke-width="2"/><path d="M0-44l10 3-10 3z" fill="#fa5252" class="an flag"/><path d="M-4 0v-8a4 4 0 0 1 8 0v8z" fill="#c9a34f"/>`,
  /* moving characters */
  fish:(c,d)=>`<g class="an swim${d<0?"L":""}" style="animation-duration:${9+Math.abs(d)%5}s;animation-delay:${-Math.abs(d)%9}s"><g class="an bob"><path d="M-14 0C-8-9 8-9 14 0C8 9-8 9-14 0Z" fill="${c}"/><path d="M-13 0L-22-7V7Z" fill="${c}"/><circle cx="7" cy="-2" r="2" fill="#fff"/><circle cx="7.5" cy="-2" r="1" fill="#222"/><path d="M-2-6q3 6 0 12" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" fill="none"/></g></g>`,
  duck:()=>`<g class="an paddle"><g class="an bob"><path d="M-16 0C-16-12 6-12 12-4C16 2 10 8 0 8C-10 8-16 6-16 0Z" fill="#ffe066"/><circle cx="8" cy="-12" r="8" fill="#ffe066"/><path d="M15-12l8 2-8 3z" fill="#ff922b"/><circle cx="10" cy="-14" r="1.6" fill="#222"/><path d="M-8-2q6 4 12 0" stroke="#fab005" stroke-width="2" fill="none"/></g></g>`,
  butterfly:(c,dl)=>`<g class="an fly" style="animation-delay:${dl}s"><g class="an flap"><ellipse cx="-6" cy="-3" rx="7" ry="9" fill="${c}"/><ellipse cx="6" cy="-3" rx="7" ry="9" fill="${c}"/><ellipse cx="-5" cy="7" rx="4" ry="5" fill="${c}" opacity=".8"/><ellipse cx="5" cy="7" rx="4" ry="5" fill="${c}" opacity=".8"/></g><rect x="-1.2" y="-8" width="2.4" height="18" rx="1.2" fill="#343a40"/></g>`,
  bunny:()=>`<g class="an hop">${E2M.sh(12)}<ellipse cy="-10" rx="13" ry="11" fill="#fff"/><circle cx="10" cy="-20" r="8" fill="#fff"/><ellipse cx="8" cy="-34" rx="3" ry="9" fill="#fff"/><ellipse cx="14" cy="-33" rx="3" ry="9" fill="#fff"/><ellipse cx="14" cy="-33" rx="1.3" ry="6" fill="#ffc9c9"/><circle cx="13" cy="-21" r="1.5" fill="#222"/><circle cx="-12" cy="-10" r="4" fill="#fff"/><circle cx="17" cy="-18" r="1.4" fill="#ff8787"/></g>`,
  penguin:()=>`<g class="an waddle">${E2M.sh(12)}<ellipse cy="-16" rx="12" ry="16" fill="#212529"/><ellipse cy="-13" rx="8" ry="12" fill="#fff"/><circle cx="-3.5" cy="-24" r="1.6" fill="#222"/><circle cx="3.5" cy="-24" r="1.6" fill="#222"/><path d="M-3-20h6l-3 4z" fill="#ff922b"/><ellipse cx="-5" cy="0" rx="4" ry="2" fill="#ff922b"/><ellipse cx="5" cy="0" rx="4" ry="2" fill="#ff922b"/><path d="M-9-14q-5 5-6 9" stroke="#212529" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M-12-6q12 3 24 0" stroke="#e03131" stroke-width="3" fill="none"/></g>`,
  bear:c=>`<g class="an bounce">${E2M.sh(12)}<circle cx="-7" cy="-30" r="5" fill="${c}"/><circle cx="7" cy="-30" r="5" fill="${c}"/><circle cy="-23" r="10" fill="${c}"/><ellipse cy="-6" rx="11" ry="10" fill="${c}"/><circle cx="-3.5" cy="-25" r="1.5" fill="#222"/><circle cx="3.5" cy="-25" r="1.5" fill="#222"/><ellipse cy="-20" rx="3" ry="2" fill="#fff" opacity=".6"/><ellipse cx="-4" cy="-28" rx="4" ry="2" fill="#fff" opacity=".45"/></g>`,
  crab:()=>`<g class="an scuttle">${E2M.sh(14)}<ellipse cy="-8" rx="14" ry="9" fill="#fa5252"/><circle cx="-5" cy="-18" r="3" fill="#fff"/><circle cx="5" cy="-18" r="3" fill="#fff"/><circle cx="-5" cy="-18" r="1.4" fill="#222"/><circle cx="5" cy="-18" r="1.4" fill="#222"/><path d="M-14-10q-10-8-6-16M14-10q10-8 6-16" stroke="#fa5252" stroke-width="4" fill="none" stroke-linecap="round"/><g class="an pinch"><circle cx="-20" cy="-26" r="5" fill="#ff6b6b"/><circle cx="20" cy="-26" r="5" fill="#ff6b6b"/></g><path d="M-10-2l-6 6M-4 0l-3 6M4 0l3 6M10-2l6 6" stroke="#e03131" stroke-width="2.5" stroke-linecap="round"/></g>`,
  dolphin:()=>`<g class="an jump"><path d="M-22 4C-16-14 14-16 24-2C14-4 4-2-4 6Z" fill="#4dabf7"/><path d="M0-10l6-10 4 9z" fill="#339af0"/><path d="M-20 4l-10-6 4 10z" fill="#339af0"/><circle cx="16" cy="-5" r="1.6" fill="#222"/><path d="M-6 2q10 4 22-2" stroke="#e7f5ff" stroke-width="3" fill="none"/></g>`,
  boat:()=>`<g class="an bob2"><path d="M-22-4H22L14 8H-14Z" fill="#e8590c"/><path d="M0-4V-36" stroke="#495057" stroke-width="2.5"/><path d="M2-34L22-8H2Z" fill="#fff"/><path d="M-2-30L-16-8H-2Z" fill="#ffe3e3"/></g>`,
  gull:dl=>`<g class="an glide" style="animation-delay:${dl}s"><g class="an flap2"><path d="M-14 0q7-9 14 0q7-9 14 0" stroke="#495057" stroke-width="2.6" fill="none" stroke-linecap="round"/></g></g>`,
  flake:(x,dl,r)=>`<circle class="an fall" cx="${x}" cy="-10" r="${r}" fill="#fff" opacity=".95" style="animation-delay:${dl}s;animation-duration:${9+r*2}s"/>`
};
function e2Map(u,ui,mine,e,cur,locked){const T=E2_TH[ui%E2_TH.length],n=mine.length,r=e2Rnd(ui*7919+13),P=`m${ui}`;
  const mid=Math.max(1,Math.floor(n/2)),zig=[0,62,96,62,0,-62,-96,-62],ph=(ui*3)%8;
  const pts=mine.map((x,k)=>[200+zig[(k+ph)%8],78+k*112+(k>=mid?84:0)]),H=pts[n-1][1]+130;
  const y0=pts[mid-1][1]+58,y1=pts[mid][1]-42;
  const wave=(y,a,x0,x1)=>{let d="";for(let k=1;k<=6;k++){const xa=x0+(x1-x0)*(k-.5)/6,xb=x0+(x1-x0)*k/6;d+=`Q${xa.toFixed(0)},${(y+(r()*2-1)*a*1.8).toFixed(0)} ${xb.toFixed(0)},${(y+(r()*2-1)*a*.6).toFixed(0)}`}return d};
  const L1=`M-10,-20H410V${y0}${wave(y0,7,410,-10)}Z`,L2=`M-10,${y1}${wave(y1,7,-10,410)}V${H+30}H-10Z`;
  const lastX=pts[n-1][0],lx=lastX>=200?52:348,ly=H-34;
  const cv=p=>{let d=`M${p[0][0]},-20L${p[0][0]},${p[0][1]}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||[p[i][0],p[i][1]-110],b=p[i],c=p[i+1],q=p[i+2]||[c[0],c[1]+110];
    d+=`C${(b[0]+(c[0]-a[0])/6).toFixed(1)},${(b[1]+(c[1]-a[1])/6).toFixed(1)} ${(c[0]-(q[0]-b[0])/6).toFixed(1)},${(c[1]-(q[1]-b[1])/6).toFixed(1)} ${c[0]},${c[1]}`}return d+`L${p[n-1][0]},${H+30}`};
  const road=cv(pts);
  const land=d=>`<path d="${d}" fill="${T.side}" transform="translate(0 15)"/><path d="${d}" fill="${T.rim}" transform="translate(0 7)"/><path d="${d}" fill="url(#${P}t)"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" transform="translate(0 2)"/>`;
  const at=(x,y,s,svg,cls)=>`<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s})"${cls?` class="${cls}"`:""}>${svg}</g>`;
  /* decorations beside the path, never in the stream */
  const big={meadow:k=>k%3===2?E2M.tree(`${P}b${k}`,["#ffc9c9","#f06595"]):E2M.tree(`${P}b${k}`,[["#8ce99a","#2f9e44"],["#b2f2bb","#37b24d"],["#c0eb75","#5c940d"]][k%3]),
    snow:k=>k%4===3?E2M.snowman():E2M.pine(),candy:k=>k%2?E2M.cotton(`${P}b${k}`,["#fcc2d7","#d0bfff","#ffdeeb"][k%3]):E2M.lolli(["#ff6b6b","#4dabf7","#ffa94d","#da77f2"][k%4]),tropic:()=>E2M.palm()}[T.k];
  const small={meadow:k=>[E2M.mush("#f03e3e"),E2M.flowers("#fff"),E2M.rock("#d4a871"),E2M.flowers("#ffdeeb"),E2M.mush("#ff922b")][k%5],
    snow:k=>[E2M.gift("#e03131"),E2M.rock("#e7f5ff"),E2M.gift("#7048e8"),E2M.gift("#2f9e44")][k%4],candy:k=>[E2M.cup(),E2M.flowers("#ffdeeb"),E2M.cup(),E2M.flowers("#fff")][k%4],
    tropic:k=>[E2M.umbrella(["#ff6b6b","#4dabf7","#ffa94d"][k%3]),E2M.starfish("#ff8787"),E2M.castle(),E2M.starfish("#ffa94d")][k%4]}[T.k];
  const deco=[],inRiver=y=>y>y0-30&&y<y1+40,inRiverB=y=>y>y0-30&&y<y1+100;
  pts.forEach(([x,y],k)=>{const left=x>=200,bx=left?48+r()*30:352-r()*30,by=y+20+r()*30;if(!inRiverB(by))deco.push([by,at(bx,by,.85+r()*.3,big(k))]);
    const sx=left?bx+42+r()*14:bx-42-r()*14,sy=y-28+r()*20;if(!inRiver(sy)&&Math.abs(sx-x)>48)deco.push([sy,at(sx,sy,.8+r()*.2,small(k))]);
    const fx=left?350-r()*25:50+r()*25,fy=y-30+r()*40;if(!(k%2?inRiver:inRiverB)(fy)&&!(Math.abs(fy-ly)<70&&Math.abs(fx-lx)<110))deco.push([fy,at(fx,fy,.7,k%2?small(k+1):big(k+5))])});
  if(T.k==="snow")deco.push([ly-70,at(lx>200?300:100,Math.min(ly-60,H-60),.9,E2M.igloo())]);
  if(T.k==="candy")deco.push([H-70,at(lx>200?250:150,H-50,.85,E2M.cake())]);
  /* characters */
  const ch=[],landSpot=k=>{const [x,y]=pts[Math.min(k,n-1)];return [x>=200?x-74:x+74,y+46]};
  const sp1=landSpot(0),sp2=landSpot(Math.max(mid,n-2));
  if(T.k==="meadow"){ch.push(at(sp2[0],sp2[1],1,E2M.bunny()),at(sp1[0],sp1[1]-40,1,E2M.butterfly("#f783ac",0)),at(sp2[0]+30,sp2[1]-90,.9,E2M.butterfly("#ffd43b",-2)))}
  if(T.k==="snow"){ch.push(at(sp1[0],sp1[1],1,E2M.penguin()),at(sp2[0],sp2[1],.9,E2M.penguin()))}
  if(T.k==="candy"){ch.push(at(sp1[0],sp1[1],1,E2M.bear("#ff6b6b")),at(sp2[0],sp2[1],1,E2M.bear("#51cf66")),at(sp2[0]-20,sp2[1]-90,.9,E2M.butterfly("#be4bdb",-1)))}
  if(T.k==="tropic"){ch.push(at(sp1[0],sp1[1],1,E2M.crab()),at(sp2[0],sp2[1],.9,E2M.crab()),at(60,40,1,E2M.gull(0)),at(160,24,.8,E2M.gull(-3)))}
  /* the stream: flowing lines, fish (and a duck or ice floes) */
  const ry=(y0+y1)/2,fishC={meadow:["#ff922b","#fcc419","#ff6b6b"],snow:["#748ffc","#ff922b","#20c997"],candy:["#ffd43b","#9775fa","#ff8787"],tropic:["#ffd43b","#ff6b6b","#be4bdb"]}[T.k];
  const water=`<path d="M-20,${ry-18}q25-8 50,0t50,0t50,0t50,0t50,0t50,0t50,0t50,0t50,0" class="an flow" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-dasharray="40 30" stroke-linecap="round"/>
    <path d="M-20,${ry+14}q25-8 50,0t50,0t50,0t50,0t50,0t50,0t50,0t50,0t50,0" class="an flow slow" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.5" stroke-dasharray="24 40" stroke-linecap="round"/>
    ${fishC.map((c,k)=>at(0,ry-12+k*12,.9,E2M.fish(c,k%2?-(k*3+2):k*4+1))).join("")}
    ${T.k==="snow"?at(70,ry,1,`<ellipse rx="22" ry="7" fill="#fff" opacity=".9"/>`)+at(330,ry+8,1,`<ellipse rx="16" ry="5" fill="#fff" opacity=".9"/>`):""}
    ${T.k==="meadow"?at(110,ry+4,1,E2M.duck()):""}`;
  const lake=`<ellipse cx="${lx}" cy="${ly+8}" rx="96" ry="52" fill="${T.rim}"/><ellipse cx="${lx}" cy="${ly}" rx="92" ry="48" fill="url(#${P}w)"/>
    <path d="M${lx-50},${ly-14}q12-6 24 0t24 0M${lx-10},${ly+10}q12-6 24 0t24 0" class="an flow" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-dasharray="20 14"/>
    ${T.k==="tropic"?at(lx-10,ly-4,1,E2M.dolphin())+at(lx+(lx>200?-40:40),ly+18,.8,E2M.boat()):T.k==="snow"?at(lx,ly-10,.9,E2M.fish("#748ffc",3)):T.k==="meadow"?at(lx+(lx>200?-30:30),ly-6,1,E2M.duck()):at(lx,ly,.9,E2M.fish("#ffd43b",-5))}`;
  const snow=T.k==="snow"?Array.from({length:16},(_,k)=>E2M.flake((k*53+r()*30)%400,-(k*1.3),1.5+k%3)).join(""):"";
  const svg=`<svg class="e2msvg" style="--fh:${Math.round((H+20)/2)}px" viewBox="0 0 400 ${H}" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs>
    <linearGradient id="${P}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.top[0]}"/><stop offset="1" stop-color="${T.top[1]}"/></linearGradient>
    <linearGradient id="${P}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.water[0]}"/><stop offset="1" stop-color="${T.water[1]}"/></linearGradient>
    <clipPath id="${P}c"><path d="${L1}"/><path d="${L2}"/></clipPath><clipPath id="${P}r"><rect x="0" y="${y0-10}" width="400" height="${y1-y0+40}"/></clipPath></defs>
    <rect width="400" height="${H}" fill="url(#${P}w)"/>${water}
    <g clip-path="url(#${P}r)"><path d="${road}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="44" transform="translate(0 6)"/><path d="${road}" fill="none" stroke="${T.plank}" stroke-width="40" stroke-dasharray="9 4"/></g>
    ${land(L1)}${land(L2)}${lake}
    <g clip-path="url(#${P}c)"><path d="${road}" fill="none" stroke="${T.road[1]}" stroke-width="52" stroke-linecap="round"/><path d="${road}" fill="none" stroke="${T.road[0]}" stroke-width="42" stroke-linecap="round"/>
    <path d="${road}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-dasharray="2 22" stroke-linecap="round"/></g>
    ${deco.sort((a,b)=>a[0]-b[0]).map(d=>d[1]).join("")}${ch.join("")}${snow}</svg>`;
  /* the lessons: numbered pins on the map */
  const pins=mine.map(({l,i},k)=>{const [x,y]=pts[k],st=e.done[l.id],open=e2Open(i),isC=i===cur;
    const lbl=!open?e2Svg("lock"):l.k==="L"?`<span dir="ltr" class="e2plt">${l.n.join("")}</span>`:`<span class="e2pn">${i+1}</span>`;
    const pos=`left:${(x/4).toFixed(2)}%;top:${(y/H*100).toFixed(2)}%`;
    return `<div class="e2pw${l.k==="R"?" chest":""}" style="${pos}">${isC?`<span class="e2me ${x>=200?"r":"l"}">${e2OwlHead()}</span>`:""}
      <button class="e2pin${st?" done":""}${isC?" cur":""}${open?"":" lock"}" data-e2l="${i}" ${open?"":"disabled"} aria-label="${l.k==="R"?"חזרה":"שיעור"} ${i+1}">${l.k==="R"?e2Chest(!!st,!open):lbl}</button>
      ${st?`<span class="e2ps">${[1,2,3].map(k=>e2Svg("star",k<=st?"on":"")).join("")}</span>`:""}</div>`}).join("");
  return `<div class="e2map${locked?" lockd":""}" style="--mbg:${T.bg};--n1:${T.node[0]};--n2:${T.node[1]};--n3:${T.node[2]}"><div class="e2mapin" style="aspect-ratio:400/${H}">${svg}${pins}</div></div>`}
const e2OwlHead=()=>`<svg viewBox="-24 -26 48 58" width="44" height="54" aria-hidden="true"><path d="M-6 21l6 9 6-9z" fill="#fff"/><circle r="22" fill="#fff"/><path d="M-13-10L-11-24-3-14ZM13-10L11-24 3-14Z" fill="#1864ab"/><circle r="16" fill="#339af0"/><circle cx="-6" cy="-2" r="6" fill="#fff"/><circle cx="6" cy="-2" r="6" fill="#fff"/><circle cx="-5" cy="-1" r="3" fill="#1b1d2e"/><circle cx="7" cy="-1" r="3" fill="#1b1d2e"/><path d="M-3 5h6l-3 5z" fill="#ff922b"/></svg>`;
/* animations run only for maps on screen */
function e2MapWatch(){if(!("IntersectionObserver" in window))return;const io=new IntersectionObserver(es=>es.forEach(x=>x.target.classList.toggle("on",x.isIntersecting&&!x.target.classList.contains("lockd"))),{rootMargin:"80px"});
  root.querySelectorAll(".e2map").forEach(m=>io.observe(m))}
function e2PathHTML(){const e=E2P(),C=PC(),LS=C.ls,cur=LS.findIndex((l,i)=>!e.done[l.id]&&e2Open(i));const zig=[0,56,84,56,0,-56,-84,-56];let g=0;
  return `<section class="e2top"><div class="e2stats"><span title="ימים ברצף">🔥 <b class="num">${e2Streak()}</b></span><span title="כוכבים">⭐ <b class="num">${e.stars}</b></span><span title="שיעורים">📚 <b class="num">${e2DoneCount()}/${LS.length}</b></span><span title="שלבים שהושלמו">🏁 <b class="num">${e.stages}/${C.units.length}</b></span></div>
    ${C.abc?`<button class="btn ghost" id="e2abc">🔤 לוח האותיות</button>`:""}</section>
  ${C.units.map((u,ui)=>{const mine=LS.map((l,i)=>({l,i})).filter(x=>x.l.ui===ui),dn=mine.filter(x=>e.done[x.l.id]).length,locked=!e2Open(mine[0].i),full=dn===mine.length;
    return `<section class="e2unit${locked?" locked":""}${full?" full":""}" style="--uc:${locked?"#8a94a6":u.c}"><div class="e2uh">${E2_WINTER?`<svg class="e2cap" viewBox="0 0 400 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400V9C384 24 366 6 348 13C328 24 306 5 284 12C262 22 244 4 220 11C196 22 176 5 152 12C128 22 108 4 86 11C62 22 40 6 20 14L0 8Z"/></svg>`:""}
      <div class="e2uhr"><span class="e2chip">שלב ${ui+1}</span><span class="e2chip">${locked?`${e2Svg("lock")} נפתח אחרי שלב ${ui}`:full?`${e2Svg("check")} הושלם`:`${dn}/${mine.length} שיעורים`}</span></div>
      <b>${u.t}</b><span class="e2ud" dir="auto">${u.d}</span><div class="e2ubar"><i style="width:${Math.round(100*dn/mine.length)}%"></i></div></div>
    ${e2Map(u,ui,mine,e,cur,locked)}</section>`}).join("")}
  <section class="panel stack" style="text-align:center"><div style="font-size:2.4rem">${C.mascot}</div><b>${C.tipT}</b><span class="muted">${C.tip}</span></section>`}
function e2Bind(){e2MapWatch();root.querySelectorAll("[data-e2l]").forEach(b=>b.onclick=()=>e2Start(+b.dataset.e2l));const a=document.getElementById("e2abc");if(a)a.onclick=e2Abc}
function e2Abc(){SCREEN="e2abc";scrollTo(0,0);
  root.innerHTML=`${topbar("home")}<section class="panel stack"><h2>🔤 לוח האותיות</h2><p class="muted">לוחצים על אות – ושומעים אותה ואת המילה שלה.</p>
  <div class="e2abc" dir="ltr">${E2_LET.map(([L,w,p])=>`<button class="e2abct" data-l="${L}"><b dir="ltr">${L} ${L.toLowerCase()}</b><span>${p}</span></button>`).join("")}</div></section>`;
  bindNav();root.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{const x=E2_LET.find(y=>y[0]===b.dataset.l);b.classList.add("pop");setTimeout(()=>b.classList.remove("pop"),400);e2Play([x[0],x[1]])})}

/* ---------- building a lesson ---------- */
const e2Pick=(arr,n,not)=>shuffle(arr.filter(x=>!(not||[]).includes(x))).slice(0,n);
const e2Low=L=>L.toLowerCase();
const e2Short=(N,n)=>{const s=shuffle(N);return [...s.filter(w=>w.replace(/ /g,"").length<=6),...s.filter(w=>w.replace(/ /g,"").length>6)].slice(0,n)};   /* words to build: short ones first */
const e2Same=(a,b)=>E2_SAME.some(g=>g.includes(a)&&g.includes(b));
function e2Distract(pool,right,n,all){const p=[...new Set(pool)].filter(x=>x!==right&&!e2Same(x,right));const extra=all.filter(x=>x!==right&&!p.includes(x)&&!e2Same(x,right));return [...shuffle(p),...shuffle(extra)].slice(0,n)}   /* the known items first, others only when there are too few */
const E2_LETTERS=E2_LET.map(x=>x[0]);
const e2LW=L=>E2_LET.find(x=>x[0]===L);
function e2LetterEx(t,L,known){const pool=known.length>=4?known:E2_LETTERS.slice(0,6);
  if(t==="hearL"){const low=Math.random()<.4;return {t,L,o:shuffle([L,...e2Distract(pool,L,2,E2_LETTERS)]).map(x=>low?e2Low(x):x),a:low?e2Low(L):L}}
  if(t==="caseM")return {t,L,o:shuffle([L,...e2Distract(pool,L,2,E2_LETTERS)]).map(e2Low),a:e2Low(L)};
  if(t==="letterPic")return {t,L,o:shuffle([L,...e2Distract(pool,L,2,E2_LETTERS)]).map(x=>e2LW(x)[1]),a:e2LW(L)[1]};
  if(t==="picL")return {t,L,w:e2LW(L)[1],o:shuffle([L,...e2Distract(pool,L,2,E2_LETTERS)]),a:L};
  if(t==="nextL"){const i=E2_LETTERS.indexOf(L);const R=E2_LETTERS[i+1];return {t,L,o:shuffle([R,...e2Distract(E2_LETTERS.slice(Math.max(0,i-3),i+5).filter(x=>x!==L),R,2,E2_LETTERS)]),a:R}}
  if(t==="pairs"){const set=shuffle([L,...e2Distract(pool,L,3,E2_LETTERS)]).slice(0,4);return {t,set}}}
function e2WordEx(t,w,known){const pool=known.length>=4?known:[...known,...E2_ALLW.filter(x=>!known.includes(x)&&x.length===w.length)];
  const sim=x=>[...x].filter((c,i)=>w[i]===c).length;
  if(t==="hearW"||t==="readW")return {t,w,o:shuffle([w,...e2Distract(pool,w,2,E2_ALLW)]),a:w};
  if(t==="picW"){const d=[...new Set(pool)].filter(x=>x!==w&&!e2Same(x,w)).sort((a,b)=>sim(b)-sim(a)||Math.random()-.5).slice(0,2);while(d.length<2)d.push(e2Distract(E2_ALLW,w,1,E2_ALLW)[0]);return {t,w,o:shuffle([w,...d]),a:w}}
  if(t==="build"){const letters=[...w.replace(/[ -]/g,"")];const extra=e2Pick("abcdefghijklmnoprstuvw".split("").filter(c=>!letters.includes(c)),letters.length>4?1:2);return {t,w,tiles:shuffle([...letters,...extra])}}
  if(t==="pairs")return {t,wset:shuffle([w,...e2Distract(pool,w,3,E2_ALLW)]).slice(0,4)}}
const E2_SALL=E2_SENT.map((_,i)=>i).filter(i=>i>0);
function e2SentEx(t,s,known){const pool=known.length>=3?known:E2_SALL.slice(0,4);
  if(t==="hearS"||t==="readS")return {t,s,o:shuffle([s,...e2Distract(pool,s,2,E2_SALL)]),a:s};
  if(t==="order"){const words=E2_SENT[s][0].replace(/\.$/,"").split(" ");let m;do m=shuffle(words);while(m.join()===words.join());return {t,s,words,tiles:m}}}
function e2Build(l){const ex=[];
  if(l.kind==="L"){const K=l.kL;
    if(l.k==="L"){const [a,b]=l.n;
      ex.push({t:"introL",L:a},e2LetterEx("hearL",a,K),{t:"introL",L:b},e2LetterEx("hearL",b,K),e2LetterEx("caseM",a,K),e2LetterEx("letterPic",b,K),
        e2LetterEx("picL",a,K),e2LetterEx("caseM",b,K),e2LetterEx("letterPic",a,K),e2LetterEx("picL",b,K),e2LetterEx("pairs",a,K))}
    else{const U=l.n;ex.push(...shuffle([...e2Pick(U,3).map(x=>e2LetterEx("hearL",x,U)),...e2Pick(U,2).map(x=>e2LetterEx("caseM",x,U)),...e2Pick(U,2).map(x=>e2LetterEx("letterPic",x,U)),
      ...e2Pick(U,2).map(x=>e2LetterEx("picL",x,U)),...e2Pick(U.filter(x=>x!=="Z"),2).map(x=>e2LetterEx("nextL",x,U))]),e2LetterEx("pairs",e2Pick(U,1)[0],U))}}
  else if(l.kind==="W"){const K=l.kW,N=l.n;
    if(l.k==="W"){N.forEach(w=>ex.push({t:"introW",w},e2WordEx("hearW",w,K)));
      ex.push(...shuffle([...e2Pick(N,2).map(w=>e2WordEx("readW",w,K)),...e2Short(N,2).map(w=>e2WordEx("build",w,K)),...e2Pick(N,N.length>3?1:2).map(w=>e2WordEx("picW",w,K))]),e2WordEx("pairs",N[0],N.length>=4?N:K))}
    else ex.push(...shuffle([...e2Pick(N,3).map(w=>e2WordEx("hearW",w,N)),...e2Pick(N,3).map(w=>e2WordEx("readW",w,N)),...e2Pick(N,2).map(w=>e2WordEx("picW",w,N)),...e2Short(N,2).map(w=>e2WordEx("build",w,N))]),e2WordEx("pairs",N[0],N))}
  else{const K=l.kS,N=l.n;
    if(l.k==="S"){N.forEach(s=>ex.push({t:"introS",s},e2SentEx("hearS",s,K)));ex.push(...shuffle([...N.map(s=>e2SentEx("order",s,K)),...e2Pick(N,2).map(s=>e2SentEx("readS",s,K))]))}
    else ex.push(...shuffle([...e2Pick(N,3).map(s=>e2SentEx("hearS",s,N)),...e2Pick(N,3).map(s=>e2SentEx("order",s,N)),...e2Pick(N,3).map(s=>e2SentEx("readS",s,N))]))}
  return ex}

/* ---------- running a lesson ---------- */
let E2=null;
function e2Start(i){const l=PC().ls[i];if(!e2Open(i))return;E2={i,l,q:PC().build(l),k:0,wrong:0,right:0,combo:0,again:new Set()};SCREEN="e2";scrollTo(0,0);e2Show()}
const E2_PRAISE=["מצוין! 🎉","כל הכבוד! ⭐","יופי! 👏","נהדר! 🌟","אלופים! 🏆","בדיוק! ✨"];
const e2Pic=w=>{const p=E2_PIC[w];return /^\d+$/.test(p)?`<span class="e2num">${p}<small>${"●".repeat(+p)}</small></span>`:`<span class="e2pic">${p}</span>`};
const e2Spk=(big)=>`<button class="e2spk${big?" big":""}" data-e2say aria-label="להשמיע שוב">🔊</button>`;
const e2Word=(w,hl)=>`<span class="e2w" dir="ltr">${[...w].map((c,i)=>`<span${hl&&i===0?' class="hl"':""}>${c===" "?"&nbsp;":esc(c)}</span>`).join("")}</span>`;
function e2Show(){const X=E2;if(!X)return;if(X.k>=X.q.length)return e2End();const q=X.q[X.k],pct=Math.round(100*X.k/X.q.length);
  let body="",sayIt=null,auto=true;
  const opts=(arr,fmt,cls)=>`<div class="e2opts${cls?" "+cls:""}">${arr.map((o,j)=>`<button class="e2opt" data-o="${j}">${fmt(o)}</button>`).join("")}</div>`;
  const letterT=x=>`<b class="e2let" dir="ltr">${x}</b>`;
  switch(q.t){
    case "introL":{const [L,w,p]=e2LW(q.L);sayIt=[L,w];
      body=`<div class="e2intro"><div class="e2bee">${PC().mascot} <span>אות חדשה!</span></div><div class="e2big" dir="ltr">${L}<span>${e2Low(L)}</span></div>
        <div class="e2pic big">${p}</div>${e2Word(w,q.L!=="X")}<div class="small muted">${E2_HE[w]}</div>${e2Spk(true)}
        <p class="muted small">${q.L==="X"?`האות ${L} נמצאת בסוף המילה`:`המילה מתחילה באות ${L}`}</p></div>`;break}
    case "introW":{sayIt=[q.w];
      body=`<div class="e2intro"><div class="e2bee">${PC().mascot} <span>מילה חדשה!</span></div>${e2Pic(q.w)}<div class="e2tiles ro" dir="ltr">${[...q.w].map(c=>`<button class="e2tile" data-sayl="${c.toUpperCase()}">${c}</button>`).join("")}</div>
        <div class="small muted">${E2_HE[q.w]}</div>${e2Spk(true)}<p class="muted small">לחצו על כל אות כדי לשמוע אותה, ועל 🔊 כדי לשמוע את המילה.</p></div>`;break}
    case "introS":{sayIt=[q.s];
      body=`<div class="e2intro"><div class="e2bee">${PC().mascot} <span>משפט חדש!</span></div><span class="e2pic big">${E2_SENT[q.s][1]}</span><div class="e2sent" dir="ltr">${esc(E2_SENT[q.s][0])}</div>
        <div class="small muted">${E2_SENT[q.s][2]}</div>${e2Spk(true)}</div>`;break}
    case "introC":{sayIt=[q.en];const sen=q.sen?esc(q.sen).replace(new RegExp("\\b("+q.en.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")\\b","i"),"<b>$1</b>"):"";
      body=`<div class="e2intro"><div class="e2bee">${PC().mascot} <span>מילה חדשה!</span></div>${q.pic?`<span class="e2pic big">${q.pic}</span>`:""}<div class="e2w" dir="ltr">${esc(q.en)}</div>
        <div class="e2he">${esc(q.he)}</div>${e2Spk(true)}${sen?`<div class="e2ex"><div dir="ltr">${sen} <span class="say" role="button" data-say="${esc(q.sen)}">🔊</span></div>${q.tr?`<div class="small muted">${esc(q.tr)}</div>`:""}</div>`:""}</div>`;break}
    case "introT":body=`<div class="e2intro e2tipc"><div class="e2bee">${PC().mascot} <span>${q.head||"טיפ לפני שמתחילים"}</span></div><h2 class="e2q">${q.title}</h2><ul class="e2pts">${q.pts.map(x=>`<li>${x}</li>`).join("")}</ul></div>`;break;
    case "introP":body=`<div class="e2intro e2tipc"><div class="e2bee">${PC().mascot} <span>${q.listen?"הקשיבו לסיפור עד הסוף":"קוראים את הטקסט"}</span></div>${q.listen?listenBox(q.k):passageBox(q.k)}
      <p class="muted small">${q.listen?"לחצו ▶️ והקשיבו עד הסוף – ואז ממשיכים לשאלות. אפשר להקשיב שוב בכל שאלה.":"קראו בעיון – בכל שאלה אפשר לפתוח את הטקסט שוב."}</p></div>`;break;
    case "mc":auto=!!q.auto;sayIt=q.say?[q.say]:null;body=`${q.ctx?(q.listen?listenBox(q.ctx):passageBox(q.ctx).replace("<details class=\"passage\" open","<details class=\"passage\"")):""}
      <h2 class="e2q qtext">${q.q}</h2>${q.say&&!q.ctx?e2Spk(true):""}${opts(q.o,o=>`<span class="e2wo"${/[A-Za-z]/.test(o)&&!/[\u0590-\u05FF]/.test(o)?' dir="ltr"':""}>${o}</span>`,"words")}`;break;
    case "typed":auto=!!q.auto;sayIt=q.say?[q.say]:null;body=`${q.ctx?(q.listen?listenBox(q.ctx):passageBox(q.ctx).replace("<details class=\"passage\" open","<details class=\"passage\"")):""}
      <h2 class="e2q qtext">${q.q}</h2>${q.say&&!q.ctx?e2Spk(true):""}<input class="e2in" id="e2in" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="כתבו באנגלית…">
      <button class="btn primary block" id="e2chk">בדיקה ✓</button>`;break;
    case "hearL":sayIt=[q.L];body=`<h2 class="e2q">הקשיבו ובחרו את האות</h2>${e2Spk(true)}${opts(q.o,letterT,"let")}`;break;
    case "caseM":auto=false;sayIt=[q.L];body=`<h2 class="e2q">איזו אות קטנה מתאימה?</h2><div class="e2big" dir="ltr">${q.L}</div>${opts(q.o,letterT,"let")}`;break;
    case "letterPic":auto=false;sayIt=[q.L];body=`<h2 class="e2q">מה מתחיל באות הזו?</h2><div class="e2big" dir="ltr">${q.L}<span>${e2Low(q.L)}</span></div>${opts(q.o,w=>e2Pic(w),"pics")}`;
      if(q.L==="X")body=body.replace("מה מתחיל באות הזו?","באיזו מילה יש את האות הזו?");break;
    case "picL":sayIt=[q.w];body=`<h2 class="e2q">${q.L==="X"?"איזו אות יש בסוף המילה?":"באיזו אות מתחילה המילה?"}</h2><div class="e2pq">${e2Pic(q.w)}${e2Spk()}</div>${opts(q.o,letterT,"let")}`;break;
    case "nextL":auto=false;body=`<h2 class="e2q">איזו אות באה אחרי האות הזו?</h2><div class="e2big" dir="ltr">${q.L} → ?</div>${opts(q.o,letterT,"let")}`;break;
    case "hearW":sayIt=[q.w];body=`<h2 class="e2q">הקשיבו ובחרו את התמונה</h2>${e2Spk(true)}${opts(q.o,w=>e2Pic(w),"pics")}`;break;
    case "readW":auto=false;body=`<h2 class="e2q">קראו את המילה ובחרו את התמונה</h2><div class="e2read" dir="ltr">${esc(q.w)}</div>${opts(q.o,w=>e2Pic(w),"pics")}`;break;
    case "picW":auto=false;body=`<h2 class="e2q">איזו מילה מתאימה לתמונה?</h2><div class="e2pq">${e2Pic(q.w)}</div>${opts(q.o,w=>`<b class="e2wo" dir="ltr">${esc(w)}</b>`,"words")}`;break;
    case "build":sayIt=[q.w];body=`<h2 class="e2q">בנו את המילה מהאותיות</h2><div class="e2pq">${q.he!=null?`${q.pic?`<span class="e2pic">${q.pic}</span>`:""}<span class="e2he">${esc(q.he)}</span>`:e2Pic(q.w)}${e2Spk()}</div>
      <div class="e2slots" dir="ltr">${[...q.w.replace(/[ -]/g,"")].map(()=>`<span class="e2slot"></span>`).join("")}</div>
      <div class="e2tiles" dir="ltr">${q.tiles.map((c,j)=>`<button class="e2tile" data-t="${j}">${c}</button>`).join("")}</div>`;break;
    case "pairs":{auto=false;if(q.pp){const L=q.pp.map(x=>x[0]),he=Object.fromEntries(q.pp);const left=shuffle(L),right=shuffle(L);
      body=`<h2 class="e2q">התאימו כל מילה לפירוש שלה</h2><div class="e2pairs"><div>${left.map(x=>`<button class="e2opt pa" data-pa="${esc(x)}"><b class="e2wo" dir="ltr">${esc(x)}</b></button>`).join("")}</div>
        <div>${right.map(x=>`<button class="e2opt pb" data-pb="${esc(x)}"><span class="e2he">${esc(he[x])}</span></button>`).join("")}</div></div>`;break}
      const L=q.set?q.set:q.wset;const left=shuffle(L),right=shuffle(L);
      body=`<h2 class="e2q">${q.set?"התאימו כל אות גדולה לאות הקטנה שלה":"התאימו כל מילה לתמונה שלה"}</h2><div class="e2pairs">
        <div>${left.map(x=>`<button class="e2opt pa" data-pa="${esc(x)}">${q.set?letterT(x):`<b class="e2wo" dir="ltr">${esc(x)}</b>`}</button>`).join("")}</div>
        <div>${right.map(x=>`<button class="e2opt pb" data-pb="${esc(x)}">${q.set?letterT(e2Low(x)):e2Pic(x)}</button>`).join("")}</div></div>`;break}
    case "hearS":sayIt=[q.s];body=`<h2 class="e2q">הקשיבו למשפט ובחרו את התמונה</h2>${e2Spk(true)}${opts(q.o,s=>`<span class="e2pic">${E2_SENT[s][1]}</span>`,"pics")}`;break;
    case "readS":auto=false;body=`<h2 class="e2q">קראו את המשפט ובחרו את התמונה</h2><div class="e2sent" dir="ltr">${esc(E2_SENT[q.s][0])}</div>${opts(q.o,s=>`<span class="e2pic">${E2_SENT[s][1]}</span>`,"pics")}`;break;
    case "order":sayIt=[q.txt||q.s];body=`<h2 class="e2q">${q.txt?"סדרו את המילים למשפט":"הקשיבו וסדרו את המילים"}</h2><div class="e2pq">${q.txt?`<span class="e2he">${esc(q.tr||"")}</span>`:`<span class="e2pic">${E2_SENT[q.s][1]}</span>`}${e2Spk()}</div>
      <div class="e2line" dir="ltr">${q.words.map(()=>`<span class="e2slot w"></span>`).join("")}</div>
      <div class="e2tiles" dir="ltr">${q.tiles.map((c,j)=>`<button class="e2tile w" data-t="${j}">${esc(c)}</button>`).join("")}</div>`;break}
  const intro=q.t.startsWith("intro");if(q.t==="introP"&&q.listen&&SAY_OK&&!HEARD.has(q.k))auto=false;
  root.innerHTML=`<div class="e2head"><button class="e2x" id="e2x" aria-label="יציאה מהשיעור">✕</button><div class="bar e2bar"><i style="width:${pct}%"></i></div><span class="e2combo" id="e2combo">${X.combo>=3?`🔥 ${X.combo}`:""}</span></div>
  <section class="e2card u${X.l.ui%9}${PC().bi?" bi":""}">${body}</section>
  <div class="e2foot" id="e2foot">${intro?`<button class="btn primary block" id="e2next">הבנתי! ←</button>`:""}</div>`;
  document.getElementById("e2x").onclick=()=>{if(X.k===0||confirm("לצאת מהשיעור? ההתקדמות בשיעור הזה לא תישמר.")){E2=null;e2Play([]);home();scrollTo(0,0)}};
  const say=()=>sayIt&&e2Play(sayIt);root.querySelectorAll("[data-e2say]").forEach(b=>b.onclick=say);
  root.querySelectorAll("[data-sayl]").forEach(b=>b.onclick=()=>{b.classList.add("pop");setTimeout(()=>b.classList.remove("pop"),300);e2Play([b.dataset.sayl])});
  if(sayIt&&(auto||intro))setTimeout(say,250);
  if(intro){const nb=document.getElementById("e2next");nb.onclick=()=>{X.k++;e2Show()};
    if(q.t==="introP"&&q.listen&&SAY_OK&&!HEARD.has(q.k)){nb.disabled=true;nb.textContent="קודם מקשיבים לסיפור 🎧";const t=setInterval(()=>{if(!document.body.contains(nb))return clearInterval(t);if(HEARD.has(q.k)){clearInterval(t);nb.disabled=false;nb.textContent="שמעתי! לשאלות ←"}},400)}
    return}
  const good=(after,note)=>{e2Fx(true);X.combo++;if(!q.miss&&!q.again)X.right++;const f=document.getElementById("e2foot");
    root.querySelectorAll(".e2opt,.e2tile").forEach(b=>b.disabled=true);
    f.innerHTML=`<div class="e2fb good"><b>${E2_PRAISE[Math.random()*E2_PRAISE.length|0]}</b>${note?`<span class="small e2note">${note}</span>`:""}<button class="btn primary" id="e2next">המשך ←</button></div>`;
    document.getElementById("e2combo").textContent=X.combo>=3?`🔥 ${X.combo}`:"";
    if(after)e2Play(after);document.getElementById("e2next").onclick=()=>{X.k++;e2Show()};document.getElementById("e2next").focus()};
  const bad=(el,msg)=>{e2Fx(false);X.combo=0;document.getElementById("e2combo").textContent="";if(!q.miss){q.miss=true;X.wrong++;if(!q.again&&!X.again.has(X.k)){X.again.add(X.k);X.q.push({...q,miss:false,again:true})}}
    if(el){if(el.disabled)el.classList.add("no");el.classList.add("shake");setTimeout(()=>el.classList.remove("shake"),450)}
    const f=document.getElementById("e2foot");f.innerHTML=`<div class="e2fb bad"><b>${msg||"לא בדיוק – נסו שוב 🙂"}</b>${q.listen?`<span class="small">הקשיבו שוב לסיפור (▶️, או 🐢 לאט)</span>`:q.ctx?`<span class="small">פתחו את הטקסט וחפשו בו את התשובה 📖</span>`:sayIt?`<span class="small">אפשר ללחוץ 🔊 ולהקשיב שוב</span>`:""}</div>`};
  if(q.o){root.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{const v=q.o[+b.dataset.o];
    if(v===q.a){b.classList.add("ok");if(q.t==="mc")return good(q.after?[q.after]:null,q.e);const after=q.t==="readW"||q.t==="picW"?[q.w]:q.t==="caseM"||q.t==="nextL"?[q.a.toUpperCase()]:q.t==="letterPic"?[q.a]:q.t==="readS"?[q.s]:null;good(after)}
    else{b.disabled=true;bad(b)}})}
  if(q.t==="typed"){const inp=document.getElementById("e2in"),norm=t=>String(t).toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9' ]/g," ").replace(/\s+/g," ").trim();
    const chk=()=>{const v=inp.value;if(!norm(v))return inp.focus();
      if(q.ans.some(x=>norm(x)===norm(v))){inp.classList.add("ok");inp.disabled=true;document.getElementById("e2chk").remove();good(q.after?[q.after]:null,q.e)}
      else{const w=q.ans[0].replace(/[.?!]$/,""),many=w.includes(" ");inp.classList.add("shake");setTimeout(()=>inp.classList.remove("shake"),450);
        bad(null,`לא בדיוק – ${many?"בדקו את סדר המילים והאיות":"בדקו את האיות"} ונסו שוב.<br>💡 רמז: ${many?`במשפט יש ${w.split(" ").length} מילים, והוא מתחיל ב-<b dir="ltr">${esc(w.split(" ")[0])}</b>`:`במילה יש ${w.replace(/ /g,"").length} אותיות, והיא מתחילה ב-<b dir="ltr">${esc(w[0])}</b>`}`)}};
    document.getElementById("e2chk").onclick=chk;inp.onkeydown=e=>{if(e.key==="Enter")chk()};setTimeout(()=>inp.focus(),50)}
  if(q.t==="build"||q.t==="order"){const target=q.t==="build"?[...q.w.replace(/[ -]/g,"")]:q.words;let n=0;const slots=root.querySelectorAll(".e2slot");
    root.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{const c=q.tiles[+b.dataset.t];
      if(c===target[n]){slots[n].textContent=c;slots[n].classList.add("ok");b.disabled=true;b.classList.add("used");n++;if(q.t==="build"&&!PC().play)e2Play([c.toUpperCase()]);
        if(n===target.length)good([q.t==="build"?q.w:q.txt||q.s])}
      else bad(b,q.t==="build"?"זו לא האות הבאה – הקשיבו שוב למילה 🙂":"זו לא המילה הבאה – הקשיבו שוב 🙂")})}
  if(q.t==="pairs"){let sel=null,left=(q.pp||q.set||q.wset).length;
    root.querySelectorAll(".pa").forEach(b=>b.onclick=()=>{root.querySelectorAll(".pa").forEach(x=>x.classList.remove("sel"));b.classList.add("sel");sel=b.dataset.pa;e2Play([q.set?sel:sel])});
    root.querySelectorAll(".pb").forEach(b=>b.onclick=()=>{if(!sel){root.querySelector(".pa:not([disabled])")?.classList.add("hint");return}
      if(b.dataset.pb===sel){const a=root.querySelector(`.pa[data-pa="${CSS.escape(sel)}"]`);[a,b].forEach(x=>{x.classList.remove("sel");x.classList.add("ok");x.disabled=true});sel=null;left--;e2Fx(true);
        if(!left)good(null)}
      else bad(b)})}
}
function e2End(){const X=E2;E2=null;const e=E2P(),tot=X.right+X.wrong,acc=tot?Math.round(100*X.right/tot):100;
  const stars=X.wrong===0?3:X.wrong<=2?2:1,gain=10+stars*2;const before=e.done[X.l.id]||0;
  e.done[X.l.id]=Math.max(before,stars);e.acc[X.l.id]=Math.max(e.acc[X.l.id]||0,acc);e.xp+=gain;const d=localDay();if(!e.days.includes(d))e.days.push(d);e.days=e.days.slice(-60);
  const vals=Object.values(e.acc);P.exam.best=vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):null;P.exam.attempts=e2DoneCount();save();
  const LS=PC().ls,next=X.i+1<LS.length?X.i+1:null,unitDone=next==null||LS[next].ui!==X.l.ui;
  root.innerHTML=`<section class="e2card e2done u${X.l.ui%9}"><div style="font-size:3.4rem">${unitDone?"🏆":PC().mascot}</div><h1>${unitDone?"סיימתם שלב שלם!":"כל הכבוד!"}</h1>
    <div class="e2stars">${[1,2,3].map(k=>`<span class="${k<=stars?"on":""}">⭐</span>`).join("")}</div>
    <div class="row" style="justify-content:center;flex-wrap:wrap"><span class="pill xp">+${gain} ⭐ נקודות</span><span class="pill good">🎯 ${acc}% בפעם הראשונה</span><span class="pill">🔥 ${e2Streak()} ${e2Streak()===1?"יום":"ימים"} ברצף</span></div>
    <p class="muted">${stars===3?"בלי אף טעות – מושלם!":stars===2?"כמעט מושלם! אפשר לחזור לשיעור ולהשיג 3 כוכבים.":"כל הכבוד שהתאמצתם! כדאי לעשות את השיעור שוב."}</p>
    ${next!=null?`<button class="btn primary block" id="e2nx">לשיעור הבא ←</button>`:""}<button class="btn ghost block" id="e2home">חזרה למסלול</button></section>`;
  confetti();scrollTo(0,0);
  document.getElementById("e2home").onclick=()=>{home();scrollTo(0,0)};const nx=document.getElementById("e2nx");if(nx)nx.onclick=()=>e2Start(next)}
