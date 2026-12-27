// The series in the exam-prep app: a launch page that opens by itself on a child's first visit, then cards on the home page.
// Same hooks as before (IslandSeries.launch / attach), so index.html needs no other change.
// window.ISLAND_PROMO = {enabled, code: folder of these files (series.css, player.js, player.css, words.js, words.css), v: their version,
//  media: folder of the episode (story.json, media/, media/promo.mp4, promo.jpg, card.jpg = wide picture of the team that fades to #071a2c on its right, hero.mp4 = short silent loop), vote, demo}
// The way of a child: at the first visit the short film in Hebrew (hello_he.mp4) starts by itself -> a question: episode 1 now, or go on learning -> the episode -> end page with the words and the vote.
// The card on the home page opens the launch page: the promo and the two ways to watch.
window.IslandSeries=(()=>{
const cfg=window.ISLAND_PROMO||{}
const demo=cfg.demo===true||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)
const code=f=>(cfg.code||'')+f+(cfg.v?'?v='+cfg.v:''),media=f=>(cfg.media||'')+f
const who=()=>typeof me!=='undefined'&&me?me.id:'',boss=()=>typeof ADM==='function'&&!!ADM()
const KEY='island.launch.s1.'
// a private window or a boxed-in page has no storage: remember in memory then
const mem=new Map;let disk=null;try{localStorage.setItem(KEY+'try','1');localStorage.removeItem(KEY+'try');disk=localStorage}catch{}
const get=k=>disk?disk.getItem(k):mem.get(k)??null,put=(k,v)=>{mem.set(k,v);try{disk?.setItem(k,v)}catch{}}
const seen=id=>!!get(KEY+id)
const remember=id=>put(KEY+id,'1')
let box=null,back=null,film=null,first1='',after=null
// the numbers for the owner: a child who started the episode and one who reached its end, each counted once. Not sent yet (no network)? Tried again at the next visit.
const tell=(id,step,mode)=>demo?(console.debug('island_seen',step,mode),Promise.resolve(true)):rpc('island_seen',{p_episode:cfg.vote,p_me:id,p_step:step,p_mode:mode})
function report(step,mode){
 if(!cfg.vote||!who()||me.role==='parent')return
 const id=who();if(step&&!seen('saw.'+step+'.'+id))put(KEY+'saw.'+step+'.'+id,mode)
 for(const s of ['start','end']){const k='saw.'+s+'.'+id,m=get(KEY+k);if(m&&m!=='ok')tell(id,s,m).then(r=>{if(r===true)put(KEY+k,'ok')})}
}
// a child who watches does not touch the screen, and the app then takes them for gone: tell the server that they are here (for the owner's "who is in the app now")
let told=0
setInterval(()=>{if(cfg.vote&&box&&Date.now()-told>44000&&document.visibilityState==='visible'&&who()&&me.role!=='parent'&&[...box.querySelectorAll('video:not(.isle-loop)')].some(v=>!v.paused&&!v.ended)){told=Date.now();tell(who(),'here',null).catch(()=>{})}},10000)
// the steps of a visit, for the owner's statistics: how far each child got and where they stopped (a number for each step, no name). Kept until the server has them.
function step(name,sec=0){
 if(!cfg.vote||!who()||me.role==='parent')return
 const id=who(),k=KEY+'steps.'+id,all=()=>{try{return JSON.parse(get(k))||{}}catch{return{}}}
 if(name){const m=all(),o=m[name];if(!o||sec>o[0]){m[name]=[sec,0];put(k,JSON.stringify(m))}}
 for(const [n,[s,ok]] of Object.entries(all()))if(!ok)(demo?(console.debug('island_step',n,s),Promise.resolve(true)):rpc('island_step',{p_episode:cfg.vote,p_me:id,p_step:n,p_sec:s})).then(r=>{if(r!==true)return;const m=all();if(m[n]&&m[n][0]===s){m[n][1]=1;put(k,JSON.stringify(m))}})
}
// where the film is now: whoever closes the whole page in the middle leaves no other trace
setInterval(()=>{
 if(!box)return
 const v=box.querySelector('.isle-film');if(v&&!v.paused&&!v.ended)step(v.dataset.step,Math.floor(v.currentTime))
 if(film)step('film',box.querySelectorAll('.ip-dots .done').length+1)
},3000)
// while a page of the series is open the app must not redraw or reload itself (it does both on its home screen)
const hold=on=>{try{if(on){if(SCREEN==='home')SCREEN='island'}else if(SCREEN==='island'){SCREEN='home';home()}}catch{}}

function close(){
 if(!box)return
 film?.destroy();film=null;after=null
 box.querySelectorAll('video').forEach(v=>v.pause())
 box.close();box.remove();box=null
 if(first1){remember(first1);first1=''}
 return true
}
function leave(){if(close()){hold(false);if(back?.isConnected)back.focus()}}
function dialog(cls){
 if(box)close();else back=document.activeElement
 hold(true)
 box=document.createElement('dialog');box.className='isle '+cls;box.dir='rtl'
 box.oncancel=e=>{e.preventDefault();leave()}
 document.body.append(box);return box
}

const WAYS=`<div class="isle-ways">
   <button data-mode="help"><b>עם עזרה</b><span>לפני כל חלק הסבר קצר בעברית ושלוש מילים עם תמונה וקול. הכתוביות גדולות, ואפשר לשמוע כל משפט שוב לאט.</span></button>
   <button data-mode="film"><b>רגיל, בלי עזרה</b><span>הסרט כמו שהוא, עם כתוביות. הוא עוצר רק לשאלות ולבחירות.</span></button>
  </div>`
// ---------- the first visit: the three friends say in Hebrew what the series is (36 seconds), then one question
function hello(){
 dialog('isle-hello').setAttribute('aria-label','סרטון קצר בעברית על הסדרה האי האבוד')
 box.innerHTML=`
 <div class="isle-screen on">
  <video class="isle-film" data-step="hello" playsinline preload="auto" poster="${media('hello_he.jpg')}" src="${media('hello_he.mp4')}"></video>
  <button class="isle-sound" hidden><span aria-hidden="true"></span><b>לשמוע אותנו</b></button>
 </div>
 <button class="isle-skip">דילוג</button>`
 const v=box.querySelector('video'),sound=box.querySelector('.isle-sound'),mine=box
 // a browser may refuse sound before the first touch: then the film runs silently with its captions, and the big button starts it again with sound
 const loud=()=>{sound.hidden=true;v.muted=false;v.currentTime=0;v.play().catch(()=>{sound.hidden=false})}
 sound.onclick=loud
 v.onended=()=>{step('hello_end');question()}
 v.onerror=()=>{if(box===mine)question()}
 box.querySelector('.isle-skip').onclick=()=>{const s=Math.floor(v.currentTime);step('hello',s);step('hello_shut',s);question()}
 box.showModal();step('hello')
 v.play().catch(()=>{if(box!==mine)return;sound.hidden=false;v.muted=true;v.play().catch(()=>{})})
}
function question(){
 dialog('isle-ask').setAttribute('aria-labelledby','isle-h')
 box.innerHTML=`
 <div class="isle-screen"><img src="${media('promo.jpg')}" alt=""><div class="isle-title"><p dir="ltr" lang="en">THE LOST ISLAND</p></div></div>
 <div class="isle-text">
  <h2 id="isle-h">לראות עכשיו את הפרק הראשון?</h2>
  <p>הפרק באנגלית קלה, נמשך בערך 6 דקות, ובדרך אתם עונים על שאלות ובוחרים מה יקרה.</p>
  <button class="isle-go isle-yes1">כן, לראות את פרק 1</button>
  <button class="isle-go isle-no1">להמשיך ללמוד, ואת הפרק אחר כך</button>
  <p class="isle-small">הפרק יחכה לכם בדף הבית.</p>
 </div>`
 const text=box.querySelector('.isle-text')
 box.querySelector('.isle-no1').onclick=()=>{step('later');leave()}
 box.querySelector('.isle-yes1').onclick=()=>{
  step('yes');text.innerHTML='<h2 id="isle-h">איך תרצו לראות?</h2>'+WAYS
  text.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>watch(b.dataset.mode));text.querySelector('[data-mode]').focus({preventScroll:true})
 }
 load().catch(()=>{})
 box.showModal();box.scrollTop=0;box.querySelector('.isle-yes1').focus({preventScroll:true})
}

