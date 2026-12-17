/* ============================================================
   ENGLISH_G5_PATH – "אנגלית בשלבים" (grade ה, owner's request Dec 2026): the same material and word bank as the grade ה
   English worlds (ENGLISH_G5), as a Duolingo-style path run by the grade ב path engine (english-g2.js, setPathC).
   Each lesson opens after the previous one; stars and finished stages go to the results table.
   ============================================================ */
const ENGLISH_G5_PATH=(()=>{
  const E=ENGLISH_G5,PIC=E.PIC,QB=[...E.QB,...E.QB2],WL=Object.fromEntries(E.WORLDS.flatMap(w=>w.lessons.map(l=>[l.id,l])));
  /* the word bank: the class lists, then the adjectives that are not in them */
  const WD=[...E.WORDS.map(([en,he,l,sen,tr])=>({en,he,l,sen,tr})),...E.ADJ.filter(a=>!E.WORDS.some(w=>w[0]===a[0])).map(([en,he])=>({en,he,l:"adj"}))];
  const WBY=Object.fromEntries(WD.map(w=>[w.en,w]));
  const picOf=en=>PIC[en]?PIC[en][0]:"";
  const chunks=(arr,size)=>{const n=Math.max(1,Math.ceil(arr.length/size)),out=[];for(let k=0;k<n;k++)out.push(arr.slice(Math.round(k*arr.length/n),Math.round((k+1)*arr.length/n)));return out};
  const qs=(w,les)=>QB.filter(q=>(!w||q.w===w)&&(!les||q.les===les));
  const COL=["#1c7ed6","#0ca678","#e8590c","#d6336c","#7048e8","#2f9e44","#f08c00","#1098ad","#ae3ec9","#e03131","#4c6ef5","#5f3dc4","#fd7e14","#099268","#c2255c","#3b5bdb","#f59f00","#6741d9"];
  const units=[];
  const U=(t,d,ls)=>units.push({t,d,c:COL[units.length%COL.length],ls});
  const tipOf=les=>{const l=WL[les];return l?{title:l.title,pts:l.pts}:null};
  /* lesson kinds: W = new words (cards + exercises), Q = questions of the bank, P = a text or a story, R = review of the stage */
  const wordStage=(t,list,les,wsize)=>{const ws=WD.filter(w=>w.l===list);
    U(t,ws.slice(0,4).map(w=>w.en).join(", ")+" …",[...chunks(ws,wsize||4).map(g=>({k:"W",words:g.map(w=>w.en)})),...chunks(qs(null,les).filter(q=>q.w==="vocab"||q.w==="basic"),10).map((g,j,a)=>({k:"Q",qs:g.map(q=>q.id),lab:["תרגול המילים"+(a.length>1?` · ${j+1}`:""),""]})),{k:"R"}])};
  /* the label beside each lesson on the path: a Hebrew title and an English example line */
  const TOPIC={e5g1:["כינויי גוף","I, you, he, she …"],e5g2:["מי זה?","he, she, it, we, they"],e5g4:["של מי?","my, his, her, their"],e5g3:["am / is / are",""],e5b2:["משפט שלילה","isn't · aren't"],
    e5b3:["שמות תואר","tall, happy, dirty …"],e5b4:["בונים משפטים","He is tall."],adjs:["משפטי תיאור","I am happy."],e5w1:["אות, מילה, משפט","letter, word, sentence"],e5w2:["תרגום משפטים","She has a cat."],e5w3:["איות","notebook, everyone …"]};
  const bankStage=(t,d,parts,extra)=>{const ls=[];parts.forEach(([w,les,size])=>{const gs=chunks(qs(w,les),size||9);gs.forEach((g,j)=>{const tp=TOPIC[les||w]||["תרגול",""];ls.push({k:"Q",qs:g.map(q=>q.id),tip:j===0?tipOf(les):null,ic:w==="spell"?"keyboard":"pencil",lab:[tp[0]+(gs.length>1?` · ${j+1}`:""),tp[1]]})})});
    U(t,d,[...(extra||[]),...ls,{k:"R"}])};
  const passStage=(t,d,keys,ic)=>{const ls=[];keys.forEach(k=>{const p=E.PASSAGES[k],all=QB.filter(q=>q.ctx===k);chunks(all,8).forEach((g,j)=>ls.push({k:"P",pass:k,listen:!!p.listen,qs:g.map(q=>q.id),ic,part:j,lab:[(p.listen?"האזנה":ic==="file"?"טקסט מהכיתה":"קריאה")+(j?" · המשך":""),p.t]}))});U(t,d,ls)};

  wordStage("מילים חדשות 1","u1","e5u1");
  wordStage("מילים חדשות 2","u2","e5u2");
  wordStage("מילים חדשות 3","u3","e5u3");
  wordStage("מילים חדשות 4","u4","e5u4");
  wordStage("בכיתה","v1","e5v1");
  wordStage("אנשים ומשפחה","v2","e5v2");
  wordStage("דברים, חיות ותחושות","v3","e5v3");
  bankStage("כינויי גוף","I, you, he, she, it, we, they",[["grammar","e5g1",10],["grammar","e5g2",8],["grammar","e5g4",9]]);
  bankStage("to be: am / is / are","I am · she is · they aren't",[["tobe","e5g3",10],["tobe","e5b2",9]]);
  bankStage("שמות תואר","tall, short, happy, dirty …",[["tobe","e5b3",10]],chunks(WD.filter(w=>E.ADJ.some(a=>a[0]===w.en)),6).map(g=>({k:"W",words:g.map(w=>w.en)})));
  bankStage("בונים משפטים","He is tall. · They are happy.",[["tobe","e5b4",8]]);
  bankStage("משפטים עם מילות תיאור","I am happy. · We are tired.",[["adjs",null,9]]);
  units.push(null);   // removed (owner, Dec 2026) – a gap, so the lesson ids of the later stages stay the same
  units.push(null);   // removed (owner, Dec 2026) – a gap, so the lesson ids of the later stages stay the same
  passStage("קריאה 1","blog, email, fact file",["blog","street","trip","cookies","classroom"],"book");
  passStage("קריאה 2","stories and true / false",["garden","photo","penpal","homes","kiwi"],"book");
  units.push(null);   // removed (owner, Dec 2026) – a gap, so the lesson ids of the later stages stay the same
  passStage("האזנה 1","listen and answer",["l_friend","l_zoo","l_party"],"headphones");
  passStage("האזנה 2","listen and answer",["l_rain","l_library","l_pizza"],"headphones");
  /* the reading tips go with the first text */
  const UNO=units.map((u,i)=>u?i+1:0).filter(Boolean),UN=units.filter(Boolean);units.length=0;units.push(...UN);   // UNO = each stage's original number (for the ids)
  units.find(u=>u.t==="קריאה 1").ls[0].tip={title:WL.e5r2.title,pts:[...WL.e5r1.pts.slice(2),...WL.e5r2.pts]};

  const ls=[];units.forEach((u,ui)=>{const stageQs=[],stageWs=[];u.ls.forEach((l,li)=>{
    if(l.words)stageWs.push(...l.words);if(l.qs)stageQs.push(...l.qs);
    const svg=l.k==="R"?"trophy":l.k==="W"?"words":l.ic||"pencil";
    const lab=l.lab||(l.k==="W"?[`${l.words.length} מילים חדשות`,l.words.slice(0,3).join(", ")+(l.words.length>3?" …":"")]:l.k==="R"?["חזרה על השלב",""]:["תרגול",""]);
    ls.push({id:`e5p${UNO[ui]}l${li+1}`,ui,li,...l,lab,ic:null,svg,k:l.k==="P"?"Q":l.k,kind:l.k,stW:l.k==="R"?stageWs.slice():null,stQ:l.k==="R"?stageQs.slice():null})})});

  /* ---------- exercises ---------- */
  const QBY=Object.fromEntries(QB.map(q=>[q.id,q]));
  const pick=(arr,n)=>shuffle(arr).slice(0,n);
  /* wrong options: other words with a different meaning (the lesson's words first) */
  /* wrong options (owner): never the words of the lesson's other questions and never the same wrong option twice in a lesson –
     they come from the rest of the word bank; USED is reset for every lesson */
  let USED=new Set();
  function others(w,pool,n,key){const skip=new Set(pool),seen=new Set([w[key]]),he=new Set([w.he]),out=[];
    const pass=x=>!(seen.has(x[key])||he.has(x.he)||x.en===w.en);
    for(const x of shuffle(WD)){if(out.length>=n)break;if(skip.has(x.en)||USED.has(x.en)||!pass(x))continue;seen.add(x[key]);he.add(x.he);out.push(x)}
    for(const x of shuffle(WD)){if(out.length>=n)break;if(skip.has(x.en)||!pass(x))continue;seen.add(x[key]);he.add(x.he);out.push(x)}   // the bank ran short
    out.forEach(x=>USED.add(x.en));return out}
  const big=en=>`<br><span class="e2read" dir="ltr">${esc(en)}</span>`;
  const meanHe=(w,pool)=>({t:"mc",q:"מה הפירוש של המילה?"+big(w.en),say:w.en,auto:true,o:shuffle([w.he,...others(w,pool,2,"he").map(x=>x.he)]),a:w.he});
  const meanEn=(w,pool)=>({t:"mc",q:`איך אומרים באנגלית?<br><b class="e2he">${esc(w.he)}</b>`,o:shuffle([w.en,...others(w,pool,2,"en").map(x=>x.en)]),a:w.en,after:w.en});
  const hearV=(w,pool)=>({t:"mc",q:"הקשיבו ובחרו את המילה ששמעתם",say:w.en,auto:true,o:shuffle([w.en,...others(w,pool,2,"en").map(x=>x.en)]),a:w.en});
  const canSpell=w=>/^[A-Za-z]{2,9}$/.test(w.en);
  const spell=w=>{const letters=[...w.en],extra=pick("abcdefghiklmnoprstuwy".split("").filter(c=>!letters.includes(c)),letters.length>5?1:2);
    return {t:"build",w:w.en,he:w.he,pic:picOf(w.en),tiles:shuffle([...letters,...extra])}};
  const reW=w=>new RegExp("\\b"+w.en.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","i");
  const canFill=w=>w.sen&&reW(w).test(w.sen);
  const fillS=(w,pool)=>({t:"mc",q:"השלימו את המשפט"+`<br><span class="e2sent" dir="ltr">${esc(w.sen.replace(reW(w),"___"))}</span>`+(w.tr?`<br><span class="small muted">${esc(w.tr)}</span>`:""),
    o:shuffle([w.en,...others(w,pool,2,"en").map(x=>x.en)]),a:w.en,after:w.sen});
  const typeW=w=>({t:"typed",q:`כתבו באנגלית<br><b class="e2he">${esc(w.he)}</b>`,ans:[w.en],say:null,after:w.en});
  const pairs=ws=>{const out=[],he=new Set(),en=new Set();for(const w of shuffle(ws)){if(out.length>=4)break;if(he.has(w.he)||en.has(w.en))continue;he.add(w.he);en.add(w.en);out.push([w.en,w.he])}return out.length>=3?{t:"pairs",pp:out}:null};
  const card=w=>({t:"introC",en:w.en,he:w.he,pic:picOf(w.en),sen:w.sen,tr:w.tr});
  const fromQ=q=>q.typed?{t:"typed",q:q.q,ans:q.o[q.a].split("|"),e:q.e,ctx:q.ctx,listen:!!q.listen}
    :{t:"mc",q:q.q,o:q.tf?q.o.slice():shuffle(q.o.slice()),a:q.o[q.a],e:q.e,ctx:q.ctx,listen:!!q.listen};
  const tip=t=>t?[{t:"introT",title:t.title,pts:t.pts}]:[];
  function build(l){const ex=[];USED=new Set();
    if(l.kind==="W"){const ws=l.words.map(e=>WBY[e]),pool=l.words;
      ws.forEach(w=>ex.push(card(w),meanHe(w,pool)));
      ex.push(...shuffle([...ws.map(w=>meanEn(w,pool)),...pick(ws,2).map(w=>hearV(w,pool)),...pick(ws.filter(canSpell),2).map(spell),...pick(ws.filter(canFill),2).map(w=>fillS(w,pool))]));
      const pp=pairs(ws);if(pp)ex.push(pp)}
    else if(l.kind==="Q")ex.push(...tip(l.tip),...shuffle(l.qs.map(id=>fromQ(QBY[id]))));
    else if(l.kind==="P"){ex.push(...tip(l.tip),{t:"introP",k:l.pass,listen:l.listen});const list=l.qs.map(id=>QBY[id]);ex.push(...list.map(fromQ))}   // the text's questions in order
    else{const ws=(l.stW||[]).map(e=>WBY[e]),pool=l.stW||[];
      if(ws.length)ex.push(...shuffle([...pick(ws,3).map(w=>meanEn(w,pool)),...pick(ws,2).map(w=>meanHe(w,pool)),...pick(ws,2).map(w=>hearV(w,pool)),...pick(ws.filter(canSpell),1).map(spell),
        ...pick(ws.filter(canFill),1).map(w=>fillS(w,pool)),...pick(ws.filter(canSpell),1).map(typeW)]));
      ex.push(...pick(l.stQ||[],ws.length?4:10).map(id=>fromQ(QBY[id])));if(ws.length){const pp=pairs(pick(ws,6));if(pp)ex.push(pp)}}
    return ex.filter(Boolean)}
  /* sound: the device's English voice */
  const play=(items,done)=>{const list=[].concat(items).filter(x=>x!=null&&x!=="").map(String);if(typeof stopStory==="function"&&STORY.k)stopStory();
    if(!list.length){if(SAY_OK)try{speechSynthesis.cancel()}catch(e){}return}
    if(!SAY_OK){done&&done();return}say(list,false,done?(j=>{if(j===-1)done()}):null)};
  return {ls,units,build,play,abc:false,bi:true,mascot:"🦉",tipT:"הינשוף אומר:",tip:"כל שיעור נפתח אחרי שמסיימים את השיעור שלפניו. שיעור קצר כל יום – ומתקדמים שלב אחרי שלב! 🚀"};
})();
