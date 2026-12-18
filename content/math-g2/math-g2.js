/* MATH_G2: math practice for grade ב at grade ג level (owner, Dec 2026: "תרגילי חשבון עבור כיתה ב׳, ברמה של כיתה ג׳").
   Free practice, no dates and no test: practice sheets (the grade ה engine – mSheet, mLesson, scratch paper), each one opens
   after the previous one is finished, harder from sheet to sheet; a "weak topics" sheet every few sheets and a champions' sheet at the end.
   Exercises are generated (fixed per child and sheet); texts and exercises are our own. */
const MATH_G2=(()=>{
  let R=Math.random;const seeded=seed=>{let s=seed>>>0;return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}};
  const ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)],sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const N=n=>n.toLocaleString("en-US"),gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
  const opts=(right,wrong)=>{const o=[right];for(const w of wrong)if(w!=null&&!o.includes(w)&&o.length<4)o.push(w);return o};
  const GIRLS=["נועה","מאיה","תמר","שירה","הדר","יעל"],BOYS=["איתי","יונתן","אורי","עומר","אלון","רון"],NAMES=[...GIRLS,...BOYS];
  const two2=()=>{const a=pick(NAMES);let b;do{b=pick(NAMES)}while(b===a);return [a,b]};
  /* ---------- pictures (inline SVG, our own drawings) ---------- */
  const C="var(--primary)",T="currentColor";
  function pie(d,k){const cx=160,cy=95,r=80;let s=`<svg viewBox="0 0 320 190" class="msvg" role="img" aria-label="עיגול מחולק לחלקים">`;
    for(let i=0;i<d;i++){const a0=-Math.PI/2+i*2*Math.PI/d,a1=a0+2*Math.PI/d,x0=cx+r*Math.cos(a0),y0=cy+r*Math.sin(a0),x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1);
      s+=`<path d="M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${i<k?C:"none"}" fill-opacity="${i<k?.55:0}" stroke="${T}" stroke-width="2"/>`}
    return s+`</svg>`}
  function bars(parts,shaded){let s=`<svg viewBox="0 0 320 50" class="msvg" role="img" aria-label="מלבן מחולק לחלקים">`;const pw=300/parts;
    for(let i=0;i<parts;i++)s+=`<rect x="${10+i*pw}" y="6" width="${pw}" height="38" fill="${i<shaded?C:"none"}" fill-opacity="${i<shaded?.55:0}" stroke="${T}" stroke-width="2"/>`;return s+`</svg>`}
  function clock(h,m){const cx=160,cy=100,r=88;let s=`<svg viewBox="66 6 188 188" class="msvg" style="max-width:250px" role="img" aria-label="שעון מחוגים"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${C}" fill-opacity=".08" stroke="${T}" stroke-width="3"/>`;
    for(let i=0;i<60;i++){const a=i*Math.PI/30,big=i%5===0,r0=big?r-10:r-5;s+=`<line x1="${(cx+r0*Math.sin(a)).toFixed(1)}" y1="${(cy-r0*Math.cos(a)).toFixed(1)}" x2="${(cx+(r-1)*Math.sin(a)).toFixed(1)}" y2="${(cy-(r-1)*Math.cos(a)).toFixed(1)}" stroke="${T}" stroke-width="${big?2.5:1}"/>`}
    for(let i=1;i<=12;i++){const a=i*Math.PI/6;s+=`<text x="${(cx+(r-24)*Math.sin(a)).toFixed(1)}" y="${(cy-(r-24)*Math.cos(a)+6).toFixed(1)}" text-anchor="middle" font-size="17" font-weight="700" fill="${T}">${i}</text>`}
    const ha=((h%12)+m/60)*Math.PI/6,ma=m*Math.PI/30;
    s+=`<line x1="${cx}" y1="${cy}" x2="${(cx+46*Math.sin(ha)).toFixed(1)}" y2="${(cy-46*Math.cos(ha)).toFixed(1)}" stroke="${T}" stroke-width="7" stroke-linecap="round"/>`;
    s+=`<line x1="${cx}" y1="${cy}" x2="${(cx+72*Math.sin(ma)).toFixed(1)}" y2="${(cy-72*Math.cos(ma)).toFixed(1)}" stroke="${C}" stroke-width="4" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="6" fill="${T}"/>`;
    return s+`</svg>`}
  function poly(n,rot){const cx=160,cy=95,r=78;const pts=[];for(let i=0;i<n;i++){const a=rot+i*2*Math.PI/n;pts.push([(cx+r*Math.cos(a)).toFixed(1),(cy+r*Math.sin(a)).toFixed(1)])}
    return `<svg viewBox="0 0 320 190" class="msvg" role="img" aria-label="מצולע"><polygon points="${pts.map(p=>p.join(",")).join(" ")}" fill="${C}" fill-opacity=".15" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>${pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${T}"/>`).join("")}</svg>`}
  function rectPic(w,h,lw,lh){const W=Math.min(240,40+w*12),Hh=Math.min(120,30+h*10),x=(320-W)/2;return `<svg viewBox="0 0 320 ${Hh+44}" class="msvg" role="img" aria-label="מלבן"><rect x="${x}" y="10" width="${W}" height="${Hh}" fill="${C}" fill-opacity=".12" stroke="${T}" stroke-width="2.5"/><text x="160" y="${Hh+34}" text-anchor="middle" font-size="16" font-weight="700" fill="${T}">${lw}</text><text x="${x-8}" y="${10+Hh/2+5}" text-anchor="end" font-size="16" font-weight="700" fill="${T}">${lh}</text></svg>`}
  function triPic(a,b,c){return `<svg viewBox="0 0 320 190" class="msvg" role="img" aria-label="משולש"><polygon points="70,160 260,160 120,30" fill="${C}" fill-opacity=".12" stroke="${T}" stroke-width="2.5" stroke-linejoin="round"/>
    <text x="165" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="${T}">${a}</text><text x="80" y="95" text-anchor="end" font-size="16" font-weight="700" fill="${T}">${b}</text><text x="200" y="88" font-size="16" font-weight="700" fill="${T}">${c}</text></svg>`}
  function gridRect(w,h){const k=Math.min(26,Math.floor(260/w)),W=w*k,H=h*k,x0=(320-W)/2;let s=`<svg viewBox="0 0 320 ${H+16}" class="msvg" role="img" aria-label="מלבן על משבצות"><rect x="${x0}" y="8" width="${W}" height="${H}" fill="${C}" fill-opacity=".18" stroke="${T}" stroke-width="2.5"/>`;
    for(let i=1;i<w;i++)s+=`<line x1="${x0+i*k}" y1="8" x2="${x0+i*k}" y2="${8+H}" stroke="${T}" stroke-opacity=".5"/>`;for(let j=1;j<h;j++)s+=`<line x1="${x0}" y1="${8+j*k}" x2="${x0+W}" y2="${8+j*k}" stroke="${T}" stroke-opacity=".5"/>`;return s+`</svg>`}
  function chart(labels,vals,title,unit,step){const H=180,max=Math.ceil(Math.max(...vals)/step)*step,bw=Math.min(46,220/labels.length);let s=`<svg viewBox="0 0 320 ${H+40}" class="msvg" role="img" aria-label="${title}"><text x="160" y="14" text-anchor="middle" font-size="13" font-weight="700" fill="${T}">${title}</text>`;
    for(let v=0;v<=max;v+=step){const y=H-(v/max)*(H-30);s+=`<line x1="40" y1="${y}" x2="310" y2="${y}" stroke="${T}" stroke-opacity=".15"/><text x="34" y="${y+4}" text-anchor="end" font-size="11" fill="${T}">${v}</text>`}
    labels.forEach((l,i)=>{const x=55+i*(260/labels.length),h=(vals[i]/max)*(H-30);s+=`<rect x="${x}" y="${H-h}" width="${bw}" height="${h}" fill="${C}" fill-opacity=".75"/><text x="${x+bw/2}" y="${H+16}" text-anchor="middle" font-size="12" fill="${T}">${l}</text>`});
    return s+`<text x="12" y="${H/2}" font-size="11" fill="${T}" transform="rotate(-90 12 ${H/2})" text-anchor="middle">${unit}</text></svg>`}
  const PN={3:"משולש",4:"מרובע",5:"מחומש",6:"משושה",8:"מתומן"};
  const hm=(h,m)=>`${h}:${String(m).padStart(2,"0")}`,h12=h=>((h-1+12)%12)+1;
  /* ---------- question generators: g(level) → question; level 1 = basic, 2 = challenge ---------- */
  const q=o=>Object.assign({type:"num"},o);
  const PL=["אחדות","עשרות","מאות","אלפים"],PV=[1,10,100,1000];
  const G={
  place(l){if(l===1){const t=ri(1,3);
      if(t===1){let n,ds;do{n=ri(1000,9999);ds=String(n)}while(new Set(ds).size<4||ds.includes("0"));const i=ri(0,3),dg=+ds[i],v=dg*PV[3-i];
        return q({q:`מה הערך של הספרה ${dg} במספר ${N(n)}?`,a:v,hint:"בודקים באיזה מקום עומדת הספרה: אחדות, עשרות, מאות או אלפים.",e:`הספרה ${dg} במקום ה${PL[3-i]}, ולכן הערך שלה ${N(v)}.`})}
      if(t===2){const d=[ri(2,9),ri(2,9),ri(2,9),ri(2,9)],n=d[0]*1000+d[1]*100+d[2]*10+d[3];
        return q({q:`איזה מספר יש בו ${d[0]} אלפים, ${d[1]} מאות, ${d[2]} עשרות ו־${d[3]} אחדות?`,a:n,hint:"כותבים את הספרות לפי הסדר: אלפים, מאות, עשרות, אחדות.",e:`${d[0]*1000} + ${d[1]*100} + ${d[2]*10} + ${d[3]} = ${N(n)}`})}
      const d=[ri(1,9),ri(1,9),ri(1,9),ri(1,9)],n=d[0]*1000+d[1]*100+d[2]*10+d[3],parts=[d[0]*1000,d[1]*100,d[2]*10,d[3]],i=ri(0,3),shown=parts.map((p,j)=>j===i?"?":N(p)).join(" + ");
      return q({q:"השלימו את הפירוק:",x:`${N(n)} = ${shown}`,a:parts[i],hint:"מפרקים לאלפים, מאות, עשרות ואחדות. מה חסר?",e:`${N(n)} = ${parts.map(N).join(" + ")}`})}
    const t=ri(1,4);
    if(t===1){const n=ri(10,98)*100+ri(0,99),k=pick([10,100,1000]),up=R()<.6,r=up?n+k:n-k;if(r>9999||r<1000)return G.place(2);
      return q({q:`איזה מספר ${up?"גדול":"קטן"} ב־${N(k)} מ־${N(n)}?`,a:r,hint:`מוסיפים או מורידים 1 במקום ה${PL[PV.indexOf(k)]} – ושמים לב אם צריך לעבור למקום הבא.`,e:`${N(n)} ${up?"+":"−"} ${N(k)} = ${N(r)}`})}
    if(t===2){let ds;do{ds=[ri(0,9),ri(0,9),ri(1,9),ri(1,9)]}while(new Set(ds).size<4||!ds.includes(0)&&R()<.5);const big=R()<.5,s=ds.slice().sort((a,b)=>big?b-a:a-b);
      if(!big&&s[0]===0){const j=s.findIndex(x=>x>0);[s[0],s[j]]=[s[j],s[0]]}const n=+s.join("");
      return q({q:`בונים מספר בן 4 ספרות מהספרות ${sh(ds).join(", ")} (כל ספרה פעם אחת). מה המספר ה${big?"גדול":"קטן"} ביותר?`,a:n,hint:big?"שמים את הספרה הגדולה ביותר במקום האלפים, ואחריה את הגדולה הבאה…":"שמים במקום האלפים את הספרה הקטנה ביותר – אבל לא 0! מספר בן 4 ספרות לא מתחיל ב־0.",e:`המספר ה${big?"גדול":"קטן"} ביותר: ${N(n)}.`})}
    if(t===3){const n=ri(12,98)*100+ri(1,9)*10;return q({q:`כמה עשרות יש במספר ${N(n)} בסך הכול?`,a:n/10,hint:"בכל מאה יש 10 עשרות, ובכל אלף יש 100 עשרות.",e:`${N(n)} = ${N(n/10)} עשרות (כי ${N(n/10)} × 10 = ${N(n)}).`})}
    const d=[ri(2,9),0,ri(2,9),pick([0,2,3,4,5,6,7,8,9])];if(R()<.5){d[2]=0;d[1]=ri(2,9)}const n=d[0]*1000+d[1]*100+d[2]*10+d[3];
    const ps=d.map((x,j)=>x?`${x} ${PL[3-j]}`:null).filter(Boolean),txt=ps.slice(0,-1).join(", ")+" ו־"+ps[ps.length-1];
    return q({q:`איזה מספר יש בו ${txt}? (שימו לב למקום הריק!)`,a:n,hint:"מקום שאין בו כלום מקבל 0.",e:`${N(n)} – ${d.map((x,j)=>`${x} ${PL[3-j]}`).join(", ")}.`})},
  compare(l){if(l===1){const t=ri(1,2);
      if(t===1){const n=ri(101,989);if(n%10===5||n%10===0)return G.compare(1);const r=Math.round(n/10)*10;return q({q:`עגלו את ${n} לעשרת הקרובה.`,a:r,hint:"מסתכלים על ספרת האחדות: 0–4 מעגלים למטה, 5–9 מעגלים למעלה.",e:`${n} קרוב יותר ל־${r}.`})}
      const base=ri(20,80)*100,ns=sh([base+ri(10,49),base+ri(50,99),base-ri(101,899),base+ri(101,899)]);if(new Set(ns).size<4)return G.compare(1);const mx=Math.max(...ns);
      return q({type:"mc",q:"איזה מספר הוא הגדול ביותר?",o:ns.map(N),right:N(mx),hint:"משווים קודם את האלפים. אם שווים – את המאות, ואחר כך את העשרות.",e:`${N(mx)} הוא הגדול ביותר.`})}
    const t=ri(1,3);
    if(t===1){const n=ri(1001,9899);if(n%100===50||n%100===0)return G.compare(2);const r=Math.round(n/100)*100;return q({q:`עגלו את ${N(n)} למאה הקרובה.`,a:r,hint:"מסתכלים על ספרת העשרות: 0–4 מעגלים למטה, 5–9 מעגלים למעלה.",e:`${N(n)} קרוב יותר ל־${N(r)}.`})}
    if(t===2){const a=ri(10,48)*100,k=ri(1,4)*200,b=a+k;return q({q:`איזה מספר נמצא בדיוק באמצע בין ${N(a)} ל־${N(b)}?`,a:a+k/2,hint:"כמה יש בין שני המספרים? חצי מזה מוסיפים למספר הקטן.",e:`${N(b)} − ${N(a)} = ${N(k)}; חצי: ${N(k/2)}; ${N(a)} + ${N(k/2)} = ${N(a+k/2)}.`})}
    const a=ri(20,90)*100+ri(10,99),ns=[a,a+ri(1,9)*1000>9999?a-ri(1,9)*100:a+ri(1,9)*1000,a+ri(1,9)*10,a-ri(1,9)];const s=ns.slice().sort((x,y)=>x-y);if(new Set(ns).size<4)return G.compare(2);
    const right=s.map(N).join(" < "),w1=s.slice().reverse().map(N).join(" < "),w2=[s[0],s[2],s[1],s[3]].map(N).join(" < "),w3=[s[1],s[0],s[2],s[3]].map(N).join(" < ");
    return q({type:"mc",q:"באיזו שורה המספרים מסודרים מהקטן לגדול?",o:sh(opts(right,[w1,w2,w3])),right,hint:"מוצאים קודם את המספר הקטן ביותר, ואז את הבא אחריו…",e:right})},
  seq(l){if(l===1){const st=pick([2,3,4,5,10,25,50,100]),a=st>=25?ri(1,20)*25:ri(1,30),down=R()<.3;
      const s0=down?a+st*6:a,xs=[0,1,2,3,4].map(i=>down?s0-i*st:s0+i*st);const miss=R()<.5?4:ri(1,3),shown=xs.map((x,i)=>i===miss?"?":x).join(", ");
      return q({q:`מה המספר החסר בסדרה?`,x:shown,a:xs[miss],hint:"בודקים בכמה גדל (או קטן) כל מספר מהמספר שלפניו.",e:`בכל צעד ${down?"מחסרים":"מוסיפים"} ${st}: ${xs.join(", ")}.`})}
    const t=ri(1,3);
    if(t===1){const st=pick([25,50,250,125]),a=ri(4,30)*25+pick([0,1000,2000]),xs=[0,1,2,3,4].map(i=>a+i*st);if(xs[4]>9999)return G.seq(2);
      return q({q:"מה המספר הבא בסדרה?",x:xs.slice(0,4).join(", ")+", ?",a:xs[4],hint:"מחסרים שני מספרים סמוכים, כדי לגלות בכמה הסדרה גדלה.",e:`בכל צעד מוסיפים ${st}: ${xs.join(", ")}.`})}
    if(t===2){const a=ri(2,9),k=ri(1,3),xs=[a];for(let i=1;i<6;i++)xs.push(xs[i-1]+k+i-1);
      return q({q:"מה המספר הבא בסדרה? (שימו לב: הקפיצות גדלות)",x:xs.slice(0,5).join(", ")+", ?",a:xs[5],hint:"כתבו את ההפרשים בין המספרים: איך הם משתנים?",e:`הקפיצות: ${[0,1,2,3,4].map(i=>k+i).join(", ")} – ולכן ${xs[4]} + ${k+4} = ${xs[5]}.`})}
    const a=ri(2,6),f=pick([2,3]),xs=[a];for(let i=1;i<5;i++)xs.push(xs[i-1]*f);
    return q({q:"מה המספר הבא בסדרה?",x:xs.slice(0,4).join(", ")+", ?",a:xs[4],hint:"ההפרשים לא שווים… אולי כל מספר הוא פי כמה מהמספר שלפניו?",e:`כל מספר הוא פי ${f} מהקודם: ${xs[3]} × ${f} = ${xs[4]}.`})},
  add(l){if(l===1){let a,b;do{a=ri(115,689);b=ri(112,309)}while(a+b>999||((a%10)+(b%10)<10&&(a%100)+(b%100)<100));
      return q({q:"חשבו בחיבור במאונך:",vert:[String(a),String(b),"+"],work:{type:"add",a,b},a:a+b,hint:"מחברים מימין לשמאל: אחדות, עשרות, מאות. 10 ומעלה? כותבים את האחדות ומעבירים 1 הלאה.",e:`${a} + ${b} = ${a+b}`})}
    const t=ri(1,3);
    if(t<=2){const a=ri(1250,6890),b=ri(t===1?355:1255,t===1?989:2999);if(a+b>9999)return G.add(2);
      return q({q:"חשבו בחיבור במאונך:",vert:[N(a),N(b),"+"],work:{type:"add",a,b},a:a+b,hint:"ספרה מתחת לספרה – אחדות מתחת לאחדות. לא לשכוח את ההעברה (״1 קטן״ מעל המקום הבא).",e:`${N(a)} + ${N(b)} = ${N(a+b)}`})}
    let a,b;do{a=ri(215,689);b=ri(108,309)}while(a+b>999);const s=String(a),d=ri(0,2),dg=+s[d],xs=s.slice(0,d)+"?"+s.slice(d+1);
    return q({q:"בתרגיל חסרה ספרה. איזו ספרה צריכה להיות במקום ה־?",x:`${xs} + ${b} = ${a+b}`,a:dg,hint:"אפשר לחסר: התוצאה פחות המספר השני – ולבדוק איזו ספרה יוצאת.",e:`${a+b} − ${b} = ${a}, ולכן הספרה החסרה ${dg}.`})},
  sub(l){if(l===1){let a,b;do{a=ri(312,989);b=ri(105,a-100)}while(a%10>=b%10||String(a).includes("0"));
      return q({q:"חשבו בחיסור במאונך:",vert:[String(a),String(b),"−"],work:{type:"sub",a,b},a:a-b,hint:"מחסרים מימין לשמאל. אם הספרה למעלה קטנה מדי – פורטים עשרת מהמקום שמשמאל (״לוקחים 10״).",e:`${a} − ${b} = ${a-b}. בדיקה: ${a-b} + ${b} = ${a}.`})}
    const t=ri(1,3);
    if(t===1){const a=pick([300,400,500,600,700,800,900,1000]),b=ri(111,a-101);return q({q:"חשבו בחיסור במאונך:",vert:[N(a),String(b),"−"],work:{type:"sub",a,b},a:a-b,hint:"מחסרים ממספר עגול: פורטים מהמאות – כל 0 בדרך הופך ל־9.",e:`${N(a)} − ${b} = ${a-b}. בדיקה: ${a-b} + ${b} = ${N(a)}.`})}
    if(t===2){const a=ri(20,90)*100+ri(0,9),b=ri(1205,a-300);return q({q:"חשבו בחיסור במאונך:",vert:[N(a),N(b),"−"],work:{type:"sub",a,b},a:a-b,hint:"שימו לב לאפסים: כשאין ממה לפרוט, פורטים מהמקום הבא שמשמאל.",e:`${N(a)} − ${N(b)} = ${N(a-b)}.`})}
    const a=ri(4200,9800),b=ri(1100,a-900);return q({q:`במחסן היו ${N(a)} מחברות. נשלחו לבתי ספר ${N(b)} מחברות. כמה מחברות נשארו במחסן?`,a:a-b,hint:"״נשארו״ = חיסור. כדאי לכתוב במאונך.",e:`${N(a)} − ${N(b)} = ${N(a-b)}.`})},
  mental(l){if(l===1){const t=ri(1,3);
      if(t===1){let a,b;do{a=ri(15,68);b=ri(15,48)}while((a%10)+(b%10)<10);return q({q:"חשבו בראש:",x:`${a} + ${b} = ?`,a:a+b,hint:`אפשר לפרק: ${a} + ${b-b%10} = ${a+b-b%10}, ואז עוד ${b%10}.`,e:`${a} + ${b} = ${a+b}`})}
      if(t===2){const a=ri(11,89);if(a%10===0)return G.mental(1);return q({q:"כמה חסר עד 100?",x:`${a} + ? = 100`,a:100-a,hint:`קודם משלימים לעשרת הבאה (${Math.ceil(a/10)*10}), ואחר כך עד 100.`,e:`${a} + ${100-a} = 100`})}
      let a,b;do{a=ri(41,95);b=ri(16,39)}while((a%10)>=(b%10));return q({q:"חשבו בראש:",x:`${a} − ${b} = ?`,a:a-b,hint:`אפשר לחסר בשני שלבים: קודם ${b-b%10}, ואחר כך ${b%10}.`,e:`${a} − ${b} = ${a-b}`})}
    const t=ri(1,4);
    if(t===1){const a=ri(12,68)*10,b=ri(12,38)*10;return q({q:"חשבו בראש:",x:`${a} + ${b} = ?`,a:a+b,hint:"מחברים מאות עם מאות ועשרות עם עשרות.",e:`${a} + ${b} = ${a+b}`})}
    if(t===2){const a=ri(11,99)*10;return q({q:"כמה חסר עד 1,000?",x:`${a} + ? = 1,000`,a:1000-a,hint:`קודם משלימים למאה הבאה (${Math.ceil(a/100)*100}), ואחר כך עד 1,000.`,e:`${a} + ${1000-a} = 1,000`})}
    if(t===3){const a=ri(31,95)*10,b=ri(12,29)*10;return q({q:"חשבו בראש:",x:`${a} − ${b} = ?`,a:a-b,hint:"אפשר לחסר קודם את המאות ואחר כך את העשרות.",e:`${a} − ${b} = ${a-b}`})}
    const a=ri(6,49)*2*10+pick([0,2,4,6,8]),half=R()<.5;return half?q({q:`מה חצי של ${a}?`,a:a/2,hint:"מפרקים: חצי מהמאות, חצי מהעשרות, חצי מהאחדות – ומחברים.",e:`${a} ÷ 2 = ${a/2}`}):q({q:`מה המספר שהוא פי 2 מ־${a}?`,a:a*2,hint:"פי 2 = מחברים את המספר לעצמו.",e:`${a} + ${a} = ${a*2}`})},
  multab(l){if(l===1){const a=ri(2,10),b=ri(3,10),t=ri(1,3);
      if(t===1)return q({q:"לוח הכפל:",x:`${a} × ${b} = ?`,a:a*b,hint:`${a} × ${b} = ${b} פעמים ${a}. אפשר לדלג ב־${a}.`,e:`${a} × ${b} = ${a*b}`});
      if(t===2)return q({q:"איזה מספר חסר?",x:`${a} × ? = ${a*b}`,a:b,hint:`כמה פעמים ${a} נכנס ב־${a*b}? אפשר לדלג ב־${a} עד ${a*b}.`,e:`${a} × ${b} = ${a*b}`});
      return q({q:"חשבו:",x:`${a*b} ÷ ${a} = ?`,a:b,hint:`חילוק הוא הפוך מכפל: ${a} × ? = ${a*b}.`,e:`${a} × ${b} = ${a*b}, ולכן ${a*b} ÷ ${a} = ${b}.`})}
    const t=ri(1,4);
    if(t===1){const a=ri(2,9),b=ri(2,9)*10;return q({q:"חשבו:",x:`${a} × ${b} = ?`,a:a*b,hint:`${a} × ${b/10} = ${a*b/10}, ואז מוסיפים 0 (כי זה עשרות).`,e:`${a} × ${b/10} = ${a*b/10}, ולכן ${a} × ${b} = ${a*b}.`})}
    if(t===2){const a=ri(2,9),b=ri(2,5),c=(b===2||b===5)&&R()<.6?10/b:ri(2,5);return q({q:"חשבו (אפשר לבחור באיזה סדר לכפול):",x:`${a} × ${b} × ${c} = ?`,a:a*b*c,hint:"בכפל אפשר להחליף את הסדר. כדאי לכפול קודם זוג שנותן מספר נוח, כמו 2 × 5 = 10.",e:`${a} × ${b} × ${c} = ${a*b*c}`})}
    if(t===3){const a=ri(3,9),b=ri(4,9);return q({q:"איזה מספר חסר?",x:`${a} × ${b} = ${a} × ${b-1} + ?`,a:a,hint:`${b} פעמים ${a} זה ${b-1} פעמים ${a} ועוד פעם אחת ${a}.`,e:`${a} × ${b} = ${a*b} = ${a*(b-1)} + ${a}.`})}
    const a=ri(6,9),b=ri(6,9),p=a*b;return q({q:`באולם יש ${a} שורות של כיסאות, ובכל שורה ${b} כיסאות. כמה כיסאות יש באולם?`,a:p,hint:"שורות שוות = כפל: מספר השורות × מספר הכיסאות בשורה.",e:`${a} × ${b} = ${p}`})},
  mul(l){if(l===1){const a=ri(12,49),b=ri(2,6);if(a%10===0)return G.mul(1);
      return q({q:"חשבו בכפל במאונך:",vert:[String(a),String(b),"×"],work:{type:"mul",a,b},a:a*b,hint:`כופלים את ${b} באחדות (${a%10}), ואחר כך בעשרות (${Math.floor(a/10)}). לא לשכוח את ההעברה!`,e:`${a} × ${b} = ${a*b} (${b} × ${a-a%10} = ${b*(a-a%10)}, ${b} × ${a%10} = ${b*(a%10)})`})}
    const t=ri(1,3);
    if(t===1){const a=ri(112,389),b=ri(3,8);return q({q:"חשבו בכפל במאונך:",vert:[String(a),String(b),"×"],work:{type:"mul",a,b},a:a*b,hint:"כופלים את המספר הקטן בכל ספרה – אחדות, עשרות, מאות – ומעבירים את מה שעובר.",e:`${a} × ${b} = ${N(a*b)}`})}
    if(t===2){const a=ri(4,9),t1=ri(1,4)*10,u=ri(2,9);return q({q:"השלימו לפי הפירוק:",x:`${a} × ${t1+u} = ${a} × ${t1} + ${a} × ?`,a:u,hint:`מפרקים את ${t1+u} לעשרות ואחדות: ${t1} ועוד ?`,e:`${t1+u} = ${t1} + ${u}, ולכן ${a} × ${t1+u} = ${a*t1} + ${a*u} = ${a*(t1+u)}.`})}
    const per=ri(14,36),k=ri(4,8),nm=pick(BOYS);return q({q:`${nm} קנה ${k} חבילות של קלפים. בכל חבילה ${per} קלפים. כמה קלפים יש לו?`,a:per*k,hint:"חבילות שוות = כפל. אפשר לכתוב במאונך.",e:`${per} × ${k} = ${per*k}`})},
  div(l){if(l===1){const t=ri(1,2);
      if(t===1){const d=ri(2,9),qq=ri(2,10);return q({q:"חשבו:",x:`${d*qq} ÷ ${d} = ?`,a:qq,hint:`חושבים על לוח הכפל: ${d} כפול כמה שווה ${d*qq}?`,e:`${d} × ${qq} = ${d*qq}`})}
      const d=ri(3,6),qq=ri(2,6),r=ri(1,d-1),n=d*qq+r;
      return q({type:"fill",q:"חלקו – ומה נשאר? (מנה ושארית)",x:`${n} ÷ ${d} = ?`,fields:[{l:"מנה",a:[String(qq)],num:true},{l:"שארית",a:[String(r)],num:true}],hint:`מה המספר הכי גדול בלוח של ${d} שלא עובר את ${n}? ומה נשאר עד ${n}?`,e:`${d} × ${qq} = ${d*qq}, ועד ${n} נשארים ${r}. כלומר ${qq} ושארית ${r}.`})}
    const t=ri(1,4);
    if(t===1){const d=ri(2,5),qq=ri(12,24);if(d*qq>99)return G.div(2);return q({q:"חשבו (מפרקים לעשרות ואחדות):",x:`${d*qq} ÷ ${d} = ?`,a:qq,hint:`מפרקים את ${d*qq} לשני חלקים שקל לחלק ב־${d}, למשל ${d*10} ועוד ${d*qq-d*10}.`,e:`${d*10} ÷ ${d} = 10, ${d*qq-d*10} ÷ ${d} = ${qq-10}; ביחד ${qq}.`})}
    if(t===2){const d=ri(6,9),qq=ri(4,9),r=ri(1,d-1),n=d*qq+r;return q({type:"fill",q:"חלקו – ומה נשאר? (מנה ושארית)",x:`${n} ÷ ${d} = ?`,fields:[{l:"מנה",a:[String(qq)],num:true},{l:"שארית",a:[String(r)],num:true}],hint:"השארית תמיד קטנה מהמספר שמחלקים בו.",e:`${d} × ${qq} = ${d*qq}, ונשארים ${r}.`})}
    if(t===3){const per=ri(4,6),need=ri(5,9),n=per*(need-1)+ri(1,per-1);return q({q:`${n} ילדים יוצאים לטיול בסירות. בכל סירה יכולים לשבת ${per} ילדים. כמה סירות צריך כדי שכל הילדים ייסעו?`,a:need,hint:"מחלקים – ואם יש שארית, גם הילדים שנשארו צריכים סירה!",e:`${n} ÷ ${per} = ${need-1} ושארית ${n-per*(need-1)}; לילדים שנשארו צריך עוד סירה, ולכן ${need}.`})}
    const k=ri(3,8),per=ri(3,9),tot=k*per;return q({q:`${tot} עוגיות חולקו שווה בשווה ל־${k} צלחות. כמה עוגיות בכל צלחת?`,a:per,hint:"״שווה בשווה״ = חילוק.",e:`${tot} ÷ ${k} = ${per}`})},
  order(l){const F1=[()=>{const a=ri(2,20),b=ri(2,9),c=ri(2,9);return [`${a} + ${b} × ${c}`,a+b*c,"קודם כפל, אחר כך חיבור.",`${b} × ${c} = ${b*c}; ${a} + ${b*c} = ${a+b*c}`]},
      ()=>{const a=ri(2,9),b=ri(2,9),c=ri(2,6);return [`(${a} + ${b}) × ${c}`,(a+b)*c,"קודם מה שבסוגריים.",`${a} + ${b} = ${a+b}; ${a+b} × ${c} = ${(a+b)*c}`]},
      ()=>{const b=ri(3,9),c=ri(2,9),a=ri(1,b*c-1);return [`${b} × ${c} − ${a}`,b*c-a,"קודם כפל, אחר כך חיסור.",`${b} × ${c} = ${b*c}; ${b*c} − ${a} = ${b*c-a}`]},
      ()=>{const c=ri(2,9),k=ri(2,9),a=ri(k+1,40);return [`${a} − ${c*k} ÷ ${c}`,a-k,"קודם חילוק, אחר כך חיסור.",`${c*k} ÷ ${c} = ${k}; ${a} − ${k} = ${a-k}`]}];
    const F2=[()=>{const a=ri(2,9),b=ri(2,9),c=ri(2,9),d=ri(2,9);return [`${a} × ${b} + ${c} × ${d}`,a*b+c*d,"שני הכפלים קודם, ובסוף מחברים.",`${a*b} + ${c*d} = ${a*b+c*d}`]},
      ()=>{const d=ri(2,5),s=d*ri(2,6),b=ri(1,s-1),a=s-b,e=ri(s/d+1,50);return [`${e} − (${a} + ${b}) ÷ ${d}`,e-s/d,"סוגריים, אחר כך חילוק, ובסוף חיסור.",`${a} + ${b} = ${s}; ${s} ÷ ${d} = ${s/d}; ${e} − ${s/d} = ${e-s/d}`]},
      ()=>{const a=ri(10,30),b=ri(2,9),c=ri(2,a-1),d=ri(2,5);return [`(${a} − ${c}) × ${d} + ${b}`,(a-c)*d+b,"סוגריים, אחר כך כפל, ובסוף חיבור.",`${a} − ${c} = ${a-c}; ${a-c} × ${d} = ${(a-c)*d}; + ${b} = ${(a-c)*d+b}`]},
      ()=>{const a=ri(2,9),b=ri(2,9),c=ri(2,9);return [`${a} × (${b} + ${c})`,a*(b+c),"קודם מה שבסוגריים.",`${b} + ${c} = ${b+c}; ${a} × ${b+c} = ${a*(b+c)}`]}];
    const [x,v,h,e]=pick(l===1?F1:F2)();return q({q:"חשבו לפי סדר הפעולות:",x:`${x} = ?`,a:v,hint:h,e})},
  frac(l){if(l===1){const t=ri(1,3);
      if(t===1){const d=pick([2,3,4,5,6,8]),k=ri(1,d-1),right=`[${k}/${d}]`,w=[d-k!==k?`[${d-k}/${d}]`:null,d-k>0&&d-k!==d?`[${k}/${d-k}]`:null,`[${k}/${d+1}]`,`[${d}/${k}]`,`[1/${d}]`];
        return q({type:"mc",q:"איזה חלק מהעיגול צבוע?",svg:pie(d,k),o:sh(opts(right,w)),right,hint:"סופרים לכמה חלקים שווים מחולק העיגול (המספר למטה), וכמה מהם צבועים (המספר למעלה).",e:`${k} חלקים צבועים מתוך ${d}: [${k}/${d}].`})}
      if(t===2){const d=pick([2,3,4,5]),k=ri(2,10),n=d*k,nm={2:"חצי",3:"שליש",4:"רבע",5:"חמישית"}[d];return q({q:`כמה זה ${nm} מ־${n}?`,a:k,hint:`${nm} = מחלקים ל־${d} חלקים שווים ולוקחים חלק אחד.`,e:`${n} ÷ ${d} = ${k}`})}
      const d=pick([3,4,5,6,8]),k=ri(1,d-1),right=`[${k}/${d}]`;return q({type:"mc",q:"איזה חלק מהמלבן צבוע?",svg:bars(d,k),o:sh(opts(right,[d-k!==k?`[${d-k}/${d}]`:null,`[${k}/${d-k}]`,`[${d}/${k}]`,`[${k}/${d+2}]`])),right,hint:"המספר למטה – לכמה חלקים שווים חילקו. המספר למעלה – כמה חלקים צבועים.",e:`${k} מתוך ${d} חלקים: [${k}/${d}].`})}
    const t=ri(1,4);
    if(t===1){const d=pick([3,4,5,6]),k=ri(2,d-1),u=ri(2,8),n=d*u;return q({q:`כמה זה [${k}/${d}] מ־${n}?`,a:k*u,hint:`קודם מוצאים חלק אחד: ${n} ÷ ${d}. אחר כך לוקחים ${k} חלקים כאלה.`,e:`${n} ÷ ${d} = ${u}; ${u} × ${k} = ${k*u}`})}
    if(t===2){const ds=sh([2,3,4,5,6,8,10]).slice(0,4),small=R()<.5,v=small?Math.max(...ds):Math.min(...ds),right=`[1/${v}]`;
      return q({type:"mc",q:`איזה שבר הוא ה${small?"קטן":"גדול"} ביותר?`,o:sh(ds.map(d=>`[1/${d}]`)),right,hint:"חושבים על פיצה: כשמחלקים לעוד ועוד חלקים – כל חלק קטן יותר.",e:`[1/${v}] – ${small?"חילקו להכי הרבה חלקים, ולכן כל חלק הכי קטן":"חילקו להכי מעט חלקים, ולכן כל חלק הכי גדול"}.`})}
    if(t===3){const d=pick([2,3,4,6,8]),m=pick([2,3]),right=`[${m}/${d*m}]`;if(d===2&&m===2)return G.frac(2);
      return q({type:"mc",q:`איזה שבר שווה ל־[1/${d}]?`,o:sh(opts(right,[`[${m}/${d+m}]`,`[1/${d*m}]`,`[${m}/${d}]`,`[${d}/${d*m}]`])),right,hint:"אם מחלקים כל חלק לכמה חלקים קטנים – יש יותר חלקים, אבל הכמות לא משתנה.",e:`[1/${d}] = [${m}/${d*m}] (חילקו כל חלק ל־${m}).`})}
    const d=pick([4,5,6,8]),k=ri(1,d-2);return q({q:`[${k}/${d}] מהפיצה כבר נאכלו. כמה חלקים חסרים כדי שתהיה פיצה שלמה? (כתבו כשבר, למשל 3/4)`,a:{n:d-k,d},hint:`פיצה שלמה = [${d}/${d}].`,e:`[${d}/${d}] − [${k}/${d}] = [${d-k}/${d}]`})},
  measure(l){if(l===1){const t=ri(1,4);
      if(t===1){const m=ri(2,9);return q({q:`כמה סנטימטרים יש ב־${m} מטרים?`,a:m*100,hint:"מטר אחד = 100 סנטימטרים.",e:`${m} × 100 = ${m*100} ס״מ`})}
      if(t===2){const m=ri(1,5),c=ri(5,95);return q({q:`${m} מטר${m>1?"ים":""} ו־${c} סנטימטרים – כמה סנטימטרים זה בסך הכול?`,a:m*100+c,hint:"קודם הופכים את המטרים לסנטימטרים (כל מטר = 100), ואז מוסיפים.",e:`${m*100} + ${c} = ${m*100+c} ס״מ`})}
      if(t===3){const s=ri(2,9);return q({q:`כמה אגורות יש ב־${s} שקלים?`,a:s*100,hint:"שקל אחד = 100 אגורות.",e:`${s} × 100 = ${s*100} אגורות`})}
      const k=ri(2,6);return q({q:`כמה גרם יש ב־${k} קילוגרם?`,a:k*1000,hint:"קילוגרם אחד = 1,000 גרם.",e:`${k} × 1,000 = ${N(k*1000)} גרם`})}
    const t=ri(1,4);
    if(t===1){const m=ri(1,8),c=ri(10,95),tot=m*100+c;return q({type:"fill",q:`${tot} סנטימטרים = כמה מטרים וכמה סנטימטרים?`,fields:[{l:"מטרים",a:[String(m)],num:true},{l:"סנטימטרים",a:[String(c)],num:true}],hint:"כל 100 סנטימטרים הם מטר אחד. כמה מאות שלמות יש?",e:`${tot} = ${m*100} + ${c}, כלומר ${m} מ׳ ו־${c} ס״מ.`})}
    if(t===2){const [w,v]=pick([["חצי מטר",50],["רבע מטר",25],["חצי קילוגרם",500],["רבע קילוגרם",250],["חצי שקל",50]]);const u=/מטר/.test(w)?"סנטימטרים":/קילו/.test(w)?"גרם":"אגורות";
      return q({q:`כמה ${u} יש ב${w}?`,a:v,hint:`חושבים כמה ${u} יש בשלם, ומחלקים ל־${/חצי/.test(w)?2:4}.`,e:`${w} = ${v} ${u}.`})}
    if(t===3){const b=ri(1,3),c1=ri(5,40),items=sh([[`${b} מטר${b>1?"ים":""}`,b*100],[`${b*100-ri(5,60)} סנטימטרים`,0],[`${b*100+ri(45,90)} סנטימטרים`,0],[`${b} מטר${b>1?"ים":""} ו־${c1} ס״מ`,b*100+c1]]);
      items.forEach(it=>{if(!it[1])it[1]=+it[0].split(" ")[0]});if(new Set(items.map(x=>x[1])).size<4)return G.measure(2);const mx=items.reduce((p,c)=>c[1]>p[1]?c:p);
      return q({type:"mc",q:"מה הכי ארוך?",o:items.map(x=>x[0]),right:mx[0],hint:"הופכים הכול לסנטימטרים (מטר = 100 ס״מ) ומשווים.",e:items.map(x=>`${x[0]} = ${x[1]} ס״מ`).join(" · ")})}
    const p1=ri(3,9),k=ri(2,4),pay=pick([20,50,100]);if(p1*k>=pay)return G.measure(2);const nm=pick(GIRLS);
    return q({q:`${nm} קנתה ${k} מחברות, כל מחברת ב־${p1} ₪, ושילמה בשטר של ${pay} ₪. כמה עודף קיבלה?`,a:pay-p1*k,hint:"שני שלבים: כמה עלו כל המחברות? ואז – כמה נשאר מהשטר?",e:`${p1} × ${k} = ${p1*k}; ${pay} − ${p1*k} = ${pay-p1*k} ₪`})},
  clock(l){if(l===1){const t=ri(1,3);
      if(t<=2){const h=ri(1,12),m=pick([0,30,15,45]),right=hm(h,m);const w=[hm(h12(h+1),m),hm(h,(m+30)%60),m?hm(h12(m/5),h*5%60):hm(h12(h+6),m),hm(h12(h-1),m),hm(h12(m/5||12),h*5%60)];
        return q({type:"mc",q:"מה השעה בשעון?",svg:clock(h,m),o:sh(opts(right,w)),right,hint:"המחוג הקצר מראה את השעה. המחוג הארוך מראה את הדקות: כל מספר = 5 דקות.",e:`המחוג הקצר ליד ${h}${m?" (אחרי ה־"+h+")":""}, המחוג הארוך על ${m?m/5:12} – ${right}.`})}
      const [w,v]=pick([["בשעה",60],["בחצי שעה",30],["ברבע שעה",15],["בשעה וחצי",90],["בשעתיים",120]]);return q({q:`כמה דקות יש ${w}?`,a:v,hint:"שעה אחת = 60 דקות.",e:`${w.replace("ב","")} = ${v} דקות.`})}
    const t=ri(1,3);
    if(t===1){const h=ri(1,12),m=ri(1,11)*5;if(m%15===0)return G.clock(2);const right=hm(h,m);const w=[hm(h12(h+1),m),hm(h,(m+5)%60),hm(h12(m/5||12),h*5%60),hm(h,60-m),hm(h12(h-1),m)];
      return q({type:"mc",q:"מה השעה בשעון?",svg:clock(h,m),o:sh(opts(right,w)),right,hint:"סופרים בקפיצות של 5 מה־12 עד המחוג הארוך. המחוג הקצר: השעה שהוא כבר עבר.",e:`המחוג הארוך על ${m/5}: ${m/5} × 5 = ${m} דקות. השעה ${right}.`})}
    if(t===2){const h=ri(7,16),m=pick([0,15,30,45]),d=pick([30,45,75,90,105]),e=h*60+m+d,right=hm(Math.floor(e/60),e%60);
      const w=[e+15,e-15,e+60,e+30].map(x=>hm(Math.floor(x/60),x%60));
      return q({type:"mc",q:`השיעור התחיל ב־${hm(h,m)} ונמשך ${d} דקות. מתי הסתיים?`,o:sh(opts(right,w)),right,hint:"מוסיפים קודם דקות עד השעה העגולה הבאה, ואז את מה שנשאר. שעה = 60 דקות.",e:`${hm(h,m)} + ${d} דקות = ${right}.`})}
    const h=ri(8,15),m=pick([0,30]),d=pick([45,60,90,120,150]),e=h*60+m+d;return q({q:`הסרט התחיל ב־${hm(h,m)} ונגמר ב־${hm(Math.floor(e/60),e%60)}. כמה דקות נמשך הסרט?`,a:d,hint:"סופרים: כמה שעות שלמות עברו? כל שעה = 60 דקות. ומה עוד נשאר?",e:`מ־${hm(h,m)} עד ${hm(Math.floor(e/60),e%60)} עברו ${d} דקות.`})},
  geo(l){if(l===1){const t=ri(1,2);
      if(t===1){const n=pick([3,4,5,6,8]),right=PN[n],rot=R()*Math.PI;return q({type:"mc",q:"איך קוראים לצורה?",svg:poly(n,rot),o:sh(opts(right,sh(Object.values(PN).filter(x=>x!==right)))),right,hint:"סופרים את הצלעות (או את הקודקודים – הנקודות).",e:`ל${right} יש ${n} צלעות ו־${n} קודקודים.`})}
      const n=pick([3,4,5,6,8]),what=pick(["צלעות","קודקודים"]);return q({q:`כמה ${what} יש ל${PN[n]}?`,a:n,hint:`השם רומז: ${PN[n]} – ${n}.`,e:`ל${PN[n]} יש ${n} צלעות ו־${n} קודקודים.`})}
    const t=ri(1,2);
    if(t===1){const S=[["בכל מלבן יש 4 זוויות ישרות.",["בכל משולש יש 3 זוויות ישרות.","בכל מלבן כל הצלעות שוות.","לריבוע אין זוויות ישרות."]],
      ["ריבוע הוא גם מלבן.",["משולש הוא גם מרובע.","מחומש הוא גם משושה.","כל מלבן הוא ריבוע."]],
      ["במשולש ישר־זווית יש זווית ישרה אחת.",["במשולש ישר־זווית יש 3 זוויות ישרות.","למשולש יש 4 קודקודים.","במשולש תמיד כל הצלעות שוות."]],
      ["לכל מרובע יש 4 צלעות ו־4 קודקודים.",["למחומש יש 6 צלעות.","למשושה יש 5 קודקודים.","למתומן יש 6 צלעות."]],
      ["בריבוע כל 4 הצלעות שוות.",["במלבן כל 4 הצלעות תמיד שוות.","בריבוע יש רק 2 זוויות ישרות.","לריבוע יש 3 צלעות."]]];
      const [r,w]=pick(S);return q({type:"mc",q:"איזה משפט נכון?",o:sh([r,...w]),right:r,hint:"בודקים כל משפט: אפשר לצייר את הצורה ולספור.",e:r})}
    const a=pick([3,4,5,6]),b=pick([3,4,5,6,8].filter(x=>x!==a)),k=ri(2,3);return q({q:`נועה ציירה ${k} ${{3:"משולשים",4:"מרובעים",5:"מחומשים",6:"משושים"}[a]} ו${PN[b]} אחד. כמה צלעות יש בכל הצורות יחד?`,a:k*a+b,hint:"כמה צלעות לכל צורה? כופלים במספר הצורות, ומחברים.",e:`${k} × ${a} + ${b} = ${k*a+b}`})},
  perim(l){if(l===1){const t=ri(1,3);
      if(t===1){const w=ri(4,15),h=ri(2,9);if(w===h)return G.perim(1);return q({q:"מה ההיקף של המלבן (בס״מ)?",svg:rectPic(w,h,`${w} ס״מ`,`${h} ס״מ`),a:2*(w+h),hint:"היקף = מסביב לכל הצורה. למלבן 4 צלעות: שתיים ארוכות ושתיים קצרות.",e:`${w} + ${h} + ${w} + ${h} = ${2*(w+h)} ס״מ`})}
      if(t===2){const a=ri(5,12),b=ri(4,10),c=ri(4,10);return q({q:"מה ההיקף של המשולש (בס״מ)?",svg:triPic(`${a} ס״מ`,`${b} ס״מ`,`${c} ס״מ`),a:a+b+c,hint:"מחברים את האורכים של כל הצלעות.",e:`${a} + ${b} + ${c} = ${a+b+c} ס״מ`})}
      const w=ri(3,8),h=ri(2,5);return q({q:"כמה משבצות יש במלבן? (זה השטח שלו)",svg:gridRect(w,h),a:w*h,hint:"אפשר לספור שורה אחת ולכפול במספר השורות.",e:`${h} שורות × ${w} משבצות = ${w*h} משבצות`})}
    const t=ri(1,3);
    if(t===1){const s=ri(3,12);return q({q:`ההיקף של ריבוע הוא ${4*s} ס״מ. מה האורך של כל צלע?`,a:s,hint:"לריבוע 4 צלעות שוות.",e:`${4*s} ÷ 4 = ${s} ס״מ`})}
    if(t===2){const n=pick([5,6,8]),s=ri(3,9);return q({q:`ל${PN[n]} יש צלעות שוות, וכל צלע ${s} ס״מ. מה ההיקף?`,a:n*s,hint:`כמה צלעות יש ל${PN[n]}? כופלים באורך של צלע אחת.`,e:`${n} × ${s} = ${n*s} ס״מ`})}
    const w=ri(5,12),h=ri(2,w-1),P=2*(w+h);return q({q:`ההיקף של מלבן הוא ${P} ס״מ. הצלע הארוכה ${w} ס״מ. כמה ס״מ הצלע הקצרה?`,a:h,hint:`שתי הצלעות הארוכות יחד: ${w} + ${w}. מה נשאר לשתי הקצרות?`,e:`${P} − ${2*w} = ${2*h}; ${2*h} ÷ 2 = ${h} ס״מ`})},
  word(l){const [a,b]=two2();if(l===1){const t=ri(1,4);
      if(t===1){const n=ri(25,68),k=ri(12,29);return q({q:`ל${a} יש ${n} גולות. ל${b} יש ${k} גולות יותר מ${a}. כמה גולות יש ל${b}?`,a:n+k,hint:"״יותר מ…״ – מוסיפים.",e:`${n} + ${k} = ${n+k}`})}
      if(t===2){const n=ri(120,480),k=ri(35,110);return q({q:`בספרייה של הכיתה היו ${n} ספרים. הילדים לקחו הביתה ${k} ספרים. כמה ספרים נשארו בספרייה?`,a:n-k,hint:"״נשארו״ – מחסרים.",e:`${n} − ${k} = ${n-k}`})}
      if(t===3){const k=ri(3,9),per=ri(4,9);return q({q:`בכל שקית יש ${per} תפוחים. כמה תפוחים יש ב־${k} שקיות?`,a:k*per,hint:"קבוצות שוות – כפל.",e:`${k} × ${per} = ${k*per}`})}
      const n=ri(31,79),m=ri(12,n-10);return q({q:`ל${a} יש ${n} מדבקות ול${b} יש ${m} מדבקות. בכמה מדבקות יש ל${a} יותר?`,a:n-m,hint:"״בכמה יותר״ – מחסרים את הקטן מהגדול.",e:`${n} − ${m} = ${n-m}`})}
    const t=ri(1,4);
    if(t===1){const box=ri(3,6),per=pick([12,24,20,15]),broke=ri(3,11);return q({q:`למכולת הגיעו ${box} ארגזים, ובכל ארגז ${per} בקבוקים. ${broke} בקבוקים נשברו. כמה בקבוקים שלמים נשארו?`,a:box*per-broke,hint:"שני שלבים: כמה בקבוקים הגיעו בסך הכול? ואחר כך מורידים את השבורים.",e:`${box} × ${per} = ${box*per}; ${box*per} − ${broke} = ${box*per-broke}`})}
    if(t===2){const kids=pick([24,28,30,32]),g=kids/2,extra=ri(2,6);return q({q:`בכיתה ${kids} ילדים. חצי מהם בנות. ${extra} מהבנות הלכו לחוג. כמה בנות נשארו בכיתה?`,a:g-extra,hint:"קודם מוצאים כמה בנות יש (חצי), ואחר כך מחסרים.",e:`${kids} ÷ 2 = ${g}; ${g} − ${extra} = ${g-extra}`})}
    if(t===3){const per=pick([6,8,9,7]),d=ri(5,12),pages=per*d;return q({q:`בספר ${pages} עמודים. ${pick(GIRLS)} קוראת ${per} עמודים בכל יום. בעוד כמה ימים תסיים את הספר?`,a:d,hint:`כמה פעמים נכנסים ${per} עמודים בכל הספר? חילוק.`,e:`${pages} ÷ ${per} = ${d}`})}
    const n=ri(40,90),k=ri(2,4),m=n*k,diff=ri(15,60);const c=pick(BOYS.filter(x=>x!==a));return q({q:`ל${a} יש ${n} ₪ בקופה. ל${c} יש פי ${k} יותר כסף מאשר ל${a}. ${c} קנה משחק ב־${diff} ₪. כמה כסף נשאר ל${b}?`,a:m-diff,hint:`שני שלבים: כמה כסף יש ל${c} (פי ${k} = כפל)? ואחר כך מחסרים את המחיר.`,e:`${n} × ${k} = ${m}; ${m} − ${diff} = ${m-diff} ₪`})},
  chart(l){const sets=[[["תפוח","בננה","ענבים","אבטיח"],"הפרי האהוב בכיתה","ילדים",1],[["א׳","ב׳","ג׳","ד׳","ה׳"],"ספרים שהושאלו בכל יום","ספרים",5],[["כלב","חתול","דג","תוכי"],"חיית המחמד האהובה","ילדים",2]];
    const [lab,title,unit,step]=pick(sets);let vals;do{vals=lab.map(()=>ri(1,step===1?9:8)*step)}while(Math.max(...vals)-Math.min(...vals)<step*2||new Set(vals).size<lab.length);
    const svg=chart(lab,vals,title,unit,step),tot=vals.reduce((x,y)=>x+y,0),mx=Math.max(...vals),mn=Math.min(...vals),iM=vals.indexOf(mx),iN=vals.indexOf(mn);
    const t=ri(1,l===1?3:5);
    if(t===1){const i=ri(0,lab.length-1);return q({q:`לפי הדיאגרמה: כמה ${unit} יש בעמודה ״${lab[i]}״?`,svg,a:vals[i],hint:"מסתכלים על ראש העמודה, וממשיכים בקו ישר אל המספרים שבצד.",e:`העמודה ״${lab[i]}״ מגיעה ל־${vals[i]}.`})}
    if(t===2)return q({type:"mc",q:"לפי הדיאגרמה: איזו עמודה הכי גבוהה?",svg,o:lab.filter((x,i)=>i===iM||i!==(iM+1)%lab.length||lab.length<5),right:lab[iM],hint:"מחפשים את העמודה הארוכה ביותר.",e:`״${lab[iM]}״ – ${mx}.`});
    if(t===3)return q({q:`לפי הדיאגרמה: בכמה העמודה ״${lab[iM]}״ גבוהה מהעמודה ״${lab[iN]}״?`,svg,a:mx-mn,hint:"קוראים את שני המספרים, ומחסרים את הקטן מהגדול.",e:`${mx} − ${mn} = ${mx-mn}`});
    if(t===4)return q({q:`לפי הדיאגרמה: כמה ${unit} יש בסך הכול?`,svg,a:tot,hint:"קוראים כל עמודה ומחברים את כולן.",e:`${vals.join(" + ")} = ${tot}`});
    const i=(iM+1)%lab.length,j=(iM+2)%lab.length;return q({q:`לפי הדיאגרמה: כמה ${unit} יש בעמודות ״${lab[i]}״ ו״${lab[j]}״ יחד?`,svg,a:vals[i]+vals[j],hint:"קוראים את שתי העמודות ומחברים.",e:`${vals[i]} + ${vals[j]} = ${vals[i]+vals[j]}`})}
  };
  /* ---------- lessons: points + a worked example step by step ---------- */
  const L={
  place:{pts:["במספר בן 4 ספרות יש 4 מקומות. מימין לשמאל: אחדות, עשרות, מאות, אלפים.","הערך של ספרה תלוי במקום שלה: ב־4,725 הספרה 7 שווה 700 (7 מאות), והספרה 4 שווה 4,000.","פירוק: 4,725 = 4,000 + 700 + 20 + 5.","מקום ריק מקבל 0: 3 אלפים ו־5 אחדות = 3,005."],ex:{x:"6 אלפים, 0 מאות, 4 עשרות ו־8 אחדות",steps:["אלפים: 6","מאות: 0 – כותבים 0, לא מדלגים!","עשרות: 4, אחדות: 8","6,048"],a:"6,048"}},
  compare:{pts:["משווים מספרים משמאל לימין: קודם האלפים. אם שווים – המאות, אחר כך העשרות.","3,482 גדול מ־3,428, כי במאות שווים (4), ובעשרות 8 גדול מ־2.","עיגול לעשרת: מסתכלים על האחדות. 0–4 – למטה, 5–9 – למעלה. 467 ≈ 470.","עיגול למאה: מסתכלים על העשרות. 3,640 ≈ 3,600, 3,670 ≈ 3,700."],ex:{x:"עגלו את 2,764 למאה הקרובה",steps:["המאות שמסביב: 2,700 ו־2,800","ספרת העשרות היא 6","6 זה 5 ומעלה – מעגלים למעלה","2,764 ≈ 2,800"],a:"2,800"}},
  seq:{pts:["בסדרה יש חוק – משהו שקורה כל פעם מחדש.","מחסרים שני מספרים סמוכים: אם ההפרש קבוע – זה הצעד (למשל + 25).","אם ההפרשים משתנים, כותבים אותם: אולי הם גדלים ב־1 כל פעם (1, 2, 3, 4…).","יש סדרות של ״פי״: 3, 6, 12, 24 – כל מספר פי 2 מהקודם."],ex:{x:"4, 5, 7, 10, 14, ?",steps:["ההפרשים: 1, 2, 3, 4","ההפרשים גדלים ב־1 – הבא הוא 5","14 + 5 = 19"],a:"19"}},
  add:{pts:["כותבים את המספרים זה מתחת לזה: אחדות מתחת לאחדות, עשרות מתחת לעשרות.","מחברים מימין לשמאל: קודם האחדות.","אם יצא 10 או יותר – כותבים רק את האחדות, ואת ה־1 מעבירים (כותבים קטן) מעל המקום הבא.","בודקים באומדן: 468 + 275 – בערך 500 + 300 = 800."],ex:{work:{type:"add",a:468,b:275},x:"468 + 275",steps:["אחדות: 8 + 5 = 13. כותבים 3, ומעבירים 1 לעשרות","עשרות: 6 + 7 + 1 = 14. כותבים 4, ומעבירים 1 למאות","מאות: 4 + 2 + 1 = 7","התוצאה: 743"],a:"743"}},
  sub:{pts:["כותבים במאונך: המספר הגדול למעלה, ספרה מתחת לספרה.","מחסרים מימין לשמאל. אם הספרה למעלה קטנה מהספרה למטה – ״פורטים״: לוקחים עשרת אחת מהמקום שמשמאל.","בחיסור ממספר עגול (כמו 500): פורטים מהמאות, והאפס של העשרות הופך ל־9.","בדיקה: התוצאה + המספר שחיסרנו = המספר הראשון."],ex:{work:{type:"sub",a:532,b:278},x:"532 − 278",steps:["אחדות: 2 קטן מ־8 – פורטים עשרת: 12 − 8 = 4 (בעשרות נשאר 2)","עשרות: 2 קטן מ־7 – פורטים מאה: 12 − 7 = 5 (במאות נשאר 4)","מאות: 4 − 2 = 2","התוצאה: 254. בדיקה: 254 + 278 = 532 ✓"],a:"254"}},
  mental:{pts:["מפרקים מספר לעשרות ואחדות: 46 + 38 = 46 + 30 + 8.","משלימים לעשרת: 37 + 3 = 40, ואחר כך עד 100: עוד 60. ביחד 63.","בחיסור אפשר בשלבים: 82 − 27 = 82 − 20 − 7.","מספרים עגולים: 350 + 280 = 300 + 200 + 50 + 80."],ex:{x:"65 + ? = 100",steps:["מ־65 עד 70: 5","מ־70 עד 100: 30","5 + 30 = 35"],a:"35"}},
  multab:{pts:["כפל = חיבור של קבוצות שוות: 4 × 6 = 6 + 6 + 6 + 6.","אפשר להחליף את הסדר: 3 × 8 = 8 × 3.","טריקים: × 10 – מוסיפים 0; × 5 – חצי של × 10; × 9 – × 10 פחות פעם אחת.","כפל בעשרות: 6 × 40 = 6 × 4 עשרות = 24 עשרות = 240.","חילוק הוא הפוך מכפל: 42 ÷ 6 = 7, כי 6 × 7 = 42."],ex:{x:"9 × 7",steps:["10 × 7 = 70","9 × 7 = 10 פעמים 7, פחות 7 אחד","70 − 7 = 63"],a:"63"}},
  mul:{pts:["כפל מספר דו־ספרתי בחד־ספרתי: מפרקים לעשרות ואחדות. 23 × 4 = 20 × 4 + 3 × 4.","במאונך: כופלים קודם את האחדות. אם יצא 10 או יותר – כותבים את האחדות ומעבירים את העשרות.","אחר כך כופלים את העשרות, ומוסיפים את מה שהעברנו.","אומדן לבדיקה: 47 × 6 – בערך 50 × 6 = 300."],ex:{work:{type:"mul",a:47,b:6},x:"47 × 6",steps:["אחדות: 6 × 7 = 42. כותבים 2, ומעבירים 4","עשרות: 6 × 4 = 24, ועוד 4 שהעברנו = 28","התוצאה: 282 (אומדן: 50 × 6 = 300 – קרוב ✓)"],a:"282"}},
  div:{pts:["חילוק = מחלקים לקבוצות שוות. 24 ÷ 6 – כמה בכל קבוצה כשמחלקים 24 ל־6?","חושבים על לוח הכפל: 6 × ? = 24.","לפעמים נשאר משהו – זו השארית. 17 ÷ 5 = 3 ושארית 2 (כי 5 × 3 = 15, ועד 17 עוד 2).","השארית תמיד קטנה מהמספר שמחלקים בו.","בבעיות: אם נשארו ילדים בלי סירה – צריך עוד סירה!"],ex:{x:"38 ÷ 7",steps:["בלוח של 7: 7, 14, 21, 28, 35, 42","42 גדול מ־38, אז לוקחים 35 = 7 × 5","38 − 35 = 3","המנה 5, השארית 3"],a:"5 ושארית 3"}},
  order:{pts:["קודם מה שבתוך הסוגריים.","אחר כך כפל וחילוק.","בסוף חיבור וחיסור.","לכן 2 + 3 × 4 = 2 + 12 = 14 (ולא 20!)."],ex:{x:"20 − (3 + 5) × 2",steps:["סוגריים: 3 + 5 = 8","כפל: 8 × 2 = 16","חיסור: 20 − 16 = 4"],a:"4"}},
  frac:{pts:["שבר = חלק משלם שחילקו לחלקים שווים.","המספר למטה (המכנה) – לכמה חלקים שווים חילקו. המספר למעלה (המונה) – כמה חלקים לקחו.","חצי של 18 = 18 ÷ 2 = 9. רבע של 20 = 20 ÷ 4 = 5.","[3/4] מ־12: חלק אחד = 12 ÷ 4 = 3, ושלושה חלקים = 9.","כשמחלקים לעוד חלקים – כל חלק קטן יותר: [1/8] קטן מ־[1/3]."],ex:{x:"[2/3] מ־15",svg:bars(3,2),steps:["מחלקים את 15 ל־3 חלקים שווים: 15 ÷ 3 = 5","לוקחים 2 חלקים: 5 × 2 = 10"],a:"10"}},
  measure:{pts:["אורך: מטר אחד (מ׳) = 100 סנטימטרים (ס״מ).","משקל: קילוגרם אחד (ק״ג) = 1,000 גרם.","כסף: שקל אחד (₪) = 100 אגורות.","2 מטרים ו־35 ס״מ = 200 + 35 = 235 ס״מ.","חצי מטר = 50 ס״מ, רבע קילוגרם = 250 גרם."],ex:{x:"כמה ס״מ ב־3 מטרים ו־8 ס״מ?",steps:["3 מטרים = 3 × 100 = 300 ס״מ","300 + 8 = 308"],a:"308 ס״מ"}},
  clock:{pts:["בשעון יש שני מחוגים: הקצר מראה את השעה, הארוך מראה את הדקות.","כל מספר בשעון = 5 דקות למחוג הארוך: על 3 – 15 דקות, על 6 – 30 דקות, על 9 – 45 דקות.","כשהמחוג הארוך על 12 – שעה עגולה (3:00).","שעה = 60 דקות, חצי שעה = 30 דקות, רבע שעה = 15 דקות.","כדי להוסיף זמן: מוסיפים עד השעה העגולה, ואחר כך את מה שנשאר."],ex:{x:"9:45 ועוד 30 דקות",svg:clock(9,45),steps:["מ־9:45 עד 10:00 – 15 דקות","נשארו עוד 30 − 15 = 15 דקות","10:00 ועוד 15 דקות = 10:15"],a:"10:15"}},
  geo:{pts:["מצולע = צורה סגורה שכל הצלעות שלה ישרות.","משולש – 3 צלעות, מרובע – 4, מחומש – 5, משושה – 6, מתומן – 8.","בכל מצולע: מספר הצלעות = מספר הקודקודים.","זווית ישרה – כמו פינה של דף. במלבן ובריבוע יש 4 זוויות ישרות.","ריבוע = מלבן שכל הצלעות שלו שוות."],ex:{x:"כמה צלעות יש ל־2 משולשים ולמשושה אחד?",steps:["למשולש 3 צלעות: 2 × 3 = 6","למשושה 6 צלעות","6 + 6 = 12"],a:"12"}},
  perim:{pts:["היקף = האורך של כל הקו שמסביב לצורה. מחברים את כל הצלעות.","מלבן: שתי צלעות ארוכות ושתי קצרות. 8 + 3 + 8 + 3 = 22.","ריבוע: 4 צלעות שוות – צלע × 4.","שטח = כמה משבצות מכסות את הצורה. סופרים שורה וכופלים במספר השורות."],ex:{x:"מלבן 9 ס״מ על 4 ס״מ",svg:rectPic(9,4,"9 ס״מ","4 ס״מ"),steps:["שתי צלעות ארוכות: 9 + 9 = 18","שתי צלעות קצרות: 4 + 4 = 8","ההיקף: 18 + 8 = 26 ס״מ"],a:"26 ס״מ"}},
  word:{pts:["קוראים את השאלה פעמיים: מה יודעים? מה שואלים?","מילים שעוזרות: ״נשארו״, ״בכמה יותר״ – חיסור; ״בסך הכול״, ״יחד״ – חיבור; ״בכל… יש…״ – כפל; ״שווה בשווה״ – חילוק.","יש בעיות עם שני שלבים: כותבים תרגיל לכל שלב.","בסוף בודקים: האם התשובה הגיונית?"],ex:{x:"3 קופסאות, בכל קופסה 12 עפרונות. 5 עפרונות נשברו. כמה עפרונות שלמים?",steps:["כמה עפרונות בסך הכול: 3 × 12 = 36","מורידים את השבורים: 36 − 5 = 31"],a:"31 עפרונות"}},
  chart:{pts:["קוראים את הכותרת: על מה הדיאגרמה?","כל עמודה היא קבוצה. הגובה שלה מראה כמה יש.","מראש העמודה ממשיכים בקו ישר אל המספרים שבצד.","״בכמה יותר״ – מחסרים. ״בסך הכול״ – מחברים את כל העמודות."],ex:{x:"דיאגרמה: תפוח 6, בננה 4, ענבים 8",svg:chart(["תפוח","בננה","ענבים"],[6,4,8],"הפרי האהוב בכיתה","ילדים",1),steps:["העמודה הכי גבוהה: ענבים – 8","העמודה הכי נמוכה: בננה – 4","בכמה יותר: 8 − 4 = 4"],a:"4 ילדים"}}
  };
  const TITLES={place:"ערך המקום עד 10,000",compare:"השוואה, סידור ועיגול",seq:"סדרות וחוקיות",add:"חיבור במאונך",sub:"חיסור במאונך",mental:"חשבון בראש",multab:"לוח הכפל",mul:"כפל במספר חד־ספרתי",div:"חילוק ושארית",order:"סדר פעולות החשבון",frac:"שברים",measure:"מדידות: אורך, משקל וכסף",clock:"שעון וזמן",geo:"מצולעים וזוויות",perim:"היקף ושטח",word:"בעיות מילוליות",chart:"דיאגרמות"};
  const DIM={place:"num",compare:"num",seq:"num",add:"ops",sub:"ops",mental:"ops",multab:"ops",mul:"ops",div:"ops",order:"ops",frac:"meas",measure:"meas",clock:"meas",geo:"geo",perim:"geo",word:"geo",chart:"geo"};
  /* the plan: free practice (owner) – 18 sheets of 12 exercises: 6 core topics on every sheet and 6 more in rotation, so every topic
     comes back every two sheets; level 1 on sheets 1–5, mixed on 6–12, challenge from 13. A weak-topics sheet after sheets 6 and 12,
     and a champions' sheet at the end. Every sheet opens after the previous one is finished. */
  const CORE=["add","sub","multab","mul","div","word"],ROT=["place","compare","seq","mental","order","frac","measure","clock","geo","perim","chart"];
  const plan=[];for(let k=1;k<=18;k++){plan.push(["ws",k]);if(k===6||k===12)plan.push(["weak"])}plan.push(["final"]);
  const days=plan.map(([type,k],i)=>{const d={day:i+1,type:type==="ws"?"learn":type};
    if(type==="ws"){const rot=[0,1,2,3,4,5].map(j=>ROT[((k-1)*6+j)%ROT.length]),topics=[...rot.slice(0,3),...CORE,...rot.slice(3)];
      Object.assign(d,{sheet:k,title:`דף תרגול ${k}`,list:topics.map((t,ti)=>({topic:t,level:k<=5?1:k<=12?(ti%2?2:1):2}))})}
    else Object.assign(d,type==="weak"?{title:"מחזקים את הנושאים החלשים"}:{title:"דף האלופים 🏆"});
    return d});
  /* answers: whole numbers and fractions ("3/4") */
  function parse(s){s=String(s||"").replace(/[,‎‏]/g,"").replace(/\s+/g," ").trim();let m;
    if((m=s.match(/^-?\d+$/)))return {n:+s,d:1};
    if((m=s.match(/^(\d+)\s*\/\s*(\d+)$/))&&+m[2])return {n:+m[1],d:+m[2]};
    if((m=s.match(/^(\d+) (\d+)\s*\/\s*(\d+)$/))&&+m[3])return {n:+m[1]*+m[3]+ +m[2],d:+m[3]};
    return null}
  const val=a=>typeof a==="number"?{n:a,d:1}:a;
  function eq(qq,input){const p=parse(input);if(!p)return false;const a=val(qq.a);return p.n*a.d===a.n*p.d}
  const ft=f=>f.d===1?String(f.n):`[${f.n}/${f.d}]`,fa=f=>f.d===1?String(f.n):`${f.n}/${f.d}`;
  const answerText=qq=>typeof qq.a==="number"?N(qq.a):ft(qq.a);
  const genSeeded=(topic,level,seed)=>{const old=R;R=seeded(seed);try{const g=G[topic](level);g.topic=topic;g.dim=DIM[topic];g.id="s"+seed;return g}finally{R=old}};
  const gen=(topic,level)=>{const g=G[topic](level);g.topic=topic;g.dim=DIM[topic];g.id="g"+Math.random().toString(36).slice(2,9);return g};
  return {math:true,free:true,dims:{num:"מספרים וחוקיות",ops:"ארבע פעולות החשבון",meas:"שברים, מדידות וזמן",geo:"גאומטריה, בעיות ודיאגרמות"},days,content:{},sims:{},
    specialDays:{},TITLES,DIM,L,G,gen,genSeeded,eq,parse,answerText,ft,fa,
    fill:(f,v)=>f.num?f.a.some(x=>{const p=parse(v),y=parse(x);return p&&y&&p.n*y.d===y.n*p.d}):null}
})();
if(typeof module!=="undefined")module.exports=MATH_G2;
