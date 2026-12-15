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
function e2PathHTML(){const e=E2P(),C=PC(),LS=C.ls,cur=LS.findIndex((l,i)=>!e.done[l.id]&&e2Open(i));const zig=[0,56,84,56,0,-56,-84,-56];let g=0;
  return `${e2SnowHTML()}<section class="e2top"><div class="e2stats"><span title="ימים ברצף">🔥 <b class="num">${e2Streak()}</b></span><span title="כוכבים">⭐ <b class="num">${e.stars}</b></span><span title="שיעורים">📚 <b class="num">${e2DoneCount()}/${LS.length}</b></span><span title="שלבים שהושלמו">🏁 <b class="num">${e.stages}/${C.units.length}</b></span></div>
    ${C.abc?`<button class="btn ghost" id="e2abc">🔤 לוח האותיות</button>`:""}</section>
  ${C.units.map((u,ui)=>{const mine=LS.map((l,i)=>({l,i})).filter(x=>x.l.ui===ui),dn=mine.filter(x=>e.done[x.l.id]).length,locked=!e2Open(mine[0].i),full=dn===mine.length;
    return `<section class="e2unit${locked?" locked":""}${full?" full":""}" style="--uc:${locked?"#8a94a6":u.c}"><div class="e2uh">${E2_WINTER?`<svg class="e2cap" viewBox="0 0 400 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400V9C384 24 366 6 348 13C328 24 306 5 284 12C262 22 244 4 220 11C196 22 176 5 152 12C128 22 108 4 86 11C62 22 40 6 20 14L0 8Z"/></svg>`:""}
      <div class="e2uhr"><span class="e2chip">שלב ${ui+1}</span><span class="e2chip">${locked?`${e2Svg("lock")} נפתח אחרי שלב ${ui}`:full?`${e2Svg("check")} הושלם`:`${dn}/${mine.length} שיעורים`}</span></div>
      <b>${u.t}</b><span class="e2ud" dir="auto">${u.d}</span><div class="e2ubar"><i style="width:${Math.round(100*dn/mine.length)}%"></i></div></div>
    <div class="e2nodes">${mine.map(({l,i})=>{const st=e.done[l.id],open=e2Open(i),isC=i===cur,x=zig[g++%zig.length];
      const key=l.svg||(l.k==="R"?"trophy":l.k==="S"?"chat":l.k==="W"?"words":l.k==="L"?null:"pencil");
      const ic=!open?e2Svg("lock"):key?e2Svg(key):`<span dir="ltr" class="e2lt">${l.n.join(" ")}</span>`;
      const lab=l.lab||(l.k==="R"?["חזרה על השלב",""]:l.k==="L"?["אותיות חדשות",l.n.map(L=>L+" "+L.toLowerCase()).join(" · ")]:l.k==="S"?["משפטים",E2_SENT[l.n[0]][0]]:["מילים חדשות",l.n.slice(0,3).join(", ")+(l.n.length>3?" …":"")]);
      const side=x>0||(x===0&&g%8===1)?"l":"r";
      const deco=mine.length>=4&&l.li===2?`<div class="e2deco" style="--x:${-Math.sign(x||1)*70}px">${e2Owl(l.listen||u.t.includes("האזנה")?"headphones":l.pass||u.t.includes("קריאה")?"book":l.svg==="keyboard"?"pencil":ui%2?"star":"book")}</div>`:"";
      return `${deco}<div class="e2nw${open?"":" off"}" style="--x:${x}px"><span class="e2lab ${side}"><b>${lab[0]}</b>${lab[1]?`<small dir="ltr">${esc(lab[1])}</small>`:""}</span>${isC?`<span class="e2go">${st?"שוב?":"מתחילים!"}</span>`:""}<button class="e2node${st?" done":""}${isC?" cur":""}${open?"":" lock"}${l.k==="R"?" chest":""}" data-e2l="${i}" ${open?"":"disabled"} aria-label="${l.k==="R"?"חזרה":"שיעור"} ${l.li+1}">${l.k==="R"?e2Chest(!!st,!open):ic}${st?`<span class="e2badge">${e2Svg("check")}</span>`:""}</button>
        <span class="e2st">${st?[1,2,3].map(k=>e2Svg("star",k<=st?"on":"")).join(""):""}</span></div>`}).join("")}</div></section>`}).join("")}
  <section class="panel stack" style="text-align:center"><div style="font-size:2.4rem">${C.mascot}</div><b>${C.tipT}</b><span class="muted">${C.tip}</span></section>`}
function e2Bind(){root.querySelectorAll("[data-e2l]").forEach(b=>b.onclick=()=>e2Start(+b.dataset.e2l));const a=document.getElementById("e2abc");if(a)a.onclick=e2Abc}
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
