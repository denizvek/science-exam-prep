// The words of an episode, practised after the film. Everything comes from the episode itself (story.json):
// the three words before each part (picture, voice, Hebrew) and the line in which a character says the word.
// IslandWords.open(box, {base, id, onDone(), onClose()}) fills the element `box`; IslandWords.known(id) = how many words this child already knows.
// A round = six words: meet three, hear them and choose the meaning, then the same with three more, then the lines from the film with the word missing.
// A wrong answer never shows the right one: try again, and the word comes back at the end of the round.
// A word is known when a whole round ended with no mistake on it. Kept in this browser only.
window.IslandWords=(()=>{
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
const eng=(tag,cls,text)=>{const e=el(tag,cls,text);e.lang='en';e.dir='ltr';return e}
const btn=(cls,text,fn)=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b}
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const KEY='isle.words.',ROUND=6
const read=id=>{try{return JSON.parse(localStorage.getItem(KEY+id))||{}}catch{return{}}}
const known=id=>Object.keys(read(id)).length

function open(box,{base='',id='',onDone,onClose}={}){
 const file=f=>base+'media/'+f,voice=new Audio(),film=el('video','iw-film');film.playsInline=true;film.preload='auto'
 let words=[],mine=read(id),dead=false,said=0,stopAt=0,clip=0
 const save=()=>{try{localStorage.setItem(KEY+id,JSON.stringify(mine))}catch{}}
 const root=el('div','ip iw'),page=el('div','iw-page'),x=btn('ip-x','×',()=>{destroy();onClose?.()});root.dir='rtl';x.setAttribute('aria-label','לצאת מהמילים');root.append(page,x);box.replaceChildren(root)

 function speak(f,then){const my=++said;let end=false;const go=()=>{if(!end&&my===said&&!dead){end=true;then?.()}};voice.onended=go;voice.onerror=go;voice.src=file(f);voice.play().catch(()=>setTimeout(go,700))}
 const hush=()=>{said++;voice.pause();clip++;stopAt=0;film.pause()}
 // the line itself, out of the film
 function line(w){
  const my=++clip,from=Math.max(0,w.cue[0]-.12);said++;voice.pause()
  const go=()=>{if(dead||my!==clip)return;film.currentTime=from;stopAt=w.cue[1]+.12;film.play().catch(()=>{})}
  if(film.dataset.f!==w.film){film.dataset.f=w.film;film.src=file(w.film);film.onloadedmetadata=go;film.load()}else go()
 }
 film.ontimeupdate=()=>{if(stopAt&&film.currentTime>=stopAt){film.pause();stopAt=0}}
 film.onclick=()=>film.replay?.()

 function show(cls,...kids){page.className='iw-page '+cls;page.replaceChildren(...kids.filter(Boolean));root.scrollTop=0;page.scrollTop=0;(page.querySelector('.ip-main')||page.querySelector('button'))?.focus({preventScroll:true})}
 const tile=(w,cls)=>{const b=btn('ip-word '+cls,null,null),im=el('img');im.src=file(w.pic);im.alt='';b.append(im);return b}

 function home(){
  hush()
  const n=Object.keys(mine).length,rounds=Math.ceil(words.length/ROUND),grid=el('div','iw-grid')
  for(const w of words){
   const b=tile(w,mine[w.en]?'got':'');b.append(eng('b',null,w.en),el('span',null,w.he));b.onclick=()=>{grid.querySelector('.now')?.classList.remove('now');b.classList.add('now');speak(w.say)};grid.append(b)
  }
  const row=el('div','iw-rounds')
  for(let r=0;r<rounds;r++){
   const set=words.slice(r*ROUND,r*ROUND+ROUND),got=set.filter(w=>mine[w.en]).length
   const b=btn(got<set.length&&!row.querySelector('.ip-main')?'ip-main':'ip-soft','סיבוב '+(r+1),()=>round(r));b.append(el('small',null,got===set.length?'הושלם':got?got+' מתוך '+set.length:set.length+' מילים'));row.append(b)
  }
  show('iw-home',el('h2',null,'המילים של הפרק'),el('p','iw-lead',n===words.length?'אתם מכירים את כל '+n+' המילים!':'לחצו על מילה כדי לשמוע אותה, ואז בחרו סיבוב ותרגלו.'),row,grid,btn('ip-soft','להמשיך להצבעה',()=>leave()))
 }
 const leave=()=>{destroy();onDone?.()}

 function round(r){
  const set=words.slice(r*ROUND,r*ROUND+ROUND),half=Math.ceil(set.length/2),bad=new Set
  const steps=[...set.slice(0,half).map(w=>['meet',w]),...mix(set.slice(0,half)).map(w=>['hear',w]),...set.slice(half).map(w=>['meet',w]),...mix(set.slice(half)).map(w=>['hear',w]),...mix(set).map(w=>['line',w])]
  let at=0
  const next=()=>{at++;at<steps.length?step():end()}
  const miss=(kind,w)=>{if(!bad.has(w.en)){bad.add(w.en);steps.push([kind,w])}}
  function step(){
   if(dead)return
   hush();const [kind,w]=steps[at],bar=el('div','iw-bar'),fill=el('i');fill.style.width=at/steps.length*100+'%';bar.append(fill);bar.setAttribute('aria-hidden','true')
   ;({meet,hear,line:gap})[kind](w,bar)
  }
  function meet(w,bar){
   const b=tile(w,'iw-big');b.append(eng('b',null,w.en),el('span',null,w.he));b.onclick=()=>speak(w.say)
   show('iw-meet',bar,el('small',null,'מילה חדשה'),b,btn('ip-main','הבנתי, הלאה',next));speak(w.say)
  }
  // the options of an exercise; `good` fills in what the right answer adds before going on
  function options(kind,w,list,draw,good,again){
   const say=el('p','ip-say'),box=el('div','iw-options');say.setAttribute('role','status')
   for(const o of list){
    const b=draw(o);b.onclick=()=>{
     if(o!==w){b.disabled=true;b.classList.add('no');say.textContent='לא המילה הזאת. נסו שוב.';miss(kind,w);again();return}
     box.querySelectorAll('button').forEach(q=>q.disabled=true);b.classList.add('yes');say.textContent='נכון!';hush();good();speak(w.say,()=>setTimeout(()=>{if(!dead&&b.isConnected)next()},450))
    };box.append(b)
   }
   return[box,say]
  }
  const others=(w,n,ok=()=>true)=>{const near=mix(set.filter(o=>o!==w&&ok(o))),far=mix(words.filter(o=>!set.includes(o)&&ok(o)));return mix([w,...[...near.slice(0,2),...far,...near.slice(2)].slice(0,n-1)])}
  function hear(w,bar){
   const again=btn('ip-main iw-say','לשמוע שוב',()=>speak(w.say))
   const [list,say]=options('hear',w,others(w,4),o=>{const b=tile(o,'');b.append(el('span','iw-he',o.he));return b},()=>{again.replaceWith(eng('strong','iw-found',w.en))},()=>speak(w.say))
   show('iw-hear',bar,el('h2',null,'איזו מילה שמעתם?'),again,list,say);speak(w.say)
  }
  function gap(w,bar){
   const [before,after]=[w.cue[3].slice(0,w.i),w.cue[3].slice(w.i+w.form.length)],text=eng('p','iw-line'),hole=el('mark',null,'\u00a0'.repeat(9)),he=el('p','iw-help',w.cue[4]);he.hidden=true
   text.append(el('b',null,w.cue[2]==='Narrator'?'':w.cue[2]+': '),before,hole,after)
   const look=el('div','iw-look');look.append(film);film.replay=()=>line(w)
   const [list,say]=options('line',w,others(w,3,o=>!new RegExp('\\b'+o.en,'i').test(w.cue[3])),o=>{const b=btn('iw-text');b.append(eng('b',null,o.form.toLowerCase()));return b},()=>{hole.textContent=w.form;hole.className='on';he.hidden=false;hb.hidden=true},()=>line(w))
   const hb=btn('ip-soft','עזרה בעברית',()=>{he.hidden=false;hb.hidden=true}),row=el('div','ip-row');row.append(btn('ip-soft','לשמוע שוב',()=>line(w)),hb)
   show('iw-gap',bar,el('h2',null,'איזו מילה חסרה?'),look,text,he,list,say,row);line(w)
  }
  function end(){
   for(const w of set)if(!bad.has(w.en))mine[w.en]=1
   save();hush()
   const good=set.filter(w=>!bad.has(w.en)),rest=set.filter(w=>bad.has(w.en)),last=(r+1)*ROUND>=words.length,all=words.every(w=>mine[w.en])
   const list=el('div','iw-grid iw-few');for(const w of set){const b=tile(w,mine[w.en]?'got':'');b.append(eng('b',null,w.en),el('span',null,w.he));b.onclick=()=>speak(w.say);list.append(b)}
   show('iw-end',el('h2',null,all?'כל הכבוד! אתם מכירים את כל המילים של הפרק':rest.length?'סיימתם את הסיבוב!':'מושלם, בלי אף טעות!'),
    el('p','iw-lead',!good.length?'עכשיו אתם כבר מכירים אותן. נסו שוב, והפעם זה יהיה קל יותר.':rest.length?good.length+' מתוך '+set.length+' בלי טעות. את השאר כדאי לתרגל שוב.':set.length+' מתוך '+set.length+' מילים בלי טעות.'),list,
    all?btn('ip-main','להצבעה על הפרק הבא',leave):last?btn('ip-main','לכל המילים',home):btn('ip-main','לסיבוב הבא',()=>round(r+1)),
    rest.length?btn('ip-soft','לתרגל שוב את הסיבוב',()=>round(r)):null,all?btn('ip-soft','לכל המילים',home):last?btn('ip-soft','להמשיך להצבעה',leave):btn('ip-soft','לכל המילים',home))
  }
  step()
 }

 function destroy(){dead=true;hush();film.removeAttribute('src');film.load();root.remove()}
 // an iPhone lets sound start by itself only on elements that were played inside a click: this is that click
 for(const m of [voice,film]){m.play()?.catch(()=>{});m.pause()}
 const begin=()=>fetch(base+'story.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(s=>{
  if(dead)return
  words=s.items.filter(x=>x.prep).flatMap(x=>x.prep.words.map(w=>{
   for(const c of x.cues){const m=c[3].match(new RegExp('\\b'+w.en+'(s|es)?\\b','i'));if(m)return{...w,film:x.video,cue:c,i:m.index,form:m[0]}}
   return null})).filter(Boolean)
  home()
 }).catch(()=>{if(!dead)show('',el('h2',null,'המילים לא נטענו'),el('p',null,'בדקו את החיבור לאינטרנט ונסו שוב.'),btn('ip-main','לנסות שוב',begin))})
 begin()
 return{destroy}
}
return{open,known}
})()
