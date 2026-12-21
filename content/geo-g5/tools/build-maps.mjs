/* Builds the geography maps (SVG strings) from Natural Earth data (public domain, via the npm package world-atlas).
   Needs: npm i world-atlas@2.0.2 topojson-client@3.1.0 topojson-simplify@3.0.3 d3-geo@3.1.0 (in any folder; run with NODE_PATH=<that folder>/node_modules)
   Run: node content/geo-g5/tools/build-maps.mjs  →  content/geo-g5/maps.json */
import {createRequire} from "module";import fs from "fs";import path from "path";
const require=createRequire(import.meta.url);const NP=(process.env.NODE_PATH||"").split(":").filter(Boolean);
const rq=m=>{for(const p of NP){try{return require(path.join(p,m))}catch(e){}}return require(m)};
const topo=rq("topojson-client"),d3=rq("d3-geo"),ts=rq("topojson-simplify");
const simp=(t,q)=>{const p=ts.presimplify(t);return ts.simplify(p,ts.quantile(p,q))};
const ld=f=>{for(const p of NP){const x=path.join(p,"world-atlas",f);if(fs.existsSync(x))return JSON.parse(fs.readFileSync(x))}throw new Error("world-atlas not found")};
const w110=simp(ld("countries-110m.json"),.5),w50=simp(ld("countries-50m.json"),.9),l110=simp(ld("land-110m.json"),.5);
const land110=topo.feature(l110,l110.objects.land),c110=topo.feature(w110,w110.objects.countries).features,c50=topo.feature(w50,w50.objects.countries).features;
const R=d=>{if(!d)return "";let out="",last="";for(const seg of d.match(/[MLZ][^MLZ]*/g)){const c=seg[0];if(c==="Z"){out+="Z";last="";continue}
    const [x,y]=seg.slice(1).split(",").map(v=>Math.round(+v));const k=x+","+y;if(c==="L"&&k===last)continue;out+=(c==="L"?(out.endsWith(last)&&last?" ":"L"):"M")+k;last=k}
  return out.replace(/M(-?\d+,-?\d+)Z/g,"")};   // whole-pixel path points, repeated points dropped
const T=(x,y,s,txt,o={})=>`<text x="${x.toFixed?x.toFixed(1):x}" y="${y.toFixed?y.toFixed(1):y}" font-size="${s}" font-family="Assistant,Arial,sans-serif" font-weight="${o.w||700}" fill="${o.f||'#1b2540'}" text-anchor="${o.a||'middle'}" direction="rtl"${o.it?' font-style="italic"':''}${o.halo?` stroke="${o.halo}" stroke-width="3" paint-order="stroke"`:''}>${txt}</text>`;
const OUT={};
/* ---------- world (Natural Earth projection) ---------- */
const W=640,H=330;const pw=d3.geoNaturalEarth1().fitExtent([[6,6],[W-6,H-6]],{type:"Sphere"});const gw=d3.geoPath(pw);const P=(lon,lat)=>pw([lon,lat]);
const SEA="#cfe6f7",LAND="#efe6cf",LINE="#8b7d5a";
const sphere=`<path d="${R(gw({type:"Sphere"}))}" fill="${SEA}" stroke="#7aa7c7" stroke-width="1"/>`;
const grat=`<path d="${R(gw(d3.geoGraticule10()))}" fill="none" stroke="#7aa7c7" stroke-opacity=".35" stroke-width=".6"/>`;
const landP=`<path d="${R(gw(land110))}" fill="${LAND}" stroke="${LINE}" stroke-width=".6"/>`;
const svgW=(inner,label)=>`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}"><rect width="${W}" height="${H}" fill="#fff"/>${sphere}${grat}${inner}</svg>`;
/* continents: by country; Russia is split at about 60°E (the Ural mountains) */
const cont=f=>{const n=f.properties.name;const [lon,lat]=d3.geoCentroid(f);
  if(n==="Antarctica"||lat<-60)return "an";if(["Fr. S. Antarctic Lands"].includes(n))return "an";
  if(["Greenland"].includes(n))return "na";
  if(["Turkey","Cyprus","Georgia","Armenia","Azerbaijan","Kazakhstan","Israel","Palestine","Lebanon","Jordan","Syria","Saudi Arabia","Yemen","Oman","United Arab Emirates","Qatar","Kuwait","Iraq","Iran"].includes(n))return "as";
  if(["Egypt","Libya","Morocco","Algeria","Tunisia","W. Sahara","Madagascar"].includes(n))return "af";
  if(["Papua New Guinea","Australia","New Zealand","Fiji","Solomon Is.","Vanuatu","New Caledonia"].includes(n))return "oc";
  if(["Indonesia","Timor-Leste"].includes(n))return "as";
  if(n==="Russia")return "ru";
  if(lon<-25)return lat>8||(lat>6&&lon<-77)?"na":"sa";
  if(lat>35&&lon<45)return "eu";
  if(lon<52&&lat<38)return "af";
  return "as"};
