// Grade ב "מחוננים שלב ב׳" is a locked course (owner, Dec 2026): it opens only for profiles the owner approves.
// This repository is public, so the course content is never stored here in plain form:
//   * private/        – the source (questions, answers, explanations, pictures). Not in git (.gitignore).
//   * private.enc     – the same folder, encrypted (AES-256-GCM). This is the copy kept in git.
//   * screens.enc     – a one-time encrypted backup of the original screenshots the owner sent.
//   * ../../g2b/*.bin – what the app downloads (built by build-g2b.mjs), encrypted with the same key.
// The key exists only on the server: Supabase table course_key (course 'ב:gifted2'). The app gets it through
// course_key(p_id, p_course, p_code) only for an approved profile (access_grant) or with the admin code.
// Give it to these tools as G2B_KEY (64 hex characters); never write it in the repository.
//   G2B_KEY=… node content/gifted-g2b/vault.mjs unpack     private.enc -> private/
//   G2B_KEY=… node content/gifted-g2b/vault.mjs pack       private/ -> private.enc
import fs from "fs";import path from "path";import crypto from "crypto";import zlib from "zlib";import {fileURLToPath} from "url";
const HERE=path.dirname(fileURLToPath(import.meta.url));
export const key=()=>{const k=Buffer.from(process.env.G2B_KEY||"","hex");if(k.length!==32){console.error("G2B_KEY (64 hex characters) is missing – it is in Supabase, table course_key");process.exit(1)}return k};
/* [12-byte IV][ciphertext][16-byte tag] – the layout WebCrypto AES-GCM reads (ciphertext and tag together) */
export function enc(buf,k=key()){const iv=crypto.randomBytes(12),c=crypto.createCipheriv("aes-256-gcm",k,iv);return Buffer.concat([iv,c.update(buf),c.final(),c.getAuthTag()])}
export function dec(buf,k=key()){const d=crypto.createDecipheriv("aes-256-gcm",k,buf.subarray(0,12));d.setAuthTag(buf.subarray(buf.length-16));return Buffer.concat([d.update(buf.subarray(12,buf.length-16)),d.final()])}
/* a bundle: [4-byte header length][header JSON {name:[offset,length,type]}][bytes] – also the format of the app's g2b/*.bin */
export function bundle(entries){let o=0;const h={},parts=[];for(const [n,b,t] of entries){h[n]=[o,b.length,t||""];parts.push(b);o+=b.length}
  const hb=Buffer.from(JSON.stringify(h)),l=Buffer.alloc(4);l.writeUInt32LE(hb.length);return Buffer.concat([l,hb,...parts])}
export function unbundle(buf){const n=buf.readUInt32LE(0),h=JSON.parse(buf.subarray(4,4+n).toString()),base=4+n;
  return Object.entries(h).map(([name,[o,l,t]])=>[name,buf.subarray(base+o,base+o+l),t])}
const walk=d=>fs.readdirSync(d).sort().flatMap(f=>{const p=path.join(d,f);return fs.statSync(p).isDirectory()?walk(p):[p]});
export function packDir(dir,out){const files=walk(dir);fs.writeFileSync(out,enc(zlib.gzipSync(bundle(files.map(f=>[path.relative(dir,f).split(path.sep).join("/"),fs.readFileSync(f)])),{level:9})));return files.length}
export function unpackTo(file,dir){const es=unbundle(zlib.gunzipSync(dec(fs.readFileSync(file))));for(const [n,b] of es){const f=path.join(dir,n);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b)}return es.length}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [cmd,a,b]=process.argv.slice(2);
  if(cmd==="pack")console.log("packed",packDir(a||path.join(HERE,"private"),b||path.join(HERE,"private.enc")),"files");
  else if(cmd==="unpack")console.log("unpacked",unpackTo(a||path.join(HERE,"private.enc"),b||path.join(HERE,"private")),"files");
  else console.log("usage: G2B_KEY=… node vault.mjs pack|unpack [from] [to]");
}