// ---------- the launch page: what the series is, the promo, and two ways to watch episode 1
function open(){
 dialog('isle-launch').setAttribute('aria-labelledby','isle-h')
 box.innerHTML=`
 <button class="isle-x" aria-label="סגירה">×</button>
 <div class="isle-screen">
  <video class="isle-loop" playsinline muted loop autoplay poster="${media('promo.jpg')}" src="${media('hero.mp4')}"></video>
  <div class="isle-title"><p dir="ltr" lang="en">THE LOST ISLAND</p><h2 id="isle-h">אי אחד. עשרה סודות.</h2></div>
  <button class="isle-play"><span aria-hidden="true"></span><b>לצפות בפרומו</b><i>שתי דקות, עם קול</i></button>
 </div>
 <div class="isle-text">
  <p class="isle-lead">סדרת הרפתקה חדשה באנגלית, בעשרה פרקים, לכל הכיתות. נועם, מאיה ואיתן מוצאים מפה של אי שלא מופיע באף מפה אחרת, ואתם יוצאים איתם לדרך.</p>
  <ul class="isle-how"><li><b>עונים על שאלות</b>הסרט עוצר ושואל אתכם</li><li><b>בוחרים מה יקרה</b>לכל בחירה סצנה משלה</li><li><b>מצביעים על ההמשך</b>הרעיון המנצח הופך לפרק</li></ul>
  <h3>איך תרצו לראות את פרק 1?</h3>
  ${WAYS}
  <button class="isle-later">אחר כך</button>
 </div>`
 const screen=box.querySelector('.isle-screen'),loop=box.querySelector('.isle-loop'),play=box.querySelector('.isle-play')
 play.onclick=()=>{
  const v=document.createElement('video');v.className='isle-film';v.dataset.step='promo';v.playsInline=true;v.controls=true;v.poster=media('promo.jpg');v.src=media('media/promo.mp4')
  const stop=()=>{if(document.fullscreenElement)document.exitFullscreen();v.remove();screen.classList.remove('on');loop.play().catch(()=>{})}
  v.onended=()=>{stop();remember('promo');step('promo_end');play.querySelector('b').textContent='לראות שוב את הפרומו';const h=box.querySelector('h3');h.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});box.querySelector('[data-mode]').focus({preventScroll:true})}
  v.onerror=()=>{stop();play.disabled=true;play.querySelector('b').textContent='הפרומו לא נטען';play.querySelector('i').textContent='נסו שוב מאוחר יותר'}
  loop.pause();step('promo');screen.append(v);screen.classList.add('on');v.focus();v.play().catch(()=>{})
 }
 box.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>watch(b.dataset.mode))
 load().catch(()=>{})
 box.querySelector('.isle-x').onclick=box.querySelector('.isle-later').onclick=leave
 step('open');box.showModal();box.scrollTop=0;(box.querySelector('[data-mode]')||play).focus({preventScroll:true})
}

