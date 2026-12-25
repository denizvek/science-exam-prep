// Builds what the app downloads for the locked course "מחוננים שלב ב׳" from the private source (vault.mjs unpack first):
//   g2b/m.bin   – days, questions, lessons and simulations: JSON → gzip → AES-256-GCM
//   g2b/pN.bin  – the pictures of days 10(N−1)+1 … 10N: a bundle (vault.mjs) → AES-256-GCM
// and writes a version stamp into the public stub (gifted-g2b.js). The content checks run first; a failed check stops the build.
//   G2B_KEY=… node content/gifted-g2b/build-g2b.mjs && node content/gifted-g2b/inline-gifted-g2b.mjs
import fs from "fs";import path from "path";import crypto from "crypto";import zlib from "zlib";import {fileURLToPath,pathToFileURL} from "url";
import {key,bundle} from "./vault.mjs";
const HERE=path.dirname(fileURLToPath(import.meta.url)),SRC=path.join(HERE,"private"),OUT=path.resolve(HERE,"..","..","g2b");
if(!fs.existsSync(path.join(SRC,"src","plan.mjs"))){console.error("private/ is missing – run: G2B_KEY=… node content/gifted-g2b/vault.mjs unpack");process.exit(1)}
const load=f=>import(pathToFileURL(path.join(SRC,"src",f)).href);
const {build}=await load("plan.mjs"),{TITLES,HINT,DIMS,L}=await load("lessons.mjs"),{GUIDE}=await load("guide.mjs"),{wordsOf,check,WORDS,optsOf,checkOpts}=await load("words.mjs"),{numOf,checkNum}=await load("num.mjs"),{days,exams}=build();
const bad=[],PACK=10,LET="אבגדהו";
/* ---------- checks ---------- */
const owner=JSON.parse(fs.readFileSync(path.join(SRC,"classes.json"),"utf8")).map(c=>c.id),used=days.flatMap(d=>d.list).filter(q=>!q.own).map(q=>q.id);
if(used.length!==owner.length||new Set(used).size!==owner.length||owner.some(id=>!used.includes(id)))bad.push("the owner's questions are not all used exactly once");
const all=[...days.flatMap(d=>d.list),...Object.values(exams).flatMap(e=>e.qs)],ids=new Set();
for(const q of all){if(ids.has(q.id))bad.push("id twice "+q.id);ids.add(q.id);
  if(!q.q||!q.e||!TITLES[q.topic]||!DIMS[q.dim]||!HINT[q.topic]||!L[q.topic])bad.push("missing field "+q.id);
  if(q.o.length<2||q.o.length>6||new Set(q.o).size!==q.o.length||!q.o.includes(q.right))bad.push("options "+q.id);
  if(q.os&&(q.os.length!==q.o.length||new Set(q.os).size!==q.os.length))bad.push("picture options "+q.id)}
for(const d of days)for(const x of d.learn)if(!x.how||!x.how.length||x.how.length>5||new Set(x.o).size!==x.o.length||!x.o.includes(x.right)||!TITLES[x.topic])bad.push("example on day "+d.day);
for(const x of [...all,...days.flatMap(d=>d.learn)])if((x.topic==="matrix")!==!!GUIDE[x.g])bad.push("matrix without a direction "+(x.id||x.q));
for(const d of days)for(const q of d.list)bad.push(...check(q),...checkOpts(q),...checkNum(q));for(const id in WORDS)if(!all.some(q=>q.id===id))bad.push("explanation of an unknown question "+id);
if(bad.length){console.error(bad.join("\n"));process.exit(1)}
/* ---------- output ---------- */
const K=key(),lock=b=>{const iv=crypto.createHmac("sha256",K).update(b).digest().subarray(0,12),c=crypto.createCipheriv("aes-256-gcm",K,iv);return Buffer.concat([iv,c.update(b),c.final(),c.getAuthTag()])};   // the same content gives the same file (no needless changes in git)
const png=n=>fs.readFileSync(path.join(SRC,"crops",n+".png"));
const inExam=new Set(Object.values(exams).flatMap(e=>e.qs).map(q=>q.id));   // the simulations show no direction, like a real test
const slim=q=>({t:q.topic,d:q.dim,q:q.q,...(q.g&&!inExam.has(q.id)?{g:q.g}:{}),...(inExam.has(q.id)?{}:{...wordsOf(q),...optsOf(q),...(numOf(q)?{in:numOf(q)}:{})}),...(q.x?{x:q.x}:{}),...(q.svg?{s:q.svg}:{}),...(q.os?{os:q.os}:{}),...(q.img?{im:q.img}:{}),...(q.oi?{oi:q.oi}:{}),...(q.img&&q.oi||q.os||q.o.every((o,i)=>o===LET[i])?{n:q.o.length}:{o:q.o}),r:q.o.indexOf(q.right),e:q.e,...(q.unsure?{u:q.unsure.replace(/^unsure:\s*/,"")}:{})});
const ex=x=>({t:x.topic,q:x.q,...(x.g?{g:x.g}:{}),...(numOf(x)?{in:numOf(x)}:{}),...(x.x?{x:x.x}:{}),...(x.svg?{s:x.svg}:{}),...(x.os?{os:x.os,n:x.o.length}:{o:x.o}),r:x.o.indexOf(x.right),h:x.how});
const data={TITLES,HINT,GUIDE,DIMS,L,Q:Object.fromEntries(all.map(q=>[q.id,slim(q)])),days:days.map(d=>({t:d.title,l:d.learn.map(ex),q:d.list.map(q=>q.id)})),
  exams:Object.fromEntries(Object.entries(exams).map(([k,e])=>[k,{t:e.title,m:e.minutes,a:e.after,q:e.qs.map(q=>q.id)}]))};
fs.mkdirSync(OUT,{recursive:true});const files={"m.bin":lock(zlib.gzipSync(JSON.stringify(data),{level:9}))};
for(let p=1;p<=Math.ceil(days.length/PACK);p++){const names=[...new Set(days.slice((p-1)*PACK,p*PACK).flatMap(d=>d.list).flatMap(q=>[...(q.img?[q.img]:[]),...(q.oi||[])]))].sort();
  files[`p${p}.bin`]=lock(bundle(names.map(n=>[n,png(n),"image/png"])))}
for(const f of fs.readdirSync(OUT))if(f.endsWith(".bin")&&!files[f])fs.unlinkSync(path.join(OUT,f));
const h=crypto.createHash("sha256");for(const [f,b] of Object.entries(files)){fs.writeFileSync(path.join(OUT,f),b);h.update(b)}
const ver=h.digest("hex").slice(0,10),stub=path.join(HERE,"gifted-g2b.js"),t=fs.readFileSync(stub,"utf8"),n=t.replace(/ver:"[^"]*"/,`ver:"${ver}"`);if(!/ver:"/.test(t)){console.error("no ver in the stub");process.exit(1)}fs.writeFileSync(stub,n);
console.log(`days ${days.length} · questions ${all.length} (${used.length} of the owner, ${all.filter(q=>q.unsure).length} marked unsure) · examples ${days.reduce((a,d)=>a+d.learn.length,0)} · simulations ${Object.keys(exams).length} · answers to write ${days.flatMap(d=>d.list).filter(numOf).length} + ${days.flatMap(d=>d.learn).filter(numOf).length} in examples`);
console.log(Object.entries(files).map(([f,b])=>f+" "+Math.round(b.length/1024)+"KB").join(" · "),"· version",ver);
