/* MATH_G2: math practice for grade ב, a step above the class (owner, Dec 2026: "ברמה של כיתה ג׳"; then: too hard – no vertical
   multiplication, addition at most 3 digits + 2 digits, more word problems, logic, sequences and thinking questions).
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
  const PL=["אחדות","עשרות","מאות"],PV=[1,10,100];
  const row=t=>`<div class="mx" dir="ltr" style="font-size:clamp(1rem,5.4vw,1.5rem);white-space:nowrap">${t}</div>`;   // a row of shapes on one line
  const SHAPES=["🔴","🔵","🟡","🟢","🟣","⭐","🔺","🟧"];
  /* owner (Dec 2026, after the first version): grade ב has not learned vertical multiplication yet; addition at most 3 digits + 2 digits;
     more word problems, logic, sequences and thinking questions. Numbers mostly up to 1,000. */
  const G={
  place(l){if(l===1){const t=ri(1,3);
      if(t===1){let n,ds;do{n=ri(102,987);ds=String(n)}while(new Set(ds).size<3||ds.includes("0"));const i=ri(0,2),dg=+ds[i],v=dg*PV[2-i];
        return q({q:`מה הערך של הספרה ${dg} במספר ${n}?`,a:v,hint:"בודקים באיזה מקום עומדת הספרה: אחדות, עשרות או מאות.",e:`הספרה ${dg} במקום ה${PL[2-i]}, ולכן הערך שלה ${v}.`})}
      if(t===2){const d=[ri(2,9),ri(2,9),ri(2,9)],n=d[0]*100+d[1]*10+d[2];
        return q({q:`איזה מספר יש בו ${d[0]} מאות, ${d[1]} עשרות ו־${d[2]} אחדות?`,a:n,hint:"כותבים את הספרות לפי הסדר: מאות, עשרות, אחדות.",e:`${d[0]*100} + ${d[1]*10} + ${d[2]} = ${n}`})}
      const d=[ri(1,9),ri(1,9),ri(1,9)],n=d[0]*100+d[1]*10+d[2],parts=[d[0]*100,d[1]*10,d[2]],i=ri(0,2),shown=parts.map((p,j)=>j===i?"?":p).join(" + ");
      return q({q:"השלימו את הפירוק:",x:`${n} = ${shown}`,a:parts[i],hint:"מפרקים למאות, עשרות ואחדות. מה חסר?",e:`${n} = ${parts.join(" + ")}`})}
    const t=ri(1,4);
    if(t===1){const n=ri(110,880),k=pick([10,100]),up=R()<.6,r=up?n+k:n-k;
      return q({q:`איזה מספר ${up?"גדול":"קטן"} ב־${k} מ־${n}?`,a:r,hint:`${k===10?"עשרת אחת":"מאה אחת"} ${up?"יותר":"פחות"}: משנים את ספרת ה${k===10?"עשרות":"מאות"} – ושמים לב אם עוברים למאה הבאה.`,e:`${n} ${up?"+":"−"} ${k} = ${r}`})}
    if(t===2){let ds;do{ds=[ri(0,9),ri(1,9),ri(1,9)]}while(new Set(ds).size<3);const big=R()<.5,s=ds.slice().sort((a,b)=>big?b-a:a-b);
      if(!big&&s[0]===0){const j=s.findIndex(x=>x>0);[s[0],s[j]]=[s[j],s[0]]}const n=+s.join("");
      return q({q:`בונים מספר בן 3 ספרות מהספרות ${sh(ds).join(", ")} (כל ספרה פעם אחת). מה המספר ה${big?"גדול":"קטן"} ביותר?`,a:n,hint:big?"שמים את הספרה הגדולה ביותר במקום המאות, ואחריה את הגדולה הבאה…":"שמים במקום המאות את הספרה הקטנה ביותר – אבל לא 0! מספר בן 3 ספרות לא מתחיל ב־0.",e:`המספר ה${big?"גדול":"קטן"} ביותר: ${n}.`})}
    if(t===3){const n=ri(12,98)*10;return q({q:`כמה עשרות יש במספר ${n} בסך הכול?`,a:n/10,hint:"בכל מאה יש 10 עשרות.",e:`${n} = ${n/10} עשרות (כי ${n/10} × 10 = ${n}).`})}
    const h=ri(2,9),u=ri(2,9),n=h*100+u;return q({q:`איזה מספר יש בו ${h} מאות ו־${u} אחדות, ואין בו עשרות?`,a:n,hint:"מקום שאין בו כלום מקבל 0.",e:`${h} מאות, 0 עשרות, ${u} אחדות = ${n}.`})},
  compare(l){if(l===1){const base=ri(2,8)*100,ns=sh([base+ri(10,49),base+ri(50,99),base-ri(10,90),base+ri(101,199)]);if(new Set(ns).size<4)return G.compare(1);
      const small=R()<.4,v=small?Math.min(...ns):Math.max(...ns);
      return q({type:"mc",q:`איזה מספר הוא ה${small?"קטן":"גדול"} ביותר?`,o:ns.map(String),right:String(v),hint:"משווים קודם את המאות. אם הן שוות – את העשרות, ואחר כך את האחדות.",e:`${v} הוא ה${small?"קטן":"גדול"} ביותר.`})}
    const t=ri(1,3);
    if(t===1){const n=ri(21,489);if(n%10===5||n%10===0)return G.compare(2);const r=Math.round(n/10)*10;return q({q:`עגלו את ${n} לעשרת הקרובה.`,a:r,hint:"מסתכלים על ספרת האחדות: 0–4 מעגלים למטה, 5–9 מעגלים למעלה.",e:`${n} קרוב יותר ל־${r}.`})}
    if(t===2){const a=ri(1,7)*100,k=pick([200,400]),b=a+k;return q({q:`איזה מספר נמצא בדיוק באמצע בין ${a} ל־${b}?`,a:a+k/2,hint:"כמה יש בין שני המספרים? חצי מזה מוסיפים למספר הקטן.",e:`${b} − ${a} = ${k}; חצי: ${k/2}; ${a} + ${k/2} = ${a+k/2}.`})}
    const a=ri(2,8)*100+ri(10,89),ns=[a,a+ri(1,9)*10,a-ri(1,9),a+ri(1,2)*100+ri(1,9)];const s=ns.slice().sort((x,y)=>x-y);if(new Set(ns).size<4)return G.compare(2);
    const right=s.join(" < "),w1=s.slice().reverse().join(" < "),w2=[s[0],s[2],s[1],s[3]].join(" < "),w3=[s[1],s[0],s[2],s[3]].join(" < ");
    return q({type:"mc",q:"באיזו שורה המספרים מסודרים מהקטן לגדול?",o:sh(opts(right,[w1,w2,w3])),right,hint:"מוצאים קודם את המספר הקטן ביותר, ואז את הבא אחריו…",e:right})},
  seq(l){if(l===1){const st=pick([2,3,4,5,10]),down=R()<.3,a=ri(1,40),s0=down?a+st*6:a,xs=[0,1,2,3,4].map(i=>down?s0-i*st:s0+i*st),miss=R()<.5?4:ri(1,3);
      return q({q:"מה המספר החסר בסדרה?",x:xs.map((x,i)=>i===miss?"?":x).join(", "),a:xs[miss],hint:"בודקים בכמה גדל (או קטן) כל מספר מהמספר שלפניו.",e:`בכל צעד ${down?"מחסרים":"מוסיפים"} ${st}: ${xs.join(", ")}.`})}
    const t=ri(1,5);
    if(t===1){const st=pick([25,50,100]),a=ri(1,6)*25+pick([0,100,200]),xs=[0,1,2,3,4].map(i=>a+i*st);
      return q({q:"מה המספר הבא בסדרה?",x:xs.slice(0,4).join(", ")+", ?",a:xs[4],hint:"מחסרים שני מספרים סמוכים, כדי לגלות בכמה הסדרה גדלה.",e:`בכל צעד מוסיפים ${st}: ${xs.join(", ")}.`})}
    if(t===2){const a=ri(1,9),k=ri(1,2),xs=[a];for(let i=1;i<6;i++)xs.push(xs[i-1]+k+i-1);
      return q({q:"מה המספר הבא בסדרה? (שימו לב: הקפיצות גדלות)",x:xs.slice(0,5).join(", ")+", ?",a:xs[5],hint:"כתבו את ההפרשים בין המספרים: איך הם משתנים?",e:`הקפיצות: ${[0,1,2,3,4].map(i=>k+i).join(", ")} – ולכן ${xs[4]} + ${k+4} = ${xs[5]}.`})}
    if(t===3){const up=ri(3,5),dn=ri(1,2),xs=[ri(2,20)];for(let i=1;i<7;i++)xs.push(xs[i-1]+(i%2?up:-dn));
      return q({q:"מה המספר הבא בסדרה?",x:xs.slice(0,6).join(", ")+", ?",a:xs[6],hint:"יש כאן שני צעדים שמתחלפים: בדקו מה קורה בצעד הראשון ומה בשני.",e:`פעם מוסיפים ${up} ופעם מחסרים ${dn}: ${xs.join(", ")}.`})}
    if(t===4){const a=ri(1,5),xs=[a];for(let i=1;i<5;i++)xs.push(xs[i-1]*2);
      return q({q:"מה המספר הבא בסדרה?",x:xs.slice(0,4).join(", ")+", ?",a:xs[4],hint:"ההפרשים לא שווים… אולי כל מספר הוא כפול מהמספר שלפניו?",e:`כל מספר כפול מהקודם: ${xs[3]} + ${xs[3]} = ${xs[4]}.`})}
    const st=pick([3,4,5]),a=ri(2,9),xs=[0,1,2,3,4,5,6].map(i=>a+i*st);
    return q({q:`בסדרה ${xs.slice(0,4).join(", ")}, … ממשיכים באותו חוק. מה המספר השביעי בסדרה?`,a:xs[6],hint:"מוצאים את החוק וממשיכים לכתוב את הסדרה עד המקום השביעי.",e:xs.join(", ")})},
  pattern(l){const k=l===1?ri(2,3):3,base=sh(SHAPES).slice(0,k),unit=l===1?(k===2&&R()<.5?[base[0],base[1],base[1]]:base):[base[0],base[1],base[1],base[2]],len=unit.length;
    const t=l===1?1:ri(1,3);
    if(t===1){const n=len===4?8:len*2+ri(1,len),pos=R()<.6?n:ri(len,n-1),seqS=Array.from({length:n+1},(_,i)=>unit[i%len]),right=seqS[pos];const shown=seqS.slice(0,Math.max(pos+1,n)).map((s,i)=>i===pos?"?":s).join(" ");
      return q({type:"mc",q:"מה צריך לבוא במקום סימן השאלה?",svg:row(shown),o:sh(opts(right,sh(SHAPES.filter(s=>s!==right&&unit.includes(s)).concat(SHAPES.filter(s=>!unit.includes(s)))))),right,hint:"מחפשים את החלק שחוזר על עצמו שוב ושוב.",e:`החלק שחוזר: ${unit.join(" ")}.`})}
    if(t===2){const pos=pick([10,12,13,15,16,18]),right=unit[(pos-1)%len];
      return q({type:"mc",q:`השורה ממשיכה באותו חוק. איזו צורה תהיה במקום ה־${pos}?`,svg:row(Array.from({length:len*2},(_,i)=>unit[i%len]).join(" ")+" …"),o:sh(opts(right,sh(SHAPES.filter(s=>s!==right&&unit.includes(s)).concat(SHAPES.filter(s=>!unit.includes(s)))))),right,hint:`החלק שחוזר הוא באורך ${len}. אפשר לספור בקפיצות של ${len}: ${len}, ${len*2}, ${len*3}…`,e:`כל ${len} צורות החלק חוזר; במקום ה־${pos} יש ${right}.`})}
    const s0=ri(3,5),st=pick([2,3,4]),n=ri(5,8);
    return q({q:`בונים צורות מגפרורים: בשלב 1 יש ${s0} גפרורים, בשלב 2 יש ${s0+st}, בשלב 3 יש ${s0+2*st}. כמה גפרורים יהיו בשלב ${n}?`,a:s0+(n-1)*st,hint:`בכל שלב מוסיפים אותו מספר גפרורים. כתבו את השלבים בטבלה עד שלב ${n}.`,e:`בכל שלב מוסיפים ${st}: ${Array.from({length:n},(_,i)=>s0+i*st).join(", ")}.`})},
  add(l){if(l===1){let a,b;do{a=ri(15,78);b=ri(12,59)}while((a%10)+(b%10)<10);
      return q({q:"חשבו בחיבור במאונך:",vert:[String(a),String(b),"+"],work:{type:"add",a,b},a:a+b,hint:"מחברים מימין לשמאל: קודם האחדות. 10 ומעלה? כותבים את האחדות ומעבירים 1 לעשרות.",e:`${a} + ${b} = ${a+b}`})}
    const t=ri(1,3);
    if(t<=2){let a,b;do{a=ri(105,879);b=ri(15,98)}while(a+b>999||(a%10)+(b%10)<10);
      return q({q:"חשבו בחיבור במאונך:",vert:[String(a),String(b),"+"],work:{type:"add",a,b},a:a+b,hint:"אחדות מתחת לאחדות, עשרות מתחת לעשרות. לא לשכוח את ההעברה (״1 קטן״ מעל המקום הבא).",e:`${a} + ${b} = ${a+b}`})}
    let a,b;do{a=ri(21,79);b=ri(12,49)}while(a+b>99);const s=String(a),d=ri(0,1),dg=+s[d],xs=s.slice(0,d)+"?"+s.slice(d+1);
    return q({q:"בתרגיל חסרה ספרה. איזו ספרה צריכה להיות במקום ה־?",x:`${xs} + ${b} = ${a+b}`,a:dg,hint:"אפשר לחסר: התוצאה פחות המספר השני – ולבדוק איזו ספרה יוצאת.",e:`${a+b} − ${b} = ${a}, ולכן הספרה החסרה ${dg}.`})},
  sub(l){if(l===1){let a,b;do{a=ri(31,95);b=ri(12,a-10)}while(a%10>=b%10);
      return q({q:"חשבו בחיסור במאונך:",vert:[String(a),String(b),"−"],work:{type:"sub",a,b},a:a-b,hint:"מחסרים מימין לשמאל. אם ספרת האחדות למעלה קטנה מדי – ״פורטים״: לוקחים עשרת אחת מהעשרות.",e:`${a} − ${b} = ${a-b}. בדיקה: ${a-b} + ${b} = ${a}.`})}
    const t=ri(1,3);
    if(t<=2){let a,b;do{a=ri(112,980);b=ri(15,98)}while(a%10>=b%10||a-b<10);
      return q({q:"חשבו בחיסור במאונך:",vert:[String(a),String(b),"−"],work:{type:"sub",a,b},a:a-b,hint:"ספרה מתחת לספרה. כשאין ממה לפרוט בעשרות – פורטים מהמאות.",e:`${a} − ${b} = ${a-b}. בדיקה: ${a-b} + ${b} = ${a}.`})}
    const b=ri(15,48),c=ri(12,49);return q({q:"איזה מספר חסר?",x:`? − ${b} = ${c}`,a:b+c,hint:"אם מורידים ממספר ונשארים עם תוצאה – המספר הוא התוצאה ועוד מה שהורדנו.",e:`${c} + ${b} = ${b+c}; בדיקה: ${b+c} − ${b} = ${c}.`})},
  mental(l){if(l===1){const t=ri(1,3);
      if(t===1){let a,b;do{a=ri(13,88);b=ri(3,9)}while((a%10)+b<10);return q({q:"חשבו בראש:",x:`${a} + ${b} = ?`,a:a+b,hint:`קודם משלימים לעשרת (${Math.ceil(a/10)*10}), ואחר כך מוסיפים את מה שנשאר.`,e:`${a} + ${b} = ${a+b}`})}
      if(t===2){const a=ri(11,59),b=ri(2,4)*10;return q({q:"חשבו בראש:",x:`${a} + ${b} = ?`,a:a+b,hint:"מוסיפים רק לעשרות – האחדות לא משתנות.",e:`${a} + ${b} = ${a+b}`})}
      let a,b;do{a=ri(21,95);b=ri(3,9)}while(a%10>=b);return q({q:"חשבו בראש:",x:`${a} − ${b} = ?`,a:a-b,hint:`קודם יורדים לעשרת (${a-a%10}), ואחר כך מחסרים את מה שנשאר.`,e:`${a} − ${b} = ${a-b}`})}
    const t=ri(1,4);
    if(t===1){const a=ri(11,89);if(a%10===0)return G.mental(2);return q({q:"כמה חסר עד 100?",x:`${a} + ? = 100`,a:100-a,hint:`קודם משלימים לעשרת הבאה (${Math.ceil(a/10)*10}), ואחר כך עד 100.`,e:`${a} + ${100-a} = 100`})}
    if(t===2){let a,b;do{a=ri(15,68);b=ri(15,29)}while((a%10)+(b%10)<10);return q({q:"חשבו בראש:",x:`${a} + ${b} = ?`,a:a+b,hint:`אפשר לפרק: ${a} + ${b-b%10} = ${a+b-b%10}, ואז עוד ${b%10}.`,e:`${a} + ${b} = ${a+b}`})}
    if(t===3){const a=ri(1,5)*100+ri(1,9)*10,b=ri(1,4)*100;return q({q:"חשבו בראש:",x:`${a} + ${b} = ?`,a:a+b,hint:"מוסיפים רק למאות.",e:`${a} + ${b} = ${a+b}`})}
    const a=ri(6,45)*2;return R()<.5?q({q:`מה חצי של ${a}?`,a:a/2,hint:"חצי = מחלקים ל־2 חלקים שווים. אפשר לפרק לעשרות ואחדות.",e:`${a/2} + ${a/2} = ${a}`}):q({q:`מה המספר שהוא כפול מ־${a/2}? (פי 2)`,a,hint:"פי 2 = מחברים את המספר לעצמו.",e:`${a/2} + ${a/2} = ${a}`})},
  multab(l){if(l===1){const a=pick([2,5,10,3,4]),b=ri(2,a<=5?10:10),t=ri(1,3);
      if(t===1)return q({q:"לוח הכפל:",x:`${a} × ${b} = ?`,a:a*b,hint:`${a} × ${b} = ${b} פעמים ${a}. אפשר לדלג ב־${a}: ${a}, ${a*2}, ${a*3}…`,e:`${a} × ${b} = ${a*b}`});
      if(t===2){const k=ri(3,5),n=ri(2,6),right=`${k} × ${n}`;return q({type:"mc",q:"איזה תרגיל כפל שווה לתרגיל החיבור?",x:Array(k).fill(n).join(" + "),o:sh(opts(right,[`${n} × ${n}`,`${k} + ${n}`,`${k+1} × ${n}`,`${k} × ${n+1}`])),right,hint:"סופרים כמה פעמים מחברים את אותו מספר.",e:`${k} פעמים ${n}: ${right} = ${k*n}.`})}
      const k=ri(2,5),per=pick([2,3,4,5]),[nm]=[pick(GIRLS)];return q({q:`${nm} סידרה ${k} צלחות, ובכל צלחת ${per} עוגיות. כמה עוגיות יש בכל הצלחות?`,a:k*per,hint:"קבוצות שוות – כפל (או חיבור חוזר).",e:`${Array(k).fill(per).join(" + ")} = ${k} × ${per} = ${k*per}`})}
    const t=ri(1,3),a=ri(3,9),b=ri(3,9);
    if(t===1)return q({q:"לוח הכפל:",x:`${a} × ${b} = ?`,a:a*b,hint:`אפשר לחשוב על תרגיל קרוב שאתם יודעים: ${a} × ${b-1} = ${a*(b-1)}, ועוד ${a}.`,e:`${a} × ${b} = ${a*b}`});
    if(t===2)return q({q:"איזה מספר חסר?",x:`${a} × ? = ${a*b}`,a:b,hint:`כמה פעמים ${a} נכנס ב־${a*b}? אפשר לדלג ב־${a} עד ${a*b}.`,e:`${a} × ${b} = ${a*b}`});
    return q({q:`באולם יש ${a} שורות של כיסאות, ובכל שורה ${b} כיסאות. כמה כיסאות יש באולם?`,a:a*b,hint:"שורות שוות = כפל: מספר השורות × מספר הכיסאות בשורה.",e:`${a} × ${b} = ${a*b}`})},
  div(l){if(l===1){const k=pick([2,3,4,5]),per=ri(2,6),tot=k*per,t=ri(1,2);
      if(t===1)return q({q:`${tot} עוגיות מחלקים שווה בשווה ל־${k} ילדים. כמה עוגיות יקבל כל ילד?`,a:per,hint:`מחלקים אחת־אחת לכל ילד עד שנגמרות – או חושבים: ${k} × ? = ${tot}.`,e:`${tot} ÷ ${k} = ${per}`});
      return q({q:"חשבו:",x:`${tot} ÷ ${k} = ?`,a:per,hint:`חילוק הוא הפוך מכפל: ${k} × ? = ${tot}.`,e:`${k} × ${per} = ${tot}`})}
    const t=ri(1,3);
    if(t===1){const d=ri(3,9),qq=ri(3,9);return q({q:"חשבו:",x:`${d*qq} ÷ ${d} = ?`,a:qq,hint:`חושבים על לוח הכפל: ${d} כפול כמה שווה ${d*qq}?`,e:`${d} × ${qq} = ${d*qq}`})}
    if(t===2){const per=ri(3,6),k=ri(3,8),tot=per*k;return q({q:`יש ${tot} עפרונות. שמים ${per} עפרונות בכל קופסה. כמה קופסאות צריך?`,a:k,hint:`כמה קבוצות של ${per} יש ב־${tot}? אפשר לדלג ב־${per}.`,e:`${tot} ÷ ${per} = ${k}`})}
    const per=ri(4,5),need=ri(4,7),n=per*(need-1)+ri(1,per-1);return q({q:`${n} ילדים יוצאים לשוט בסירות. בכל סירה יכולים לשבת ${per} ילדים. כמה סירות צריך כדי שכל הילדים ייסעו?`,a:need,hint:"ציירו את הסירות ומלאו אותן – ואם נשארו ילדים, גם הם צריכים סירה!",e:`${need-1} סירות מלאות = ${per*(need-1)} ילדים, ונשארו ${n-per*(need-1)} – צריך עוד סירה, ולכן ${need}.`})},
  frac(l){const nv=(k,d)=>s=>{const m=s&&s.match(/^\[(\d+)\/(\d+)\]$/);return s&&!(m&&+m[1]*d===k*+m[2])};   // drop wrong options equal in value to k/d
    if(l===1){const t=ri(1,3);
      if(t===1){const d=pick([2,3,4]),k=d===2?1:ri(1,d-1),right=`[${k}/${d}]`;
        return q({type:"mc",q:"איזה חלק מהעיגול צבוע?",svg:pie(d,k),o:sh(opts(right,[d-k!==k?`[${d-k}/${d}]`:null,`[1/${d+1}]`,`[${k}/${d+2}]`,`[${d}/${k}]`,`[1/${d===2?4:2}]`].filter(nv(k,d)))),right,hint:"סופרים לכמה חלקים שווים מחולק העיגול (המספר למטה), וכמה מהם צבועים (המספר למעלה).",e:`${k===1?"חלק אחד צבוע":k+" חלקים צבועים"} מתוך ${d}: [${k}/${d}].`})}
      if(t===2){const k=ri(2,10),n=2*k;return q({q:`כמה זה חצי מ־${n}?`,a:k,hint:"חצי = מחלקים ל־2 חלקים שווים.",e:`${k} + ${k} = ${n}`})}
      const d=pick([2,4]),k=d===2?1:ri(1,3),right=`[${k}/${d}]`;return q({type:"mc",q:"איזה חלק מהמלבן צבוע?",svg:bars(d,k),o:sh(opts(right,[`[1/3]`,d-k!==k?`[${d-k}/${d}]`:null,`[${d}/${k}]`,`[1/${d===2?4:2}]`,`[2/3]`].filter(nv(k,d)))),right,hint:"המספר למטה – לכמה חלקים שווים חילקו. המספר למעלה – כמה חלקים צבועים.",e:`${k} מתוך ${d} חלקים: [${k}/${d}].`})}
    const t=ri(1,3);
    if(t===1){const k=ri(2,6),n=4*k;return q({q:`כמה זה רבע מ־${n}?`,a:k,hint:"רבע = מחלקים ל־4 חלקים שווים (אפשר: חצי של חצי).",e:`${n} ÷ 4 = ${k}`})}
    if(t===2){const ds=sh([2,3,4,6,8]).slice(0,4),small=R()<.5,v=small?Math.max(...ds):Math.min(...ds),right=`[1/${v}]`;
      return q({type:"mc",q:`איזה שבר הוא ה${small?"קטן":"גדול"} ביותר?`,o:sh(ds.map(d=>`[1/${d}]`)),right,hint:"חושבים על פיצה: כשמחלקים לעוד ועוד חלקים – כל חלק קטן יותר.",e:`[1/${v}] – ${small?"חילקו להכי הרבה חלקים, ולכן כל חלק הכי קטן":"חילקו להכי מעט חלקים, ולכן כל חלק הכי גדול"}.`})}
    const [w,v]=pick([["כמה חצאים יש בשלם אחד?",2],["כמה רבעים יש בשלם אחד?",4],["כמה רבעים יש בחצי?",2],["כמה חצאים יש ב־3 שלמים?",6]]);return q({q:w,a:v,svg:bars(4,0),hint:"ציירו מלבן, חלקו אותו וספרו את החלקים.",e:`${w.replace("?","")} – ${v}.`})},
  measure(l){if(l===1){const t=ri(1,3);
      if(t===1){const m=ri(1,5);return q({q:`כמה סנטימטרים יש ב־${m===1?"מטר אחד":m+" מטרים"}?`,a:m*100,hint:"מטר אחד = 100 סנטימטרים.",e:`${m} × 100 = ${m*100} ס״מ`})}
      if(t===2){const a=ri(2,4),b=ri(2,3),c=ri(2,4);return q({q:`בארנק יש ${a} מטבעות של 5 ₪, ${b} מטבעות של 2 ₪ ו־${c} מטבעות של 1 ₪. כמה כסף יש בארנק?`,a:5*a+2*b+c,hint:"סופרים קודם את המטבעות הגדולים: 5, 10, 15… ואחר כך מוסיפים את השאר.",e:`${5*a} + ${2*b} + ${c} = ${5*a+2*b+c} ₪`})}
      const a=ri(12,45),b=ri(5,30);return q({q:`סרגל אחד ארוך ${a} ס״מ, ועיפרון ארוך ${b} ס״מ. ${a>b?"בכמה הסרגל ארוך יותר?":"בכמה העיפרון ארוך יותר?"}`,a:Math.abs(a-b),hint:"״בכמה ארוך יותר״ – מחסרים את הקצר מהארוך.",e:`${Math.max(a,b)} − ${Math.min(a,b)} = ${Math.abs(a-b)} ס״מ`})}
    const t=ri(1,3);
    if(t===1){const m=ri(1,4),c=ri(5,95);return q({q:`${m===1?"מטר אחד":m+" מטרים"} ו־${c} סנטימטרים – כמה סנטימטרים זה בסך הכול?`,a:m*100+c,hint:"קודם הופכים את המטרים לסנטימטרים (כל מטר = 100), ואז מוסיפים.",e:`${m*100} + ${c} = ${m*100+c} ס״מ`})}
    if(t===2){const p1=ri(3,8),p2=ri(2,9),pay=pick([20,50]),nm=pick(GIRLS);if(p1+p2>=pay)return G.measure(2);
      return q({q:`${nm} קנתה מחברת ב־${p1} ₪ ועט ב־${p2} ₪, ושילמה בשטר של ${pay} ₪. כמה עודף קיבלה?`,a:pay-p1-p2,hint:"שני שלבים: כמה עלה הכול? ואז – כמה נשאר מהשטר?",e:`${p1} + ${p2} = ${p1+p2}; ${pay} − ${p1+p2} = ${pay-p1-p2} ₪`})}
    const b=ri(1,2),items=sh([[b===1?"מטר אחד":`${b} מטרים`,b*100],[`${b*100-ri(5,60)} סנטימטרים`,0],[`${b*100+ri(45,90)} סנטימטרים`,0],[`${b===1?"מטר אחד":b+" מטרים"} ו־${ri(5,40)} ס״מ`,0]]);
    items.forEach(it=>{if(!it[1]){const m=it[0].match(/^(\d+) סנטימטרים$/);if(m)it[1]=+m[1];else{const mm=it[0].match(/ו־(\d+)/);it[1]=b*100+ +mm[1]}}});
    if(new Set(items.map(x=>x[1])).size<4)return G.measure(2);const mx=items.reduce((p,c)=>c[1]>p[1]?c:p);
    return q({type:"mc",q:"מה הכי ארוך?",o:items.map(x=>x[0]),right:mx[0],hint:"הופכים הכול לסנטימטרים (מטר = 100 ס״מ) ומשווים.",e:items.map(x=>`${x[0]} = ${x[1]} ס״מ`).join(" · ")})},
  clock(l){if(l===1){const t=ri(1,3);
      if(t<=2){const h=ri(1,12),m=pick([0,30,0,30,15]),right=hm(h,m);const w=[hm(h12(h+1),m),hm(h,(m+30)%60),hm(h12(h-1),m),m?hm(h12(m/5),h*5%60):hm(h12(h+6),m),hm(h12(h+1),(m+30)%60)];
        return q({type:"mc",q:"מה השעה בשעון?",svg:clock(h,m),o:sh(opts(right,w)),right,hint:"המחוג הקצר מראה את השעה. המחוג הארוך מראה את הדקות: על 12 – שעה עגולה, על 6 – וחצי.",e:`המחוג הקצר ליד ${h}, המחוג הארוך על ${m?m/5:12} – ${right}.`})}
      const [w,v]=pick([["בשעה",60],["בחצי שעה",30],["בשעתיים",120]]);return q({q:`כמה דקות יש ${w}?`,a:v,hint:"שעה אחת = 60 דקות.",e:`${w.replace("ב","")} = ${v} דקות.`})}
    const t=ri(1,3);
    if(t===1){const h=ri(1,12),m=pick([15,45,15,45,20,40]),right=hm(h,m);const w=[hm(h12(h+1),m),hm(h,60-m),hm(h12(m/5),h*5%60),hm(h12(h-1),m),hm(h,(m+30)%60)];
      return q({type:"mc",q:"מה השעה בשעון?",svg:clock(h,m),o:sh(opts(right,w)),right,hint:"המחוג הארוך: על 3 – רבע (15 דקות), על 9 – 45 דקות. כל מספר = 5 דקות.",e:`המחוג הארוך על ${m/5}: ${m} דקות. השעה ${right}.`})}
    if(t===2){const h=ri(7,16),m=pick([0,30]),d=pick([30,60,90]),e=h*60+m+d,right=hm(Math.floor(e/60),e%60);const w=[e+30,e-30,e+60,e+15].map(x=>hm(Math.floor(x/60),x%60));
      return q({type:"mc",q:`ההצגה התחילה ב־${hm(h,m)} ונמשכה ${d===60?"שעה":d===30?"חצי שעה":"שעה וחצי"}. מתי היא נגמרה?`,o:sh(opts(right,w)),right,hint:"מוסיפים קודם את השעה השלמה, ואחר כך את החצי שעה (30 דקות).",e:`${hm(h,m)} + ${d} דקות = ${right}.`})}
    const h=ri(8,15),d=pick([1,2,3]);return q({q:`${pick(BOYS)} התחיל לשחק ב־${hm(h,0)} וסיים ב־${hm(h+d,0)}. כמה שעות שיחק?`,a:d,hint:"סופרים את השעות מהשעה הראשונה עד האחרונה.",e:`מ־${hm(h,0)} עד ${hm(h+d,0)} – ${d===1?"שעה אחת":d+" שעות"}.`})},
  geo(l){if(l===1){const t=ri(1,2);
      if(t===1){const n=pick([3,4,5,6]),right=PN[n],rot=R()*Math.PI;return q({type:"mc",q:"איך קוראים לצורה?",svg:poly(n,rot),o:sh(opts(right,sh([3,4,5,6,8].filter(x=>x!==n).map(x=>PN[x])))),right,hint:"סופרים את הצלעות (או את הקודקודים – הנקודות).",e:`ל${right} יש ${n} צלעות ו־${n} קודקודים.`})}
      const n=pick([3,4,5,6]),what=pick(["צלעות","קודקודים"]);return q({q:`כמה ${what} יש ל${PN[n]}?`,a:n,hint:`השם רומז: ${PN[n]} – ${n}.`,e:`ל${PN[n]} יש ${n} צלעות ו־${n} קודקודים.`})}
    const t=ri(1,2);
    if(t===1){const S=[["בכל מלבן יש 4 זוויות ישרות.",["בכל משולש יש 3 זוויות ישרות.","בכל מלבן כל הצלעות שוות.","לריבוע אין זוויות ישרות."]],
      ["ריבוע הוא גם מלבן.",["משולש הוא גם מרובע.","מחומש הוא גם משושה.","כל מלבן הוא ריבוע."]],
      ["לכל מרובע יש 4 צלעות ו־4 קודקודים.",["למחומש יש 6 צלעות.","למשושה יש 5 קודקודים.","למשולש יש 4 קודקודים."]],
      ["בריבוע כל 4 הצלעות שוות.",["במלבן כל 4 הצלעות תמיד שוות.","בריבוע יש רק 2 זוויות ישרות.","לריבוע יש 3 צלעות."]]];
      const [r,w]=pick(S);return q({type:"mc",q:"איזה משפט נכון?",o:sh([r,...w]),right:r,hint:"בודקים כל משפט: אפשר לצייר את הצורה ולספור.",e:r})}
    const a=pick([3,4,5,6]),b=pick([3,4,5,6].filter(x=>x!==a)),k=ri(2,3);return q({q:`${pick(GIRLS)} ציירה ${k} ${{3:"משולשים",4:"מרובעים",5:"מחומשים",6:"משושים"}[a]} ו${PN[b]} אחד. כמה צלעות יש בכל הצורות יחד?`,a:k*a+b,hint:"כמה צלעות לכל צורה? מחברים את כולן.",e:`${Array(k).fill(a).join(" + ")} + ${b} = ${k*a+b}`})},
  perim(l){if(l===1){const t=ri(1,2);
      if(t===1){const w=ri(3,7),h=ri(2,4);return q({q:"כמה משבצות יש במלבן?",svg:gridRect(w,h),a:w*h,hint:"אפשר לספור שורה אחת ולחבר אותה כמה פעמים – פעם לכל שורה.",e:`${h} שורות של ${w} משבצות: ${Array(h).fill(w).join(" + ")} = ${w*h}`})}
      const a=ri(3,9),b=ri(3,9),c=ri(3,9);return q({q:"מה ההיקף של המשולש (בס״מ)? (ההיקף = כל הקו שמסביב)",svg:triPic(`${a} ס״מ`,`${b} ס״מ`,`${c} ס״מ`),a:a+b+c,hint:"מחברים את האורכים של כל הצלעות.",e:`${a} + ${b} + ${c} = ${a+b+c} ס״מ`})}
    const t=ri(1,3);
    if(t===1){const w=ri(4,12),h=ri(2,8);if(w===h)return G.perim(2);return q({q:"מה ההיקף של המלבן (בס״מ)?",svg:rectPic(w,h,`${w} ס״מ`,`${h} ס״מ`),a:2*(w+h),hint:"למלבן 4 צלעות: שתיים ארוכות ושתיים קצרות. מחברים את כולן.",e:`${w} + ${h} + ${w} + ${h} = ${2*(w+h)} ס״מ`})}
    if(t===2){const s=ri(2,9);return q({q:`לריבוע 4 צלעות שוות, וכל צלע ${s} ס״מ. מה ההיקף של הריבוע?`,a:4*s,hint:"מחברים 4 פעמים את אותה צלע.",e:`${s} + ${s} + ${s} + ${s} = ${4*s} ס״מ`})}
    const w=ri(3,6),h=ri(2,4);return q({q:"כמה משבצות יש במלבן?",svg:gridRect(w,h),a:w*h,hint:"שורות שוות – אפשר להשתמש בכפל: מספר השורות × מספר המשבצות בשורה.",e:`${h} × ${w} = ${w*h}`})},
  chart(l){const sets=[[["תפוח","בננה","ענבים","אבטיח"],"הפרי האהוב בכיתה","ילדים",1],[["א׳","ב׳","ג׳","ד׳"],"ספרים שהושאלו בכל יום","ספרים",2],[["כלב","חתול","דג","תוכי"],"חיית המחמד האהובה","ילדים",1]];
    const [lab,title,unit,step]=pick(sets);let vals;do{vals=lab.map(()=>ri(1,9)*step)}while(Math.max(...vals)-Math.min(...vals)<step*2||new Set(vals).size<lab.length);
    const svg=chart(lab,vals,title,unit,step),tot=vals.reduce((x,y)=>x+y,0),mx=Math.max(...vals),mn=Math.min(...vals),iM=vals.indexOf(mx),iN=vals.indexOf(mn);
    const t=ri(1,l===1?2:4);
    if(t===1){const i=ri(0,lab.length-1);return q({q:`לפי הדיאגרמה: כמה ${unit} יש בעמודה ״${lab[i]}״?`,svg,a:vals[i],hint:"מסתכלים על ראש העמודה, וממשיכים בקו ישר אל המספרים שבצד.",e:`העמודה ״${lab[i]}״ מגיעה ל־${vals[i]}.`})}
    if(t===2){const low=R()<.4;return q({type:"mc",q:`לפי הדיאגרמה: איזו עמודה הכי ${low?"נמוכה":"גבוהה"}?`,svg,o:lab.slice(),right:lab[low?iN:iM],hint:`מחפשים את העמודה ה${low?"קצרה":"ארוכה"} ביותר.`,e:`״${lab[low?iN:iM]}״ – ${low?mn:mx}.`})}
    if(t===3)return q({q:`לפי הדיאגרמה: בכמה העמודה ״${lab[iM]}״ גבוהה מהעמודה ״${lab[iN]}״?`,svg,a:mx-mn,hint:"קוראים את שני המספרים, ומחסרים את הקטן מהגדול.",e:`${mx} − ${mn} = ${mx-mn}`});
    return q({q:`לפי הדיאגרמה: כמה ${unit} יש בסך הכול?`,svg,a:tot,hint:"קוראים כל עמודה ומחברים את כולן.",e:`${vals.join(" + ")} = ${tot}`})},
  /* one-step word problems */
  word(l){const [a,b]=two2(),big=l===2;const t=ri(1,7);
    if(t===1){const n=big?ri(120,480):ri(25,68),k=big?ri(15,60):ri(12,29);return q({q:`ל${a} יש ${n} גולות. ל${b} יש ${k} גולות יותר מ${a}. כמה גולות יש ל${b}?`,a:n+k,hint:"״יותר מ…״ – מוסיפים.",e:`${n} + ${k} = ${n+k}`})}
    if(t===2){const n=big?ri(120,450):ri(35,90),k=big?ri(15,85):ri(12,30);return q({q:`בספרייה של הכיתה היו ${n} ספרים. הילדים לקחו הביתה ${k} ספרים. כמה ספרים נשארו בספרייה?`,a:n-k,hint:"״נשארו״ – מחסרים.",e:`${n} − ${k} = ${n-k}`})}
    if(t===3){const k=ri(3,big?9:5),per=ri(2,big?9:5);return q({q:`בכל שקית יש ${per} תפוחים. כמה תפוחים יש ב־${k} שקיות?`,a:k*per,hint:"קבוצות שוות – כפל, או חיבור של אותו מספר כמה פעמים.",e:`${Array(k).fill(per).join(" + ")} = ${k*per}`})}
    if(t===4){const n=big?ri(150,400):ri(31,79),m=big?ri(40,99):ri(12,n-10);return q({q:`ל${a} יש ${n} מדבקות ול${b} יש ${m} מדבקות. בכמה מדבקות יש ל${a} יותר?`,a:n-m,hint:"״בכמה יותר״ – מחסרים את הקטן מהגדול.",e:`${n} − ${m} = ${n-m}`})}
    if(t===5){const was=big?ri(20,60):ri(8,25),now=was+(big?ri(15,45):ri(6,20));return q({q:`באוטובוס היו ${was} נוסעים. בתחנה עלו עוד נוסעים, ועכשיו יש באוטובוס ${now} נוסעים. כמה נוסעים עלו?`,a:now-was,hint:"כמה צריך להוסיף ל־"+was+" כדי להגיע ל־"+now+"?",e:`${was} + ${now-was} = ${now}`})}
    if(t===6){const g=pick(GIRLS),left=big?ri(25,80):ri(5,20),gave=big?ri(15,60):ri(4,15);return q({q:`${g} נתנה לחברות ${gave} סוכריות, ונשארו לה ${left} סוכריות. כמה סוכריות היו לה בהתחלה?`,a:left+gave,hint:"מה שנתנה ועוד מה שנשאר – זה מה שהיה בהתחלה.",e:`${gave} + ${left} = ${left+gave}`})}
    const k=pick([2,3,4,5]),per=ri(2,big?9:5),tot=k*per;return q({q:`${tot} בלונים חולקו שווה בשווה ל־${k} ילדים. כמה בלונים קיבל כל ילד?`,a:per,hint:"״שווה בשווה״ – חילוק. אפשר לחלק בציור, אחד־אחד.",e:`${tot} ÷ ${k} = ${per}`})},
  /* two-step word problems */
  word2(l){const [a,b]=two2(),big=l===2;const t=ri(1,6);
    if(t===1){const n=big?ri(40,90):ri(15,40),g=big?ri(15,40):ri(5,15),s=big?ri(10,35):ri(3,12);const bo=pick(BOYS);return q({q:`ל${bo} היו ${n} קלפים. הוא קיבל במתנה עוד ${g} קלפים, ואחר כך הפסיד במשחק ${s} קלפים. כמה קלפים יש ל${bo} עכשיו?`,a:n+g-s,hint:"שני שלבים: קודם מוסיפים את מה שקיבל, ואחר כך מורידים את מה שהפסיד.",e:`${n} + ${g} = ${n+g}; ${n+g} − ${s} = ${n+g-s}`})}
    if(t===2){const n=big?ri(25,60):ri(8,25),k=big?ri(10,30):ri(3,10);return q({q:`ל${a} יש ${n} מדבקות. ל${b} יש ${k} מדבקות יותר מ${a}. כמה מדבקות יש לשניהם ביחד?`,a:2*n+k,hint:`קודם מוצאים כמה יש ל${b}, ואחר כך מחברים את שניהם.`,e:`${n} + ${k} = ${n+k}; ${n} + ${n+k} = ${2*n+k}`})}
    if(t===3){const box=ri(2,big?5:3),per=pick(big?[6,8,10]:[2,4,5]),broke=ri(1,per);return q({q:`למכולת הגיעו ${box} ארגזים, ובכל ארגז ${per} בקבוקים. ${broke===1?"בקבוק אחד נשבר":broke+" בקבוקים נשברו"}. כמה בקבוקים שלמים נשארו?`,a:box*per-broke,hint:"שני שלבים: כמה בקבוקים הגיעו בסך הכול? ואחר כך מורידים את השבורים.",e:`${Array(box).fill(per).join(" + ")} = ${box*per}; ${box*per} − ${broke} = ${box*per-broke}`})}
    if(t===4){const kids=big?pick([24,28,30,32]):pick([12,16,18,20]),g=kids/2,x=ri(2,big?8:5);return q({q:`בכיתה ${kids} ילדים. חצי מהם בנות. ${x} מהבנות הלכו לחוג. כמה בנות נשארו בכיתה?`,a:g-x,hint:"קודם מוצאים כמה בנות יש (חצי), ואחר כך מחסרים.",e:`חצי מ־${kids} = ${g}; ${g} − ${x} = ${g-x}`})}
    if(t===5){const p1=ri(3,big?15:8),n=ri(2,3),pay=big?50:20;if(p1*n>=pay)return G.word2(l);const g=pick(GIRLS);return q({q:`${g} קנתה ${n} גלידות, כל גלידה ב־${p1} ₪. היא שילמה בשטר של ${pay} ₪. כמה עודף קיבלה?`,a:pay-p1*n,hint:"קודם מחשבים כמה עלו כל הגלידות, ואחר כך כמה נשאר מהשטר.",e:`${Array(n).fill(p1).join(" + ")} = ${p1*n}; ${pay} − ${p1*n} = ${pay-p1*n} ₪`})}
    const m=big?ri(20,45):ri(8,20),t2=big?ri(15,40):ri(5,15),w=big?ri(10,30):ri(4,12);return q({q:`בגינה יש ${m} פרחים אדומים, ${t2} פרחים צהובים ו־${w} פרחים לבנים. כמה פרחים יש בגינה בסך הכול?`,a:m+t2+w,hint:"מחברים את שלושת המספרים. כדאי לחפש שניים שנוח לחבר קודם.",e:`${m} + ${t2} + ${w} = ${m+t2+w}`})},
  /* logic and thinking */
  logic(l){const t=l===1?ri(1,6):ri(1,7);
    if(l===1){
      if(t===1){const n=ri(3,25),b=ri(4,15);return q({q:`חשבתי על מספר. הוספתי לו ${b} וקיבלתי ${n+b}. על איזה מספר חשבתי?`,a:n,hint:"הולכים אחורה: אם הוספתי – עכשיו מורידים.",e:`${n+b} − ${b} = ${n}. בדיקה: ${n} + ${b} = ${n+b}.`})}
      if(t===2){const c=ri(2,5),d=ri(1,3);return q({q:`בחצר יש ${c} תרנגולות ו־${d} ${d===1?"כלב":"כלבים"}. כמה רגליים יש לכולם ביחד?`,a:2*c+4*d,hint:"לכל תרנגולת 2 רגליים, ולכל כלב 4 רגליים. אפשר לצייר!",e:`תרנגולות: ${Array(c).fill(2).join(" + ")} = ${2*c}; כלבים: ${Array(d).fill(4).join(" + ")} = ${4*d}; ביחד ${2*c+4*d}.`})}
      if(t===3){const [A,B,C]=sh(GIRLS).slice(0,3),low=R()<.5,right=low?C:A;return q({type:"mc",q:`${A} גבוהה מ${B}. ${B} גבוהה מ${C}. מי הכי ${low?"נמוכה":"גבוהה"}?`,o:sh([A,B,C]).concat(["אי אפשר לדעת"]),right,hint:"ציירו שלושה קווים לפי הגובה, וכתבו שם ליד כל קו.",e:`מהגבוהה לנמוכה: ${A}, ${B}, ${C}.`})}
      if(t===4){const a=ri(5,30),b=a+ri(5,12);return q({q:`כמה מספרים יש מ־${a} עד ${b}? (כולל ${a} וכולל ${b})`,a:b-a+1,hint:`כתבו את המספרים וספרו אותם. שימו לב: ${b} − ${a} זה אחד פחות!`,e:`${b} − ${a} + 1 = ${b-a+1}`})}
      if(t===5){const x=ri(2,9),f=pick(["🍎","🍌","🍐","🍓"]);return q({q:`כל ${f} שווה אותו מספר. כמה שווה ${f}?`,x:`${f} + ${f} = ${2*x}`,a:x,hint:"שני מספרים שווים שביחד נותנים את התוצאה – זה חצי ממנה.",e:`${x} + ${x} = ${2*x}`})}
      const tn=ri(2,7),k=ri(1,9-tn),n=tn*10+tn+k;return q({q:`אני מספר דו־ספרתי. ספרת העשרות שלי ${tn}. ספרת האחדות שלי גדולה ב־${k} מספרת העשרות. מי אני?`,a:n,hint:`ספרת האחדות = ${tn} + ${k}. עכשיו כותבים את המספר: עשרות ואז אחדות.`,e:`עשרות ${tn}, אחדות ${tn+k}: ${n}.`})}
    if(t===1){const x=ri(3,9),y=ri(1,9),[f,g]=sh(["🍎","🍌","🍐","🍓"]).slice(0,2);return q({q:`כל פרי שווה מספר אחר. כמה שווה ${g}?`,x:`${f} + ${f} = ${2*x}   ·   ${f} + ${g} = ${x+y}`,a:y,hint:`קודם מגלים כמה שווה ${f} (מהתרגיל הראשון), ואז משתמשים בו בתרגיל השני.`,e:`${f} = ${x}, ולכן ${g} = ${x+y} − ${x} = ${y}.`})}
    if(t===2){const n=ri(4,7),d=pick([2,3,5]);return q({q:`${n} עצים עומדים בשורה. בין כל שני עצים סמוכים יש ${d} מטרים. מה המרחק מהעץ הראשון לעץ האחרון?`,a:(n-1)*d,hint:"ציירו את העצים! כמה רווחים יש ביניהם? (לא כמו מספר העצים…)",e:`בין ${n} עצים יש ${n-1} רווחים: ${Array(n-1).fill(d).join(" + ")} = ${(n-1)*d} מטרים.`})}
    if(t===3){const [A,B]=sh(GIRLS).slice(0,2),k=ri(2,5),y=ri(5,9),tt=ri(2,4);return q({q:`${A} גדולה מ${B} ב־${k} שנים. ${B} בת ${y}. בת כמה תהיה ${A} בעוד ${tt} שנים?`,a:y+k+tt,hint:`שני שלבים: בת כמה ${A} היום? ואז מוסיפים ${tt} שנים.`,e:`${A} היום: ${y} + ${k} = ${y+k}; בעוד ${tt} שנים: ${y+k+tt}.`})}
    if(t===4){const sm=ri(2,9),d=ri(1,6)*2,bg=sm+d;return q({q:`חשבתי על שני מספרים. ביחד הם ${sm+bg}, והגדול גדול מהקטן ב־${d}. מה המספר הגדול?`,a:bg,hint:"נסו לנחש ולבדוק: בחרו מספר גדול, מצאו את הקטן, ובדקו את הסכום.",e:`${bg} + ${sm} = ${sm+bg}, ו־${bg} − ${sm} = ${d}.`})}
    if(t===5){const fw=ri(3,4),bk=1,n=ri(3,6);return q({q:`צפרדע קופצת בכל פעם ${fw} צעדים קדימה ואחר כך צעד אחד אחורה. איפה תהיה אחרי ${n} פעמים? (כמה צעדים מההתחלה)`,a:n*(fw-bk),hint:"כמה היא מתקדמת באמת בכל פעם? ציירו קו מספרים וסמנו.",e:`בכל פעם ${fw} − 1 = ${fw-1}; ${n} פעמים: ${Array(n).fill(fw-1).join(" + ")} = ${n*(fw-1)}.`})}
    if(t===6){const n=ri(2,4),x=ri(5,9)*n;return q({q:`חשבתי על מספר. הורדתי ממנו ${n*3} וקיבלתי ${x}. אחר כך הוספתי ${n} למספר שחשבתי עליו. מה קיבלתי?`,a:x+n*3+n,hint:"קודם מוצאים את המספר שחשבתי עליו (הולכים אחורה), ואז מוסיפים.",e:`המספר: ${x} + ${n*3} = ${x+n*3}; ועוד ${n}: ${x+n*4}.`})}
    const total=pick([10,12,15,20]),per=pick([2,3,5].filter(p=>total%p===0)),right=total/per;return q({q:`במחסן יש ${total} גלגלים. לכל ${per===2?"אופניים צריך 2 גלגלים":per===3?"תלת־אופן צריך 3 גלגלים":"עגלה צריך 5 גלגלים"}. כמה ${per===2?"אופניים":per===3?"תלת־אופנים":"עגלות"} אפשר להרכיב?`,a:right,hint:`לכל אחד צריך ${per} גלגלים. כמה קבוצות של ${per} יש ב־${total}?`,e:`${total} ÷ ${per} = ${right}`})}
  };
  /* ---------- lessons: points + a worked example step by step ---------- */
  const L={
  place:{pts:["במספר בן 3 ספרות יש 3 מקומות. מימין לשמאל: אחדות, עשרות, מאות.","הערך של ספרה תלוי במקום שלה: ב־472 הספרה 7 שווה 70 (7 עשרות), והספרה 4 שווה 400.","פירוק: 472 = 400 + 70 + 2.","מקום ריק מקבל 0: 3 מאות ו־5 אחדות = 305."],ex:{x:"6 מאות, 0 עשרות ו־8 אחדות",steps:["מאות: 6","עשרות: 0 – כותבים 0, לא מדלגים!","אחדות: 8","608"],a:"608"}},
  compare:{pts:["משווים מספרים משמאל לימין: קודם המאות. אם שוות – העשרות, ואחר כך האחדות.","482 גדול מ־428, כי במאות שווים (4), ובעשרות 8 גדול מ־2.","עיגול לעשרת: מסתכלים על האחדות. 0–4 – למטה, 5–9 – למעלה. 67 ≈ 70, 63 ≈ 60."],ex:{x:"עגלו את 274 לעשרת הקרובה",steps:["העשרות שמסביב: 270 ו־280","ספרת האחדות היא 4","4 זה פחות מ־5 – מעגלים למטה","274 ≈ 270"],a:"270"}},
  seq:{pts:["בסדרה יש חוק – משהו שקורה כל פעם מחדש.","מחסרים שני מספרים סמוכים: אם ההפרש קבוע – זה הצעד (למשל + 5).","אם ההפרשים משתנים, כותבים אותם: אולי הם גדלים ב־1 כל פעם (1, 2, 3, 4…).","יש סדרות עם שני צעדים שמתחלפים: + 3, − 1, + 3, − 1…"],ex:{x:"4, 5, 7, 10, 14, ?",steps:["ההפרשים: 1, 2, 3, 4","ההפרשים גדלים ב־1 – הבא הוא 5","14 + 5 = 19"],a:"19"}},
  pattern:{pts:["בשורה של צורות מחפשים את החלק שחוזר על עצמו – ״הגרעין״.","מסמנים את הגרעין בעיגול, וממשיכים לפיו.","כדי למצוא צורה רחוקה (למשל המקום ה־12): סופרים בקפיצות באורך הגרעין.","בצורות שגדלות (גפרורים): בודקים כמה מוסיפים בכל שלב, ובונים טבלה."],ex:{x:"🔴 🔵 🔵 🔴 🔵 🔵 🔴 ?",steps:["החלק שחוזר: 🔴 🔵 🔵 (3 צורות)","אחרי 🔴 בא 🔵"],a:"🔵"}},
  add:{pts:["כותבים את המספרים זה מתחת לזה: אחדות מתחת לאחדות, עשרות מתחת לעשרות.","מחברים מימין לשמאל: קודם האחדות.","אם יצא 10 או יותר – כותבים רק את האחדות, ואת ה־1 מעבירים (כותבים קטן) מעל העשרות.","בודקים באומדן: 368 + 57 – בערך 370 + 60 = 430."],ex:{work:{type:"add",a:368,b:57},x:"368 + 57",steps:["אחדות: 8 + 7 = 15. כותבים 5, ומעבירים 1 לעשרות","עשרות: 6 + 5 + 1 = 12. כותבים 2, ומעבירים 1 למאות","מאות: 3 + 1 = 4","התוצאה: 425"],a:"425"}},
  sub:{pts:["כותבים במאונך: המספר הגדול למעלה, ספרה מתחת לספרה.","מחסרים מימין לשמאל. אם הספרה למעלה קטנה מהספרה למטה – ״פורטים״: לוקחים עשרת אחת מהעשרות (והאחדות מקבלות עוד 10).","בדיקה: התוצאה + המספר שחיסרנו = המספר הראשון."],ex:{work:{type:"sub",a:72,b:38},x:"72 − 38",steps:["אחדות: 2 קטן מ־8 – פורטים עשרת: 12 − 8 = 4 (בעשרות נשאר 6)","עשרות: 6 − 3 = 3","התוצאה: 34. בדיקה: 34 + 38 = 72 ✓"],a:"34"}},
  mental:{pts:["משלימים לעשרת: 47 + 8 = 47 + 3 + 5 = 50 + 5 = 55.","מפרקים לעשרות ואחדות: 46 + 28 = 46 + 20 + 8.","בחיסור יורדים לעשרת: 53 − 7 = 53 − 3 − 4 = 46.","חצי ו״פי 2״: חצי של 30 = 15, פי 2 מ־15 = 30."],ex:{x:"65 + ? = 100",steps:["מ־65 עד 70: 5","מ־70 עד 100: 30","5 + 30 = 35"],a:"35"}},
  multab:{pts:["כפל = חיבור של קבוצות שוות: 4 × 3 = 3 + 3 + 3 + 3.","אפשר להחליף את הסדר: 2 × 8 = 8 × 2.","דילוגים: ב־2 (2, 4, 6…), ב־5 (5, 10, 15…), ב־10 (10, 20, 30…).","תרגיל קשה? מתחילים מתרגיל קל שקרוב אליו: 6 × 7 = 5 × 7 ועוד 7."],ex:{x:"4 × 6",steps:["4 פעמים 6: 6 + 6 + 6 + 6","6 + 6 = 12, ועוד 6 = 18, ועוד 6 = 24"],a:"24"}},
  div:{pts:["חילוק = מחלקים לקבוצות שוות. 12 ÷ 3 – כמה יקבל כל אחד כשמחלקים 12 ל־3?","אפשר לחלק בציור: מחלקים אחד־אחד עד שנגמר.","חילוק הוא הפוך מכפל: 12 ÷ 3 = 4, כי 3 × 4 = 12.","אם נשארו ילדים בלי סירה – צריך עוד סירה!"],ex:{x:"15 ÷ 5",steps:["5 × ? = 15","דילוג ב־5: 5, 10, 15 – שלוש קפיצות","15 ÷ 5 = 3"],a:"3"}},
  frac:{pts:["שבר = חלק משלם שחילקו לחלקים שווים.","המספר למטה – לכמה חלקים שווים חילקו. המספר למעלה – כמה חלקים לקחו.","חצי = [1/2], רבע = [1/4]. בשלם יש 2 חצאים או 4 רבעים.","חצי של 14 = 7 (כי 7 + 7 = 14).","כשמחלקים לעוד חלקים – כל חלק קטן יותר: [1/4] קטן מ־[1/2]."],ex:{x:"איזה חלק צבוע?",svg:pie(4,3),steps:["העיגול מחולק ל־4 חלקים שווים – המספר למטה: 4","3 חלקים צבועים – המספר למעלה: 3"],a:"[3/4]"}},
  measure:{pts:["אורך: מטר אחד (מ׳) = 100 סנטימטרים (ס״מ).","כסף: שקל (₪). מטבעות של 1, 2, 5 ו־10 ₪, ושטרות של 20 ו־50 ₪.","עודף = כמה שילמנו פחות כמה עלה.","2 מטרים ו־35 ס״מ = 200 + 35 = 235 ס״מ."],ex:{x:"קניתי ב־13 ₪ ושילמתי 20 ₪. כמה עודף?",steps:["מ־13 עד 20 – כמה חסר?","13 + 7 = 20","העודף: 7 ₪"],a:"7 ₪"}},
  clock:{pts:["בשעון יש שני מחוגים: הקצר מראה את השעה, הארוך מראה את הדקות.","כשהמחוג הארוך על 12 – שעה עגולה (3:00). על 6 – ״וחצי״ (3:30).","על 3 – ״ורבע״ (3:15), על 9 – 3:45. כל מספר בשעון = 5 דקות.","שעה = 60 דקות, חצי שעה = 30 דקות."],ex:{x:"4:30 ועוד שעה וחצי",svg:clock(4,30),steps:["4:30 ועוד שעה = 5:30","5:30 ועוד חצי שעה = 6:00"],a:"6:00"}},
  geo:{pts:["מצולע = צורה סגורה שכל הצלעות שלה ישרות.","משולש – 3 צלעות, מרובע – 4, מחומש – 5, משושה – 6.","בכל מצולע: מספר הצלעות = מספר הקודקודים (הפינות).","זווית ישרה – כמו פינה של דף. במלבן ובריבוע יש 4 זוויות ישרות.","ריבוע = מלבן שכל הצלעות שלו שוות."],ex:{x:"כמה צלעות יש ל־2 משולשים ולמרובע אחד?",steps:["למשולש 3 צלעות: 3 + 3 = 6","למרובע 4 צלעות","6 + 4 = 10"],a:"10"}},
  perim:{pts:["היקף = האורך של כל הקו שמסביב לצורה. מחברים את כל הצלעות.","מלבן: שתי צלעות ארוכות ושתי קצרות. 8 + 3 + 8 + 3 = 22.","ריבוע: 4 צלעות שוות – מחברים את הצלע 4 פעמים.","כמה משבצות במלבן: סופרים שורה אחת ומחברים אותה לפי מספר השורות."],ex:{x:"מלבן 6 ס״מ על 3 ס״מ",svg:rectPic(6,3,"6 ס״מ","3 ס״מ"),steps:["שתי צלעות ארוכות: 6 + 6 = 12","שתי צלעות קצרות: 3 + 3 = 6","ההיקף: 12 + 6 = 18 ס״מ"],a:"18 ס״מ"}},
  chart:{pts:["קוראים את הכותרת: על מה הדיאגרמה?","כל עמודה היא קבוצה. הגובה שלה מראה כמה יש.","מראש העמודה ממשיכים בקו ישר אל המספרים שבצד.","״בכמה יותר״ – מחסרים. ״בסך הכול״ – מחברים את כל העמודות."],ex:{x:"דיאגרמה: תפוח 6, בננה 4, ענבים 8",svg:chart(["תפוח","בננה","ענבים"],[6,4,8],"הפרי האהוב בכיתה","ילדים",1),steps:["העמודה הכי גבוהה: ענבים – 8","העמודה הכי נמוכה: בננה – 4","בכמה יותר: 8 − 4 = 4"],a:"4 ילדים"}},
  word:{pts:["קוראים את השאלה פעמיים: מה יודעים? מה שואלים?","״נשארו״, ״בכמה יותר״ – חיסור. ״בסך הכול״, ״יחד״, ״עוד״ – חיבור.","״בכל… יש…״ – קבוצות שוות (כפל). ״שווה בשווה״ – חילוק.","אפשר לצייר את הסיפור! בסוף בודקים: האם התשובה הגיונית?"],ex:{x:"היו 45 ספרים. לקחו 18. כמה נשארו?",steps:["״נשארו״ – חיסור","45 − 18 = 27","בדיקה: 27 + 18 = 45 ✓"],a:"27 ספרים"}},
  word2:{pts:["בבעיה של שני שלבים יש שאלה ״מוסתרת״ באמצע.","שואלים: מה צריך לדעת קודם? פותרים את השלב הראשון.","משתמשים בתשובה של השלב הראשון כדי לפתור את השלב השני.","כותבים תרגיל לכל שלב."],ex:{x:"לנועה 20 מדבקות. לרון 5 יותר ממנה. כמה לשניהם ביחד?",steps:["שלב 1 – כמה לרון: 20 + 5 = 25","שלב 2 – ביחד: 20 + 25 = 45"],a:"45 מדבקות"}},
  logic:{pts:["בשאלות חשיבה לא ממהרים: קוראים לאט, ומסמנים מה יודעים.","מציירים! עצים בשורה, רגליים של חיות, קפיצות על קו מספרים.","הולכים אחורה: ״הוספתי 5 וקיבלתי 12״ – מורידים 5 ומגלים את המספר.","מנחשים ובודקים: בוחרים תשובה, בודקים אם היא מתאימה, ומתקנים.","בין 5 עצים יש 4 רווחים – לא 5!"],ex:{x:"🍎 + 🍎 = 8   ·   🍎 + 🍌 = 7",steps:["🍎 + 🍎 = 8, ולכן 🍎 = 4 (כי 4 + 4 = 8)","4 + 🍌 = 7, ולכן 🍌 = 3"],a:"🍌 = 3"}}
  };
  const TITLES={place:"ערך המקום עד 1,000",compare:"השוואה, סידור ועיגול",seq:"סדרות מספרים",pattern:"חוקיות בצורות",add:"חיבור במאונך",sub:"חיסור במאונך",mental:"חשבון בראש",multab:"כפל",div:"חילוק",frac:"שברים",measure:"מדידות וכסף",clock:"שעון וזמן",geo:"מצולעים",perim:"היקף ומשבצות",chart:"דיאגרמות",word:"בעיות מילוליות",word2:"בעיות בשני שלבים",logic:"חשיבה והיגיון"};
  const DIM={place:"num",compare:"num",seq:"num",pattern:"num",add:"ops",sub:"ops",mental:"ops",multab:"ops",div:"ops",frac:"meas",measure:"meas",clock:"meas",geo:"geo",perim:"geo",chart:"geo",word:"think",word2:"think",logic:"think"};
  /* the plan: free practice (owner) – 18 sheets of 12 exercises: 7 core topics on every sheet (add, sub, times, sequences, a word problem,
     a two-step problem, logic) and 5 of the other 11 in rotation; level 1 on sheets 1–5, mixed on 6–12, challenge from 13.
     A weak-topics sheet after sheets 6 and 12, and a champions' sheet at the end. Every sheet opens after the previous one is finished. */
  const ROT=["place","pattern","mental","compare","frac","clock","div","measure","geo","perim","chart"];
  const plan=[];for(let k=1;k<=18;k++){plan.push(["ws",k]);if(k===6||k===12)plan.push(["weak"])}plan.push(["final"]);
  const days=plan.map(([type,k],i)=>{const d={day:i+1,type:type==="ws"?"learn":type};
    if(type==="ws"){const r=[0,1,2,3,4].map(j=>ROT[((k-1)*5+j)%ROT.length]),topics=[r[0],r[1],"add","sub","multab",r[2],"seq",r[3],"word","word2",r[4],"logic"];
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
  return {math:true,free:true,dims:{num:"מספרים וחוקיות",ops:"חיבור, חיסור, כפל וחילוק",meas:"שברים, מדידות וזמן",geo:"צורות ודיאגרמות",think:"בעיות מילוליות וחשיבה"},days,content:{},sims:{},
    specialDays:{},TITLES,DIM,L,G,gen,genSeeded,eq,parse,answerText,ft,fa,
    fill:(f,v)=>f.num?f.a.some(x=>{const p=parse(v),y=parse(x);return p&&y&&p.n*y.d===y.n*p.d}):null}
})();
if(typeof module!=="undefined")module.exports=MATH_G2;
