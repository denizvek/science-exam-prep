// copies content/english-g5/english-g5-path.js into index.html between /* ENGLISH_G5_PATH:START */ and /* ENGLISH_G5_PATH:END */ (after ENGLISH_G2)
import fs from "fs";import path from "path";import {fileURLToPath} from "url";
const dir=path.dirname(fileURLToPath(import.meta.url)),idx=path.join(dir,"../../index.html");
const src=fs.readFileSync(path.join(dir,"english-g5-path.js"),"utf8").trim();let html=fs.readFileSync(idx,"utf8");
const a="/* ENGLISH_G5_PATH:START */",b="/* ENGLISH_G5_PATH:END */";
if(html.indexOf(a)<0){const g="/* ENGLISH_G2:END */",k=html.indexOf(g);if(k<0)throw new Error("ENGLISH_G2 marker not found");html=html.slice(0,k+g.length)+"\n"+a+"\n"+b+html.slice(k+g.length)}
const i=html.indexOf(a),j=html.indexOf(b);
fs.writeFileSync(idx,html.slice(0,i+a.length)+"\n"+src+"\n"+html.slice(j));console.log("inlined",src.length,"chars");
