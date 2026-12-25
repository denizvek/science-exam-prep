// The player of an interactive episode: parts of the film, questions with a right answer, choices that split the story.
// IslandPlayer.open(box, {base:'episode/', mode:'help'|'film', id, intro, onIntro(), onEnd(), onClose()}) fills the element `box`.
// intro: a film shown once before the episode (the promo); onIntro() when it was seen to its end. id: whose place in the episode is kept.
// help : before every part a short preparation in Hebrew and three words with picture and voice; big captions; "again, slowly"; watch again before answering.
// film : the film as it is, it stops only for the questions and the choices.
// In both modes the Hebrew of a question waits behind a button: with both languages on the screen the children read only the Hebrew.
// The place in the episode is kept in the browser: whoever leaves can go on from there.
// story.json is written by cut5.py --player: {colors, items:[{type:'video',video,cues:[[from,to,who,en,he]],prep}, {type:'question'|'choice',en,he,say,options}]}
window.IslandPlayer=(()=>{
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
const NAMES={Noam:'נועם',Maya:'מאיה',Eitan:'איתן',Robo:'רובו',Narrator:''}
const ICON={play:'M7 4l13 8-13 8z',pause:'M7 4h4v16H7zM14 4h4v16h-4z',again:'M12 5V2L7 6.5 12 11V8a5.5 5.5 0 1 1-5.5 5.5H4A8 8 0 1 0 12 5z',voice:'M4 9v6h4l5 4V5L8 9zM16 8.5a4.5 4.5 0 0 1 0 7M18.5 6a8 8 0 0 1 0 12',shut:'M5 5l14 14M19 5L5 19',text:'M3 5h18v14H3zM6.5 14.5h7M15.5 14.5h2M6.5 11h3M11.5 11h6'}
const icon=k=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',ICON[k]);if('voice shut text'.includes(k))s.setAttribute('class','thin');s.append(p);return s}
const button=(cls,text,ic,fn)=>{const b=el('button',cls);b.type='button';if(ic&&ICON[ic])b.append(icon(ic));if(text)b.append(el('span',null,text));b.onclick=fn;return b}
const CAPS=[['both','אנגלית ועברית'],['en','רק אנגלית'],['off','בלי כתוביות']]

function open(box,{base='',mode='film',id='',intro='',onIntro,onEnd,onClose,close=true}={}){
 const help=mode==='help',file=f=>base+'media/'+f,voice=new Audio()
 let items=[],colors={},at=0,front=0,live=null,slow=null,dead=false,caps='both',said=0,turn=0
 try{caps=localStorage.getItem('isle.caps')||'both'}catch{}
 const KEY='isle.place.'+base+id,keep=p=>{try{p?localStorage.setItem(KEY,JSON.stringify(p)):localStorage.removeItem(KEY)}catch{}},kept=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}}
 const root=el('div','ip'+(help?' ip-help':''));root.dir='rtl'
 const stage=el('div','ip-stage'),vids=[0,1].map(()=>{const v=el('video');v.playsInline=true;v.preload='auto';stage.append(v);return v})
 const cap=el('div','ip-cap'),sheet=el('div','ip-sheet'),bar=el('div','ip-bar'),dots=el('ol','ip-dots')
 cap.setAttribute('aria-live','off');sheet.hidden=true
 const pp=button('ip-pp','', 'pause',()=>toggle()),again=button('ip-again','לא הבנתי, שוב לאט','again',()=>repeat()),cc=button('ip-cc','','text',()=>{caps=CAPS[(CAPS.findIndex(c=>c[0]===caps)+1)%3][0];try{localStorage.setItem('isle.caps',caps)}catch{};label();draw(true)})
 pp.setAttribute('aria-label','עצירה והמשך')
 const label=()=>{cc.querySelector('span').textContent=CAPS.find(c=>c[0]===caps)[1]}
 cc.append(el('span'));label()
 bar.append(pp,...(help?[again]:[]),cc,dots);stage.append(cap,sheet);root.append(stage,bar)
 if(close){const x=button('ip-x','','shut',()=>{destroy();onClose?.()});x.setAttribute('aria-label','לצאת מהסרט');root.append(x)}
 box.replaceChildren(root)

 const now=()=>vids[front],playing=()=>live&&!now().paused
 const load=(v,f)=>{if(v.dataset.f!==f||v.error){v.dataset.f=f;v.src=file(f);v.load()}} // a video that failed (network) is loaded anew
 function speak(f,then){const my=++said;let done=false;const end=()=>{if(!done&&my===said&&!dead){done=true;then?.()}};voice.onended=end;voice.onerror=end;voice.src=file(f);voice.play().catch(()=>setTimeout(end,900));return my}
 const hush=()=>{said++;voice.pause()}
 function progress(){const parts=items.map((x,i)=>[x,i]).filter(([x])=>x.type!=='question');dots.replaceChildren(...parts.map(([x,i])=>{const d=el('li',i<at?'done':i===at?'on':'');return d}));dots.setAttribute('aria-label','חלק '+(parts.filter(([,i])=>i<=at).length||1)+' מתוך '+parts.length)}

 // the next video waits in the hidden element and is shown when its first picture is there: no black gap. `turn`: a second click or a card in between wins
 // `from`: the second to start at. When the network is gone too long the same button goes on from the same second
 function show(part,then,from=0){
  const my=++turn,next=vids[1-front],old=now();live=null;cap.replaceChildren();load(next,part.video);next.playbackRate=1;next.currentTime=from
  const lost=()=>{if(dead||my!==turn)return;const t=next.currentTime||from;card([el('h2',null,'להמשיך?'),button('ip-main','לנגן','play',()=>show(part,then,t)),part.intro&&button('ip-soft','לעבור לפרק','',then)])}
  next.onended=()=>{if(slow){slow=null;next.playbackRate=1}live=null;cap.replaceChildren();paint();then()};next.onerror=()=>{if(live===part)lost()};old.onended=old.onerror=null
  const swap=()=>{if(dead||my!==turn)return;next.classList.add('on');old.classList.remove('on');old.pause();front=1-front;live=part;sheet.hidden=true;root.classList.add('ip-run');paint();ahead()}
  next.play().then(()=>next.requestVideoFrameCallback?next.requestVideoFrameCallback(swap):swap()).catch(lost)
 }
 function ahead(){if(live.intro)return load(vids[1-front],items[0].video);const n=items.slice(at+1).find(x=>x.type!=='question');if(n)load(vids[1-front],n.video||n.options[0].video)}
 function toggle(){if(!live)return;const v=now();v.paused?v.play():v.pause();paint()}
 const paint=()=>{const p=playing();pp.querySelector('path').setAttribute('d',ICON[live&&p?'pause':'play']);pp.disabled=again.disabled=!live}
 vids.forEach(v=>{v.onclick=toggle;v.onplay=v.onpause=paint;v.ontimeupdate=()=>draw()})

 // captions: the line that is spoken now, in the colour of its speaker
 let shown=null,sec=-1
 function draw(force){
  if(!live){shown=null;return}
  const t=now().currentTime,s=Math.floor(t)
  if(s!==sec&&!live.intro){sec=s;keep({at,b:live.b,t:s})}
  if(slow&&t>slow[1]+.15){slow=null;now().playbackRate=1;root.classList.remove('ip-slow')}
  const q=live.cues.find(c=>t>=c[0]&&t<c[1])||null
  if(q===shown&&!force)return
  shown=q;cap.replaceChildren()
  if(!q||caps==='off'&&!slow)return
  const en=el('p','ip-en'),who=el('b',null,q[2]==='Narrator'?'':q[2]+': ');who.style.color=colors[q[2]]||'#fff';en.dir='ltr';en.lang='en';en.append(who,q[3]);cap.append(en)
  if(caps!=='en'||slow)cap.append(el('p','ip-he',q[4]))
 }
 // back to the start of the last line, at 0.7 of the speed, then on as usual
 function repeat(){if(!live)return;const v=now(),t=v.currentTime,q=[...live.cues].reverse().find(c=>c[0]<=t+.05)||live.cues[0];if(!q)return;slow=q;v.playbackRate=.7;v.currentTime=Math.max(0,q[0]-.1);root.classList.add('ip-slow');v.play();draw(true)}

 function card(kids,cls=''){turn++;hush();live=null;now().pause();cap.replaceChildren();paint();sheet.className='ip-sheet '+cls;sheet.replaceChildren(...kids.filter(Boolean));sheet.hidden=false;root.classList.remove('ip-run');sheet.scrollTop=0;(sheet.querySelector('.ip-main')||sheet.querySelector('button'))?.focus({preventScroll:true})}

 function prepare(part){
  const p=part.prep,go=()=>{hush();show(part,()=>{at++;step()})}
  const n=items.filter((x,i)=>x.type==='video'&&i<=at).length,all=items.filter(x=>x.type==='video'&&x.prep).length
  const words=el('div','ip-words'),tiles=p.words.map(w=>{const b=el('button','ip-word'),im=el('img'),en=el('b',null,w.en),v=icon('voice');b.type='button';im.src=file(w.pic);im.alt='';en.lang='en';en.dir='ltr';b.append(im,en,el('span',null,w.he),v);b.onclick=()=>{light(b);speak(w.say)};words.append(b);return b})
  const light=b=>{tiles.forEach(x=>x.classList.toggle('now',x===b))}
  // read aloud once: the preparation, then the three words
  const chain=i=>{if(i<tiles.length){light(tiles[i]);speak(p.words[i].say,()=>setTimeout(()=>{if(!sheet.hidden&&sheet.contains(words))chain(i+1)},380))}else light(null)}
  card([el('small',null,`חלק ${n} מתוך ${all}`),el('p','ip-intro',p.he),words,button('ip-main','להתחיל לצפות','play',go)],'ip-prep')
  speak(p.say,()=>chain(0))
 }

 function ask(q){
  const choice=q.type==='choice',en=el('h2',null,q.en),he=el('p','ip-q',q.he),list=el('div','ip-options'),say=el('p','ip-say'),row=el('div','ip-row')
  en.lang='en';en.dir='ltr';say.setAttribute('role','status')
  // a choice has no wrong answer: with help its Hebrew is there at once
  let open=help&&choice
  const opts=q.options.map((o,i)=>{const b=el('button'),e=el('b',null,o.en),h=el('span',null,o.he);b.type='button';e.lang='en';e.dir='ltr';b.append(e,h);b.onclick=()=>pick(i,b);list.append(b);return b})
  const heb=()=>{he.hidden=!open;opts.forEach(b=>b.lastChild.hidden=!open);hb.hidden=open}
  const hb=button('ip-soft','עזרה בעברית',null,()=>{open=true;heb()})
  row.append(button('ip-soft','לשמוע שוב','voice',()=>speak(q.say)),hb)
  const before=items.slice(0,at).reverse().find(x=>x.type==='video')
  if(help&&before)row.append(button('ip-soft','לראות שוב','again',()=>{const last=before;show(last,()=>step())}))
  heb()
  function pick(i,b){
   if(!choice&&i!==q.right){b.classList.add('no');b.disabled=true;say.textContent=help?'כמעט. נסו שוב, או תראו את החלק עוד פעם.':'כמעט. נסו שוב.';return}
   opts.forEach(x=>{x.disabled=true;if(x!==b)x.classList.add('off')});b.classList.add('yes');row.hidden=true
   const o=q.options[i];if(choice)load(vids[1-front],o.video);else{say.textContent=q.answer;say.lang='en';say.dir='ltr'}
   const next=()=>{if(choice)show({video:o.video,cues:o.cues,b:i},()=>{at++;step()});else{at++;step()}}
   speak(choice?o.say:q.yes,next)
  }
  card([el('small',null,choice?'אתם מחליטים מה יקרה':'שאלה'),en,he,list,say,row],choice?'ip-ask ip-choice':'ip-ask');opts[0].focus({preventScroll:true})
  speak(q.say)
 }

 function step(){
  if(dead)return
  progress();const x=items[at];keep(x&&{at})
  if(!x){live=null;paint();onEnd?onEnd():card([el('h2',null,'סוף פרק 1'),button('ip-main','לצפות שוב','again',()=>{at=0;step()})]);return}
  if(x.type!=='video')return ask(x)
  help&&x.prep?prepare(x):show(x,()=>{at++;step()})
 }
 // the first screen: whoever left in the middle chooses between going on and the beginning
 function start(){
  const p=kept(),x=p&&items[p.at],o=x?.options?.[p.b],part=x?.type==='video'?x:o&&{video:o.video,cues:o.cues,b:p.b}
  if(!x||!(p.at||p.t>5))return step()
  card([el('h2',null,'להמשיך מאיפה שעצרתם?'),button('ip-main','להמשיך','play',()=>{at=p.at;progress();part&&p.t>3?show(part,()=>{at++;step()},p.t-1):step()}),button('ip-soft','מההתחלה','again',()=>step())])
 }
 function key(e){
  if(!root.isConnected)return destroy()
  if(e.key===' '&&live&&!e.target.closest('button')){e.preventDefault();toggle()}
  else if(live&&help&&(e.key==='r'||e.key==='R'))repeat()
 }
 function destroy(){dead=true;live=null;hush();vids.forEach(v=>{v.pause();v.removeAttribute('src');v.load()});removeEventListener('keydown',key);root.remove()}
 // an iPhone lets a video or a voice start by itself only after a play() inside a click on that same element: this is that click
 for(const m of [...vids,voice]){m.play()?.catch(()=>{});m.pause()}
 addEventListener('keydown',key)
 const begin=()=>fetch(base+'story.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(s=>{if(dead)return;items=s.items;colors=s.colors;if(!intro)load(vids[1],items[0].video);intro?show({video:intro,cues:[],intro:true},()=>{onIntro?.();start()}):start()}).catch(()=>{if(!dead)card([el('h2',null,'הפרק לא נטען'),el('p',null,'בדקו את החיבור לאינטרנט ונסו שוב.'),button('ip-main','לנסות שוב','again',begin)])})
 begin()
 return{destroy,get at(){return at},go(i){at=i;hush();now().pause();step()}}
}
return{open}
})()
