/* GRADE 2 · preparation for the gifted screening test, stage B – a LOCKED course (owner, Dec 2026: "do not open the material to everyone;
   whoever wants access sends a message to the admin, and I open it for that user").
   The content is not in this file: this repository is public, so the questions, answers and pictures are published only encrypted
   (g2b/*.bin, built by content/gifted-g2b/build-g2b.mjs from the private source, see vault.mjs). The app gets the key from the server
   (course_key) only for a profile the owner approved (access_grant) or with the admin code, decrypts the files and fills this object (g2bLoad). */
const GIFTED_G2B={math:true,free:true,gifted:true,nobank:true,locked:"ב:gifted2",ready:false,path:"g2b/",ver:"9a2faca379",
  days:Array.from({length:100},(_,i)=>({day:i+1,type:"learn",title:"",learn:[],list:[]})),   // the titles and questions come with the decrypted file
  exams:{},content:{},sims:{},specialDays:{},dims:{},TITLES:{},HINT:{},L:{},
  eq:()=>false,parse:()=>null,answerText:q=>q.right,genSeeded:()=>null,gen:()=>null,fill:()=>null};
if(typeof module!=="undefined")module.exports=GIFTED_G2B;