// ---------- the episode fills the window
const part=(tag,url)=>new Promise((ok,no)=>{if(document.querySelector(`[data-isle="${url}"]`))return ok();const e=document.createElement(tag);e.dataset.isle=url;e.onload=ok;e.onerror=no;tag==='link'?(e.rel='stylesheet',e.href=url):e.src=url;document.head.append(e)})
// loaded as soon as the launch page opens: the click on a way to watch then starts the player at once (an iPhone allows sound only inside the click)
let ready=false
const load=()=>Promise.all([part('link',code('player.css')),part('link',code('words.css')),part('script',code('player.js')),part('script',code('words.js'))]).then(()=>{ready=true})
async function watch(mode){
 const room=dialog('isle-room');room.setAttribute('aria-label','האי האבוד, פרק 1');room.showModal()
 if(!ready)try{await load()}catch{leave();return}
 if(box!==room)return
 report('start',mode);step('film',1)
 film=IslandPlayer.open(room,{base:media(''),mode,id:who(),onClose:open,onEnd:()=>finish(mode)})
}
// after the episode: the words, and the vote for the next one
function finish(mode){step('film_end');if(!seen('done.'+who()))report('end',mode);remember('done.'+who());dialog('isle-vote isle-after').setAttribute('aria-labelledby','isle-h');after={mode}
 const main=el('div','isle-text');box.append(main);ending(main);main.append(el('h3','isle-next','מה יקרה בפרק הבא?'),el('p',null,'רק רגע...'));box.showModal();board()}
function words(then){
 const room=dialog('isle-room');room.setAttribute('aria-label','המילים של פרק 1');room.showModal()
 const go=()=>{if(box===room)film=IslandWords.open(room,{base:media(''),id:who(),onClose:then||leave,onDone:then||(()=>{leave();board()})})}
 ready?go():load().then(go).catch(leave)
}
const TOTAL=18
const learnt=()=>{try{return Object.keys(JSON.parse(localStorage.getItem('isle.words.'+who()))||{}).length}catch{return 0}}
function ending(main){
 const top=el('div','isle-top'),im=el('img');im.src=media('promo.jpg');im.alt='';top.append(im,el('h2',null,'סוף פרק 1'));top.lastChild.id='isle-h'
 const n=learnt(),w=el('button','isle-words'),mode=after.mode
 w.append(el('b',null,n>=TOTAL?'אתם מכירים את כל המילים!':'המילים של הפרק'),el('span',null,n?n+' מתוך '+TOTAL+' מילים. אפשר לתרגל שוב.':TOTAL+' מילים מהסרט, עם תמונה, קול ומשחק קצר.'))
 w.onclick=()=>words(()=>finish(mode))
 main.append(top,w)
}

