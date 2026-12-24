/* GRADE 2 · preparation for the gifted screening test, stage B – a LOCKED course (owner, Dec 2026: "do not open the material to everyone;
   whoever wants access sends a message to the admin, and I open it for that user").
   The content is not in this file: this repository is public, so the questions, answers and pictures are published only encrypted
   (g2b/*.bin, built by content/gifted-g2b/build-g2b.mjs from the private source, see vault.mjs). The app gets the key from the server
   (course_key) only for a profile the owner approved (access_grant) or with the admin code, decrypts the bundle and merges it here (g2bLoad). */
const GIFTED_G2B={soon:true,math:true,free:true,gifted:true,locked:"ב:gifted2",pack:"g2b/",   // soon: hidden from everyone until the content is ready
  steps:[["learn","📖 לומדים"],["quiz","✏️ בוחן יומי"]],dims:{g:"מחוננים שלב ב׳"},
  days:[],content:{},sims:{},specialDays:{},TITLES:{},HINT:{},L:{},DIM:{},QB:[],
  eq:()=>false,parse:()=>null,answerText:q=>q.right,genSeeded:()=>null,gen:()=>null,fill:()=>null};
if(typeof module!=="undefined")module.exports=GIFTED_G2B;
