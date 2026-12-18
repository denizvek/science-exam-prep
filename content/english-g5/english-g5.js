/* ENGLISH_G5: grade-5 English test prep (worlds, like the grade-6 English course).
   Vocabulary: the class's four "New Words" lists (47 words, world "vocab") and the basic word list (pronouns, classroom words, people, things, feelings), sentence translation,
   fill-in from a word bank, typed spelling (the kids must be able to write the words) and original reading texts
   that can be listened to (speechSynthesis, en-US). All sentences and texts are original.
   Question ids 4000+ (duel_key course 'ה:english': mc questions without a passage and not typed). */
const ENGLISH_G5=(()=>{
  let s=20261213;const R=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
  const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const pickOther=(pool,not,n)=>sh(pool.filter(x=>!not.includes(x))).slice(0,n);
  const sayBtn=t=>`<span class="say" role="button" tabindex="0" data-say="${t}" aria-label="האזנה">🔊</span>`;
  /* [english, hebrew, lesson, sentence, its translation]. u1–u4: the class's "New Words" lists (the core of the test); v1–v3: basic words */
  const UNITS=[
   ["a lot of","הרבה","u1","I have a lot of friends.","יש לי הרבה חברים."],
   ["goal","שער (בכדורגל)","u1","Tom scores a goal!","תום מבקיע שער!"],
   ["kick","לבעוט","u1","Kick the ball to me!","תבעטו אליי את הכדור!"],
   ["song","שיר","u1","We sing a song in class.","אנחנו שרים שיר בכיתה."],
   ["also","גם","u1","I also have a cat.","יש לי גם חתול."],
   ["hobby","תחביב","u1","My hobby is reading.","התחביב שלי הוא קריאה."],
   ["piano","פסנתר","u1","My sister plays the piano.","אחותי מנגנת בפסנתר."],
   ["subject","מקצוע לימוד","u1","Math is my favorite subject.","מתמטיקה היא המקצוע האהוב עליי."],
   ["far","רחוק","u1","The beach is far from my house.","הים רחוק מהבית שלי."],
   ["Israel","ישראל","u1","We live in Israel.","אנחנו גרים בישראל."],
   ["play","לשחק / לנגן","u1","The kids play in the park.","הילדים משחקים בפארק."],
   ["age","גיל","u2","Dan and I are the same age.","דן ואני באותו גיל."],
   ["flat","דירה","u2","Our flat has three rooms.","בדירה שלנו יש שלושה חדרים."],
   ["like","כמו (וגם: לאהוב)","u2","She is tall like her mom.","היא גבוהה כמו אמא שלה."],
   ["soon","בקרוב","u2","See you soon!","נתראה בקרוב!"],
   ["bathroom","חדר אמבטיה","u2","The bathroom is next to my room.","חדר האמבטיה ליד החדר שלי."],
   ["guitar","גיטרה","u2","Ben plays the guitar.","בן מנגן בגיטרה."],
   ["same","אותו הדבר, אותו","u2","We are in the same class.","אנחנו באותה כיתה."],
   ["teach","ללמד","u2","Mom teaches me to cook.","אמא מלמדת אותי לבשל."],
   ["building","בניין","u2","The building is very tall.","הבניין גבוה מאוד."],
   ["her","שלה","u2","This is her bag.","זה התיק שלה."],
   ["sofa","ספה","u2","Dad sleeps on the sofa.","אבא ישן על הספה."],
   ["toilet","אסלה, שירותים","u2","Where is the toilet?","איפה השירותים?"],
   ["about","על (נושא)","u3","This book is about dogs.","הספר הזה הוא על כלבים."],
   ["every","כל","u3","I go to school every day.","אני הולך/ת לבית הספר כל יום."],
   ["special","מיוחד","u3","Today is a special day.","היום הוא יום מיוחד."],
   ["their","שלהם / שלהן","u3","Their house is big.","הבית שלהם גדול."],
   ["classroom","כיתה (החדר)","u3","Our classroom is on the second floor.","הכיתה שלנו בקומה השנייה."],
   ["forty","ארבעים","u3","Forty kids go on the trip.","ארבעים ילדים יוצאים לטיול."],
   ["student","תלמיד / תלמידה","u3","Dana is a good student.","דנה תלמידה טובה."],
   ["trip","טיול, מסע","u3","We go on a trip to the north.","אנחנו יוצאים לטיול לצפון."],
   ["dining room","חדר אוכל","u3","We eat in the dining room.","אנחנו אוכלים בחדר האוכל."],
   ["other","אחר","u3","Do you have other pencils?","יש לך עפרונות אחרים?"],
   ["study","ללמוד","u3","I study English at school.","אני לומד/ת אנגלית בבית הספר."],
   ["wait","לחכות","u3","Please wait for me!","בבקשה חכו לי!"],
   ["candy","ממתק","u4","Don't eat a lot of candy!","אל תאכלו הרבה ממתקים!"],
   ["everyone","כולם","u4","Everyone is happy today.","כולם שמחים היום."],
   ["July","יולי","u4","My birthday is in July.","יום ההולדת שלי ביולי."],
   ["sweet","מתוק","u4","The cake is very sweet.","העוגה מתוקה מאוד."],
   ["date","תאריך","u4","What is the date today?","מה התאריך היום?"],
   ["flour","קמח","u4","We need flour for the cake.","אנחנו צריכים קמח בשביל העוגה."],
   ["outside","בחוץ, החוצה","u4","The kids play outside.","הילדים משחקים בחוץ."],
   ["then","אז, אחר כך","u4","First I eat, then I play.","קודם אני אוכל/ת, אחר כך אני משחק/ת."],
   ["do","לעשות","u4","I do my homework every day.","אני עושה שיעורי בית כל יום."],
   ["give","לתת","u4","Give me the ball, please.","תנו לי את הכדור, בבקשה."],
   ["ready","מוכן","u4","Are you ready?","אתם מוכנים?"],
   ["throw","לזרוק","u4","Throw the ball to Dan.","זרקו את הכדור לדן."]
  ];
  const BASIC=[
   ["color","צבע","v1","Blue is my favorite color.","כחול הוא הצבע האהוב עליי."],
   ["ask","לשאול","v1","I ask my teacher a question.","אני שואל/ת את המורה שאלה."],
   ["alphabet","אלפבית","v1","The English alphabet has 26 letters.","באלפבית האנגלי יש 26 אותיות."],
   ["ruler","סרגל","v1","I draw a line with a ruler.","אני מותח/ת קו עם סרגל."],
   ["count","לספור","v1","We count from one to twenty.","אנחנו סופרים מאחת עד עשרים."],
   ["answer","תשובה / לענות","v1","She knows the answer.","היא יודעת את התשובה."],
   ["page","עמוד (בספר)","v1","Open your book to page 8.","פתחו את הספר בעמוד 8."],
   ["letter","אות (וגם מכתב)","v1","B is the second letter.","B היא האות השנייה."],
   ["question","שאלה","v1","Can I ask a question?","אפשר לשאול שאלה?"],
   ["sentence","משפט","v1","Write a sentence in your notebook.","כתבו משפט במחברת."],
   ["word","מילה","v1","Dog is a short word.","Dog היא מילה קצרה."],
   ["notebook","מחברת","v1","My notebook is on the table.","המחברת שלי על השולחן."],
   ["pencil","עיפרון","v1","I have a green pencil.","יש לי עיפרון ירוק."],
   ["school","בית ספר","v1","Our school is very big.","בית הספר שלנו גדול מאוד."],
   ["teacher","מורה","v1","The teacher is in the classroom.","המורה בכיתה."],
   ["book","ספר","v1","This book is funny.","הספר הזה מצחיק."],
   ["girl","ילדה","v2","The girl is ten years old.","הילדה בת עשר."],
   ["boy","ילד","v2","The boy has a red bag.","לילד יש תיק אדום."],
   ["woman","אישה","v2","The woman is a doctor.","האישה היא רופאה."],
   ["man","איש, גבר","v2","The man is tall.","האיש גבוה."],
   ["kids","ילדים","v2","The kids are in the garden.","הילדים בגינה."],
   ["grandmother","סבתא","v2","My grandmother makes good cakes.","סבתא שלי מכינה עוגות טובות."],
   ["grandfather","סבא","v2","My grandfather has a big car.","לסבא שלי יש מכונית גדולה."],
   ["brother","אח","v2","My brother is seven.","אחי בן שבע."],
   ["sister","אחות","v2","My sister is a baby.","אחותי תינוקת."],
   ["Mom","אמא","v2","Mom is at work.","אמא בעבודה."],
   ["Dad","אבא","v2","Dad is in the kitchen.","אבא במטבח."],
   ["friend","חבר / חברה","v2","Yoav is my best friend.","יואב הוא החבר הכי טוב שלי."],
   ["family","משפחה","v2","We are a big family.","אנחנו משפחה גדולה."],
   ["baby","תינוק / תינוקת","v2","The baby is hungry.","התינוק רעב."],
   ["car","מכונית","v3","Our car is white.","המכונית שלנו לבנה."],
   ["bird","ציפור","v3","The bird is in the tree.","הציפור על העץ."],
   ["dog","כלב","v3","The dog is black.","הכלב שחור."],
   ["cat","חתול","v3","The cat is on the sofa.","החתול על הספה."],
   ["house","בית","v3","My house has a garden.","לבית שלי יש גינה."],
   ["computer","מחשב","v3","The computer is new.","המחשב חדש."],
   ["sandwich","כריך, סנדוויץ'","v3","I eat a sandwich at school.","אני אוכל/ת כריך בבית הספר."],
   ["garden","גינה","v3","There are flowers in the garden.","יש פרחים בגינה."],
   ["funny","מצחיק","v3","My dad is very funny.","אבא שלי מצחיק מאוד."],
   ["cold","קר","v3","It is cold today.","קר היום."],
   ["hungry","רעב","v3","I am hungry.","אני רעב/ה."],
   ["wet","רטוב","v3","The dog is wet.","הכלב רטוב."],
   ["happy","שמח","v3","We are happy.","אנחנו שמחים."],
   ["sad","עצוב","v3","Why are you sad?","למה את/ה עצוב/ה?"],
   ["tired","עייף","v3","They are tired.","הם עייפים."],
   ["warm","חם, חמים","v3","The water is warm.","המים חמימים."],
   ["big","גדול","v3","The elephant is big.","הפיל גדול."],
   ["small","קטן","v3","The mouse is small.","העכבר קטן."]
  ];
  const WORDS=[...UNITS,...BASIC];
  const enList=l=>WORDS.filter(w=>w[2]===l).map(([en,he])=>`${sayBtn(en)} <b>${en}</b> – ${he}`);
  const ADJ=[["tall","גבוה"],["short","נמוך / קצר"],["fat","שמן"],["thin","רזה"],["young","צעיר"],["old","זקן / ישן"],["strong","חזק"],["kind","טוב לב, נחמד"],["smart","חכם"],["beautiful","יפה"],
    ["cute","חמוד"],["thirsty","צמא"],["angry","כועס"],["scared","מפוחד, מפחד"],["excited","נרגש"],["dirty","מלוכלך"],["clean","נקי"],["hot","חם"]];
  const PRON=[["I","אני"],["you","אתה / את"],["he","הוא"],["she","היא"],["it","זה / זאת (חפץ או חיה)"],["we","אנחנו"],["you","אתם / אתן"],["they","הם / הן"]];

  const WORLDS=[
  {id:"vocab",name:"New Words · מילים חדשות",tag:"עולם 1",art:"en5New",blurb:"47 המילים של New Words – ארבע רשימות",
   lessons:[
   {id:"e5u1",title:"New Words 1: a lot of – play",img:"en5New",pts:["לחצו על 🔊 כדי לשמוע איך אומרים כל מילה.",...enList("u1")],check:{q:"מה הפירוש של <b>hobby</b>?",o:["תחביב","מקצוע לימוד","שיר","שער"],a:0}},
   {id:"e5u2",title:"New Words 2: age – toilet",img:"en5New",pts:["לחצו על 🔊 כדי לשמוע איך אומרים כל מילה.",...enList("u2")],check:{q:"מה הפירוש של <b>building</b>?",o:["בניין","דירה","ספה","חדר אמבטיה"],a:0}},
   {id:"e5u3",title:"New Words 3: about – wait",img:"en5New",pts:["לחצו על 🔊 כדי לשמוע איך אומרים כל מילה.",...enList("u3")],check:{q:"מה הפירוש של <b>wait</b>?",o:["לחכות","ללמוד","טיול","מיוחד"],a:0}},
   {id:"e5u4",title:"New Words 4: candy – throw",img:"en5New",pts:["לחצו על 🔊 כדי לשמוע איך אומרים כל מילה.",...enList("u4"),"do – גם פועל עזר בשאלה: Do you like candy?"],check:{q:"מה הפירוש של <b>throw</b>?",o:["לזרוק","לתת","לבעוט","לעשות"],a:0}}
   ]},
  {id:"adjs",sheet:"fixed",name:"Describing sentences · משפטים עם מילות תיאור",tag:"עולם 2",art:"en5Tobe",blurb:"השלמה, בחירה, תרגום, סידור ותיקון של משפטים כמו I am happy. · 📝 דף עבודה",
   lessons:[]},
  {id:"basic",name:"Basic Words · מילים בסיסיות",tag:"עולם 3",art:"en5Words",blurb:"כיתה, משפחה, דברים, חיות ותחושות",
   lessons:[
   {id:"e5v1",title:"In the classroom – בכיתה",img:"en5Words",pts:["לחצו על 🔊 כדי לשמוע איך אומרים כל מילה.",...enList("v1")],check:{q:"מה הפירוש של <b>ruler</b>?",o:["סרגל","עיפרון","מחברת","שאלה"],a:0}},
   {id:"e5v2",title:"People and family – אנשים ומשפחה",img:"en5Words",pts:["לחצו על 🔊 כדי לשמוע איך אומרים כל מילה.",...enList("v2"),"שימו לב: Mom ו-Dad כותבים באות גדולה כשהם במקום שם."],check:{q:"מה הפירוש של <b>grandmother</b>?",o:["סבתא","סבא","אחות","אישה"],a:0}},
   {id:"e5v3",title:"Things, animals, feelings – דברים, חיות ותחושות",img:"en5Words",pts:["לחצו על 🔊 כדי לשמוע איך אומרים כל מילה.",...enList("v3")],check:{q:"מה הפירוש של <b>hungry</b>?",o:["רעב","עייף","רטוב","שמח"],a:0}}
   ]},
  {id:"grammar",name:"Pronouns · כינויי גוף",tag:"עולם 4",art:"en5Pron",blurb:"I, you, he, she, it, we, they · my, her, their",
   lessons:[
   {id:"e5g1",title:"Pronouns – כינויי גוף",img:"en5Pron",pts:[...PRON.map(([en,he])=>`${sayBtn(en)} <b>${en}</b> – ${he}`),"I תמיד באות גדולה, גם באמצע משפט.","you אחד לכולם: אתה, את, אתם ואתן."],
    check:{q:"מה הפירוש של <b>they</b>?",o:["הם / הן","אנחנו","היא","אתם / אתן"],a:0}},
   {id:"e5g2",title:"Who is it? – מחליפים שם בכינוי גוף",img:"en5Pron",pts:["ילדה אחת, אישה אחת: <b>she</b>","Maya, the girl, my grandmother → she","ילד אחד, איש אחד: <b>he</b>","Omer, Dad, my brother → he","חפץ אחד או חיה אחת: <b>it</b>","a house, the computer, the bird → it","אני ועוד מישהו: <b>we</b>","Mom and I, my friends and I → we","אתה/את ועוד מישהו: <b>you</b>","you and Dad, Ron and you → you","כמה אנשים, חיות או חפצים (בלי אני ובלי אתה): <b>they</b>","the kids, my mom and dad, dogs → they"],
    check:{q:"Which pronoun? <b>my friends and I</b>",o:["we","they","I","you"],a:0}},
   {id:"e5g4",title:"my, your, his, her, our, their – של מי?",img:"en5Pron",pts:["I → <b>my</b> (שלי)","you → <b>your</b> (שלך / שלכם)","he → <b>his</b> (שלו)","she → <b>her</b> (שלה)","it → <b>its</b> (שלו / שלה – לחפץ או לחיה)","we → <b>our</b> (שלנו)","they → <b>their</b> (שלהם / שלהן)","המילה באה לפני הדבר: <b>her</b> bag = התיק שלה","Mia and Ella have a cat. <b>Their</b> cat is white."],
    check:{q:"Dana has a guitar. ___ guitar is blue.",o:["Her","His","Their","My"],a:0}}
   ]},
  {id:"tobe",sheet:true,name:"To be · am / is / are",tag:"עולם 5",art:"en5Tobe",blurb:"חיובי ושלילי, צורות מקוצרות, שמות תואר, בניית משפטים ותיקון טעויות · 📝 דף עבודה",
   lessons:[
   {id:"e5g3",title:"to be – positive: am / is / are",img:"en5Tobe",pts:["I <b>am</b> → I'm","he / she / it <b>is</b> → he's, she's, it's","we / you / they <b>are</b> → we're, you're, they're","I am tired. – אני עייף/ה.","She is cold. – קר לה.","They are funny. – הם מצחיקים.","בעברית אין מילה כזו, אבל באנגלית חייבים:","I <b>am</b> hungry. = אני רעב/ה.","שלילה: I'm not · he isn't · they aren't"],
    check:{q:"We ___ wet.",o:["are","is","am","be"],a:0}},
   {id:"e5b2",title:"to be – negative: am not / isn't / aren't",img:"en5Tobe",pts:["כדי לכתוב משפט שלילה מוסיפים <b>not</b> אחרי am / is / are.","I am not = I'm not","שימו לב: amn't – אין צורה כזו!","He is not = He's not = He <b>isn't</b>","She is not = She's not = She <b>isn't</b>","It is not = It's not = It <b>isn't</b>","We are not = We're not = We <b>aren't</b>","You are not = You're not = You <b>aren't</b>","They are not = They're not = They <b>aren't</b>","We are not hungry. – אנחנו לא רעבים.","Bananas aren't blue. · Snow isn't hot."],
    check:{q:"The students ___ in their classroom. (לא)",o:["aren't","isn't","am not","not"],a:0}},
   {id:"e5b3",title:"Adjectives – שמות תואר",img:"en5Tobe",pts:["שם תואר מתאר איך מישהו או משהו: tall, happy, dirty …",...ADJ.map(([en,he])=>`${sayBtn(en)} <b>${en}</b> – ${he}`),"אחרי am / is / are: The dog <b>is</b> dirty.","לפני שם העצם: a <b>tall</b> boy · a <b>clean</b> room","שם תואר לא מקבל s: The girls are happy (לא happys)."],
    check:{q:"What is the opposite of <b>clean</b>?",o:["dirty","wet","cute","cold"],a:0}},
   {id:"e5b4",title:"Building sentences – בונים ומתקנים משפטים",img:"en5Tobe",pts:["סדר המילים: מי, אחר כך am / is / are, ובסוף איך או איפה.","<b>Who</b> + <b>am / is / are</b> + <b>how / where</b>","I + am + happy → I am happy.","The boys + are + strong → The boys are strong.","Mom and Dad + aren't + at home → Mom and Dad aren't at home.","משפט מתחיל באות גדולה ונגמר בנקודה.","מתקנים טעות: בודקים מי עושה, ובוחרים am / is / are שמתאים:","I is happy ✗ → I am happy ✓","The dogs am cute ✗ → The dogs are cute ✓","בעברית אין מילה כזו, אבל באנגלית חייבים am / is / are.","I am happy. = אני שמח/ה."],
    check:{q:"Put the words in order: <i>tall / He / is</i>",o:["He is tall.","Is he tall","He tall is.","Tall is he."],a:0}}
   ]},
  {id:"writing",name:"Sentences · משפטים ותרגום",tag:"עולם 6",art:"en5Sent",blurb:"אות, מילה, משפט ושאלה – ותרגום משפטים",
   lessons:[
   {id:"e5w1",title:"Letter, word, sentence, question",img:"en5Sent",pts:["<b>letter</b> – אות: A, b, W","<b>word</b> – מילה: cat, ask, ruler","<b>sentence</b> – משפט: The cat is small.","משפט מתחיל באות גדולה ונגמר בנקודה.","<b>question</b> – שאלה: Is the cat small?","שאלה נגמרת בסימן שאלה ?","a big dog – זה לא משפט (אין is)","The dog is big. – זה משפט."],
    check:{q:"Which one is a <b>question</b>?",o:["Are you hungry?","You are hungry.","a hungry boy","hungry"],a:0}},
   {id:"e5w2",title:"Translating sentences – תרגום משפטים",img:"en5Sent",pts:["מתרגמים את כל המשפט, לא מילה-מילה.","I am tired. = אני עייף/ה.","באנגלית חייבים am / is / are.","תואר בא לפני שם העצם:","a red car = מכונית אדומה","a big house = בית גדול","יש לי = I have · יש לו / לה = he / she has","I have a dog. = יש לי כלב.","It has pages. = יש לו עמודים."],
    check:{q:"מה הפירוש של <b>She has a small cat.</b>",o:["יש לה חתול קטן.","יש לו חתול קטן.","היא חתולה קטנה.","יש לה חתול גדול."],a:0}},
   ]},
  {id:"spell",name:"Spelling · כתיבה ואיות",tag:"עולם 7",art:"en5Spell",blurb:"שומעים או קוראים – וכותבים את המילה באנגלית",
   lessons:[
   {id:"e5w3",title:"Spelling – איך כותבים נכון",img:"en5Spell",pts:["מקשיבים למילה (🔊), אומרים אותה לאט, וכותבים אות אחרי אות.","מילים ארוכות מחולקות לחלקים:","bath + room = bathroom · class + room = classroom","every + one = everyone · out + side = outside","note + book = notebook · grand + mother = grandmother","hobby, a lot of, funny, letter – אותיות כפולות","building, guitar – ui · flour, about – ou","alphabet – ph נשמע כמו f","answer – את ה-w לא שומעים","hobby, candy, study, every, forty, ready, July – y בסוף","question – qu · school – sch · sweet – ee · soon – oo"],
    check:{q:"איך כותבים <b>מחברת</b>?",o:["notebook","notbook","noteboock","nootbook"],a:0}},
   {id:"e5w4",title:"Words to write – כל המילים להכתבה",img:"en5Spell",pts:["מאזינים 🔊, מסתירים את המילה, כותבים במחברת ובודקים.",...["u1","u2","u3","u4","v1","v2","v3"].map(l=>WORDS.filter(w=>w[2]===l).map(([en,he])=>`${sayBtn(en)} <b>${en}</b> (${he})`).join(" · "))],
    check:{q:"איך כותבים <b>בניין</b>?",o:["building","bilding","buildin","bulding"],a:0}}
   ]},
  {id:"reading",name:"Reading & Listening · קריאה והאזנה",tag:"עולם 8",art:"en5Read",blurb:"בלוג, מייל וסיפורים – קוראים, מאזינים ועונים",
   lessons:[
   {id:"e5r1",title:"How to read and listen",img:"en5Read",pts:["בעולם הזה הטקסט מופיע על המסך: קוראים, ואפשר גם ללחוץ 🔊 כדי לשמוע אותו (🐢 – לאט).","רוצים לתרגל האזנה בלי לראות את הטקסט? זה בעולם האחרון: 🎧 Listening.","קוראים את השאלה ומחפשים בטקסט מילה מהשאלה.","מילות שאלה:","<b>Who?</b> – מי","<b>What?</b> – מה","<b>Where?</b> – איפה","<b>How old?</b> – בן/בת כמה","<b>How many?</b> – כמה","<b>Why?</b> – למה (בטקסט מחפשים because או so)","מי כתב את המייל? השם שבסוף: Love, Yoav","מי כותב את הבלוג? מי שאומר: Hi! I'm …"],
    check:{q:"<b>Where</b> is the cat?",o:["איפה החתול?","מי החתול?","מה החתול?","כמה חתולים?"],a:0}},
   {id:"e5r3",title:"Fact File · Who could say it?",img:"en5Read",pts:["<b>Fact File</b> – כותבים פרטים מהטקסט: Name, Age, Birthday, Grade, Favorite subject.","מעתיקים את המילה בדיוק כמו בטקסט – גם באיות!","<b>Complete the sentence</b> – מוצאים בטקסט את המשפט וכותבים את המילה החסרה.","<b>Who could say this?</b> – הופכים את המשפט: I sleep in … → מי ישן ב…? מחפשים בטקסט.","both – שניהם · no one – אף אחד"],
    check:{q:"Text: <i>Dana lives with her mom.</i> Who could say \"I live with my mom.\"?",o:["Dana","no one","both","Dana's mom"],a:0}},
   {id:"e5r2",title:"True or False · Who is it?",img:"en5Read",pts:["True – נכון · False – לא נכון","בודקים כל פרט: מספר, שם, צבע.","Emma is ten. ≠ Emma is seven. → False","he / she / they בטקסט – על מי מדובר? מחפשים את השם במשפט הקודם.","Lily has a dog. It is funny. → it = the dog"],
    check:{q:"Text: <i>Gil is nine.</i> Sentence: <i>Gil is ten.</i>",o:["False","True"],a:0}}
   ]},
  {id:"texts",name:"Class Texts · טקסטים מהכיתה",tag:"עולם 9",art:"en5Read",practiceOnly:true,blurb:"שני טקסטים מספר הלימוד: המייל של קלרה ובתים מיוחדים – קוראים ועונים על שאלון",
   lessons:[]},
  {id:"listen",name:"Listening · האזנה 🎧",tag:"עולם 10",art:"en5Listen",blurb:"האפליקציה משמיעה סיפור – ואחר כך עונים על שאלות",practiceOnly:true,
   lessons:[]}
  ];

  /* a word lesson leads to the cards of its own words (card index = place in UNITS / BASIC) */
  WORLDS.forEach(w=>w.lessons.forEach(l=>{const m=l.id.match(/^e5([uv]\d)$/);if(!m)return;const list=m[1][0]==="u"?UNITS:BASIC;
    l.cardIdx=list.map((x,i)=>x[2]===m[1]?i:-1).filter(i=>i>=0)}));
  /* ---------- original reading texts ---------- */
  const PASSAGES={
   blog:{t:"Noa's Blog",ltr:true,lines:["Hi! I'm Noa. I'm eleven years old.","I live in Haifa, in Israel.","I have two brothers. They are very funny.","Ido is eight and Gil is five.","We have a dog. His name is Max. He is big and black.","My favorite subject at school is English.","My hobby is music. I play the guitar, and I know a lot of songs.","Ido's hobby is football. He scores a goal in every game!","On Fridays I visit my grandmother. She makes great sandwiches!"]},
   street:{t:"Email: Our New Flat",ltr:true,lines:["To: Grandpa","Subject: Our new flat","Hi Grandpa,","How are you? We are in our new flat now.","It's on the fifth floor of a big building.","It's small, but it has a nice bathroom and a sunny dining room.","There are a lot of kids in the building.","Lily is ten, my age. She has a big brown dog. It's very funny.","Sam is nine. He plays the piano every day, and we can hear him!","The twins, Mia and Ella, are seven. They have a white cat.","It sleeps on their sofa all day.","Mr. Cohen lives next to us. He teaches English at my school!","Come and visit us soon,","Love, Yoav"]},
   trip:{t:"The Class Trip",ltr:true,lines:["Today is a special day. Our class is going on a trip!","There are forty students in our class.","Every student has a bag with a sandwich and water.","We wait for the bus outside the school.","Our teacher, Mr. Dan, asks, \"Is everyone ready?\"","\"Yes!\" we say.","The trip is to a big museum. It is about animals.","We study about birds, fish and other animals.","At twelve o'clock we eat in the museum's dining room.","Then we go back to our classroom. We are tired, but happy."]},
   cookies:{t:"Grandma's Cookies",ltr:true,lines:["It is July. It's very hot outside, so we stay at Grandma's house.","\"Let's make cookies!\" says Grandma. \"Are you ready?\"","First, we need flour, sugar and eggs.","My brother gives Grandma the flour.","Then I put in a lot of chocolate candy.","Grandma likes sweet things, like me!","Now the cookies are ready. Everyone eats them.","Oops! My brother throws a cookie to the dog.","\"Don't do that!\" says Grandma. But the dog is very happy!"]},
   classroom:{t:"A Day in Class",ltr:true,lines:["It is Monday morning. The kids are in class.","The teacher, Ms. Levi, says, \"Open your notebooks to page 10.\"","\"Today we write the English alphabet.\"","Omer has a pencil, but he doesn't have a ruler.","Dana gives him her ruler.","Then Ms. Levi asks a question:","\"How many letters are there in the alphabet?\"","The kids count the letters.","Dana knows the answer. \"Twenty-six!\"","\"Very good, Dana!\" says Ms. Levi. Dana is happy."]},
   garden:{t:"At Grandpa's House",ltr:true,lines:["It is Saturday. Ron and his sister Tamar are at their grandparents' house.","Grandpa is in the garden. \"Come and help me!\" he says.","The kids help Grandpa. They give water to the flowers.","Oh no! Tamar is wet!","Now it is cold and windy.","Grandma calls, \"Come in, kids! Are you hungry?\"","\"Yes, we are!\" says Ron.","Grandma has sandwiches and warm tea for everyone.","After lunch, Grandpa is tired. He sleeps on the sofa.","The cat sleeps there too."]},
   photo:{t:"My Family Photo",ltr:true,lines:["This is a photo of my family.","This is my dad. He is tall. He is a doctor.","This is my mom. She is a teacher. She is happy in the photo.","The girl with the yellow hat is my sister, Shira. She is six.","The baby is my brother, Yuval. He is one year old.","He is hungry, so he is crying!","And this is me, Adam. I'm ten. I have a ruler in my hand. Why? I don't know!","Grandma and Grandpa aren't in the photo. They live in Eilat."]},
   penpal:{t:"Email: A New Pen Pal",ltr:true,lines:["Hi,","My name is Marco. I live in Italy.","I'm happy to have a new friend from Israel!","I'm eleven years old. My birthday is July 3.","I'm in grade 5. There are twenty-five students in my class.","My teacher is kind and funny.","We study a lot of subjects, like math, Italian, English and art.","My favorite subject is art. I like to draw and play the guitar.","I have a brother. His name is Luca. He is six.","Please write to me soon. Tell me about your family and your hobbies.","From,","Marco"]},
   homes:{t:"Two Special Homes",ltr:true,lines:["Tali is eleven. She lives on a farm with her mom, her dad and her grandmother.","The house is old and small, but the garden is very big.","There are cows, a horse and a lot of chickens.","Tali sleeps in a room with her little sister.","Every morning she gives food to the chickens. Then she goes to school by bus.","Her school is far from the farm.","Noam is ten. He lives in a flat on the twentieth floor of a tall building.","He lives with his dad and his brother.","Noam has his own room. From his window he can see the sea!","There isn't a garden, but there is a big park next to the building.","Noam's school is near. He walks there every day."]},
   l_friend:{t:"My New Friend",ltr:true,listen:true,lines:["Hello! My name is Itay. I'm ten years old.","I have a new friend at school. His name is Omri.","Omri is from Eilat. He is very tall and funny.","We sit together in the classroom.","Omri's favorite subject is math. My favorite subject is English.","After school we play football outside.","Omri can kick the ball very far!","On Saturday he comes to my house. We play the guitar and sing songs."]},
   l_zoo:{t:"At the Zoo",ltr:true,listen:true,lines:["Today is Friday. Shira and her family are at the zoo.","First they see the elephants. They are very big!","Then they see the monkeys. The monkeys are funny. They throw bananas!","Shira's little brother, Eli, is scared of the lions.","At one o'clock they are hungry. They eat sandwiches under a tree.","Shira's favorite animal is the giraffe. It is tall and beautiful.","At four o'clock they go home. Everyone is tired, but happy."]},
   l_party:{t:"Maya's Birthday",ltr:true,listen:true,lines:["Hi! I'm Maya. Today is my birthday. I'm eleven!","My party is in the garden, at five o'clock.","Twenty kids from my class come to the party.","Mom makes a big chocolate cake. It is very sweet.","My best friend, Noga, gives me a book about horses.","Grandpa gives me a new guitar!","We play games and dance to songs.","At eight o'clock everyone goes home. I'm tired, but very happy."]},
   l_rain:{t:"A Rainy Day",ltr:true,listen:true,lines:["It is Sunday. It is cold and rainy outside.","Gal and her brother Dan can't play in the park.","\"I'm bored,\" says Dan.","\"Let's make a house for the cat!\" says Gal.","They take a big box, paper and colors.","Gal draws a window and a door. Dan paints the box blue.","Then the cat goes into the box and sleeps.","\"She likes her new house!\" says Dan."]},
   l_library:{t:"The School Library",ltr:true,listen:true,lines:["My name is Ron. I'm in grade 5.","Every Tuesday our class goes to the school library.","The library is big and quiet.","There are a lot of books in English and in Hebrew.","Ms. Tal works in the library. She helps us find books.","I like books about the sea. My friend Lior likes books about football.","We can take two books home.","We give them back after two weeks."]},
   l_pizza:{t:"Pizza Night",ltr:true,listen:true,lines:["On Thursday it is pizza night at our house.","Dad makes the pizza with flour, water and salt.","I put tomatoes and cheese on it.","My sister doesn't like tomatoes, so her pizza has only cheese.","We wait for the pizza. It is in the oven for fifteen minutes.","Then we eat in the dining room. It's great!"]},
   /* owner's request (Dec 2026): two texts from the class book, as given by the owner; the questions are our own */
   clara:{t:"New Message from Clara",ltr:true,gloss:[["France","צרפת"],["French","צרפתית"]],lines:["Hi,","I'm Clara. I live in France. I'm happy to meet a new friend from Israel.","I'm 10 years old. My birthday is February 6.","I'm in grade 5. I like my school. My teacher is nice.","There are thirty students in my class.","We go to school five days a week. Wednesdays are short days.","We study a lot of subjects like math, French, English and sport.","My favorite subject is math.","I like to swim and read books.","Please write to me soon. Tell me about your school and your hobbies.","From,","Clara"]},
   shomes:{t:"Special Homes",ltr:true,gloss:[["move","לנוע"],["caravan","קראוון"],["shower","מקלחת"]],lines:["Brenda is 10 years old. She lives on a boat with her mother, father and sister.","The boat is old. It can't move.","There is a big living room, a kitchen, one bathroom and one small bedroom.","Brenda and her sister sleep on the sofas in the living room.","They do their homework in the kitchen.","Their mom and dad sleep in the bedroom.","In summer, everyone sleeps outside.","Mike is 11 years old. For 10 months every year, he lives in a flat with his mother and father.","Then, every July and August, they go on a trip in their caravan.","There are two rooms in the caravan – a bedroom and a kitchen.","Mike's mom and dad sleep in the bedroom.","They make food, eat and watch TV in the kitchen.","There's also a special sofa in the kitchen. Mike sleeps on it.","There is also a bathroom with a special toilet.","Where is the shower? It's outside."]},
   kiwi:{t:"Ben's Bird",ltr:true,lines:["Ben has a small bird. Its name is Kiwi.","Kiwi is green and yellow.","Every morning, Ben gives Kiwi water and food.","Kiwi can say three words: \"Hello\", \"Ben\" and \"pizza\"!","Ben's friends think Kiwi is very funny.","One day, Kiwi is not in the house. Ben is sad.","He looks in the garden. Kiwi is in a tree!","Now Ben is happy again."]}
  };

  let id=4000;const QB=[],QB2=[];
  const mc=(w,les,q,o,e,extra)=>({id:id++,w,q,o,e,img:null,tf:false,a:0,les,ctx:null,...extra});
  const tf=(ctx,les,q,isTrue,e)=>({id:id++,w:"reading",q,o:["True – נכון","False – לא נכון"],e,img:null,tf:true,a:isTrue?0:1,les,ctx});
  const rd=(ctx,les,q,o,e)=>({id:id++,w:"reading",q,o,e,img:null,tf:false,a:0,les,ctx});

  /* worlds 1–2: every word once (meaning or the English word, alternating), plus riddles */
  const wordQ=(list,w)=>list.forEach(([en,he,l],k)=>{const same=list.filter(x=>x[2]===l&&x[0]!==en);
    if(k%2===0)QB.push(mc(w,"e5"+l,`מה הפירוש של <b>${en}</b>? ${sayBtn(en)}`,[he,...pickOther(same.map(x=>x[1]),[he],3)],`${en} = ${he}`));
    else QB.push(mc(w,"e5"+l,`איך אומרים באנגלית: <b>${he}</b>?`,[en,...pickOther(same.map(x=>x[0]),[en],3)],`${he} = ${en}`))});
  wordQ(UNITS,"vocab");wordQ(BASIC,"basic");
  const riddle=(w,list)=>list.forEach(([q,r,o,l])=>QB.push(mc(w,"e5"+l,`<b>${q}</b> ${sayBtn(q)}<br>Which word?`,[r,...o],`${q} → ${r}`)));
  riddle("vocab",[["You play it. It has black and white keys.","piano",["guitar","sofa","goal"],"u1"],["Math, English, art …","subject",["hobby","song","goal"],"u1"],
   ["You wash your hands in this room.","bathroom",["dining room","classroom","building"],"u2"],["You sit on it in the living room.","sofa",["toilet","flat","guitar"],"u2"],
   ["You eat in this room.","dining room",["bathroom","classroom","building"],"u3"],["40","forty",["fourteen","four","fourty"],"u3"],
   ["You need it to make a cake.","flour",["candy","date","July"],"u4"],["Candy is …","sweet",["ready","special","far"],"u4"],
   ["Dana is 10. Omer is 10. They are the same …","age",["date","subject","flat"],"u2"],["Not inside – …","outside",["about","then","every"],"u4"]]);
  riddle("basic",[["It has pages.","a notebook",["a sandwich","a bird","a dog"],"v1"],["You draw a straight line with it.","a ruler",["a sandwich","a computer","a cat"],"v1"],
   ["It can fly.","a bird",["a dog","a car","a house"],"v3"],["She is Mom's mother.","grandmother",["sister","girl","baby"],"v2"],
   ["You want to eat. You are …","hungry",["wet","cold","funny"],"v3"],["You want to sleep. You are …","tired",["hungry","happy","wet"],"v3"]]);
  /* in a sentence: choose the new word that fits */
  [["My favorite ___ is English.","subject",["hobby","song","goal"]],["I have ___ friends in my class.","a lot of",["about","every","far"]],["Please ___ for me outside.","wait",["throw","teach","kick"]],
   ["The kids go on a ___ to the beach.","trip",["date","flat","goal"]],["Tom and I are in the ___ class.","same",["other","special","far"]],["Mia and Ella love ___ cat.","their",["her","about","every"]],
   ["Can you ___ me the ball?","give",["wait","study","teach"]],["The cake is ready! ___ eats it.","Everyone",["Every","Other","About"]],["Ms. Levi ___ English at our school.","teaches",["kicks","throws","waits"]],
   ["I live in a ___ in a big building.","flat",["sofa","toilet","goal"]]
  ].forEach(([q,r,o])=>QB.push(mc("vocab","e5u"+(["subject","a lot of"].includes(r)?1:["same","teaches","flat"].includes(r)?2:["wait","trip","their"].includes(r)?3:4),`Choose the right word: <b>${q}</b>`,[r,...o],q.replace("___",r))));

  /* world 3: pronouns */
  PRON.forEach(([en,he],k)=>{if(k===6)return;QB.push(mc("grammar","e5g1",`מה הפירוש של <b>${en}</b>?`,[he,...pickOther(PRON.map(p=>p[1]),[he,"אתה / את","אתם / אתן"],3)],`${en} = ${he}`))});
  QB.push(mc("grammar","e5g1","איך אומרים באנגלית: <b>אנחנו</b>?",["we","they","you","he"],"אנחנו = we"));
  QB.push(mc("grammar","e5g1","איך אומרים באנגלית: <b>אתם</b>?",["you","they","we","he"],"אתם / אתן = you"));
  QB.push(mc("grammar","e5g1","Which one is always written with a capital letter?",["I","you","she","they"],"I – תמיד באות גדולה"));
  const WHO=[["Maya","she"],["a house","it"],["Omer and I","we"],["Yoni","he"],["my mom and dad","they"],["you and Noa","you"],["the girl","she"],["Dad","he"],["the computer","it"],
    ["my friends","they"],["Mom and I","we"],["you and Grandpa","you"],["my grandmother","she"],["the kids","they"],["the piano","it"],["a building","it"],
    ["Gal and I","we"],["my brother","he"],["the woman","she"],["forty students","they"],["the guitar","it"],["Ron and you","you"],["my grandfather","he"]];
  WHO.forEach(([x,p])=>QB.push(mc("grammar","e5g2",`Which pronoun? <b>${x}</b>`,[p,...pickOther(["he","she","it","we","you","they"],[p],3)],`${x} → ${p}`)));
  [["I ___ tired.","am"],["She ___ cold.","is"],["They ___ funny.","are"],["We ___ ready.","are"],["He ___ happy.","is"],["It ___ sweet.","is"],["You ___ my friend.","are"],
   ["The kids ___ outside.","are"],["My sister ___ six.","is"],["Mom and I ___ at home.","are"],["The building ___ tall.","is"],["I ___ ten years old.","am"]
  ].forEach(([q,r])=>QB.push(mc("grammar","e5g3",q,[r,...["am","is","are","be"].filter(x=>x!==r)],q.replace("___",r))));
  [["<b>I'm</b> = ?","I am",["I is","I are","I have"]],["<b>They're</b> = ?","They are",["They is","They am","They have"]],["<b>She's</b> = ?","She is",["She are","She am","Her is"]],
   ["They ___ hungry. (לא)","aren't",["isn't","am not","not"]],["He ___ cold. (לא)","isn't",["aren't","am not","not is"]],["I ___ sad. (לא)","am not",["isn't","aren't","not"]],
   ["<b>Maya</b> is happy. → ___ is happy.","She",["He","It","They"]],["<b>The bird</b> is small. → ___ is small.","It",["She","He","They"]],["<b>Ron and I</b> are tired. → ___ are tired.","We",["They","You","He"]],
   ["<b>My parents</b> are funny. → ___ are funny.","They",["We","He","It"]]
  ].forEach(([q,r,o])=>QB.push(mc("grammar","e5g3",q,[r,...o],q.replace("___",r).replace(/<\/?b>/g,""))));
  [["Dana has a bag. It is ___ bag.","her",["his","their","my"]],["Ron has a dog. ___ dog is black.","His",["Her","Their","Our"]],["Mia and Ella have a cat. ___ cat is white.","Their",["Her","His","Our"]],
   ["We have a new flat. ___ flat is small.","Our",["Their","My","His"]],["I have a guitar. ___ guitar is blue.","My",["Your","Her","Our"]],["מה הפירוש של <b>her</b> (her bag)?","שלה",["שלו","שלהם","שלי"]],
   ["מה הפירוש של <b>their</b>?","שלהם / שלהן",["שלה","שלנו","שם"]],["איך אומרים באנגלית: <b>הספה שלהם</b>?","their sofa",["her sofa","sofa their","they sofa"]]
  ].forEach(([q,r,o])=>QB.push(mc("grammar","e5g4",q,[r,...o],q.includes("___")?q.replace("___",r):r)));

  /* world 4: to be (positive, negative, short forms) + adjectives, worksheet style. Typed sentences accept long and short forms */
  const variants=s=>{let set=new Set([s]);const rules=[[/\bI am not\b/g,"I'm not"],[/\bI am\b/g,"I'm"],[/\b(He|She|It|he|she|it) is not\b/g,"$1 isn't"],[/\b(He|She|It|he|she|it) is not\b/g,"$1's not"],
    [/\b(We|You|They|we|you|they) are not\b/g,"$1 aren't"],[/\b(We|You|They|we|you|they) are not\b/g,"$1're not"],[/\b(He|She|It) is\b/g,"$1's"],[/\b(We|You|They) are\b/g,"$1're"],[/\bis not\b/g,"isn't"],[/\bare not\b/g,"aren't"]];
    for(const [re,to] of rules)for(const x of [...set]){const y=x.replace(re,to);if(y!==x)set.add(y)}return [...set].join("|")};
  QB.forEach(q=>{if(q.les==="e5g3")q.w="tobe"});
  [["My mother ___ kind.","is"],["The puppies ___ cute.","are"],["I ___ excited.","am"],["Tom and Dan ___ strong.","are"],["It ___ hot today.","is"],["You ___ smart.","are"]
  ].forEach(([q,r])=>QB.push(mc("tobe","e5g3",q,[r,...["am","is","are","be"].filter(x=>x!==r)],q.replace("___",r))));
  /* negative */
  [["<b>He is not</b> = ?","He isn't",["He aren't","He amn't","He not"]],["<b>I am not</b> = ?","I'm not",["I amn't","I isn't","I aren't"]],["<b>They are not</b> = ?","They aren't",["They isn't","They amn't","They not"]],
   ["<b>It is not</b> = ?","It isn't",["It aren't","It amn't","Its not"]]
  ].forEach(([q,r,o])=>QB.push(mc("tobe","e5b2",q,[r,...o],r)));
  [["The kids ___ in the garden. (לא)","aren't",["isn't","am not"]],["I ___ at home. (לא)","am not",["aren't","isn't"]],["Gali ___ in the park. (לא)","isn't",["aren't","am not"]],
   ["You and your brother ___ late. (לא)","aren't",["isn't","am not"]],["The books ___ on the sofa. (לא)","aren't",["isn't","am not"]]
  ].forEach(([q,r,o])=>QB.push(mc("tobe","e5b2",q,[r,...o],q.replace("___",r).replace(" (לא)",""))));
  [["Fish ___ birds.","aren't"],["Snow ___ hot.","isn't"],["I'm ten years old. I ___ a teacher.","am not"],["Elephants ___ small.","aren't"],["Haifa ___ in France.","isn't"]
  ].forEach(([q,r])=>QB.push(mc("tobe","e5b2",`Complete with <b>am not / isn't / aren't</b>:<br>${q}`,[r,...["am not","isn't","aren't"].filter(x=>x!==r)],q.replace("___",r))));
  [["We are not hungry.","אנחנו לא רעבים.",["אנחנו רעבים.","הם לא רעבים.","אנחנו לא עייפים."]],["She isn't my teacher.","היא לא המורה שלי.",["היא המורה שלי.","הוא לא המורה שלי.","היא לא החברה שלי."]],
   ["They aren't scared.","הם לא מפחדים.",["הם מפחדים.","אנחנו לא מפחדים.","הם לא כועסים."]],["I'm not at school.","אני לא בבית הספר.",["אני בבית הספר.","אני לא בבית.","הוא לא בבית הספר."]]
  ].forEach(([q,r,o])=>QB.push(mc("tobe","e5b2",`מה הפירוש של המשפט: <b>${q}</b> ${sayBtn(q)}`,[r,...o],`${q} = ${r}`)));
  /* adjectives */
  ADJ.slice(0,14).forEach(([en,he],k)=>{const oth=ADJ.filter(x=>x[0]!==en);
    if(k%2===0)QB.push(mc("tobe","e5b3",`מה הפירוש של <b>${en}</b>? ${sayBtn(en)}`,[he,...pickOther(oth.map(x=>x[1]),[he],3)],`${en} = ${he}`));
    else QB.push(mc("tobe","e5b3",`איך אומרים באנגלית: <b>${he}</b>?`,[en,...pickOther(oth.map(x=>x[0]),[en],3)],`${he} = ${en}`))});
  [["tall","short",["old","fat","kind"]],["clean","dirty",["wet","cold","cute"]],["young","old",["tall","thin","smart"]],["happy","sad",["angry","hungry","excited"]]
  ].forEach(([a,r,o])=>QB.push(mc("tobe","e5b3",`What is the opposite of <b>${a}</b>?`,[r,...o],`${a} ↔ ${r}`)));
  QB.push(mc("tobe","e5b3","Which sentence is correct?",["The girls are happy.","The girls are happys.","The girls is happy.","The girls happy are."],"שם תואר לא מקבל s: happy"));
  /* building and fixing sentences (typed) */
  [["happy / I / am","I am happy."],["is / Dana / thirsty","Dana is thirsty."],["are / The boys / strong","The boys are strong."],["isn't / The dog / dirty","The dog is not dirty."],
   ["aren't / at home / Mom and Dad","Mom and Dad are not at home."],["am not / I / scared","I am not scared."]
  ].forEach(([w,r])=>QB.push(mc("tobe","e5b4",`סדרו את המילים למשפט וכתבו אותו:<br><b>${w}</b>`,[variants(r),"x"],r,{typed:"text"})));
  [["Which sentence is correct?","She is tall.",["She are tall.","She am tall.","She tall is."]],["Which sentence is correct?","We aren't hungry.",["We isn't hungry.","We amn't hungry.","We not hungry."]],
   ["Which sentence is correct?","My friends are kind.",["My friends is kind.","My friends am kind.","My friends kinds are."]]
  ].forEach(([q,r,o])=>QB.push(mc("tobe","e5b4",q,[r,...o],r)));
  [["I is happy.","I am happy."],["They is tired.","They are tired."],["He am smart.","He is smart."],["The dogs am cute.","The dogs are cute."]
  ].forEach(([w,r])=>QB.push(mc("tobe","e5b4",`יש טעות אחת במשפט. כתבו אותו נכון:<br><b>${w}</b>`,[variants(r),"x"],r,{typed:"text"})));
  [["אני שמח/ה.","I am happy."],["היא יפה.","She is beautiful."],["הוא גבוה.","He is tall."],["אנחנו עייפים.","We are tired."],["הם חכמים.","They are smart.|They are clever."],
   ["הכלב קטן.","The dog is small."],["הילדות שמחות.","The girls are happy."],["אני לא רעב/ה.","I am not hungry."]
  ].forEach(([he,r])=>QB.push(mc("tobe","e5b4",`תרגמו לאנגלית וכתבו: <b>${he}</b>`,[r.split("|").map(variants).join("|"),"x"],r.split("|")[0],{typed:"text"})));
  [["Noa is my sister. She / ten years old.","She is ten years old."],["The kids are at school. They / in the classroom.","They are in the classroom."],["I am Yoav. I / from Israel.","I am from Israel."]
  ].forEach(([q,r])=>QB.push(mc("tobe","e5b4",`כתבו את המשפט השני בצורה מקוצרת (I'm, he's, they're…):<br><b>${q}</b>`,[variants(r),"x"],variants(r).split("|").find(x=>/'/.test(x))||r,{typed:"text"})));

  /* world 5: letter / word / sentence / question, then translation both ways */
  [["Which one is a <b>letter</b>?","W",["10","cat","?"]],["Which one is a <b>word</b>?","ruler",["rlr","abc","b"]],["Which one is NOT a <b>word</b>?","xbk",["ask","count","color"]],
   ["Which one is a <b>sentence</b>?","He is a boy.",["a boy","boy","he boy"]],["Which one is NOT a <b>sentence</b>?","a big dog",["The dog is big.","I am happy.","We are wet."]],
   ["Which one is a <b>question</b>?","Is it cold today?",["It is cold today.","a cold day","cold"]],["Which sentence is written correctly?","I live in Israel.",["i live in Israel.","I live in israel.","i live in israel"]],
   ["Which one is written correctly?","Is Dad at home?",["is Dad at home?","Is Dad at home.","Is dad at home"]]
  ].forEach(([q,r,o])=>QB.push(mc("writing","e5w1",q,[r,...o],`${r}`)));
  const SENT=[...UNITS.filter((w,k)=>k%2===0),...BASIC.filter((w,k)=>k%6===0)];
  SENT.forEach(([en,he,l,se,sh_],k)=>{const others=WORDS.filter(w=>w[3]!==se);
    if(k%2===0)QB.push(mc("writing","e5w2",`מה הפירוש של המשפט: <b>${se}</b> ${sayBtn(se)}`,[sh_,...pickOther(others.map(w=>w[4]),[sh_],3)],`${se} = ${sh_}`));
    else QB.push(mc("writing","e5w2",`איך אומרים באנגלית: <b>${sh_}</b>`,[se,...pickOther(others.map(w=>w[3]),[se],3)],`${sh_} = ${se}`))});
  [["אני רעב/ה.","I am hungry.",["I hungry.","I is hungry.","I am happy."]],["הם עייפים.","They are tired.",["They tired.","They is tired.","We are tired."]],
   ["מכונית אדומה","a red car",["a car red","red a car","a red cat"]],["יש לה גיטרה חדשה.","She has a new guitar.",["She have a new guitar.","She has a guitar new.","He has a new guitar."]],
   ["אנחנו לא מוכנים.","We aren't ready.",["We isn't ready.","We not ready.","We are ready."]],["יש לי אח ואחות.","I have a brother and a sister.",["I has a brother and a sister.","I have a brother and a mother.","I am a brother and a sister."]]
  ].forEach(([he,r,o])=>QB.push(mc("writing","e5w2",`איך אומרים באנגלית: <b>${he}</b>`,[r,...o],`${he} = ${r}`)));

  /* world 6: spelling, typed. All New Words, the basic classroom words, and a missing word in a sentence */
  const SPELL=[...WORDS.map(w=>[w[0],w[1]]),...ADJ.filter(a=>!WORDS.some(w=>w[0]===a[0]))];
  const typeQ=([en,he],k)=>{
    if(k%3===1)QB.push(mc("spell","e5w3",`האזינו וכתבו באנגלית את המילה ששמעתם: ${sayBtn(en)} <span class="small muted">(${he})</span>`,[en,"x"],`${en} – ${he}`,{typed:"text"}));
    else QB.push(mc("spell","e5w3",`כתבו באנגלית: <b>${he}</b>`,[en,"x"],`${he} = ${en}`,{typed:"text"}))};
  UNITS.forEach(typeQ);
  BASIC.filter(w=>["color","ask","ruler","count","answer","question","sentence","notebook","grandmother","sandwich"].includes(w[0])).forEach(typeQ);
  [["I write in my ______. (מחברת)","notebook"],["My ______ is music. (תחביב)","hobby"],["We eat in the ______ room. (אוכל)","dining"],["Can I ask a ______? (שאלה)","question"],
   ["We need ______ for the cake. (קמח)","flour"],["My birthday is in ______. (יולי)","July"],["Ben plays the ______. (גיטרה)","guitar"],["Please ______ for me! (לחכות)","wait"]
  ].forEach(([q,r])=>QB.push(mc("spell","e5w3",`השלימו את המילה החסרה (כתבו באנגלית):<br><b>${q}</b>`,[r,"x"],q.replace("______",r),{typed:"text"})));

  /* world 7: reading and listening */
  QB.push(
   tf("blog","e5r2","Noa is ten years old.",false,"I'm eleven years old."),
   tf("blog","e5r2","Noa lives in Israel.",true,"I live in Haifa, in Israel."),
   tf("blog","e5r2","Max is small and white.",false,"He is big and black."),
   tf("blog","e5r2","Noa's favorite subject is English.",true,"My favorite subject at school is English."),
   tf("blog","e5r2","Noa plays the piano.",false,"I play the guitar."),
   tf("blog","e5r2","Ido likes football.",true,"Ido's hobby is football."),
   tf("blog","e5r2","On Fridays Noa visits her grandfather.",false,"On Fridays I visit my grandmother."),
   rd("street","e5r1","Who is Yoav writing to?",["Grandpa","Lily","Mr. Cohen","Sam"],"To: Grandpa"),
   rd("street","e5r1","Where is the new flat?",["on the fifth floor of a big building","next to the beach","in a small house with a garden","at school"],"It's on the fifth floor of a big building."),
   rd("street","e5r1","Who has a dog?",["Lily","Sam","Mia and Ella","Mr. Cohen"],"Lily … has a big brown dog."),
   rd("street","e5r1","Who plays the piano every day?",["Sam","Lily","Yoav","Ella"],"Sam … plays the piano every day"),
   rd("street","e5r2","\"It sleeps on their sofa all day.\" What is <b>it</b>?",["the white cat","the brown dog","the piano","the building"],"They have a white cat. It sleeps on their sofa"),
   rd("street","e5r2","\"… on <b>their</b> sofa\" – whose sofa is it?",["Mia and Ella's","Lily's","Sam's","Mr. Cohen's"],"The twins, Mia and Ella … their sofa"),
   rd("street","e5r1","How old is Yoav?",["10","9","7","5"],"Lily is ten, my age."),
   rd("street","e5r1","What does Mr. Cohen do?",["He teaches English at Yoav's school.","He plays the piano.","He is Yoav's grandpa.","He has a dog."],"He teaches English at my school!"),
   rd("trip","e5r1","How many students are there in the class?",["40","14","4","12"],"There are forty students in our class."),
   rd("trip","e5r1","Where do they wait for the bus?",["outside the school","in the classroom","in the dining room","at the museum"],"We wait for the bus outside the school."),
   rd("trip","e5r1","What is the museum about?",["animals","music","cars","the sea"],"It is about animals."),
   rd("trip","e5r1","Where do they eat?",["in the museum's dining room","on the bus","outside","in the classroom"],"we eat in the museum's dining room"),
   rd("trip","e5r1","What does every student have?",["a bag with a sandwich and water","a book about animals","a guitar","candy"],"Every student has a bag with a sandwich and water."),
   tf("trip","e5r2","At the end of the day, the students are sad.",false,"We are tired, but happy."),
   rd("cookies","e5r1","What month is it?",["July","June","May","December"],"It is July."),
   rd("cookies","e5r2","Why do they stay at Grandma's house?",["It's very hot outside.","It's raining.","They are tired.","The dog is sick."],"It's very hot outside, so we stay at Grandma's house."),
   rd("cookies","e5r1","Who gives Grandma the flour?",["the brother","the writer (I)","the dog","Grandpa"],"My brother gives Grandma the flour."),
   rd("cookies","e5r1","What does the writer put in the cookies?",["chocolate candy","bananas","cheese","salt"],"Then I put in a lot of chocolate candy."),
   rd("cookies","e5r2","Who throws a cookie to the dog?",["the brother","Grandma","the writer (I)","everyone"],"My brother throws a cookie to the dog."),
   tf("cookies","e5r2","Grandma likes sweet things.",true,"Grandma likes sweet things, like me!"),
   rd("penpal","e5r1","Where does Marco live?",["in Italy","in Israel","in Spain","in France"],"I live in Italy."),
   rd("penpal","e5r1","How many students are there in Marco's class?",["25","20","5","30"],"There are twenty-five students in my class."),
   rd("penpal","e5r2","Marco wants his new friend to …",["write soon","come to Italy","play the guitar","draw a picture"],"Please write to me soon."),
   rd("penpal","e5r2","Who is Luca?",["Marco's brother","Marco's teacher","Marco's friend from Israel","Marco's dad"],"I have a brother. His name is Luca."),
   mc("reading","e5r3","Fact File – <b>Age:</b> (כתבו במספר או במילה)",["11|eleven","x"],"I'm eleven years old.",{typed:"text",ctx:"penpal"}),
   mc("reading","e5r3","Fact File – <b>Birthday:</b>",["July 3|July third|3 July|July 3rd","x"],"My birthday is July 3.",{typed:"text",ctx:"penpal"}),
   mc("reading","e5r3","Fact File – <b>Grade:</b> (כתבו במספר או במילה)",["5|five|grade 5","x"],"I'm in grade 5.",{typed:"text",ctx:"penpal"}),
   mc("reading","e5r3","Fact File – <b>Favorite school subject:</b>",["art","x"],"My favorite subject is art.",{typed:"text",ctx:"penpal"}),
   rd("homes","e5r3","Who could say this? <b>\"I sleep in a room with one other kid.\"</b>",["Tali","Noam","both","no one"],"Tali sleeps in a room with her little sister."),
   rd("homes","e5r3","Who could say this? <b>\"I live with two other people.\"</b>",["Noam","Tali","both","no one"],"Noam lives with his dad and his brother."),
   rd("homes","e5r3","Who could say this? <b>\"I go to school by bus.\"</b>",["Tali","Noam","both","no one"],"Then she goes to school by bus."),
   rd("homes","e5r3","Who could say this? <b>\"I can see the sea from my window.\"</b>",["Noam","Tali","both","no one"],"From his window he can see the sea!"),
   rd("homes","e5r3","Who could say this? <b>\"I have a garden next to my house.\"</b>",["Tali","Noam","both","no one"],"the garden is very big · There isn't a garden"),
   tf("homes","e5r2","Noam's school is far from his home.",false,"Noam's school is near."),
   mc("reading","e5r3","Complete the sentence (כתבו מילה אחת): <b>Noa is ______ years old.</b>",["eleven|11","x"],"I'm eleven years old.",{typed:"text",ctx:"blog"}),
   mc("reading","e5r3","Complete the sentence (כתבו מילה אחת): <b>Noa plays the ______.</b>",["guitar","x"],"I play the guitar",{typed:"text",ctx:"blog"}),
   mc("reading","e5r3","Complete the sentence (כתבו מילה אחת): <b>Ido's hobby is ______.</b>",["football","x"],"Ido's hobby is football.",{typed:"text",ctx:"blog"}),
   rd("blog","e5r3","Which sentence could Noa say?",["I like music.","I'm ten years old.","I have a sister.","I live in Eilat."],"My hobby is music."),
   rd("classroom","e5r1","What day is it?",["Monday","Friday","Saturday","Sunday"],"It is Monday morning."),
   rd("classroom","e5r1","What doesn't Omer have?",["a ruler","a pencil","a notebook","a book"],"he doesn't have a ruler"),
   rd("classroom","e5r1","Who gives Omer a ruler?",["Dana","Ms. Levi","Omer's brother","nobody"],"Dana gives him her ruler."),
   rd("classroom","e5r1","How many letters are there in the English alphabet?",["26","10","20","62"],"Twenty-six!"),
   rd("classroom","e5r2","Why is Dana happy?",["She knows the answer.","She has a new ruler.","It is Monday.","She is hungry."],"Dana knows the answer … Dana is happy."),
   rd("garden","e5r1","Who is wet?",["Tamar","Ron","Grandpa","the cat"],"Oh no! Tamar is wet!"),
   rd("garden","e5r1","What does Grandma have for the kids?",["sandwiches and warm tea","cake and juice","pizza","nothing"],"Grandma has sandwiches and warm tea"),
   rd("garden","e5r2","\"He sleeps on the sofa.\" Who is <b>he</b>?",["Grandpa","Ron","Grandma","Dad"],"Grandpa is tired. He sleeps on the sofa."),
   tf("garden","e5r2","It is warm and sunny in the garden now.",false,"Now it is cold and windy."),
   rd("photo","e5r1","Adam's mom is a ______.",["a teacher","a doctor","a pilot","a cook"],"She is a teacher."),
   rd("photo","e5r2","Why is the baby crying?",["He is hungry.","He is tired.","He is wet.","He is cold."],"He is hungry, so he is crying!"),
   rd("photo","e5r2","\"They live in Eilat.\" Who are <b>they</b>?",["Grandma and Grandpa","Mom and Dad","Shira and Yuval","Adam and Shira"],"Grandma and Grandpa … They live in Eilat.")
  );
  QB2.push(
   rd("kiwi","e5r1","What color is Kiwi?",["green and yellow","black and white","red","brown"],"Kiwi is green and yellow."),
   rd("kiwi","e5r1","How many words can Kiwi say?",["3","2","5","1"],"Kiwi can say three words"),
   rd("kiwi","e5r2","Why is Ben sad?",["Kiwi is not in the house.","Kiwi is hungry.","Kiwi says pizza.","His friends are not funny."],"One day, Kiwi is not in the house. Ben is sad."),
   rd("kiwi","e5r1","Where is Kiwi?",["in a tree","on the sofa","at school","in a car"],"Kiwi is in a tree!"),
   mc("vocab","e5u3","Choose the right word: <b>I go to the park ___ day.</b>",["every","about","other","forty"],"I go to the park every day."),
   mc("vocab","e5u1","Choose the right word: <b>I play football, and I ___ play the piano.</b>",["also","far","a lot of","play"],"… and I also play the piano."),
   mc("basic","e5v3","מה הפירוש של <b>sad</b>?",["עצוב","שמח","עייף","רעב"],"sad = עצוב"),
   mc("basic","e5v1","מה הפירוש של <b>count</b>?",["לספור","לשאול","לענות","לכתוב"],"count = לספור"),
   mc("grammar","e5g4","Ido and Gil have a dog. ___ dog is big.",["Their","His","Her","Our"],"Their dog is big."),
   mc("grammar","e5g2","Which pronoun? <b>Dina and I</b>",["we","they","she","you"],"Dina and I → we"),
   mc("writing","e5w2","מה הפירוש של המשפט: <b>The students are ready.</b>",["התלמידים מוכנים.","התלמידים עייפים.","התלמיד מוכן.","המורים מוכנים."],"The students are ready. = התלמידים מוכנים."),
   mc("spell","e5w3","כתבו באנגלית: <b>אלפבית</b>",["alphabet","x"],"אלפבית = alphabet",{typed:"text"})
  );
  /* world 8: listening – the story is played, the text is hidden */
  const ls=(ctx,q,o,e)=>mc("listen",null,q,o,e,{ctx,listen:true});
  const lt=(ctx,q,isTrue,e)=>({...tf(ctx,null,q,isTrue,e),w:"listen",listen:true});
  QB.push(
   ls("l_friend","How old is Itay?",["10","11","7","12"],"I'm ten years old."),
   ls("l_friend","Where is Omri from?",["Eilat","Haifa","Tel Aviv","Italy"],"Omri is from Eilat."),
   ls("l_friend","Omri is very ______.",["tall and funny","short and sad","tall and angry","small and tired"],"He is very tall and funny."),
   ls("l_friend","What is Omri's favorite subject?",["math","English","art","music"],"Omri's favorite subject is math."),
   ls("l_friend","Where do they play football?",["outside","in the classroom","in the dining room","at the zoo"],"After school we play football outside."),
   lt("l_friend","On Saturday they play the piano.",false,"We play the guitar and sing songs."),
   ls("l_zoo","What day is it?",["Friday","Monday","Saturday","Sunday"],"Today is Friday."),
   ls("l_zoo","What do the monkeys throw?",["bananas","balls","sandwiches","candy"],"They throw bananas!"),
   ls("l_zoo","Who is scared of the lions?",["Eli","Shira","Mom","everyone"],"Shira's little brother, Eli, is scared of the lions."),
   ls("l_zoo","What does the family eat?",["sandwiches","pizza","cookies","bananas"],"They eat sandwiches under a tree."),
   ls("l_zoo","What is Shira's favorite animal?",["the giraffe","the lion","the monkey","the elephant"],"Shira's favorite animal is the giraffe."),
   lt("l_zoo","At the end of the day they are sad.",false,"Everyone is tired, but happy."),
   ls("l_party","How old is Maya today?",["11","10","12","8"],"I'm eleven!"),
   ls("l_party","Where is the party?",["in the garden","in the classroom","at the zoo","at Noga's house"],"My party is in the garden"),
   ls("l_party","How many kids come to the party?",["20","12","2","5"],"Twenty kids from my class come"),
   ls("l_party","What does Noga give Maya?",["a book about horses","a guitar","a cake","candy"],"Noga gives me a book about horses."),
   ls("l_party","Who gives Maya a guitar?",["Grandpa","Noga","Mom","Dad"],"Grandpa gives me a new guitar!"),
   ls("l_party","איך מאיה מרגישה בסוף היום?",["עייפה, אבל שמחה מאוד","עצובה","כועסת","רעבה"],"I'm tired, but very happy."),
   ls("l_rain","The weather is ______.",["cold and rainy","hot and sunny","warm and nice","hot and windy"],"It is cold and rainy outside."),
   ls("l_rain","Who is bored?",["Dan","Gal","the cat","Mom"],"\"I'm bored,\" says Dan."),
   ls("l_rain","What do Gal and Dan make?",["a house for the cat","a cake","a car","a book"],"Let's make a house for the cat!"),
   ls("l_rain","What color is the box?",["blue","red","green","yellow"],"Dan paints the box blue."),
   ls("l_rain","מה גל מציירת על הקופסה?",["חלון ודלת","חתול","עץ ופרח","שמש"],"Gal draws a window and a door."),
   lt("l_rain","The cat sleeps in the box.",true,"Then the cat goes into the box and sleeps."),
   ls("l_library","What grade is Ron in?",["5","4","6","2"],"I'm in grade 5."),
   ls("l_library","When does the class go to the library?",["every Tuesday","every day","on Friday","on Sunday"],"Every Tuesday our class goes to the school library."),
   ls("l_library","The library is ______.",["big and quiet","small and noisy","old and dirty","small and cold"],"The library is big and quiet."),
   ls("l_library","What books does Ron like?",["books about the sea","books about football","books about horses","books about cars"],"I like books about the sea."),
   ls("l_library","How many books can they take home?",["2","10","1","20"],"We can take two books home."),
   lt("l_library","Lior likes books about football.",true,"My friend Lior likes books about football.")
  );
  QB2.push(
   ls("l_pizza","What day is pizza night?",["Thursday","Friday","Tuesday","Sunday"],"On Thursday it is pizza night"),
   ls("l_pizza","Who makes the pizza?",["Dad","Mom","the sister","Grandma"],"Dad makes the pizza"),
   ls("l_pizza","What doesn't the sister like?",["tomatoes","cheese","pizza","salt"],"My sister doesn't like tomatoes"),
   ls("l_pizza","How long is the pizza in the oven?",["15 minutes","50 minutes","5 minutes","an hour"],"It is in the oven for fifteen minutes."),
   ls("l_pizza","Where do they eat?",["in the dining room","in the garden","in the kitchen","outside"],"Then we eat in the dining room.")
  );

  /* world 2 (owner, Dec 2026): "משפטים עם מילות תיאור" – the owner's own exercise, parts A–E (also as a fixed worksheet, ADJSHEET) */
  const AJ={
   A:["I ___ happy.|am","She ___ beautiful.|is","They ___ tired.|are","He ___ tall.|is","We ___ hungry.|are","You ___ smart.|are","It ___ small.|is","I ___ excited.|am","The boys ___ strong.|are","My mother ___ kind.|is","The dog ___ cute.|is","We ___ ready.|are","Tom and Dan ___ funny.|are","He ___ sad.|is","You ___ great.|are"],
   B:["I (am / is / are) happy.|am","She (am / is / are) tired.|is","They (am / is / are) clever.|are","He (am / is / are) young.|is","We (am / is / are) hungry.|are","It (am / is / are) cold.|is","You (am / is / are) beautiful.|are","The girls (am / is / are) happy.|are","My father (am / is / are) strong.|is","The cats (am / is / are) small.|are"],
   C:[["אני שמח.","I am happy."],["היא יפה.","She is beautiful.|She is pretty."],["הוא גבוה.","He is tall."],["אנחנו עייפים.","We are tired."],["הם חכמים.","They are smart.|They are clever."],["אתה מצחיק.","You are funny."],["הכלב קטן.","The dog is small."],["הילדות שמחות.","The girls are happy."],["אני רעב.","I am hungry."],["היא צעירה.","She is young."]],
   D:[["happy / I / am","I am happy."],["is / She / beautiful","She is beautiful."],["are / They / strong","They are strong."],["tall / He / is","He is tall."],["We / tired / are","We are tired."],["funny / You / are","You are funny."],["small / It / is","It is small."],["clever / The boys / are","The boys are clever."]],
   E:[["I is happy.","I am happy."],["She are tall.","She is tall."],["They is tired.","They are tired."],["He am smart.","He is smart."],["We is hungry.","We are hungry."],["It are small.","It is small."],["You is funny.","You are funny."],["The dogs am cute.","The dogs are cute."]]};
  const WHY={am:"I → am",is:"he / she / it, אחד או אחת → is",are:"we / you / they, כמה → are"};
  AJ.A.forEach(t=>{const [q,r]=t.split("|");QB.push(mc("adjs","e5b4",`השלימו: <b>${q}</b>`,[r,...["am","is","are"].filter(x=>x!==r)],`${q.replace("___",r)} (${WHY[r]})`))});
  AJ.B.forEach(t=>{const [q,r]=t.split("|");QB.push(mc("adjs","e5b4",`בחרו את התשובה הנכונה: <b>${q}</b>`,[r,...["am","is","are"].filter(x=>x!==r)],`${q.replace(/\(.*\)/,r)} (${WHY[r]})`))});
  AJ.C.forEach(([he,r])=>QB.push(mc("adjs","e5b4",`תרגמו לאנגלית וכתבו: <b>${he}</b>`,[r.split("|").map(variants).join("|"),"x"],r.split("|")[0],{typed:"text"})));
  AJ.D.forEach(([w,r])=>QB.push(mc("adjs","e5b4",`סדרו את המילים למשפט נכון וכתבו אותו:<br><b>${w}</b>`,[variants(r),"x"],r,{typed:"text"})));
  AJ.E.forEach(([w,r])=>QB.push(mc("adjs","e5b4",`יש טעות אחת במשפט. כתבו אותו נכון:<br><b>${w}</b>`,[variants(r),"x"],r,{typed:"text"})));
  /* world 9 "Class Texts" (owner, Dec 2026): a questionnaire on each class text; a round takes the questions of one text (grp) */
  const tx=(ctx,les,q,o,e)=>({id:id++,w:"texts",q,o,e,img:null,tf:false,a:0,les,ctx,grp:true});
  const txT=(ctx,les,q,isTrue,e)=>({...tf(ctx,les,q,isTrue,e),w:"texts",grp:true});
  const txW=(ctx,q,r,e)=>({...mc("texts","e5r3",q,[r,"x"],e,{typed:"text",ctx}),grp:true});
  QB.push(
   tx("clara","e5r1","Where does Clara live?",["in France","in Israel","in Italy","in Spain"],"I live in France."),
   tx("clara","e5r1","How many students are there in Clara's class?",["30","10","5","13"],"There are thirty students in my class."),
   tx("clara","e5r1","How many days a week do they go to school?",["5","6","3","7"],"We go to school five days a week."),
   tx("clara","e5r1","Which day is a short day at Clara's school?",["Wednesday","Friday","Sunday","Monday"],"Wednesdays are short days."),
   tx("clara","e5r2","Which subject is <b>not</b> in Clara's email?",["art","math","French","sport"],"We study a lot of subjects like math, French, English and sport."),
   tx("clara","e5r2","What are Clara's hobbies?",["swimming and reading books","math and sport","drawing and music","football and TV"],"I like to swim and read books."),
   tx("clara","e5r2","Clara wants her new friend to …",["write to her soon","come to France","swim with her","study French"],"Please write to me soon."),
   txT("clara","e5r2","Clara's teacher is nice.",true,"My teacher is nice."),
   txW("clara","Fact File – <b>Age:</b> (כתבו במספר או במילה)","10|ten","I'm 10 years old."),
   txW("clara","Fact File – <b>Grade:</b> (כתבו במספר או במילה)","5|five|grade 5","I'm in grade 5."),
   txW("clara","Fact File – <b>Birthday:</b>","February 6|February 6th|February sixth|6 February|Feb 6","My birthday is February 6."),
   txW("clara","Fact File – <b>Favorite school subject:</b>","math|maths","My favorite subject is math."),
   tx("shomes","e5r1","Where does Brenda live?",["on a boat","in a caravan","in a flat","on a farm"],"She lives on a boat"),
   tx("shomes","e5r1","Where do Brenda and her sister sleep?",["on the sofas in the living room","in the small bedroom","in the kitchen","outside, every night"],"Brenda and her sister sleep on the sofas in the living room."),
   tx("shomes","e5r1","Where do Brenda and her sister do their homework?",["in the kitchen","in the living room","in the bedroom","at school"],"They do their homework in the kitchen."),
   txT("shomes","e5r2","Brenda's boat can move.",false,"The boat is old. It can't move."),
   tx("shomes","e5r2","When does everyone in Brenda's family sleep outside?",["in summer","in winter","every night","on the weekend"],"In summer, everyone sleeps outside."),
   tx("shomes","e5r1","Where does Mike live for 10 months every year?",["in a flat","in a caravan","on a boat","in a big house"],"For 10 months every year, he lives in a flat"),
   tx("shomes","e5r1","When do Mike and his parents go on a trip?",["every July and August","every June and July","every weekend","every winter"],"Then, every July and August, they go on a trip in their caravan."),
   tx("shomes","e5r1","How many rooms are there in the caravan?",["2","1","3","4"],"There are two rooms in the caravan – a bedroom and a kitchen."),
   tx("shomes","e5r2","Where does Mike sleep in the caravan?",["on a special sofa in the kitchen","in the bedroom","outside","in the bathroom"],"There's also a special sofa in the kitchen. Mike sleeps on it."),
   tx("shomes","e5r1","Where is the shower?",["outside","in the kitchen","in the bedroom","in the bathroom"],"Where is the shower? It's outside."),
   tx("shomes","e5r3","Who could say this? <b>\"I sleep in the kitchen.\"</b>",["Mike","Brenda","both","no one"],"Mike sleeps on a special sofa in the kitchen."),
   tx("shomes","e5r3","Who could say this? <b>\"I sleep on a sofa in the living room.\"</b>",["Brenda","Mike","both","no one"],"Brenda and her sister sleep on the sofas in the living room.")
  );
  const ADJSHEET={title:"📝 דף עבודה: משפטים עם מילות תיאור",intro:"דף התרגול של הכיתה, עם 5 חלקים. בכל חלק לוחצים \"בדיקה ✓\". טעיתם? מתקנים ובודקים שוב.",
   A:AJ.A.map(t=>{const [q,r]=t.split("|");return {q,a:[r]}}),
   B:AJ.B.map(t=>{const [q,r]=t.split("|");return {q,o:["am","is","are"],a:r}}),
   C:AJ.C.map(([he,r])=>({q:he,a:r.split("|").flatMap(x=>variants(x).split("|"))})),
   D:AJ.D.map(([w,r])=>({q:w,w:w.split(" / "),a:[r]})),
   E:AJ.E.map(([w,r])=>({q:w,a:variants(r).split("|")}))};


  /* word cards: a picture and the example sentence in English and Hebrew, the word in bold */
  const PIC={"a lot of":["🍬🍬🍬","הרבה"],"goal":["🥅","שער"],"kick":["🦵⚽","תבעטו"],"song":["🎵","שיר"],"also":["➕","גם"],"hobby":["🎨","התחביב"],"piano":["🎹","בפסנתר"],"subject":["📚","המקצוע"],"far":["🏝️","רחוק"],"Israel":["🇮🇱","בישראל"],"play":["⚽","משחקים"],"age":["🎂","גיל"],"flat":["🏢","בדירה"],"like":["👩‍👧","כמו"],"soon":["⏳","בקרוב"],"bathroom":["🛁","חדר האמבטיה"],"guitar":["🎸","בגיטרה"],"same":["👯","באותה"],"teach":["👩‍🏫","מלמדת"],"building":["🏬","הבניין"],"her":["👜","שלה"],"sofa":["🛋️","הספה"],"toilet":["🚽","השירותים"],"about":["🐶📖","על"],"every":["📅","כל"],"special":["⭐","מיוחד"],"their":["🏠","שלהם"],"classroom":["🏫","הכיתה"],"forty":["4️⃣0️⃣","ארבעים"],"student":["🧑‍🎓","תלמידה"],"trip":["🚌","לטיול"],"dining room":["🍽️","בחדר האוכל"],"other":["✏️✏️","אחרים"],"study":["📖","לומד/ת"],"wait":["⏰","חכו"],"candy":["🍭","ממתקים"],"everyone":["👨‍👩‍👧‍👦","כולם"],"July":["☀️","ביולי"],"sweet":["🍰","מתוקה"],"date":["📆","התאריך"],"flour":["🌾","קמח"],"outside":["🌳","בחוץ"],"then":["➡️","אחר כך"],"do":["✍️","עושה"],"give":["🤲","תנו"],"ready":["✅","מוכנים"],"throw":["🤾","זרקו"],"color":["🎨","הצבע"],"ask":["🙋","שואל/ת"],"alphabet":["🔤","באלפבית"],"ruler":["📏","סרגל"],"count":["🔢","סופרים"],"answer":["💡","התשובה"],"page":["📄","בעמוד"],"letter":["🅱️","האות"],"question":["❓","שאלה"],"sentence":["📝","משפט"],"word":["💬","מילה"],"notebook":["📓","המחברת"],"pencil":["✏️","עיפרון"],"school":["🏫","בית הספר"],"teacher":["👩‍🏫","המורה"],"book":["📕","הספר"],"girl":["👧","הילדה"],"boy":["👦","לילד"],"woman":["👩","האישה"],"man":["👨","האיש"],"kids":["🧒🧒","הילדים"],"grandmother":["👵","סבתא"],"grandfather":["👴","לסבא"],"brother":["👦","אחי"],"sister":["👧","אחותי"],"Mom":["👩","אמא"],"Dad":["👨","אבא"],"friend":["🤝","החבר"],"family":["👨‍👩‍👧","משפחה"],"baby":["👶","התינוק"],"car":["🚗","המכונית"],"bird":["🐦","הציפור"],"dog":["🐕","הכלב"],"cat":["🐈","החתול"],"house":["🏠","לבית"],"computer":["💻","המחשב"],"sandwich":["🥪","כריך"],"garden":["🌷","בגינה"],"funny":["😂","מצחיק"],"cold":["🥶","קר"],"hungry":["😋","רעב/ה"],"wet":["💦","רטוב"],"happy":["😊","שמחים"],"sad":["😢","עצוב/ה"],"tired":["😴","עייפים"],"warm":["♨️","חמימים"],"big":["🐘","גדול"],"small":["🐭","קטן"]};
  const escH=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const bold=(t,w,re)=>escH(t).replace(re||w,m=>`<b>${m}</b>`);
  const cardOf=([en,he,,sen,tr])=>{const x=PIC[en];if(!x)return [en,he];
    return [en,he,{pic:x[0],en:bold(sen,null,new RegExp("\\b"+en+"\\w*","i")),he:bold(tr,x[1])}]};
  const CARDS={
   vocab:UNITS.map(cardOf),
   basic:BASIC.map(cardOf),
   grammar:[...PRON.map(([en,he])=>[en,he]),["I ___ (to be)","am"],["he / she / it ___","is"],["we / you / they ___","are"],["Mom and I","we"],["the kids","they"],["the computer","it"],["my brother","he"],["the girl","she"],["you and Dad","you"],["she → ___ bag","her bag"],["they → ___ sofa","their sofa"],["we → ___ flat","our flat"],["he → ___ guitar","his guitar"]],
   adjs:[["השלימו: I ___ happy.","am"],["השלימו: She / He / It ___ tall.","is"],["השלימו: We / You / They ___ tired.","are"],["השלימו: The boys ___ strong.","are"],["השלימו: My mother ___ kind.","is"],["השלימו: The dog ___ cute.","is"],["השלימו: Tom and Dan ___ funny.","are"],["אני שמח.","I am happy."],["הכלב קטן.","The dog is small."],["הילדות שמחות.","The girls are happy."],["יש כאן טעות – מה המשפט הנכון? I is happy.","I am happy."],["יש כאן טעות – מה המשפט הנכון? The dogs am cute.","The dogs are cute."],["happy","שמח"],["beautiful","יפה"],["tired","עייף"],["tall","גבוה"],["hungry","רעב"],["smart / clever","חכם"],["small","קטן"],["excited","נרגש"],["strong","חזק"],["kind","נחמד, טוב לב"],["cute","חמוד"],["ready","מוכן"],["funny","מצחיק"],["sad","עצוב"],["great","נהדר"],["young","צעיר"],["cold","קר"]],
   tobe:[["I ___","am"],["he / she / it ___","is"],["we / you / they ___","are"],["I am not","I'm not"],["He is not","He isn't"],["They are not","They aren't"],["I am","I'm"],["She is","She's"],["We are","We're"],...ADJ.map(([en,he])=>[en,he])],
   spell:[["bath + room","bathroom"],["class + room","classroom"],["every + one","everyone"],["out + side","outside"],["ui","building, guitar"],["ou","flour, about"],["y בסוף","hobby, candy, study, every, forty, ready, July"],["note + book","notebook"],["grand + mother","grandmother"],["grand + father","grandfather"],["sand + wich","sandwich"],["ph = f","alphabet"],["w שקטה","answer"],["qu…","question"],["sch…","school"],["אותיות כפולות","funny, happy, letter"],["sen-ten-ce","sentence"],["com-pu-ter","computer"],["co-lor","color"]],
   writing:[["letter","אות"],["word","מילה"],["sentence","משפט"],["question","שאלה"],["אני עייף/ה","I am tired."],["a red car","מכונית אדומה"],["יש לי…","I have …"],["יש לו / לה…","He / She has …"]],
   reading:[["Who?","מי"],["What?","מה"],["Where?","איפה"],["How old?","בן/בת כמה"],["How many?","כמה"],["Why?","למה"],["True / False","נכון / לא נכון"],["Love, Yoav","מי כתב את המייל? יואב"]]
  };
  const FILL={
   vocab:{bank:["hobby","goal","piano","building","bathroom","trip","flour","outside"],items:[
    ["My ","hobby"," is football."],["He kicks the ball and scores a ","goal","!"],["My sister plays the ","piano","."],["Our flat is in a tall ","building","."],
    ["I wash my hands in the ","bathroom","."],["Tomorrow our class goes on a ","trip","."],["Grandma needs ","flour"," for the cake."],["It's sunny. Let's play ","outside","!"]]},
   basic:{bank:["ruler","notebook","sandwich","bird","grandfather","hungry","tired","alphabet"],items:[
    ["I draw a straight line with a ","ruler","."],["Please write the words in your ","notebook","."],["I'm hungry. Can I have a ","sandwich","?"],["Look! A ","bird"," is in the tree."],
    ["My ","grandfather"," is Dad's father."],["The baby is ","hungry",". Give him milk."],["We go to bed early because we are ","tired","."],["There are 26 letters in the English ","alphabet","."]]},
   grammar:{bank:["She","He","It","We","They","am","is","are"],items:[
    ["Noa is my friend. ","She"," is eleven."],["Dad is in the car. ","He"," is tired."],["The computer is new. ","It"," is fast."],["Mom and I are at home. ","We"," are happy."],
    ["My brothers are funny. ","They"," are five and eight."],["I ","am"," ten years old."],["The dog ","is"," wet."],["The kids ","are"," in the garden."]]},
   tobe:{bank:["am","is","are","am not","isn't","aren't"],items:[
    ["I ","am"," excited about the trip."],["My grandmother ","is"," very kind."],["The kids ","are"," thirsty."],["I'm ten. I ","am not"," a teacher."],["Snow ","isn't"," hot."],["Lemons ","aren't"," sweet."]]},
   writing:{bank:["question","sentence","letter","word","page","answer"],items:[
    ["\"Are you hungry?\" is a ","question","."],["\"The cat is small.\" is a ","sentence","."],["B is a ","letter","."],["\"pencil\" is a ","word","."],["Open your book to ","page"," 12."],["I know the ","answer","!"]]},
   spell:{bank:["notebook","question","grandmother","alphabet","school","answer"],items:[
    ["I write my homework in a ","notebook","."],["Can I ask a ","question","?"],["My ","grandmother"," is Mom's mother."],["A, B, C … Z – the English ","alphabet","."],["We learn English at ","school","."],["Who knows the ","answer","?"]]},
   reading:{bank:["eleven","guitar","Lily","Sam","forty","July"],items:[
    ["Noa is ","eleven"," years old."],["Noa plays the ","guitar","."],["","Lily"," has a big brown dog."],["","Sam"," plays the piano every day."],["There are ","forty"," students in the class."],["In the story \"Grandma's Cookies\", it is ","July","."]]}
  };
  const MATCH=[
   {t:"👤 Pronoun → כינוי גוף",pairs:[["I","אני"],["he","הוא"],["she","היא"],["it","זה / זאת"],["we","אנחנו"],["they","הם / הן"]]},
   {t:"🔗 Who is it? → pronoun",pairs:[["my grandmother","she"],["Omer","he"],["the car","it"],["Mom and I","we"],["you and Dan","you"],["the dogs","they"]]},
   {t:"🔤 New Words → מילה",pairs:[["hobby","תחביב"],["subject","מקצוע לימוד"],["building","בניין"],["wait","לחכות"],["throw","לזרוק"],["sweet","מתוק"]]},
   {t:"🔤 Basic Words → מילה",pairs:[["notebook","מחברת"],["question","שאלה"],["sentence","משפט"],["count","לספור"],["wet","רטוב"],["tired","עייף"]]}
  ];
  const MISTAKES=[
   ["She are cold.",["are ← is (she)","אין טעות","are ← am"]],
   ["i am ten years old.",["i ← I (תמיד באות גדולה)","אין טעות","ten ← Ten"]],
   ["My mom and dad is happy.",["is ← are (they)","אין טעות","is ← am"]],
   ["The dog he is big.",["מוחקים את he: The dog is big.","אין טעות","he ← she"]],
   ["We hungry.",["חסר are: We are hungry.","אין טעות","hungry ← hungrys"]],
   ["I have a notbook.",["notbook ← notebook","אין טעות","have ← has"]],
   ["Is the cat small.",["בסוף שאלה בא ? ולא נקודה","אין טעות","Is ← Are"]],
   ["Mia and Ella love her cat.",["her ← their (שתיים)","אין טעות","her ← his"]],
   ["He am smart.",["am ← is (he)","אין טעות","am ← are"]],
   ["The girls are happys.",["happys ← happy (לשם תואר אין s)","אין טעות","are ← is"]],
   ["We isn't hungry.",["isn't ← aren't (we)","אין טעות","isn't ← am not"]],
   ["My birthday is in july.",["july ← July (חודש – אות גדולה)","אין טעות","birthday ← Birthday"]]
  ];
  /* world "Reading Comprehension" (owner, Dec 2026): a test text the owner sent – "Animals and Colors" with ALL its questions 15–20,
     in the test's wording and order (an exception to "never copy test texts", at the owner's request). Kept in order (keep), one round = the whole text (grp).
     Types: multi (tick k correct answers, q.ok = the right option indexes), two (write two answers: each must match a different group of key words),
     kw (a typed answer is right when it contains one of the key words), hint = the help after a wrong try (never the answer). */
  PASSAGES.colors={t:"Animals and Colors",ltr:true,gloss:[["hunt*","לצוד"],["branches**","ענפים"]],lines:[
   "Do you know that some animals change color?",
   "There are animals that change color to hide so other animals can't see them. Animals hide when they are in danger or when they hunt* for food. Sometimes animals change color to look dangerous. They want other animals to be afraid of them and run away.",
   "Chameleons are animals that change color. Many chameleons are green, but sometimes they change color to hide. For example, when chameleons are on a tree and they feel afraid, they change color to brown to look like the branches**. Some chameleons change color to black when they want to scare other animals away.",
   "There are different kinds of fish that change color. For example, goby fish change color when they want to hide from dangerous sea animals. Goby fish can be white when they swim near white rocks or they can be red near red rocks.",
   "There are animals that don't need to change color to hide. For example, some snakes that live in the desert are the same color as sand. This helps the snakes hide and catch small animals."]};
  const cq=(q,o,a,e,x)=>({id:id++,w:"comp",q,o,e,img:null,tf:false,a,les:"e5r1",ctx:"colors",grp:true,keep:true,...x});
  QB.push(
   cq("<b>15.</b> Tick (✓) the <b>two</b> correct answers.<br>סמנו (✓) את <b>שתי</b> התשובות הנכונות.<br><br>Why do animals change color?",
      ["to hide","to help other animals","to be colorful","to grow","to look dangerous"],0,"…change color to hide… · …change color to look dangerous.",{multi:2,ok:[0,4]}),
   cq("<b>16.</b> When do animals hide?<br>Write <b>two</b> answers in English according to the text.<br>כתבו באנגלית <b>שתי</b> תשובות לפי הטקסט.",
      ["when they are in danger · when they hunt for food","x"],0,"Animals hide when they are in danger or when they hunt for food.",
      {typed:"text",two:[["danger"],["hunt","food"]],hint:"חפשו בפסקה הראשונה את המשפט שמתחיל ב-Animals hide when … – יש בו שתי תשובות."}),
   cq("<b>17.</b> How do chameleons scare animals away?<br>ענו באנגלית על השאלה.",
      ["They change color to black.|black","x"],0,"Some chameleons change color to black when they want to scare other animals away.",
      {typed:"text",kw:true,hint:"קראו שוב את הפסקה על ה-chameleons: מה הם עושים כשהם רוצים להבריח חיות אחרות?"}),
   cq("<b>18.</b> Snakes in the desert <b>don't</b> need to change color because ____.<br>בחרו את התשובה הנכונה להשלמת המשפט.",
      ["their color is black","they hide behind rocks","they are dangerous animals","they are the same color as sand"],3,"…some snakes that live in the desert are the same color as sand."),
   ...[["a. Chameleons can change color to brown when they are afraid.",0,"…when they feel afraid, they change color to brown…"],
       ["b. Snakes in the desert are colorful animals.",1,"Snakes in the desert are the same color as sand."],
       ["c. Goby fish change color to look dangerous.",1,"Goby fish change color to hide from dangerous sea animals."]]
     .map(([t,a,e])=>cq(`<b>19.</b> Tick (✓) <b>Yes</b> or <b>No</b> next to each sentence.<br>סמנו (✓) כן או לא ליד כל משפט.<br><br>${t}`,["Yes","No"],a,e,{tf:true})),
   cq("<b>20.</b> Which question <b>has</b> an answer in the text?<br>לאיזו שאלה יש תשובה בטקסט?",
      ["When are snakes dangerous?","When are goby fish white?","What do chameleons eat?","What colors do animals like?"],1,"Goby fish can be white when they swim near white rocks."));
  /* a second test text the owner sent (Dec 2026): "Missy the Cat" (Amazing Pets Magazine) with ALL its questions 12–17, in the test's wording and order */
  PASSAGES.missy={t:"Missy the Cat",head:"Amazing Pets Magazine · March, 2019",ltr:true,gloss:[["piano*","פסנתר"],["owner**","בעלים"],["found***","מצא"]],lines:[
   "Missy is a gray cat from New York City. Missy looks like all other cats, but there is something very different about her – she can play the piano*!",
   "Missy's owner**, Bob, is a piano teacher. Missy liked to sit in the living room and listen to Bob and his students playing the piano. One night, when Missy was a year old, she jumped out of bed, ran to the piano and started playing it. Missy enjoyed the sound of the piano so much that she started playing it every day.",
   "Today Missy is five years old, and she is a very good piano player. Missy plays the piano at school parties and music shows. When Missy plays music, everybody stands up and claps their hands. It is always a very special show.",
   "Bob makes videos of Missy playing the piano and puts them on the Internet. More than 10 million people watch the videos every month.",
   "Bob found*** Missy on the street and gave her a home. This is where she learned how to play the piano. Now Missy and her music make millions of people happy."]};
  const mq=(q,o,a,e,x)=>cq(q,o,a,e,{ctx:"missy",...x});
  QB.push(
   mq("<b>12.</b> What do we know about Bob?",
      ["Bob learns music on the Internet.","Bob plays music on the street.","Bob teaches music at his house.","Bob sings in music shows."],2,"Missy's owner, Bob, is a piano teacher. Missy liked to sit in the living room and listen to Bob and his students playing the piano."),
   mq("<b>13.</b> Where does Missy play the piano?<br>Write <b>two</b> answers.",
      ["at school parties · at music shows","x"],0,"Missy plays the piano at school parties and music shows. Also right: at home – Bob gave her a home, and this is where she learned to play.",
      {typed:"text",two:[["school","part"],["show","concert"],["home","house","living room"]],hint:"קראו שוב את הפסקה השלישית (Today Missy is five years old…) – יש בה שתי תשובות."}),
   mq("<b>14.</b> What do people <b>do</b> when they see Missy playing the piano?",
      ["They stand up and clap their hands.|clap|stand up|stand","x"],0,"When Missy plays music, everybody stands up and claps their hands.",
      {typed:"text",kw:true,hint:"קראו שוב את הפסקה השלישית: מה כולם עושים כשמיסי מנגנת?"}),
   ...[["a. Today, Missy is a street cat.",1,"Bob found Missy on the street and gave her a home."],
       ["b. Many people watch Missy playing the piano.",0,"More than 10 million people watch the videos every month."],
       ["c. Missy started playing the piano when she was a year old.",0,"One night, when Missy was a year old, she … ran to the piano and started playing it."]]
     .map(([t,a,e])=>mq(`<b>15.</b> Tick (✓) <b>Yes</b> or <b>No</b> next to each sentence.<br>סמנו ב- ✓ כן או לא ליד כל משפט.<br><br>${t}`,["Yes","No"],a,e,{tf:true})),
   mq("<b>16.</b> Another text in <b>this magazine</b> can be about ____.",
      ["Mr. John, a man who makes special balloons","Danny, a 2-year-old boy who reads books","Peter, an elephant that lives in the jungle","Molly, a dog that makes cups of tea"],3,"The magazine is Amazing Pets Magazine – it writes about amazing pets, like a dog that makes cups of tea."),
   mq("<b>17.</b> One good thing leads to another.<br>דבר טוב אחד גורם לדבר טוב אחר.<br><br>Choose the example from the text that shows this.<br>בחרו את הדוגמה המראה זאת בטקסט.",
      ["Missy helps people. → People make Bob happy.","Bob helps Missy. → Missy makes people happy.","People help Bob. → Bob makes Missy happy.","People help Missy. → Bob makes other people happy."],1,"Bob found Missy on the street and gave her a home… Now Missy and her music make millions of people happy."));
  WORLDS.push({id:"comp",name:"Reading Comprehension · הבנת הנקרא",tag:"",art:"en5Comp",practiceOnly:true,exams:true,blurb:"כל טקסטי הבנת הנקרא – בוחרים טקסט, קוראים ועונים כמו במבחן",lessons:[]});   // exams: every reading text (comp + reading, not listening) as a practice exam – cxGallery in index.html
  /* English inside Hebrew: an English run that holds <b>/<i> is isolated left to right, an English-only line is left to right as a whole */
  const HEB=/[\u0590-\u05FF]/,RUN=/((?:<\/?[bi]>|[A-Za-z0-9'’.,!?=+→←…:;"\/ _-])*[A-Za-z](?:<\/?[bi]>|[A-Za-z0-9'’.,!?=+→←…:;"\/ _-])*)/g;
  const fixDir=h=>{if(typeof h!=="string")return h;const plain=h.replace(/<[^>]+>/g,"");
    if(!HEB.test(plain))return /[A-Za-z]/.test(plain)?`<span dir="ltr">${h}</span>`:h;
    return h.replace(RUN,m=>{if(!/<[bi]>/.test(m))return m;const a=m.match(/^\s*/)[0],z=m.match(/\s*$/)[0];return `${a}<span dir="ltr">${m.trim()}</span>${z}`})};
  WORLDS.forEach(w=>w.lessons.forEach(l=>{l.pts=l.pts.map(fixDir);l.check.q=fixDir(l.check.q)}));
  [...QB,...QB2].forEach(q=>{q.q=fixDir(q.q)});

  /* worksheet "Pronouns + am / is / are + Adjectives" (parts A–F like the class worksheet); a new random sheet every time */
  const SADJ=[["happy","שמח","שמחה","שמחים","שמחות"],["tired","עייף","עייפה","עייפים","עייפות"],["hungry","רעב","רעבה","רעבים","רעבות"],["tall","גבוה","גבוהה","גבוהים","גבוהות"],
    ["short","נמוך","נמוכה","נמוכים","נמוכות"],["sad","עצוב","עצובה","עצובים","עצובות"],["funny","מצחיק","מצחיקה","מצחיקים","מצחיקות"],["strong","חזק","חזקה","חזקים","חזקות"],
    ["smart","חכם","חכמה","חכמים","חכמות"],["cute","חמוד","חמודה","חמודים","חמודות"],["small","קטן","קטנה","קטנים","קטנות"],["big","גדול","גדולה","גדולים","גדולות"],
    ["thirsty","צמא","צמאה","צמאים","צמאות"],["angry","כועס","כועסת","כועסים","כועסות"],["kind","נחמד","נחמדה","נחמדים","נחמדות"],["young","צעיר","צעירה","צעירים","צעירות"],
    ["beautiful","יפה","יפה","יפים","יפות"],["ready","מוכן","מוכנה","מוכנים","מוכנות"],["excited","נרגש","נרגשת","נרגשים","נרגשות"],["scared","מפחד","מפחדת","מפחדים","מפחדות"],
    ["wet","רטוב","רטובה","רטובים","רטובות"],["dirty","מלוכלך","מלוכלכת","מלוכלכים","מלוכלכות"],["clever","חכם","חכמה","חכמים","חכמות"],["great","נהדר","נהדרת","נהדרים","נהדרות"]];
  /* [english subject, verb, hebrew, form 1 m / 2 f / 3 m pl / 4 f pl] */
  const SSUB=[["I","am","אני",1],["I","am","אני",2],["You","are","אתה",1],["You","are","את",2],["He","is","הוא",1],["She","is","היא",2],["We","are","אנחנו",3],["They","are","הם",3],["They","are","הן",4],
    ["The dog","is","הכלב",1],["The cat","is","החתול",1],["My mother","is","אמא שלי",2],["My father","is","אבא שלי",1],["The boys","are","הבנים",3],["The girls","are","הבנות",4],
    ["Tom and Dan","are","תום ודן",3],["My friends","are","החברים שלי",3],["The baby","is","התינוק",1],["My sister","is","אחותי",2],["The cats","are","החתולים",3],["It","is","זה",1]];
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const VERBS=["am","is","are"];
  const sheetItems=n=>{const out=[],seen=new Set();let guard=0;
    while(out.length<n&&guard++<500){const sb=rnd(SSUB),ad=rnd(SADJ);if(sb[0]==="It"&&!["small","big","cute","wet","dirty","beautiful","great","ready"].includes(ad[0]))continue;
      const k=sb[0]+ad[0];if(seen.has(k)||seen.has(sb[0]))continue;seen.add(k);seen.add(sb[0]);out.push({s:sb[0],v:sb[1],he:sb[2],g:sb[3],adj:ad[0],hadj:ad[sb[3]]})}return out};
  const SHEET=()=>{
    const A=sheetItems(10).map(x=>({q:`${x.s} ___ ${x.adj}.`,a:[x.v]}));
    const B=sheetItems(8).map(x=>({q:`${x.s} ( am / is / are ) ${x.adj}.`,o:VERBS,a:x.v}));
    const SUBALT={"My mother":["My mother","My mom","Mom"],"My father":["My father","My dad","Dad"],"It":["It","This"]},ADJALT={smart:["smart","clever"],clever:["clever","smart"]};
    const C=sheetItems(6).map(x=>({q:`${x.he} ${x.hadj}.`,a:(SUBALT[x.s]||[x.s]).flatMap(sb=>(ADJALT[x.adj]||[x.adj]).flatMap(ad=>variants(`${sb} ${x.v} ${ad}.`).split("|")))}));
    const D=sheetItems(6).map(x=>{const w=[x.s,x.v,x.adj];let m;do m=mix(w);while(m.join()===w.join());return {q:m.join(" / "),w:m,a:[`${x.s} ${x.v} ${x.adj}.`]}});
    const E=sheetItems(6).map(x=>({q:`${x.s} ${rnd(VERBS.filter(v=>v!==x.v))} ${x.adj}.`,a:variants(`${x.s} ${x.v} ${x.adj}.`).split("|")}));
    return {A,B,C,D,E}};
  /* part F – free writing: subject + am / is / are (+ not) + adjective */
  const ADJ_OK=new Set([...SADJ.map(a=>a[0]),...ADJ.map(a=>a[0]),"cold","hot","warm","good","bad","nice","new","old","sick","busy","late","fine","fat","thin","clean","quiet","sweet","special","ready","far","lazy","shy","brave","bored","busy","sleepy","pretty","fast","slow","rich","poor","sorry","proud","lucky","free"]);
  const checkFree=raw=>{const t=String(raw).trim().replace(/[’]/g,"'");if(!t)return null;
    if(!/^[A-Z]/.test(t))return "משפט מתחיל באות גדולה.";
    let x=t.replace(/[.!]+$/,"").replace(/\b(I)'m\b/,"$1 am").replace(/\b(\w+)'re\b/,"$1 are").replace(/\b(\w+)'s\b/,"$1 is").replace(/\bisn't\b/,"is not").replace(/\baren't\b/,"are not");
    const m=x.match(/^(.+?)\s+(am|is|are)\s+(not\s+)?(very\s+|so\s+|too\s+)?([A-Za-z]+)$/i);
    if(!m)return /\b(am|is|are)\b/i.test(x)?"המבנה: מי + am / is / are + איך (מילה אחת), למשל: I am happy.":"חסר am / is / are.";
    const sub=m[1],v=m[2].toLowerCase(),adj=m[5].toLowerCase(),low=sub.toLowerCase();
    if(/\b(am|is|are)\b/i.test(sub))return "יש יותר מדי am / is / are במשפט.";
    const need=low==="i"?"am":["you","we","they"].includes(low)||/\band\b/.test(low)||low.includes(" ")&&/s$/.test(low)?"are":"is";
    if(v!==need)return `עם ${sub} צריך ${need}, לא ${v}.`;
    if(!ADJ_OK.has(adj))return `✓? בדקו שהמילה ${adj} היא תואר (איך?), כמו happy או tall.`;
    return "ok"};
  /* "הבנת הנקרא מהספר" (owner, Dec 2026): two texts from the class book, copied exactly as printed (the Hebrew / Arabic glosses in brackets too),
     with every exercise of the book pages. Run as practice exams in the comp world (cxGallery, second panel); questions are already in the exam format
     (hSim: mc, fill – fields with accepted answers a, or free:true = a personal answer, accepted when written in English with at least min words; tpl = the email with blanks). */
  PASSAGES.bclara={t:"New Message",ltr:true,lines:[
   "Hi,",
   "I'm Clara. I live in France (צרפת / فرنسا). I'm happy to meet a new friend from Israel. I'm 10 years old. My birthday is February 6.",
   "I'm in grade 5. I like my school. My teacher is nice. There are thirty students in my class. We go to school five days a week. Wednesdays are short days. We study a lot of subjects like math, French (צרפתית / اللغة الفرنسيّة), English and sport. My favorite subject is math.",
   "I like to swim and read books.",
   "Please write to me soon. Tell me about your school and your hobbies.",
   "From,",
   "Clara"]};
  PASSAGES.bhomes={t:"Special Homes",ltr:true,lines:[
   "Brenda is 10 years old. She lives on a boat with her mother, father and sister. The boat is old. It can't move (לנוע / تتحرّك). There is a big living room, a kitchen, one bathroom and one small bedroom. Brenda and her sister sleep on the sofas in the living room. They do their homework in the kitchen. Their mom and dad sleep in the bedroom. In summer, everyone sleeps outside.",
   "Mike is 11 years old. For 10 months every year, he lives in a flat with his mother and father. Then, every July and August, they go on a trip in their caravan (קראוון / مقطورة سفر). There are two rooms in the caravan – a bedroom and a kitchen. Mike's mom and dad sleep in the bedroom. They make food, eat and watch TV in the kitchen. There's also a special sofa in the kitchen. Mike sleeps on it. There is also a bathroom with a special toilet. Where is the shower (מקלחת / دش)? It's outside."]};
  /* floor plans for Special Homes exercise 2 – our own simple drawings (not the book's pictures) */
  const FP=(()=>{
    const bed=(x,y)=>`<rect x="${x}" y="${y}" width="26" height="34" rx="3" fill="#9fb8e6" stroke="#4a5a80"/><rect x="${x+3}" y="${y+3}" width="9" height="7" rx="2" fill="#fff"/><rect x="${x+14}" y="${y+3}" width="9" height="7" rx="2" fill="#fff"/>`;
    const wc=(x,y)=>`<rect x="${x}" y="${y}" width="10" height="6" fill="#fff" stroke="#4a5a80"/><ellipse cx="${x+5}" cy="${y+12}" rx="5" ry="6" fill="#fff" stroke="#4a5a80"/>`;
    const sink=(x,y)=>`<rect x="${x}" y="${y}" width="12" height="9" rx="2" fill="#fff" stroke="#4a5a80"/><circle cx="${x+6}" cy="${y+4.5}" r="2" fill="#9fb8e6"/>`;
    const shower=(x,y)=>`<rect x="${x}" y="${y}" width="18" height="18" fill="#dff1ff" stroke="#4a5a80"/><path d="M${x} ${y}l18 18M${x+18} ${y}l-18 18" stroke="#4a5a80" stroke-width=".8"/>`;
    const sofa=(x,y,w=34,h=14)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#f2c14e" stroke="#9a6b00"/><rect x="${x+3}" y="${y+3}" width="${w-6}" height="${h-6}" rx="2" fill="#f7d77f"/>`;
    const chair=(x,y)=>sofa(x,y,16,16);
    const table=(x,y)=>`<rect x="${x}" y="${y}" width="16" height="10" fill="#8a6a4a"/>`;
    const stove=(x,y)=>`<rect x="${x}" y="${y}" width="18" height="18" fill="#ddd" stroke="#555"/>${[[5,5],[13,5],[5,13],[13,13]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="2.6" fill="none" stroke="#333"/>`).join("")}`;
    const wall=(x,y1,y2)=>`<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#4a5a80" stroke-width="2"/>`;
    const boat=inner=>`<svg viewBox="0 0 300 100" width="100%" role="img"><path d="M14 10h230l50 40-50 40H14q-10 0-10-10V20q0-10 10-10z" fill="#f4ead8" stroke="#4a5a80" stroke-width="2.5"/><path d="M244 10l50 40-50 40z" fill="#c9a27a" stroke="#4a5a80" stroke-width="2"/>${inner}</svg>`;
    const van=inner=>`<svg viewBox="0 0 300 100" width="100%" role="img"><rect x="30" y="4" width="28" height="6" fill="#333"/><rect x="200" y="4" width="28" height="6" fill="#333"/><rect x="30" y="90" width="28" height="6" fill="#333"/><rect x="200" y="90" width="28" height="6" fill="#333"/><rect x="6" y="10" width="288" height="80" rx="14" fill="#fff" stroke="#4a5a80" stroke-width="2.5"/>${inner}</svg>`;
    const two=(a,b)=>`<div class="fpl" dir="ltr" style="display:grid;grid-template-columns:1fr;gap:8px;margin:8px 0;max-width:460px">${[["a",a],["b",b]].map(([k,s])=>`<div style="background:#fff;border:1px solid #c9d2e6;border-radius:12px;padding:4px 6px"><b style="color:#222">${k}</b>${s}</div>`).join("")}</div>`;
    return {
      brenda:two(boat(`${bed(14,22)}${wall(52,10,90)}${wc(58,16)}${sink(58,66)}${wall(80,10,90)}${sofa(92,16)}${sofa(92,70)}${table(140,45)}${wall(190,10,90)}${stove(200,16)}<rect x="200" y="64" width="34" height="12" fill="#ccc" stroke="#555"/>`),
                     boat(`${bed(14,22)}${wall(52,10,90)}${bed(60,22)}${wall(98,10,90)}${wc(104,16)}${sink(104,66)}${wall(128,10,90)}${wc(134,16)}${shower(134,62)}${wall(160,10,90)}${sofa(172,16)}${stove(214,66)}`)),
      mike:two(van(`${bed(20,32)}${wall(64,10,90)}${wc(76,18)}${sink(76,66)}${wall(102,10,90)}${sofa(130,30,44,16)}${stove(260,22)}<rect x="250" y="62" width="34" height="14" fill="#ccc" stroke="#555"/>`),
               van(`${bed(20,32)}${wall(64,10,90)}${wc(70,18)}${shower(82,62)}${wall(106,10,90)}${sofa(120,16)}${chair(126,62)}${table(160,45)}${wall(200,10,90)}${stove(260,22)}<rect x="250" y="62" width="34" height="14" fill="#ccc" stroke="#555"/>`))};
  })();
  const bq=(num,q,x)=>({id:"bk-"+num,num,dim:"read",en:true,...x,q:fixDir(q)+((x&&x.pic)||"")});   // pic: a drawing after the question (not passed through fixDir)
  const bmc=(num,q,o,right,e,pic)=>bq(num,q,{type:"mc",o,right:o[right],keep:true,e,pic,nok:!!pic});
  const C3="<b>3</b> Circle the correct answers.<br>הקיפו את התשובות הנכונות.<br><br>";
  const H3="<b>3</b> Tick.<br>סמנו ב- ✓ מי עשוי להגיד כל משפט.<br><br>";
  const BOOK=[
   {key:"bclara",title:"New Message",minutes:20,qs:[
     bq("2","<b>2</b> Complete.<br>השלימו את הפרטים של קלרה לפי מה שקראתם.<br><br><b>FACT FILE</b>",{type:"fill",fields:[
       {l:"1. Name:",a:["Clara"]},{l:"2. Age:",a:["10","ten"]},{l:"3. Grade:",a:["5","five"]},
       {l:"4. Birthday:",a:["February 6","February 6th","February sixth","6 February","6th February","Feb 6","Feb. 6"]},{l:"5. Favorite school subject:",a:["math","maths","mathematics"]}],
       e:"I'm Clara. … I'm 10 years old. My birthday is February 6. I'm in grade 5. … My favorite subject is math."}),
     bmc("3.1",C3+"1. Clara is writing to a new friend in … .",["Israel","France"],0,"I'm happy to meet a new friend from Israel."),
     bmc("3.2",C3+"2. Clara has … in her class.",["a new teacher","30 students"],1,"There are thirty students in my class."),
     bmc("3.3",C3+"3. At Clara's school, the students have … at school.",["five long days","four long days and one short day"],1,"We go to school five days a week. Wednesdays are short days."),
     bmc("3.4",C3+"4. Clara wants her new friend to … .",["write soon","come to Clara's school"],0,"Please write to me soon."),
     bq("4","<b>4</b> Complete.<br>השלימו את המייל לקלרה לפי מה שנכון לגביכם.",{type:"fill",tpl:"New Message\nHi Clara,\nI'm {0}. I live in {1}.\nI'm happy to meet a new friend from France.\nI'm {2} years old. My birthday is {3}.\nI'm in grade {4}. There are {5} students in my class.\nWe go to school {6} days a week. {7} is a short day.\nWe study a lot of subjects like {8}, {9}, {10}\nand {11}. My favorite subject is {12}.\nI like to {13} and {14}.\nPlease write to me soon.\nFrom,\n{15}",
       fields:["Dana","Israel","11","May 3","5","32","six","Friday","math","English","Hebrew","art","English","play football","read books","Dana"].map(a=>({l:"",a:[a],free:true})),
       e:"תשובה אישית – כותבים באנגלית את הפרטים שלכם."}),
     bq("5","<b>5</b> Write a sentence.<br>כתבו עוד משפט אחד לפחות על בית הספר שלכם או על התחביב שלכם והוסיפו למייל שבתרגיל 4.",{type:"fill",
       fields:[{l:"",a:["My teacher is very nice and funny."],free:true,min:3}],e:"תשובה אישית – משפט אחד לפחות באנגלית."})]},
   {key:"bhomes",title:"Special Homes",minutes:20,qs:[
     bmc("2.1","<b>2</b> Which plan is right? Choose a or b.<br>איזה ציור מתאים לטקסט?<br><br><b>1. Brenda's home:</b>",["a","b"],0,"There is a big living room, a kitchen, one bathroom and one small bedroom.",FP.brenda),
     bmc("2.2","<b>2</b> Which plan is right? Choose a or b.<br>איזה ציור מתאים לטקסט?<br><br><b>2. Mike's home:</b>",["a","b"],0,"There are two rooms in the caravan – a bedroom and a kitchen. … There's also a special sofa in the kitchen. … Where is the shower? It's outside.",FP.mike),
     ...[["1. I sleep in a room with one other kid.",0,"Brenda and her sister sleep on the sofas in the living room."],
         ["2. I live with two other people.",1,"he lives in a flat with his mother and father."],
         ["3. I sleep in the living room.",0,"Brenda and her sister sleep on the sofas in the living room."],
         ["4. I sleep in the kitchen.",1,"There's also a special sofa in the kitchen. Mike sleeps on it."],
         ["5. I have a summer home.",1,"every July and August, they go on a trip in their caravan."]]
       .map(([t,a,e],j)=>bmc("3."+(j+1),H3+t,["Brenda","Mike"],a,e)),
     bq("4","<b>4</b> Answer the questions.<br>ענו על השאלות.<br><br>Do you want to live in a boat house or have a caravan? Why or why not?",{type:"fill",
       fields:[{l:"",a:["I want to have a caravan because I like trips."],free:true,min:4}],e:"תשובה אישית – כתבו באנגלית מה אתם רוצים ולמה (because …)."})]}];
  for(const k in PASSAGES)PASSAGES[k].audio="audio/en5/"+k+".mp3";   // recorded with a natural voice (inworld-tts-2 "Ashley")
  PASSAGES.bclara.audio="audio/en5/clara.mp3";PASSAGES.bhomes.audio="audio/en5/shomes.mp3";   // the same words as the class-text recordings
  /* owner (Dec 2026): the worlds Sentences, Spelling and Class Texts were removed – their questions leave the bank and the exam (ids of the rest stay) */
  const DROP=new Set(["writing","spell","texts"]),WK=WORLDS.filter(w=>!DROP.has(w.id));WK.forEach((w,i)=>w.tag="עולם "+(i+1));
  return {EXAM_Q:32,SHEET,ADJSHEET,checkFree,WORDS,WORLDS:WK,CARDS,QB:QB.filter(q=>!DROP.has(q.w)),QB2:QB2.filter(q=>!DROP.has(q.w)),PASSAGES,FILL,MATCH,MISTAKES,SPELL,PIC,ADJ,PRON,BOOK};
})();
Object.assign(ILL,{
en5New:()=>TILES([["🎸","guitar"],["🎹","piano"],["⚽","goal"],["🏢","building"],["🚌","trip"],["🍬","candy"]],"#e7f0ff"),
en5Words:()=>TILES([["✏️","pencil"],["📏","ruler"],["📓","notebook"],["👵","grandmother"],["🐦","bird"],["🥪","sandwich"]],"#e9f2ff"),
en5Pron:()=>TILES([["🙋","I"],["👦","he"],["👧","she"],["🐶","it"],["👨‍👩‍👧","we"],["👫","they"]],"#efe7ff"),
en5Sent:()=>TILES([["🔤","letter"],["📝","word"],["✍️","sentence"],["❓","question"]],"#e4f6e7"),
en5Spell:()=>TILES([["👂","listen"],["⌨️","type"],["🔤","a b c"],["✅","check"]],"#ffe9ec"),
en5Tobe:()=>TILES([["🙂","I am happy"],["😠","He is angry"],["🥤","She is thirsty"],["🙅","They aren't scared"]],"#d5f5f0"),
en5Read:()=>TILES([["💻","blog"],["📧","email"],["🚌","trip"],["📖","read"]],"#fff3d6"),
en5Listen:()=>TILES([["▶️","play"],["🎧","listen"],["❓","question"],["✅","answer"]],"#efe7ff"),
en5Comp:()=>TILES([["🦎","chameleon"],["🐟","goby fish"],["🐍","snake"],["🎨","colors"]],"#e3f6ea")
});