// ---------- what happens in the next episode: ideas and votes ----------
// cfg.vote = the episode the children have just watched ("s01e01"). The rules live in the server (supabase-series.sql):
// at most 5 approved ideas, one vote a child; the first idea that is sent starts a clock of 3 days for everybody, then it closes by itself.
const MAX=5,SPAN=3*864e5
const left=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),d=Math.floor(s/86400),p=n=>String(n).padStart(2,'0');return(d>2?d+' ימים ו־':d===2?'יומיים ו־':d===1?'יום אחד ו־':'')+p(Math.floor(s%86400/3600))+':'+p(Math.floor(s%3600/60))+':'+p(s%60)}
// r = {closes_at, now} from the server: the clock runs by the server's time, not the device's
function clock(e,r,text,end){
 const till=new Date(r.closes_at)-new Date(r.now)+Date.now()
 const tick=()=>{if(t&&!e.isConnected)return clearInterval(t);const ms=till-Date.now();e.textContent=text(left(ms));if(ms<=0){clearInterval(t);setTimeout(()=>{if(e.isConnected)end()},1500)}}
 let t=0;tick();t=setInterval(tick,1000)
}
let state=null,stateAt=0
const status=async()=>{if(demo){const r=pretend('list');return{state:r.closed?'closed':'open',closes_at:r.closes_at,now:r.now}}if(!state||Date.now()-stateAt>60000){state=await rpc('island_result',{p_episode:cfg.vote});stateAt=Date.now()}return state}
const ERR={full:'כבר נבחרו חמישה רעיונות. עכשיו מצביעים!',limit:'אפשר לשלוח עד שלושה רעיונות ביום.',invalid:'כתבו לפחות חמישה תווים, בלי קישורים ובלי פרטים אישיים.',
 auth:'כדי להשתתף צריך פרופיל של תלמיד/ה. נרשמתם עכשיו? נסו שוב בעוד דקה.',disabled:'ההצבעה תיפתח בקרוב.',closed:'ההצבעה הסתיימה.'}
let role='kid'

// the demo's stand-in for the server: same questions, same answers, kept in this browser only
function pretend(action,idea,body){
 const K='island.demo.vote',boss=role==='boss'
 let m;try{m=JSON.parse(get(K))}catch{}
 if(!m||action==='reset')m={end:null,mine:null,sent:[],ideas:[
]}
 if(action==='fill'){m.end??=Date.now()+SPAN;m.ideas=[{id:1,text:'רובו מוצא שביל של צדפים זוהרים שמוביל למערה מתחת לים.',ok:true,n:6},{id:2,text:'מאיה מוצאת בקבוק עם מכתב שנכתב מחר.',ok:true,n:9},{id:4,text:'כל החיות באי מדברות, אבל רק בלילה.',ok:false,n:0}]}
 if(action==='week')m.end=Date.now()-1
 const closed=!!m.end&&m.end<=Date.now(),ok=m.ideas.filter(i=>i.ok).length,it=m.ideas.find(i=>i.id===idea)
 let error
 if(['submit','vote','unvote','approve','reject'].includes(action)&&closed)error='closed'
 else if(action==='submit'){
  if(ok>=MAX)error='full'
  else if(body.length<5||/https?:|@|www[.]|\d{5}/i.test(body))error='invalid'
  else if(m.sent.length>=3)error='limit'
  else{const id=Date.now();m.end??=id+SPAN;m.sent.push(id);m.ideas.push({id,text:body,ok:false,n:0})}
 }else if(action==='vote')m.mine=idea
 else if(action==='unvote')m.mine=null
 else if(action==='approve'||action==='edit'){if(action==='approve'&&ok>=MAX)error='full';else if(body.length<5||/https?:|@|www[.]|\d{5}/i.test(body))error='invalid';else{if(body!==it.text){it.was??=it.text;it.text=body}if(action==='approve')it.ok=true}}
 else if(action==='reject'||action==='delete'){m.ideas=m.ideas.filter(i=>i!==it);if(!m.ideas.length)m.end=null}
 put(K,JSON.stringify(m))
 if(error)return{error}
 const votes=i=>i.n+(m.mine===i.id?1:0),live=m.ideas.filter(i=>i.ok)
 const best=[...live].sort((a,b)=>votes(b)-votes(a)||a.id-b.id)[0]
 return{closed,now:new Date().toISOString(),closes_at:m.end&&new Date(m.end).toISOString(),winner:closed&&best?best.id:null,manager:boss,approved:live.length,
  pending:m.ideas.some(i=>!i.ok&&m.sent.includes(i.id)),ideas:m.ideas.filter(i=>i.ok||boss).map(i=>({id:i.id,text:i.text,ok:i.ok,votes:votes(i),mine:m.mine===i.id,...(boss&&i.was?{was:i.was}:{})}))}
}
const ask=async(action,idea=null,body=null)=>demo?pretend(action,idea,body)
 :await rpc('island_board',{p_episode:cfg.vote,p_me:me?.id,p_action:action,p_idea:idea,p_body:body,p_code:ADM()||null})

