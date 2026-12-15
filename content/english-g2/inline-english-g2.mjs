// copies content/english-g2/english-g2.js into index.html between /* ENGLISH_G2:START */ and /* ENGLISH_G2:END */
import fs from "fs";import path from "path";import {fileURLToPath} from "url";
const dir=path.dirname(fileURLToPath(import.meta.url)),idx=path.join(dir,"../../index.html");
const src=fs.readFileSync(path.join(dir,"english-g2.js"),"utf8").trim(),html=fs.readFileSync(idx,"utf8");
const a="/* ENGLISH_G2:START */",b="/* ENGLISH_G2:END */",i=html.indexOf(a),j=html.indexOf(b);
if(i<0||j<0)throw new Error("markers not found");
fs.writeFileSync(idx,html.slice(0,i+a.length)+"\n"+src+"\n"+html.slice(j));console.log("inlined",src.length,"chars");
