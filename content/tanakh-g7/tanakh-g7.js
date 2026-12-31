/* TANAKH_G7: grade-7 Bible – 1 Samuel, chapters 1–4 (owner's request, 31.12.2026).
   ch1.js … ch4.js: one file a chapter (world, cards, practice, written questions, exam of 10, 7 × 6 questions for the summary exams); text.js: the verses.
   Pictures and build here. Edit here, then: node content/tanakh-g7/tools/check.mjs && node content/tanakh-g7/inline-tanakh-g7.mjs */
const TANAKH_G7=(()=>{
  const TF=["נכון","לא נכון"];
  const Q=(q,o,e,img)=>({type:"mc",q,o,e,img}),T=(q,ok,e,img)=>({type:"mc",tf:true,keep:true,q,o:TF,right:TF[ok?0:1],e,img}),
    M=(q,r,w,e,img)=>({type:"multi",q,k:r.length,o:[...r,...w],e,img}),O=(q,items,img)=>({type:"order",q,items,img}),C=(q,text,blanks,img)=>({type:"cloze",q,text,blanks,img}),
    W=(id,q,model,rubric,keys,tip)=>({id,type:"open",q,model,rubric,keys:keys.map(([n,...g])=>({n,g})),tip});   // a written answer: 3 checks, words the automatic check looks for
  const TP=[/*TOPICS*//*TOPICS*/];
  const PASSAGES=/*TEXT*/{}/*TEXT*/;
  /* ---------- pictures: our own SVG ---------- */
  const X=(x,y,s,txt,o={})=>`<text x="${x}" y="${y}" font-size="${s}" font-family="Assistant,Arial,sans-serif" font-weight="${o.w||700}" fill="${o.f||'#1b2540'}" text-anchor="${o.a||'middle'}" direction="${o.d||'rtl'}">${txt}</text>`;
  const S=(inner,bg)=>`<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true"><rect width="320" height="200" fill="${bg||'#fdf6e3'}"/>${inner}</svg>`;
  const E=(x,y,s,ch)=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central">${ch}</text>`;
  const BOX=(x,y,w,h,txt,o={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${o.f||'#fff'}" stroke="${o.s||'#b08d57'}" stroke-width="2"/>${[].concat(txt||[]).map((t,i,a)=>X(x+w/2,y+h/2+5+(i-(a.length-1)/2)*(o.size||13)*1.35,o.size||13,t)).join("")}`;
  const AR=(x1,y1,x2,y2,c="#8a5a2b",w=3)=>{const a=Math.atan2(y2-y1,x2-x1),h=k=>`${(x2-11*Math.cos(a+k)).toFixed(1)} ${(y2-11*Math.sin(a+k)).toFixed(1)}`;return `<path d="M${x1} ${y1} L${x2} ${y2} M${h(.5)} L${x2} ${y2} L${h(-.5)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`};
  /* a person in a long robe; (x,y) = the feet, s = size (1 → 100 high). o: robe, veil (woman), beard, hair, arms up|out|down, sad, flip */
  const P=(x,y,s,o={})=>{const c=o.robe||"#4c6ef5",d=o.belt||"#fff3",sk="#e8b98f";
    return `<g transform="translate(${x} ${y}) scale(${(o.flip?-1:1)*s} ${s})"><ellipse cx="0" cy="1" rx="20" ry="3" fill="#000" fill-opacity=".18"/>`+
      (o.veil?`<path d="M-15 -80 Q-15 -99 0 -99 Q15 -99 15 -80 L18 -46 H-18Z" fill="${o.veil}"/>`:"")+
      `<path d="M-17 0 L-11 -62 Q-10 -71 0 -71 Q10 -71 11 -62 L17 0Z" fill="${c}"/><rect x="-13" y="-42" width="26" height="5" fill="${o.belt||"#fff"}" fill-opacity=".75"/>`+
      (o.arms==="up"?`<path d="M-10 -62 L-20 -84 M10 -62 L20 -84" stroke="${c}" stroke-width="7" stroke-linecap="round"/><circle cx="-21" cy="-87" r="3.6" fill="${sk}"/><circle cx="21" cy="-87" r="3.6" fill="${sk}"/>`
       :o.arms==="out"?`<path d="M9 -61 L27 -54" stroke="${c}" stroke-width="7" stroke-linecap="round"/><circle cx="30" cy="-53" r="3.6" fill="${sk}"/><path d="M-10 -61 L-15 -38" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`
       :o.arms==="pray"?`<path d="M-10 -60 L-1 -48 M10 -60 L1 -48" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M0 -45 L-3 -57 H3Z" fill="${sk}"/>`
       :`<path d="M-10 -61 L-15 -36 M10 -61 L15 -36" stroke="${c}" stroke-width="7" stroke-linecap="round"/><circle cx="-15.5" cy="-32" r="3.4" fill="${sk}"/><circle cx="15.5" cy="-32" r="3.4" fill="${sk}"/>`)+
      `<circle cx="0" cy="-82" r="10.5" fill="${sk}"/>`+(o.hair?`<path d="M-11 -82 Q-12 -95 0 -95 Q12 -95 11 -82 Q6 -89 0 -89 Q-6 -89 -11 -82Z" fill="${o.hair}"/>`:"")+
      (o.beard?`<path d="M-10 -81 Q-10 -62 0 -60 Q10 -62 10 -81 Q5 -76 0 -77 Q-5 -76 -10 -81Z" fill="${o.beard}"/>`:"")+
      (o.shut?`<path d="M-6 -84 h4 M2 -84 h4" stroke="#1b2540" stroke-width="1.3" stroke-linecap="round"/>`:`<circle cx="-3.8" cy="-84" r="1.3" fill="#1b2540"/><circle cx="3.8" cy="-84" r="1.3" fill="#1b2540"/>`)+
      `<path d="${o.sad?"M-3 -75.5 Q0 -78 3 -75.5":"M-3 -77 Q0 -74.5 3 -77"}" fill="none" stroke="#7a3b1d" stroke-width="1.2" stroke-linecap="round"/></g>`};
  const HANNA=(x,y,s,o={})=>P(x,y,s,{robe:"#3b7dd8",veil:"#8ec5ff",...o}),PNINA=(x,y,s,o={})=>P(x,y,s,{robe:"#c2410c",veil:"#fdba74",...o}),
    ELI=(x,y,s,o={})=>P(x,y,s,{robe:"#f1f3f5",belt:"#7048e8",beard:"#ced4da",hair:"#ced4da",...o}),SHM=(x,y,s,o={})=>P(x,y,s,{robe:"#e9ecef",belt:"#1c7ed6",hair:"#5b3a1e",...o}),
    ELK=(x,y,s,o={})=>P(x,y,s,{robe:"#2b8a3e",beard:"#5b3a1e",hair:"#5b3a1e",...o}),BEN=(x,y,s,o={})=>P(x,y,s,{robe:"#862e9c",beard:"#2b2b2b",hair:"#2b2b2b",...o});
  const TEMPLE=`<rect x="0" y="0" width="320" height="156" fill="#f3e2bf"/><rect y="156" width="320" height="44" fill="#d9bf8c"/>${[18,96,206,284].map(x=>`<rect x="${x}" y="18" width="20" height="138" fill="#e6cb95" stroke="#c9a868" stroke-width="2"/><rect x="${x-5}" y="12" width="30" height="9" fill="#c9a868"/>`).join("")}<rect y="0" width="320" height="13" fill="#b98f4e"/>`;
  const CHAIR=(x,y)=>`<path d="M${x-20} ${y} V${y-34} H${x+22} V${y} M${x+22} ${y-34} V${y-86}" fill="none" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/>`;
  const LAND=`<rect width="320" height="120" fill="#d6ecff"/><path d="M0 104 Q60 66 130 98 T250 84 T320 100 V200 H0Z" fill="#cfd88f"/><path d="M0 150 Q90 126 180 146 T320 138 V200 H0Z" fill="#b9c56f"/>`;
  const ARK=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-56 -14 H56" stroke="#9c6b14" stroke-width="5" stroke-linecap="round"/><rect x="-36" y="-34" width="72" height="34" rx="2" fill="#f2b827" stroke="#9c6b14" stroke-width="2.5"/><path d="M-30 -28 H30 V-6 H-30Z" fill="none" stroke="#b07f16" stroke-width="1.6"/><rect x="-40" y="-41" width="80" height="8" rx="2" fill="#ffd45e" stroke="#9c6b14" stroke-width="2"/><path d="M-26 -41 Q-30 -62 -5 -58 Q-14 -52 -14 -41Z M26 -41 Q30 -62 5 -58 Q14 -52 14 -41Z" fill="#ffe08a" stroke="#9c6b14" stroke-width="2"/></g>`;
  const TENT=(x,y,s,f)=>`<path d="M${x-22*s} ${y} L${x} ${y-30*s} L${x+22*s} ${y}Z" fill="${f}" stroke="#0004" stroke-width="1.5"/><path d="M${x-5*s} ${y} L${x} ${y-16*s} L${x+5*s} ${y}Z" fill="#0005"/>`;
  const LINE=list=>S(`<path d="M302 100 H18" stroke="#b08d57" stroke-width="5" stroke-linecap="round"/>${list.map(([em,a,b],i)=>{const x=302-(i+.5)*(284/list.length),up=i%2===0;return `<circle cx="${x}" cy="100" r="7" fill="#8a5a2b"/>${E(x,up?62:138,28,em)}${X(x,up?(b?22:32):172,12.5,a)}${b?X(x,up?38:187,12.5,b):""}`}).join("")}`);
  const ILL={
  tnFamily:()=>S(`<rect y="150" width="320" height="50" fill="#e6d3a3"/>${ELK(160,152,1.1)}${HANNA(268,152,1,{sad:true})}${PNINA(66,152,1)}${P(24,152,.55,{robe:"#f08c00",hair:"#5b3a1e"})}${P(104,152,.5,{robe:"#e8590c",hair:"#2b2b2b"})}${X(160,184,16,"אלקנה")}${X(268,184,16,"חנה")}${X(66,184,16,"פנינה וילדיה")}`),
  tnMeal:()=>S(`<rect y="140" width="320" height="60" fill="#e6d3a3"/>${PNINA(52,150,.95)}${ELK(140,150,1,{arms:"out"})}${HANNA(262,150,1,{sad:true,shut:true})}<rect x="150" y="136" width="84" height="8" rx="3" fill="#8a5a2b"/><path d="M160 144 V172 M224 144 V172" stroke="#8a5a2b" stroke-width="6"/>${E(192,122,30,"🍖")}${X(160,32,15,"״למה תבכי ולמה לא תאכלי״")}${E(284,84,15,"💧")}`),
  tnVow:()=>S(`${TEMPLE}${HANNA(160,176,1.25,{arms:"up",shut:true,sad:true})}${BOX(212,36,98,54,["הבקשה:","בן"],{size:15})}${BOX(10,36,98,54,["ההבטחה:","ייתן אותו לה׳"],{size:13})}`),
  tnPray:()=>S(`${TEMPLE}${CHAIR(66,176)}${ELI(64,164,.95,{flip:false})}${HANNA(232,178,1.2,{arms:"pray",shut:true,sad:true})}`),
  tnName:()=>S(`<rect y="150" width="320" height="50" fill="#e6d3a3"/>${HANNA(206,168,1.25)}<ellipse cx="206" cy="100" rx="24" ry="13" fill="#fff" stroke="#ced4da" stroke-width="2"/><circle cx="190" cy="97" r="8" fill="#e8b98f"/>${ELK(270,168,1.15)}${BOX(14,40,144,86,["שמואל","״כי מה׳ שאלתיו״"],{size:17})}`),
  tnBring:()=>S(`${TEMPLE}${ELI(66,178,1.15)}${SHM(150,178,.72)}${HANNA(210,178,1.12,{arms:"out",flip:true})}${E(280,146,40,"🐂")}`),
  tnLine1:()=>LINE([["😢","לחנה אין","ילדים"],["🙏","תפילה","ונדר"],["👶","שמואל","נולד"],["🍼","מחכים עד","שנגמל"],["⛺","חנה מביאה","אותו לשילה"]]),
  tnFlip:()=>S(`${AR(108,150,108,50,"#2b8a3e",9)}${AR(212,50,212,150,"#c92a2a",9)}${P(54,186,.95,{robe:"#74b816",arms:"up",hair:"#5b3a1e"})}${BEN(266,186,.95,{sad:true})}${E(54,60,40,"🌾")}${E(266,60,40,"🏹")}`),
  tnServe:()=>S(`${TEMPLE}${ELI(212,178,1.15)}${SHM(120,178,.85,{arms:"out",flip:true})}<path d="M70 178 V126 M58 126 H82" stroke="#b07f16" stroke-width="5" stroke-linecap="round"/>${E(70,112,24,"🔥")}`),
  tnFork:()=>S(`${TEMPLE}${BEN(84,178,1.15,{arms:"out"})}<path d="M122 112 L196 138" stroke="#495057" stroke-width="4"/><path d="M192 126 L214 134 M196 138 L217 146 M190 150 L211 157 M192 126 L190 150" stroke="#495057" stroke-width="3.5" stroke-linecap="round"/><path d="M202 146 H280 L272 184 H210Z" fill="#343a40"/>${E(240,136,30,"🍖")}${E(268,132,20,"♨️")}`),
  tnVs:()=>S(`<rect x="160" width="160" height="200" fill="#e6fcf5"/><rect width="160" height="200" fill="#fff0f0"/>${X(240,28,18,"שמואל")}${X(80,28,18,"חפני ופינחס")}${SHM(240,122,.85)}${BEN(56,122,.85)}${BEN(106,122,.85,{robe:"#a61e4d"})}${["משרת את ה׳","גדל וטוב"].map((t,i)=>X(240,150+i*24,15,t)).join("")}${["לוקחים בכוח","לא שומעים לאביהם"].map((t,i)=>X(80,150+i*24,15,t)).join("")}`),
  tnScold:()=>S(`${TEMPLE}${ELI(232,178,1.2,{arms:"out",flip:true,sad:true})}${BEN(66,178,1.1)}${BEN(118,178,1.1,{robe:"#a61e4d"})}${BOX(136,28,170,34,"״למה תעשון כדברים האלה״",{size:13})}`),
  tnMan:()=>S(`${LAND}${P(92,182,1.25,{robe:"#e67700",beard:"#495057",hair:"#495057",arms:"out"})}${ELI(238,182,1.2,{sad:true})}${BOX(74,14,172,34,"״מכבדי אכבד ובזי יקלו״",{size:14})}`),
  tnNight:()=>S(`<rect width="320" height="200" fill="#1f2a52"/><rect y="152" width="320" height="48" fill="#3a3560"/><circle cx="276" cy="36" r="16" fill="#ffe8a3"/><circle cx="268" cy="32" r="14" fill="#1f2a52"/>${[[40,30],[96,20],[150,40],[210,24]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join("")}<circle cx="62" cy="96" r="42" fill="#ffd43b" fill-opacity=".18"/><path d="M62 154 V112 M50 112 H74" stroke="#e8a913" stroke-width="5" stroke-linecap="round"/>${E(62,98,24,"🔥")}<rect x="112" y="150" width="112" height="14" rx="6" fill="#8a5a2b"/><rect x="112" y="128" width="84" height="24" rx="11" fill="#74c0fc"/><circle cx="208" cy="136" r="13" fill="#e8b98f"/><path d="M196 132 Q198 120 210 121 Q222 122 221 134 Q214 126 196 132Z" fill="#5b3a1e"/>${ARK(272,156,.62)}`,"#1f2a52"),
  tnRun:()=>S(`<rect width="320" height="200" fill="#1f2a52"/><rect y="152" width="320" height="48" fill="#3a3560"/>${SHM(252,172,.9,{arms:"out",flip:true})}${AR(212,126,122,126,"#ffd43b",4)}${CHAIR(62,176)}${ELI(60,164,1)}${BOX(116,24,108,40,["״הנני כי","קראת לי״"],{size:12.5})}${[0,1,2].map(i=>`<circle cx="${190-i*24}" cy="96" r="10" fill="#ffd43b"/>${X(190-i*24,101,13,i+1,{d:"ltr"})}`).join("")}`,"#1f2a52"),
  tnTeach:()=>S(`${TEMPLE}${ELI(232,178,1.2,{arms:"out",flip:true})}${SHM(98,178,.9)}${BOX(104,26,204,36,"״דבר ה׳ כי שומע עבדך״",{size:15})}`),
  tnEars:()=>S(`${E(160,72,64,"👂")}${[26,40,54].map(r=>`<path d="M${160+r+8} ${72-r*.7} Q${160+r+24} 72 ${160+r+8} ${72+r*.7} M${160-r-8} ${72-r*.7} Q${160-r-24} 72 ${160-r-8} ${72+r*.7}" fill="none" stroke="#e8590c" stroke-width="4" stroke-linecap="round"/>`).join("")}${BOX(164,136,146,48,["הבנים חטאו"],{size:15})}${BOX(10,136,146,48,["עלי ידע","ולא עצר אותם"],{size:14})}`),
  tnMorn:()=>S(`${TEMPLE}<rect x="122" y="40" width="78" height="118" fill="#fff3bf"/><circle cx="161" cy="92" r="19" fill="#ffd43b"/><path d="M122 40 L104 52 V168 L122 158Z M200 40 L218 52 V168 L200 158Z" fill="#a9712f" stroke="#7b4f1d" stroke-width="2"/>${SHM(152,184,.85,{sad:true})}${ELI(262,182,1.1)}`),
  tnMap3:()=>S(MAPBASE()+`${[["דן",209,28],["שילה",185,107],["באר שבע",152,166]].map(([n,x,y])=>`<circle cx="${x}" cy="${y}" r="5.5" fill="#c92a2a" stroke="#fff" stroke-width="2"/>${X(x+(n==="דן"?20:n==="שילה"?-28:-40),y+5,15,n)}`).join("")}${AR(300,150,300,42,"#1864ab",3)}${X(300,34,14,"צפון")}${AR(262,36,262,164,"#c92a2a",3)}${X(262,186,13,"כל הארץ")}`,"#bfe3ff"),
  tnMap4:()=>S(`${LAND}<rect width="26" height="200" fill="#74c0fc"/>${[[78,150],[104,166],[62,176]].map(([x,y])=>TENT(x,y,.9,"#e03131")).join("")}${[[182,150],[208,166],[166,176]].map(([x,y])=>TENT(x,y,.9,"#1c7ed6")).join("")}${X(84,112,15,"אפק")}${X(84,193,13,"הפלשתים")}${X(190,112,15,"אבן העזר")}${X(190,193,13,"ישראל")}${ARK(286,146,.46)}${X(286,112,15,"שילה")}${AR(262,136,226,140,"#8a5a2b",3)}${E(134,148,24,"⚔️")}${X(170,24,12.5,"איור כללי, לא לפי קנה מידה",{w:600})}`),
  tnArk:()=>S(`${LAND}${ARK(160,150,1.2)}${P(74,186,1.15,{robe:"#862e9c",hair:"#2b2b2b",beard:"#2b2b2b"})}${P(246,186,1.15,{robe:"#a61e4d",hair:"#2b2b2b",beard:"#2b2b2b"})}`),
  tnFear:()=>S(`<rect x="164" width="156" height="200" fill="#e7f5ff"/><rect width="156" height="200" fill="#fff4e6"/>${X(242,28,17,"1. פחד")}${X(78,28,17,"2. עידוד")}${E(242,92,56,"😨")}${E(78,92,56,"💪")}${X(242,152,15,"״אוי לנו״")}${X(78,152,15,"״התחזקו״")}${X(242,178,12.5,"חשבו שאלוהים בא")}${X(78,178,12.5,"לא להיות עבדים")}`),
  tnLoss:()=>S(`<path d="M30 164 H290" stroke="#495057" stroke-width="2.5"/><rect x="190" y="${164-4*3.9}" width="66" height="${4*3.9}" fill="#f08c00"/><rect x="66" y="${164-30*3.9}" width="66" height="${30*3.9}" fill="#c92a2a"/>${X(223,140,16,"4,000",{d:"ltr"})}${X(99,38,16,"30,000",{d:"ltr"})}${X(223,186,14,"מערכה ראשונה")}${X(99,186,14,"מערכה שנייה")}${X(226,24,14,"הרוגים מישראל")}`,"#fff"),
  tnLink:()=>S(`${BOX(172,30,138,70,["פרק ב׳: הנבואה","״ביום אחד","ימותו שניהם״"],{size:14})}${BOX(10,30,138,70,["פרק ד׳: התקיימה","חפני ופינחס","מתו בקרב"],{size:14,s:"#c92a2a"})}${AR(168,65,152,65,"#8a5a2b",4)}${BOX(172,124,138,54,["פרק ג׳: ה׳ חוזר","על הנבואה"],{size:14})}${BOX(10,124,138,54,["גם עלי מת","באותו יום"],{size:14,s:"#c92a2a"})}${AR(168,151,152,151,"#8a5a2b",4)}`),
  tnMsg:()=>S(`${LAND}<path d="M0 186 Q120 160 320 176" fill="none" stroke="#e6d3a3" stroke-width="20"/>${P(238,184,1.1,{robe:"#a47148",hair:"#5b3a1e",beard:"#5b3a1e",arms:"up",sad:true})}<path d="M228 150 l6 14 l5 -12 l5 14 l6 -14" fill="none" stroke="#5c3b1e" stroke-width="2.5"/><ellipse cx="238" cy="80" rx="11" ry="4" fill="#7b4f1d"/>${CHAIR(76,184)}${ELI(74,172,1.05,{shut:true,sad:true})}`),
  tnBaby:()=>S(`<rect y="150" width="320" height="50" fill="#e6d3a3"/><path d="M204 128 h84 l-10 34 h-64z" fill="#a9712f"/><ellipse cx="246" cy="126" rx="38" ry="12" fill="#fff" stroke="#ced4da" stroke-width="2"/><circle cx="270" cy="119" r="10" fill="#e8b98f"/>${BOX(16,28,164,42,"אי כבוד",{size:22})}${BOX(16,86,164,54,["״גלה כבוד מישראל","כי נלקח ארון האלהים״"],{size:13})}${X(98,180,14,"הבן של פינחס")}`),
  tnLine4:()=>LINE([["⚔️","מערכה","ראשונה"],["📦","מביאים","את הארון"],["😨","הפלשתים","פוחדים"],["💥","תבוסה, הארון","נלקח"],["🪑","עלי","מת"],["👶","אי כבוד","נולד"]]),
  tnExam:()=>S(`<path d="M52 40 Q108 22 160 46 Q212 22 268 40 V160 Q212 142 160 166 Q108 142 52 160Z" fill="#fff" stroke="#b08d57" stroke-width="4"/><path d="M160 46 V166" stroke="#b08d57" stroke-width="3"/>${[0,1,2,3].map(i=>`<path d="M${184} ${66+i*20} q30 -10 62 -4 M${74} ${62+i*20} q32 -6 62 4" fill="none" stroke="#d9bf8c" stroke-width="4" stroke-linecap="round"/>`).join("")}${E(250,150,46,"🏁")}${E(70,150,42,"📝")}`)
  };
  /* the land of Israel, simplified: sea (background), coast, Sea of Galilee, Jordan, Dead Sea */
  function MAPBASE(){return `<path d="M194 0 L182 24 L174 30 L160 88 L146 120 L118 152 L96 200 H320 V0Z" fill="#e9dcae"/><path d="M204 40 q9 0 8 10 q-3 10 -9 6 q-5 -8 1 -16Z M202 132 q8 8 5 26 q-5 12 -9 2 q-3 -16 4 -28Z" fill="#74c0fc"/><path d="M209 30 V40 M206 57 Q202 95 203 132" fill="none" stroke="#4dabf7" stroke-width="2.5"/>`}
  /* ---------- building the course ---------- */
  const DIM={sa1:"c1",sa2:"c2",sa3:"c3",sa4:"c4"};
  TP.forEach(t=>{const l=t.world.lessons;l[l.length-1].passAll=l.map(x=>x.pass)});
  const EXWORLD={id:"saexam",name:"מבחנים מסכמים",tag:"חלק 5",art:"tnExam",blurb:"7 מבחנים על ארבעת הפרקים ביחד – 24 שאלות בכל מבחן",sums:true,practiceOnly:true,exams:true,lessons:[]};
  const WORLDS=[...TP.map(t=>({...t.world,texam:true,wopen:true})),EXWORLD];
  const CARDS=Object.fromEntries(TP.map(t=>[t.world.id,t.cards]));
  const QB=TP.flatMap((t,n)=>t.practice.map(([les,q],i)=>({id:9000+n*200+i,w:t.world.id,les,q:q.q,o:q.o,e:q.e,img:q.img||null,tf:!!q.tf,a:q.tf?TF.indexOf(q.right):0})));
  const fix=(q,id,dim)=>({...q,id,dim});
  const OPEN=TP.flatMap(t=>t.open.map(q=>({...q,w:t.world.id,dim:DIM[t.world.id]})));
  const EXAMS=[...TP.map((t,n)=>({key:`n7t${n+1}`,w:t.world.id,title:`מבחן בנושא ${t.world.name}`,s:{minutes:20,passages:[],intro:`מבחן על ${t.world.name} בלבד: שאלות סגורות, השלמה, סידור לפי סדר ונכון / לא נכון.`,questions:t.exam.map((q,i)=>fix(q,`n7t${n+1}-${i+1}`,DIM[t.world.id]))}})),
    ...TP[0].sums.map((_,k)=>({key:`n7s${k+1}`,sum:true,title:`מבחן מסכם ${k+1}`,s:{minutes:40,passages:[],intro:"מבחן על שמואל א, פרקים א–ד ביחד. 6 שאלות מכל פרק.",
      questions:Array.from({length:6},(_,i)=>TP.map(t=>[t.sums[k][i],DIM[t.world.id]])).flat().map(([q,d],i)=>fix(q,`n7s${k+1}-${i+1}`,d))}}))];
  const LIKE={title:"תרגול בסגנון המבחן בכיתה",intro:"בכל משפט יש טעות. בחרו את התיקון הנכון.",hint:"לא בדיוק – חזרו לשיעור על הפרק הזה ונסו שוב.",
  FILL:{
   sa1:{bank:["ילדים","שילה","נדר","בלחש","שיכורה","שמואל","נגמל","פנינה"],items:[["לחנה לא היו ","ילדים","."],["בכל שנה עלתה המשפחה ל","שילה","."],["האישה השנייה של אלקנה הייתה ","פנינה","."],["חנה נדרה ","נדר"," לה׳."],["היא התפללה ","בלחש",", ורק שפתיה נעו."],["עלי חשב שהיא ","שיכורה","."],["הבן שנולד נקרא ","שמואל","."],["חנה הביאה אותו אחרי ש","נגמל","."]]},
   sa2:{bank:["הודיה","להתהפך","בשר","מעיל","בניגוד","נביא","ביום אחד","בניו"],items:[["תפילת חנה בפרק ב׳ היא תפילת ","הודיה","."],["הרעיון המרכזי: מצבים יכולים ","להתהפך","."],["בני עלי לקחו ","בשר"," מן הקורבנות."],["חנה הביאה לשמואל בכל שנה ","מעיל"," קטן."],["שמואל מתואר ","בניגוד"," לבני עלי."],["איש אלוהים הוא ","נביא","."],["עלי כיבד את ","בניו"," יותר מאת ה׳."],["חפני ופינחס ימותו ","ביום אחד","."]]},
   sa3:{bank:["נדירה","עלי","שלוש","עבדך","עונש","לספר","הכול","באר שבע"],items:[["באותם ימים נבואה הייתה ","נדירה","."],["שמואל חשב שמי שקורא לו הוא ","עלי","."],["הוא רץ אליו ","שלוש"," פעמים."],["״דבר ה׳ כי שומע ","עבדך","״"],["הנבואה הייתה על ","עונש"," לבית עלי."],["שמואל פחד ","לספר"," לעלי."],["בסוף סיפר לו את ","הכול","."],["כל ישראל, מדן ועד ","באר שבע",", ידעו שהוא נביא."]]},
   sa4:{bank:["הפלשתים","אבן העזר","הארון","פחדו","להתחזק","נלקח","הכיסא","אי כבוד"],items:[["ישראל נלחמו נגד ","הפלשתים","."],["ישראל חנו ב","אבן העזר","."],["הזקנים הציעו להביא את ","הארון","."],["הפלשתים שמעו את התרועה ו","פחדו","."],["אחר כך הם קראו זה לזה ","להתחזק","."],["במערכה השנייה הארון ","נלקח","."],["עלי נפל מן ","הכיסא"," ומת."],["אשת פינחס קראה לבנה ","אי כבוד","."]]}},
  MATCH:[
   {t:"דמות ← מי היא",pairs:[["חנה","אמו של שמואל"],["פנינה","האישה השנייה של אלקנה"],["עלי","הכוהן בשילה"],["חפני ופינחס","הבנים של עלי"]]},
   {t:"ציטוט ← מי אמר",pairs:[["״הלוא אנכי טוב לך מעשרה בנים״","אלקנה"],["״עד מתי תשתכרין״","עלי"],["״דבר כי שומע עבדך״","שמואל"],["״גלה כבוד מישראל״","אשת פינחס"]]},
   {t:"ביטוי ← פירוש",pairs:[["מרת נפש","עצובה מאוד"],["חזון","נבואה"],["וינגף","הובס"],["תכחד","תסתיר"]]},
   {t:"מקום ← מה קרה בו",pairs:[["שילה","חנה התפללה שם"],["הרמה","הבית של אלקנה"],["אבן העזר","מחנה ישראל"],["אפק","מחנה הפלשתים"]]}],
  MISTAKES:[
   ["עלי שמע את התפילה של חנה וחשב שהיא שיכורה.",["הוא לא שמע את קולה, וראה רק שפתיים נעות","הוא שמע אותה צועקת, ולכן כעס עליה","הוא ראה אותה שותה יין ליד ההיכל"]],
   ["אחרי ששמואל נולד חנה עלתה מיד לשילה.",["היא חיכתה עד ששמואל נגמל","היא שלחה את אלקנה עם התינוק","היא ביטלה את הנדר"]],
   ["תפילת חנה בפרק ב׳ היא בקשה לבן.",["זו תפילת הודיה אחרי שהבן נולד","זו תפילה לניצחון במלחמה","זו תפילה של עלי על בניו"]],
   ["עלי הבין מיד שה׳ קורא לשמואל.",["הוא הבין רק אחרי הקריאה השלישית","הוא לא הבין זאת אף פעם","הוא הבין זאת רק בבוקר"]],
   ["הארון עזר לישראל לנצח במערכה השנייה.",["ישראל הובסו שוב, והארון נלקח","ישראל ניצחו, אבל הארון נשבר","הקרב בוטל בגלל הארון"]],
   ["עלי נפל מן הכיסא כששמע שבניו מתו.",["הוא נפל כשהשליח הזכיר את הארון","הוא נפל כששמע את התרועה","הוא נפל כששמואל סיפר לו את הנבואה"]]]};
  return {ILL,WORLDS,CARDS,QB,QB2:[],PASSAGES,LIKE,EXAMS,OPEN,N:"ארבעת",NN:"הפרקים",ph:"כתבו כאן תשובה במילים שלכם, עם פרט מהסיפור. ״כי…״",dims:{c1:"פרק א׳",c2:"פרק ב׳",c3:"פרק ג׳",c4:"פרק ד׳"}};
})();
if(typeof ILL!=="undefined")Object.assign(ILL,TANAKH_G7.ILL);
if(typeof module!=="undefined")module.exports=TANAKH_G7;