const foot=main=>{if(!after)return;const {mode}=after,row=el('div','isle-foot'),again=el('button','isle-go isle-soft','לראות שוב את הפרק, ולבחור אחרת'),out=el('button','isle-later','לחזור ללמוד');again.onclick=()=>watch(mode);out.onclick=leave;row.append(again,out);main.append(row)}
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
const count=n=>n===1?'קול אחד':n===0?'אין עדיין קולות':n+' קולות'
let turn=0,typed=''
const fixes=new Map(),LONG=600
// a box that grows with its text, and says how much room is left; the note goes right after it
function roomy(t){
 const n=el('span','isle-small isle-left'),fit=()=>{n.textContent=t.value.length+' מתוך '+LONG+' תווים';t.style.height='auto';if(t.scrollHeight)t.style.height=t.scrollHeight+'px'}
 t.maxLength=LONG;t.addEventListener('input',fit);t.after(n);n.textContent=t.value.length+' מתוך '+LONG+' תווים';requestAnimationFrame(fit)
}
// the manager's text box for one idea; the child's own words stay visible under it once they were changed
function editor(row,i){
 const l=el('label',null,'נוסח הרעיון'),t=el('textarea');t.rows=4;t.value=fixes.get(i.id)??i.text;t.oninput=()=>fixes.set(i.id,t.value)
 l.append(t);roomy(t);row.append(l);if(i.was)row.append(el('p','isle-small','במקור: '+i.was));return t
}