const CC={na:"#f4c48a",sa:"#f6a79a",eu:"#b9d98f",af:"#f3dc7a",as:"#e7b3dc",oc:"#9fd3c7",an:"#f2f4f8"};
const ru=c110.find(f=>f.properties.name==="Russia");const x60=P(60,55)[0];
let cs=`<defs><clipPath id="gEu"><rect x="0" y="0" width="${x60.toFixed(1)}" height="${H}"/></clipPath><clipPath id="gAs"><rect x="${x60.toFixed(1)}" y="0" width="${W}" height="${H}"/></clipPath></defs>`;
const geoms=w110.objects.countries.geometries;for(const k of Object.keys(CC)){const m=topo.merge(w110,geoms.filter((g,i)=>cont(c110[i])===k));cs+=`<path d="${R(gw(m))}" fill="${CC[k]}" stroke="#fff" stroke-width=".5"/>`}
cs+=`<path d="${R(gw(ru))}" fill="${CC.eu}" stroke="#fff" stroke-width=".5" clip-path="url(#gEu)"/><path d="${R(gw(ru))}" fill="${CC.as}" stroke="#fff" stroke-width=".5" clip-path="url(#gAs)"/>`;
const lab=(lon,lat,s,t,o)=>{const [x,y]=P(lon,lat);return T(x,y,s,t,o)};
const CONT=[[-100,45,"צפון אמריקה"],[-58,-12,"דרום אמריקה"],[15,51,"אירופה"],[20,5,"אפריקה"],[90,45,"אסיה"],[134,-25,"אוסטרליה"],[0,-80,"אנטארקטיקה"]];
const OCE=[[-150,5,"האוקיינוס השקט"],[-35,22,"האוקיינוס האטלנטי"],[78,-22,"האוקיינוס ההודי"],[0,77,"אוקיינוס הקרח הצפוני"],[90,-60,"האוקיינוס הדרומי"]];
OUT.geoContinents=svgW(cs+CONT.map(([a,b,t])=>lab(a,b,15,t,{halo:"#fff"})).join("")+OCE.map(([a,b,t])=>lab(a,b,12,t,{f:"#1c5d8c",it:1,halo:SEA})).join(""),"מפת העולם: היבשות והאוקיינוסים");
/* equator + tropics (used on several maps) */
const LAT=(lat,col,dash,t)=>{const d=gw({type:"LineString",coordinates:Array.from({length:73},(_,i)=>[-180+i*5,lat])});const [x,y]=P(-178,lat);return `<path d="${R(d)}" fill="none" stroke="${col}" stroke-width="1.4" ${dash?`stroke-dasharray="${dash}"`:""}/>`+(t?T(x+4,y-3,10,t,{a:"end",f:col,halo:"#fff"}):"")};
/* travellers */
const route=(pts,col,dash)=>`<path d="${R(gw({type:"LineString",coordinates:pts}))}" fill="none" stroke="${col}" stroke-width="2.6" ${dash?`stroke-dasharray="${dash}"`:""} stroke-linecap="round" stroke-linejoin="round"/>`;
const dot=(lon,lat,col,t,dx=0,dy=-6,a="middle")=>{const [x,y]=P(lon,lat);return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${col}" stroke="#fff" stroke-width="1"/>`+(t?T(x+dx,y+dy,10.5,t,{f:"#1b2540",a,halo:"#fff"}):"")};
const MP="#c2255c",CO="#1971c2",VG="#2b8a3e";
const marco=[[12.3,45.4],[19,40],[35.1,32.9],[44.4,33.3],[56.3,27.1],[66,36.7],[76,39.5],[94.7,40.1],[116.4,39.9]],marcoBack=[[116.4,39.9],[118.6,24.9],[106,10],[95,5],[80,7],[72,16],[56.3,27.1],[44.4,33.3],[39.7,41],[29,41],[19,40],[12.3,45.4]];
const colum=[[-6.9,37.2],[-15.4,28.1],[-35,27],[-55,26],[-74.5,24],[-77.9,21.5],[-70.7,19.7]];
const gama=[[-9.1,38.7],[-16,28],[-23.5,15],[-25,0],[-22,-15],[-12,-28],[5,-35],[18.5,-34.6],[22,-34.2],[33,-27],[40.7,-15],[39.7,-4],[40.1,-3.2],[55,6],[75.8,11.25]];
let tr=landP+LAT(0,"#e8590c","5 4","קו המשווה")+route(marcoBack,MP,"2 4")+route(marco,MP)+route(colum,CO)+route(gama,VG);
tr+=dot(12.3,45.4,MP,"ונציה",0,-7)+dot(116.4,39.9,MP,"בייג׳ינג (סין)",0,-7)+dot(-6.9,37.2,CO,"ספרד",-5,8,"start")+dot(-9.1,38.7,VG,"ליסבון (פורטוגל)",-5,-4,"start")+dot(-74.5,24,CO,"איי הבהאמה",0,-8)+dot(18.5,-34.6,VG,"כף התקווה הטובה",0,14)+dot(75.8,11.25,VG,"קליקוט (הודו)",0,14);
tr+=`<g transform="translate(14,${H-80})"><rect width="160" height="72" rx="8" fill="#fff" fill-opacity=".92" stroke="#bbb"/>`+[[MP,"מרקו פולו (1271)"],[CO,"קולומבוס (1492)"],[VG,"ואסקו דה גאמה (1497)"]].map(([c,t],i)=>`<line x1="10" x2="36" y1="${16+i*20}" y2="${16+i*20}" stroke="${c}" stroke-width="3"/>`+T(150,20+i*20,11.5,t,{a:"start"})).join("")+`</g>`;
OUT.geoRoutes=svgW(tr,"מפת העולם: המסלולים של מרקו פולו, קולומבוס וואסקו דה גאמה");
/* rainforests: rough regions, clipped to the land */
const RF=[[[-80,8],[-60,8],[-50,2],[-35,-5],[-40,-12],[-55,-15],[-65,-15],[-75,-10],[-80,-2]],[[-92,17],[-83,18],[-77,8],[-82,7],[-91,13]],[[-13,10],[-5,8],[8,6],[10,4],[30,4],[31,-3],[24,-7],[12,-5],[9,2],[-2,4],[-12,6]],[[47,-13],[50,-15],[50,-24],[47,-24]],[[95,20],[105,20],[110,10],[120,5],[128,-2],[141,-2],[150,-6],[141,-9],[120,-9],[105,-7],[95,3],[92,15]],[[73,16],[77,16],[77,8],[75,8]],[[142,-11],[147,-14],[149,-20],[145,-20],[143,-14]]];
const rfPath=RF.map(p=>gw({type:"Polygon",coordinates:[[...p,p[0]]]})).join("");
let rf=`<defs><clipPath id="gLand"><path d="${R(gw(land110))}"/></clipPath><pattern id="gRf" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#2f9e44"/><circle cx="3" cy="3" r="1.3" fill="#1b6e2d"/></pattern></defs>`+landP+`<path d="${R(rfPath)}" fill="url(#gRf)" clip-path="url(#gLand)"/>`+LAT(0,"#e8590c","5 4","קו המשווה")+LAT(23.44,"#868e96","2 3","חוג הסרטן")+LAT(-23.44,"#868e96","2 3","חוג הגדי");
rf+=CONT.slice(0,6).map(([a,b,t])=>lab(a,b,13,t,{halo:"#fff"})).join("");
rf+=`<g transform="translate(14,${H-46})"><rect width="150" height="34" rx="8" fill="#fff" fill-opacity=".92" stroke="#bbb"/><rect x="10" y="9" width="20" height="16" fill="url(#gRf)"/>${T(140,22,12,"יערות גשם",{a:"start"})}</g>`;
OUT.geoRainforest=svgW(rf,"מפת העולם: איפה גדלים יערות הגשם");
/* blank world for questions: continents with numbers */
let wq=cs;const NUM=[[-100,45],[-58,-12],[15,51],[20,5],[90,45],[134,-25]];wq+=NUM.map(([a,b],i)=>{const [x,y]=P(a,b);return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="#fff" stroke="#1b2540" stroke-width="1.5"/>`+T(x,y+5,14,String(i+1))}).join("");
OUT.geoContNum=svgW(wq,"מפת העולם: היבשות מסומנות במספרים");
/* ---------- regional maps (countries 50m) ---------- */
function region(name,bbox,w,h,opt){const [x0,y0,x1,y1]=bbox;const box={type:"Polygon",coordinates:[[[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]].reverse()]};
  const pr=d3.geoMercator().fitExtent([[0,0],[w,h]],box).clipExtent([[-4,-4],[w+4,h+4]]);const g=d3.geoPath(pr);const inB=f=>{const b=d3.geoBounds(f);return !(b[1][0]<x0-5||b[0][0]>x1+5||b[1][1]<y0-5||b[0][1]>y1+5)};
  let s=`<rect width="${w}" height="${h}" fill="${opt.sea||SEA}"/>`;
  const merge=opt.merge||{};const feats=c50.filter(inB);
  for(const f of feats){const n=f.properties.name;if(merge[n])continue;const hl=(opt.hl||{})[n];s+=`<path d="${R(g(f))}" fill="${hl||opt.land||LAND}" stroke="${opt.border||"#9a8c66"}" stroke-width="${opt.bw||.8}"/>`}
  for(const [target,parts] of Object.entries(opt.join||{})){const geoms=w50.objects.countries.geometries.filter(x=>parts.includes(x.properties.name));const m=topo.merge(w50,geoms);s+=`<path d="${R(g(m))}" fill="${(opt.hl||{})[target]||opt.land||LAND}" stroke="${opt.border||"#9a8c66"}" stroke-width="${opt.bw||.8}"/>`}
  const L=(lon,lat,sz,t,o={})=>{const [x,y]=pr([lon,lat]);return T(x,y,sz,t,o)};
  s+=(opt.labels||[]).map(([lon,lat,sz,t,o])=>L(lon,lat,sz,t,o||{})).join("");
  if(opt.extra)s+=opt.extra(pr,g);
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${name}">${s}<rect width="${w}" height="${h}" fill="none" stroke="#7aa7c7"/></svg>`}
const SEAo={f:"#1c5d8c",it:1,w:700};
/* the Golan Heights (part of Israel on Israeli school maps; Natural Earth draws it inside Syria) and two lakes, drawn approximately */
const GOLAN=(g,col)=>`<path d="${R(g({type:"Polygon",coordinates:[[[35.62,32.70],[35.65,32.85],[35.62,33.00],[35.62,33.25],[35.80,33.31],[35.86,33.25],[35.90,33.00],[35.95,32.76],[35.84,32.71],[35.62,32.70]]]}))}" fill="${col}" stroke="${col}" stroke-width="1"/>`;
const LAKE=(g,pts)=>`<path d="${R(g({type:"Polygon",coordinates:[[...pts,pts[0]].reverse()]}))}" fill="#4dabf7" stroke="#1c7ed6" stroke-width=".8"/>`;
const scaleBar=(pr,km,x,y,h)=>{const a=pr([10,40]),b=d3.geoDestination?null:null;const [lx]=pr([0,38]),[rx]=pr([km/(111.32*Math.cos(38*Math.PI/180)),38]);const len=Math.abs(rx-lx);
  return `<g transform="translate(${x},${y})"><rect x="-6" y="-16" width="${len+12}" height="30" rx="6" fill="#fff" fill-opacity=".9"/><rect width="${(len/2).toFixed(1)}" height="6" fill="#1b2540"/><rect x="${(len/2).toFixed(1)}" width="${(len/2).toFixed(1)}" height="6" fill="#fff" stroke="#1b2540"/>${T(0,-4,10,"0",{a:"middle"})}${T(len,-4,10,km+" ק״מ",{a:"middle"})}</g>`};
const north=(x,y)=>`<g transform="translate(${x},${y})"><path d="M0 -18 L8 6 L0 1 L-8 6Z" fill="#1b2540"/>${T(0,-22,12,"צ")}</g>`;
OUT.geoMed=region("מפת אגן הים התיכון",[-15,27,44,48],640,400,{hl:{Spain:"#ffd43b",Israel:"#74c0fc"},join:{Israel:["Israel","Palestine"]},merge:{Israel:1,Palestine:1},
  labels:[[-3.6,40,15,"ספרד"],[-8.2,39.8,10,"פורטוגל"],[2.5,46.6,14,"צרפת"],[12.5,42.8,13,"איטליה"],[22,39.3,12,"יוון"],[34,39,15,"טורקיה"],[-6,31.8,14,"מרוקו"],[3,29,15,"אלג׳יריה"],[17,28.5,15,"ליביה"],[29,28.5,15,"מצרים"],[38.7,35.3,12,"סוריה"],[37.4,30.2,11,"ירדן"],[10,47.5,12,"גרמניה"],[24.5,45.3,12,"רומניה"],[9.7,34,11,"תוניסיה"],
    [17,35.2,18,"הים התיכון",SEAo],[-9.5,46.6,12,"האוקיינוס",SEAo],[-9.5,45.2,12,"האטלנטי",SEAo],[34.5,43.3,13,"הים השחור",SEAo]],
  extra:(pr,g)=>{const [x,y]=pr([35,31.6]);return GOLAN(g,"#74c0fc")+`<path d="M${(x-40).toFixed(1)} ${(y-24).toFixed(1)} L${(x-3).toFixed(1)} ${(y-2).toFixed(1)}" stroke="#1b2540" stroke-width="1.5"/>`+T(x-44,y-28,13,"ישראל",{halo:"#fff"})+scaleBar(pr,500,20,370)+north(610,40)}});
OUT.geoIsrael=region("ישראל והמדינות השכנות",[30.2,27.6,39.8,35.2],400,440,{hl:{Israel:"#74c0fc"},join:{Israel:["Israel","Palestine"]},merge:{Israel:1,Palestine:1},
  labels:[[34.72,31.5,16,"ישראל",{halo:"#fff"}],[35.8,33.95,13,"לבנון"],[37.6,34.3,16,"סוריה"],[37.2,31.3,17,"ירדן"],[31.3,30,17,"מצרים"],[34,29.4,12,"חצי האי סיני"],[38.6,29.2,14,"ערב הסעודית"],[32.7,32.8,16,"הים התיכון",SEAo],[35.1,28.25,10,"מפרץ אילת",SEAo],[32.9,28.3,10,"מפרץ סואץ",SEAo]],
  extra:(pr,g)=>GOLAN(g,"#74c0fc")+LAKE(g,[[35.52,32.70],[35.65,32.72],[35.65,32.88],[35.57,32.90],[35.52,32.80]])+LAKE(g,[[35.40,31.05],[35.55,31.05],[35.60,31.50],[35.58,31.78],[35.46,31.78],[35.40,31.40]])+scaleBar(pr,100,18,412)+north(372,40)});
/* "satellite" picture of the region: dark sea, sand-coloured land, white boxes to fill in (like the workbook exercise) */
OUT.geoSat=region("צילום לוויין של האזור (ציור)",[27.5,26.5,39.5,34.5],420,300,{sea:"#13253f",land:"#c9a979",border:"#c9a979",bw:.4,
  extra:pr=>{const box=(lon,lat,n)=>{const [x,y]=pr([lon,lat]);return `<rect x="${(x-15).toFixed(1)}" y="${(y-13).toFixed(1)}" width="30" height="26" rx="5" fill="#fff" stroke="#1b2540" stroke-width="1.5"/>`+T(x,y+6,16,n)};
    return `<defs><radialGradient id="gHz" cx=".5" cy=".5" r=".7"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs><rect width="420" height="300" fill="url(#gHz)"/>`+box(31.5,33.2,1)+box(34.9,31.3,2)+box(37,31,3)+box(33.8,29.3,4)+box(30,29.2,5)}});
fs.writeFileSync(new URL("../maps.json",import.meta.url),JSON.stringify(OUT));
for(const [k,v] of Object.entries(OUT))console.log(k,(v.length/1024).toFixed(1)+"KB");