async function board(action='list',idea=null,body=null){
 if(!box){dialog('isle-vote').setAttribute('aria-labelledby','isle-h');box.showModal()}
 const room=box
 const mine=++turn,box0=box.querySelector('form textarea');if(box0)typed=box0.value
 let r=await ask(action,idea,body),problem=null
 if(r&&!r.error&&idea&&action!=='vote')fixes.delete(idea)
 if(!r||r.error){problem=r?ERR[r.error]||ERR.closed:'אין תשובה מהשרת. נסו שוב בעוד רגע.';if(action!=='list')r=await ask('list')}
 if(box!==room||mine!==turn)return
 if(action==='submit'&&!problem)typed=''
 const x=el('button','isle-x','×');x.setAttribute('aria-label','סגירה');x.onclick=leave
 const main=el('div','isle-text');box.replaceChildren(x,main)
 if(after)ending(main)
 const h=el(after?'h3':'h2',after?'isle-next':null,'מה יקרה בפרק הבא?');if(!after)h.id='isle-h';main.append(h)
 if(r?.error==='auth'&&typeof me!=='undefined'&&me.role==='parent')problem='הילדים מציעים ומצביעים מהפרופיל שלהם.'
 const say=el('p','isle-say',problem);say.setAttribute('role','status')
 const watch3=async(c,to)=>{const e=el('p','isle-clock');e.setAttribute('role','timer');to.append(e);clock(e,c,t=>'ההצבעה נסגרת בעוד '+t,()=>{stateAt=0;if(!box?.querySelector('form textarea')?.value)board()})}
 if(!r||r.error){main.append(say);const spot=el('div');main.append(spot);status().then(c=>{if(c?.state==='open'&&c.closes_at)watch3(c,spot)});return foot(main)}
 if(action!=='list')stateAt=0
 const ideas=r.ideas.filter(i=>i.ok),waiting=r.ideas.filter(i=>!i.ok),top=Math.max(1,...ideas.map(i=>i.votes))
 const win=ideas.find(i=>i.id===r.winner)
 if(r.closed){
  main.append(el('p',null,win?'ההצבעה הסתיימה, והרעיון הזה הופך לפרק הבא:':'ההצבעה הסתיימה בלי קולות. את הפרק הבא נכתוב אנחנו.'))
  if(win)main.append(el('p','isle-win',win.text))
 }else{
  main.append(el('p',null,r.manager?'אישרת '+r.approved+' מתוך '+MAX+' רעיונות.':ideas.length?'לחצו על הרעיון שהכי אהבתם, והקול שלכם נספר מיד. לכל אחד קול אחד, ועד הסגירה אפשר להעביר אותו לרעיון אחר או לבטל. הרעיון עם הכי הרבה קולות יהפוך לפרק.':r.closes_at?'הרעיון עם הכי הרבה קולות יהפוך לפרק.':'הרעיון עם הכי הרבה קולות יהפוך לפרק. ברגע שיישלח הרעיון הראשון, יתחיל לכולם שעון של שלושה ימים.'))
  if(r.closes_at)watch3(r,main)
 }
 main.append(say)
 const list=el('div','isle-ideas'),cells=new Map();main.append(list)
 for(const i of r.closed?[...ideas].sort((a,b)=>b.votes-a.votes||a.id-b.id):ideas){
  const still=r.closed||r.manager,row=el(still?'div':'button','isle-idea'+(i.mine?' mine':''))
  row.style.setProperty('--part',i.votes/top*100+'%')
  const sum=el('span',null,(i.mine?'הבחירה שלך, ':'')+count(i.votes));row.append(el('b',null,i.text),sum);cells.set(i.id,[row,sum])
  if(!still){row.setAttribute('aria-pressed',String(i.mine));row.onclick=()=>board('vote',i.id)}
  list.append(row)
  if(i.mine&&!still){const off=el('button','isle-edit','לבטל את ההצבעה שלי');off.onclick=()=>board('unvote');list.append(off)}
  if(r.manager&&!r.closed){
   const fix=el('div','isle-wait'),b=el('button','isle-edit','לשנות את הנוסח'),del=el('button','isle-edit','למחוק'),links=el('div','isle-links');links.append(b,del);row.append(links)
   const show=()=>{links.remove();const t=editor(fix,i),save=el('button','isle-yes','לשמור'),no=el('button',null,'לבטל');save.onclick=()=>board('edit',i.id,t.value.trim());no.onclick=()=>{fixes.delete(i.id);board()};fix.append(save,no);row.after(fix);return t}
   del.onclick=()=>{links.remove();const yes=el('button','isle-no','כן, למחוק'),no=el('button',null,'לא');fix.append(el('p',null,'למחוק את הרעיון?'+(i.votes?' הוא כבר קיבל '+count(i.votes)+', והילדים האלה יוכלו לבחור רעיון אחר.':' הילדים כבר לא יראו אותו.')),yes,no);yes.onclick=()=>board('delete',i.id);no.onclick=()=>board();row.after(fix);no.focus()}
   b.onclick=()=>show().focus();if(fixes.has(i.id))show()
  }
 }
 if(!ideas.length&&!r.closed)list.append(el('p',null,r.closes_at?'הרעיונות הראשונים יופיעו כאן אחרי אישור.':'עוד אין רעיונות. אולי שלך יהיה הראשון?'))
 if(r.manager&&!r.closed){
  main.append(el('h3',null,waiting.length?'מחכים לאישור שלך':'אין רעיונות שמחכים לאישור'))
  for(const i of waiting){
   const row=el('div','isle-wait'),t=editor(row,i),yes=el('button','isle-yes','לאשר ולפרסם'),no=el('button',null,'לדחות')
   yes.disabled=r.approved>=MAX;yes.onclick=()=>board('approve',i.id,t.value.trim());no.onclick=()=>board('reject',i.id)
   row.append(yes,no);main.append(row)
  }
 }else if(!r.closed){
  if(action==='submit'&&!problem)say.textContent='הרעיון נשלח! הוא יופיע כאן אחרי אישור ותיקון כתיב.'
  else if(r.pending&&!problem)say.textContent='הרעיון שלך מחכה לאישור.'
  if(action==='unvote'&&!problem)say.textContent='ההצבעה בוטלה. '+(r.approved<MAX?'אפשר לבחור רעיון אחר, או לכתוב רעיון משלך.':'אפשר לבחור רעיון אחר.')
  // a child either votes or sends an idea: the box comes back when the vote is cancelled
  if(r.approved<MAX&&ideas.some(i=>i.mine))main.append(el('p','isle-small','יש לך רעיון משלך? בטלו את ההצבעה, ואז אפשר לכתוב אותו.'))
  else if(r.approved<MAX){
   const f=el('form'),l=el('label',null,'יש לך רעיון אחר?'),t=el('textarea')
   t.minLength=5;t.required=true;t.rows=5;t.placeholder='למשל: הם מוצאים דלת סודית מתחת למפל'
   t.value=typed
   l.append(t);roomy(t);f.append(l,el('p','isle-small','בלי שמות ובלי פרטים אישיים.'),el('button','isle-go','לשלוח את הרעיון'))
   f.onsubmit=e=>{e.preventDefault();board('submit',null,t.value.trim())};main.append(f)
  }else main.append(el('p','isle-small','נבחרו חמישה רעיונות, ועכשיו מצביעים.'))
 }
 // the votes of the others arrive every half a minute; only the numbers change, so nothing jumps and nothing typed is lost
 const pulse=()=>setTimeout(async()=>{
  if(box!==room||mine!==turn)return
  const now=document.visibilityState==='visible'?await ask('list').catch(()=>null):null
  if(box!==room||mine!==turn)return
  const up=now?.ideas?.filter(i=>i.ok)||[],most=Math.max(1,...up.map(i=>i.votes))
  for(const i of up){const c=cells.get(i.id);if(c){c[0].style.setProperty('--part',i.votes/most*100+'%');c[1].textContent=(i.mine?'הבחירה שלך, ':'')+count(i.votes)}}
  pulse()
 },30000)
 if(!r.closed)pulse()
 foot(main)
 if(action==='vote'&&!problem)say.textContent='הקול שלך נספר!'
 if(action==='vote')list.querySelector('.mine')?.focus({preventScroll:true})
 if(demo){
  const bar=el('div','isle-test');bar.append(el('span',null,'לבדיקה בלבד:'))
  for(const [label,fn] of [[role==='boss'?'לראות כמו ילד':'לראות כמו מנהל',()=>{role=role==='boss'?'kid':'boss';board()}],['למלא רעיונות',()=>board('fill')],['לדלג לסוף',()=>board('week')],['להתחיל מחדש',()=>{role='kid';board('reset')}]]){
   const b=el('button',null,label);b.onclick=fn;bar.append(b)
  }
  main.append(bar)
 }
}

const css=document.createElement('link');css.rel='stylesheet';css.href=code('series.css');document.head.append(css)
const available=()=>demo||cfg.enabled===true
const first=()=>{mem.clear();if(disk)for(const k of Object.keys(disk))if(k.startsWith(KEY))disk.removeItem(k)}
return {
 // called when the app opens; true = the film takes the place of the app's other entry messages.
 // Everybody (every grade, parents too) sees it by itself once, except a child who already started the episode, or saw the promo and closed the launch page here.
 // It counts as seen when it ended or was skipped. Whoever closed the whole app in the middle gets it again, three times at most.
 launch(me){
  if(box)return true
  if(!cfg.auto)return false // the owner, 27.12.2026: the film never opens by itself for anybody; the card on the home page stays
  const n=+get(KEY+'hello.n.'+me.id)||0
  if(!available()||n>2||seen('hello.'+me.id)||seen('saw.start.'+me.id)||seen('done.'+me.id)||seen('promo')&&seen(me.id))return false
  setTimeout(()=>{if(box)return;put(KEY+'hello.n.'+me.id,n+1);hello();first1='hello.'+me.id},350)
  return true
 },
 // the owner's statistics screen of the app: how many children saw the episode, and how many to its end
 async stats(spot){
  if(!spot||!cfg.vote)return
  const r=demo?{started:12,finished:9,help:5,grades:{'ב':{started:4,finished:3},'ה':{started:8,finished:6}}}:await rpc('island_result',{p_episode:cfg.vote})
  if(!spot.isConnected||!r||r.started==null)return
  const pc=(a,b)=>b?Math.round(a/b*100)+'%':'0%',row=el('div','isle-nums')
  for(const [n,label] of [[r.started,'ילדים התחילו לראות'],[r.finished,'ראו עד הסוף'],[pc(r.finished,r.started),'מהמתחילים הגיעו לסוף'],[r.help,'מהם בחרו "עם עזרה"']]){const d=el('div');d.append(el('b',null,n),el('span',null,label));row.append(d)}
  spot.append(el('h2',null,'🏝️ האי האבוד, פרק 1'),row)
  for(const [g,v] of Object.entries(r.grades||{}).sort())spot.append(el('p',null,'כיתה '+g+'׳: '+v.started+' התחילו, '+v.finished+' ראו עד הסוף'))
  const poll=el('div','isle-poll');spot.append(poll)
  const draw=async()=>{
   const v=document.visibilityState==='visible'?await ask('list').catch(()=>null):null;if(!spot.isConnected)return
   if(v?.ideas){
    const ok=v.ideas.filter(i=>i.ok).sort((a,b)=>b.votes-a.votes||a.id-b.id),wait=v.ideas.length-ok.length,all=ok.reduce((s,i)=>s+i.votes,0)
    poll.replaceChildren(el('h3',null,'הצבעות לפרק הבא: '+all))
    for(const i of ok){const d=el('div','isle-row');d.append(el('span',null,i.text),el('b',null,count(i.votes)));poll.append(d)}
    if(!ok.length)poll.append(el('p',null,'עוד אין רעיונות שאושרו.'))
    if(wait)poll.append(el('p',null,(wait===1?'רעיון אחד מחכה':wait+' רעיונות מחכים')+' לאישור שלך, בכרטיס "מה יקרה בפרק הבא?".'))
    poll.append(el('p','small muted',v.closed?'ההצבעה הסתיימה.':'מתעדכן לבד כל חצי דקה.'))
    if(v.closed)return
   }
   setTimeout(()=>{if(spot.isConnected)draw()},30000)
  }
  draw()
  const w=demo?{hello:20,hello_end:11,hello_left:9,hello_sec:7,yes:8,later:5,later_film:1,silent:6,promo:3,promo_end:1,promo_sec:22,film:9,film_end:6,film_part:4}:boss()?await rpc('island_steps',{p_episode:cfg.vote,p_code:ADM()}):null
  if(!spot.isConnected)return
  if(w){
   const list=el('div','isle-poll'),line=(a,b)=>{const d=el('div','isle-row');d.append(el('span',null,a),el('b',null,b));list.append(d)}
   list.append(el('h3',null,'איפה הילדים עוצרים'))
   if(!w.hello&&!w.promo&&!w.film)list.append(el('p',null,'עוד אין נתונים. הרישום התחיל ב-26 בדצמבר.'))
   else{
    line('הסרטון בעברית נפתח',w.hello);line('ראו אותו עד הסוף',w.hello_end)
    line('עצרו באמצע'+(w.hello_left?', חצי מהם עד שנייה '+w.hello_sec:''),w.hello_left)
    line('בחרו לראות את הפרק',w.yes);line('בחרו ללמוד קודם, ועוד לא ראו',w.later);line('בחרו ללמוד קודם, וחזרו לראות',w.later_film);line('יצאו בלי לבחור',w.silent)
    line('לחצו על הפרומו המלא',w.promo);if(w.promo>w.promo_end)line('עצרו את הפרומו באמצע, חצי מהם עד שנייה '+w.promo_sec,w.promo-w.promo_end)
    line('התחילו את הפרק',w.film);line('הגיעו לסוף הפרק',w.film_end);if(w.film>w.film_end)line('עצרו באמצע הפרק, חצי מהם עד חלק '+w.film_part,w.film-w.film_end)
   }
   spot.append(list)
  }
  spot.append(el('p','small muted','כל ילד נספר פעם אחת. הורים לא נספרים.'))
 },
 // the card on the home page, for watching again
 attach(me){
  const el=document.getElementById('series-link')
  if(!el||!available())return
  el.innerHTML=`<button class="isle-card isle-card1" style="--pic:url(${media('card.jpg')})"><b>האי האבוד</b><span>פרק 1, עם עזרה או בלי, והפרומו לסדרה</span></button>`
  el.firstChild.onclick=open
  const pair=document.createElement('div');pair.className='isle-pair'
  const card=(title,text,fn)=>{const b=document.createElement('button'),t=document.createElement('b'),s=document.createElement('span');b.className='isle-card isle-card2';t.textContent=title;s.textContent=text;b.append(t,s);b.onclick=fn;pair.append(b);return s}
  // the words are for whoever has seen the episode
  const n=learnt();if(n||seen('done.'+me.id))card('המילים של פרק 1',n?n+' מתוך '+TOTAL+' מילים':TOTAL+' מילים מהסרט',()=>words())
  if(cfg.vote){
   const s=card('מה יקרה בפרק הבא?','מציעים רעיון ומצביעים',()=>board())
   status().then(r=>{if(!r)return;if(r.state==='closed')s.textContent='ההצבעה הסתיימה. לראות מי ניצח';else if(r.closes_at){const e=document.createElement('i');e.className='isle-tick';s.after(e);clock(e,r,t=>'נסגרת בעוד '+t,()=>{stateAt=0;s.textContent='ההצבעה הסתיימה. לראות מי ניצח';e.remove()})}})
   if(boss()&&!demo)ask('list').then(r=>{const w=r?.ideas?.filter(i=>!i.ok).length;if(w)s.textContent=w===1?'רעיון אחד מחכה לאישור שלך':w+' רעיונות מחכים לאישור שלך'})
  }
  el.append(pair);report();step()
  if(cfg.demo){ // only in the simulation
   const r=document.createElement('button');r.className='isle-first';r.textContent='הדמיה: להיכנס שוב כמו בפעם הראשונה';r.onclick=()=>{first();location.reload()};el.append(r)
  }
 }
}
})()
