import {createMusic,STYLE_MUSIC} from './music.js';
{
const {useState,useEffect,useRef,useMemo,useCallback}=React;

/* ---------- נתונים ---------- */
const STYLES=[{id:'all',n:'הכל'},{id:'hiphop',n:'היפ-הופ'},{id:'pop',n:'פופ'},{id:'salsa',n:'סלסה'},{id:'tiktok',n:'טרנדים של טיקטוק'}];
const LEVELS=['','קל','בינוני','מאתגר'];
const GRAD={hiphop:['#13b5a6','#4fd8c6'],pop:['#ff6fa3','#ffa08a'],salsa:['#ff8a3d','#ffc94d'],tiktok:['#2fa8ff','#6fdcff'],workout:['#8b5cf6','#ff6fa3']};
const styleN=id=>(STYLES.find(s=>s.id===id)||{n:'אימון'}).n;
const MOVES={
  bounce:{n:'באונס חימום',tip:'כופפי ברכיים קלות על כל פעימה, הכתפיים רפויות'},
  side:{n:'סטפ-טאץ׳ עם מחיאה',tip:'צעד לצד, הצמדת הרגל השנייה ומחיאת כף'},
  wave:{n:'גל ידיים',tip:'הגל עובר מכף היד, דרך הכתפיים, אל היד השנייה'},
  rock:{n:'רוק גוף',tip:'הטי את פלג הגוף מצד לצד, אגרופים ליד החזה'},
  roof:{n:'תרימי את התקרה',tip:'מרפקים בגובה הכתפיים, דחיפה למעלה על כל פעימה'},
  shimmy:{n:'שימי כתפיים',tip:'כתף קדימה, כתף אחורה, מהר ובקטן'},
  heart:{n:'לב מעל הראש',tip:'הידיים נפגשות ללב, הברכיים ממשיכות לקפוץ'},
  point:{n:'פוינט דיסקו',tip:'יד אחת למעלה באלכסון, השנייה על המותן'},
  salsa:{n:'צעד בסיס',tip:'1-2-3 הפסקה, 5-6-7 הפסקה. משקל עובר מרגל לרגל'},
  spin:{n:'סיבוב',tip:'סיבוב שלם ב-4 פעימות, המבט חוזר קדימה ראשון'},
  hit:{n:'פוזת סיום',tip:'עצרי בדיוק על ה-8 ותחזיקי — זה הרגע שלך'}
};
const mk=(id,title,style,level,bpm,look,segs)=>{let s=0;const steps=segs.map(([m,d,n])=>{const o={m,start:s,end:s+d,n:n||MOVES[m].n,tip:MOVES[m].tip};s+=d;return o});return{id,title,style,level,bpm,look,steps,dur:s}};
// ריקודים של מישל (דמות תלת-ממדית מ-Mixamo). כל ריקוד בנוי מקטעי תנועה:
// קודם לומדים כל קטע (קטע ארוך מתחלק לחלקים של כ-5 שניות, קטע קצר מנוגן פעמיים), ובסוף הכול ברצף עד שמגיעים לדקה לפחות.
const ANIM='models/anims/';
const mk3d=(id,title,style,level,poster,clips)=>{
  const pieces=[],steps=[];let t=0;
  const add=(c,from,to)=>{pieces.push({c,from,to,start:t});t+=to-from};
  clips.forEach(([,d,label,tip],c)=>{
    if(d<4.5){const s=t;add(c,0,d);add(c,0,d);steps.push({m:'',start:s,end:t,n:label,tip});return}
    const parts=Math.ceil(d/5);
    for(let k=0;k<parts;k++){const s=t;add(c,k*d/parts,(k+1)*d/parts);steps.push({m:'',start:s,end:t,n:parts>1?`${label} · חלק ${k+1}`:label,tip:k?'ממשיכים מאיפה שעצרנו. אפשר להאט ל-0.5x':tip})}
  });
  const s=t;let r=0;
  while((r<2||t<60)&&t<95){clips.forEach(([,d],c)=>add(c,0,d));r++}
  steps.push({m:'',start:s,end:t,n:clips.length>1?'הכול ברצף':'כל הריקוד ברצף',tip:'עכשיו בלי עצירות — את רוקדת יחד איתה'});
  return{id,title,style,level,bpm:0,model:'models/michelle.glb',clips:clips.map(c=>ANIM+c[0]+'.json'),pieces,poster:'models/posters/'+poster+'.webp',steps,dur:t};
};
// אימון: רצף תנועות מכל הריקודים, כל תנועה חוזרת על עצמה כמה פעמים. חימום, חלק מרכזי והרגעה.
const WK=[
  ['חימום','silly1',3.833,'קפיצות שמחות','מתחילות בקטן ובשחרור, הגוף מתחמם',50],
  ['חימום','salsa1',2.6,'צעד בסיס סלסה','משקל עובר מרגל לרגל, נושמות עמוק',50],
  ['חימום','maraschino',3.233,'מרסקינו','צעד קדימה, צעד אחורה, נקישת עקב',50],
  ['','hiphop1',6.333,'גרוב היפ-הופ','ברכיים רכות, הכתפיים זזות עם הקצב',90],
  ['','twist',9.433,'טוויסט','מסתובבות על כריות הרגליים',75],
  ['','silly2',5.433,'ידיים משוגעות','גדול וכיפי, הדופק עולה',60],
  ['','salsa2',4.5,'צעד צד סלסה','הירכיים זזות, הכתפיים שקטות',75],
  ['','hiphop2',7.067,'פתיחת היפ-הופ','צעד לצד וקפיצה קטנה',90],
  ['','shuffle',7.5,'שאפל','החלקות קטנות, אפשר להאט ל-0.75x',60],
  ['','salsa4',11.967,'סלסה ברצף','לאט ובביטחון, לא חייבים מושלם',60],
  ['','twerk',15.2,'טוורק','ברכיים כפופות, גב ישר',60],
  ['','arms',21.967,'ידיים בקצב','הרגליים פשוטות, כל העבודה בידיים',66],
  ['הרגעה','rumba',2.367,'רומבה','איטי וגמיש, הדופק יורד',60],
  ['הרגעה','salsa3',2.267,'פתיחה רכה','תנועה רחבה ונשימה ארוכה',60]];
const mkWorkout=mins=>{
  const f=mins/15,names=[...new Set(WK.map(w=>w[1]))],pieces=[],steps=[];let t=0;
  WK.forEach(([ph,clip,d,n,tip,sec])=>{const c=names.indexOf(clip),s=t,reps=Math.max(1,Math.round(sec*f/d));
    for(let r=0;r<reps;r++){pieces.push({c,from:0,to:d,start:t});t+=d}
    steps.push({m:'',start:s,end:t,n:ph?`${ph} · ${n}`:n,tip})});
  return{id:'wk'+mins,title:`אימון ${mins} דקות`,style:'workout',level:mins<10?1:2,bpm:0,workout:mins,model:'models/michelle.glb',clips:names.map(c=>ANIM+c+'.json'),pieces,poster:'models/posters/tt-shuffle.webp',steps,dur:t};
};
const WORKOUTS=[5,10,15].map(mkWorkout);
const DANCES=[
  mk3d('hh3d','היפ-הופ עם מישל','hiphop',1,'hh3d',[['hiphop1',6.333,'גרוב בסיסי','ברכיים רכות, הכתפיים זזות עם הקצב']]),
  mk3d('hh-groove','גרוב היפ-הופ','hiphop',2,'hh-groove',[['hiphop2',7.067,'פתיחה','צעד לצד וקפיצה קטנה, הידיים משוחררות'],['hiphop3',15.333,'הקומבו','הקומבו הארוך, חלק אחרי חלק']]),
  mk3d('hh-snake','נחש היפ-הופ','hiphop',3,'hh-snake',[['snake',15.267,'גל נחש','הגוף זורם מהחזה, דרך הבטן, אל האגן']]),
  mk3d('pop-silly','פופ שטותי','pop',1,'pop-silly',[['silly1',3.833,'קפיצות שמחות','לשחרר את הגוף, אין דרך לטעות'],['silly2',5.433,'ידיים משוגעות','גדול וכיפי, כמו במסיבה']]),
  mk3d('pop-twist','טוויסט','pop',1,'pop-twist',[['twist',9.433,'טוויסט','מסתובבות על כריות הרגליים, הידיים הולכות לצד השני']]),
  mk3d('pop-mara','צעד מרסקינו','pop',2,'pop-mara',[['maraschino',3.233,'מרסקינו','צעד קדימה, צעד אחורה ונקישת עקב']]),
  mk3d('sal-basic','סלסה בסיסית','salsa',1,'sal-basic',[['salsa1',2.6,'צעד בסיס','1-2-3 הפסקה, המשקל עובר מרגל לרגל'],['salsa2',4.5,'צעד צד','הירכיים זזות, הכתפיים נשארות שקטות'],['salsa3',2.267,'פתיחה','פתיחה לצד עם יד מורמת']]),
  mk3d('sal-rumba','סלסה ורומבה','salsa',2,'sal-rumba',[['salsa4',11.967,'סלסה ברצף','רצף הצעדים המלא, לאט ובביטחון'],['rumba',2.367,'רומבה','איטי וגמיש, הירכיים מובילות']]),
  mk3d('tt-arms','ידיים בקצב','tiktok',2,'tt-arms',[['arms',21.967,'ידיים','הרגליים פשוטות, כל העבודה בידיים']]),
  mk3d('tt-twerk','טוורק','tiktok',2,'tt-twerk',[['twerk',15.2,'טוורק','ברכיים כפופות, גב ישר, האגן עובד']]),
  mk3d('tt-shuffle','שאפל וראנינג מן','tiktok',3,'tt-shuffle',[['shuffle',7.5,'שאפל','החלקות קטנות על כריות הרגליים'],['runningman',10.833,'ראנינג מן','ברך למעלה, והרגל השנייה מחליקה אחורה']])
];

/* ---------- זמן ושמירה ---------- */
const dk=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>dk(new Date());
const daysAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return dk(d)};
const KEY='dance-app-v1';
const fresh=()=>({v:1,done:{},days:{}});
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1&&!s.sample)return s}catch(e){}return fresh()};
const save=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const streakOf=days=>{let n=0,i=(days[today()]||0)>=60?0:1;while((days[daysAgo(i)]||0)>=60){n++;i++}return n};
/* ---------- מוזיקה ---------- */
// ביט מובנה (music.js) או שיר שהיא בוחרת מהטלפון. השיר נשמר בטלפון (IndexedDB) כדי שלא תצטרך לבחור שוב.
let AC=null,MUS=null;
const music=()=>{if(!MUS){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){} // באייפון: לנגן גם כשהמתג על שקט
  AC=new C();MUS=createMusic(AC)}
  if(AC.state!=='running')AC.resume().catch(()=>{});return MUS};
// שירים חינמיים של Kevin MacLeod (incompetech.com), ברישיון CC BY 4.0. חובה להשאיר את הקרדיט בנגן.
const TRACKS={hiphop:[['wepa','Wepa'],['galactic-rap','Galactic Rap']],pop:[['paradise-found','Paradise Found'],['realizer','Realizer']],
  salsa:[['electro-cabello','Electro Cabello'],['notanico-merengue','Notanico Merengue']],tiktok:[['club-seamus','Club Seamus'],['brain-dance','Brain Dance']],
  // באימון: פלייליסט של שירים שמתנגנים ברצף (כ-20 דקות), כדי שאף שיר לא יחזור באמצע
  workout:[['pl','פלייליסט אימון',[['disco-con-tutti','Disco con Tutti'],['raving-energy','Raving Energy'],['nonstop','Nonstop'],['laserpack','Laserpack'],['realizer','Realizer']]],
    ['getting-it-done','Getting it Done'],['newer-wave','Newer Wave']]};
const MKEY='dance-music';
const loadMusic=()=>{const d={mode:'track',pick:{},vol:.7,v:2};try{const m=JSON.parse(localStorage.getItem(MKEY)||'{}');return m.v===2?{...d,...m}:d}catch(e){return d}};
const idb=(mode,fn)=>new Promise((res,rej)=>{const r=indexedDB.open('dance-app',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');
  r.onsuccess=()=>{const tx=r.result.transaction('kv',mode),q=fn(tx.objectStore('kv'));tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error)};r.onerror=()=>rej(r.error)});
const fmt=s=>{s=Math.max(0,Math.floor(s));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};

/* ---------- הדמות הרוקדת ---------- */
const L=(a,b,k)=>a+(b-a)*k, sm=x=>x*x*(3-2*x), S=Math.sin, C=Math.cos, P=Math.PI;
const BASE={bx:0,tilt:0,sx:1,la:[.25,.2],ra:[.25,.2],ll:[.08,0],rl:[.08,0],head:0};
function movePose(m,b){
  const p={...BASE,la:[...BASE.la],ra:[...BASE.ra],ll:[...BASE.ll],rl:[...BASE.rl]};
  const d=Math.abs(S(P*b)), k=1-d, bk=.28*Math.abs(C(P*b));
  p.ll=[.1,bk];p.rl=[.1,bk];
  if(m==='bounce'){p.la=[.35+.2*k,.5];p.ra=[.35+.2*k,.5];p.head=.05*S(P*b)}
  else if(m==='side'){const ph=S(P*b/2),c=Math.abs(C(P*b));p.bx=.1*ph;p.ll=[.1+.18*Math.max(0,ph),bk*.5];p.rl=[.1+.18*Math.max(0,-ph),bk*.5];p.la=[L(.9,-.25,c),L(.3,-1.5,c)];p.ra=[L(.9,-.25,c),L(.3,-1.5,c)]}
  else if(m==='wave'){const w=2*P*b/2;p.la=[1.55,.7*S(w)];p.ra=[1.55,.7*S(w-1.4)];p.tilt=.08*S(w-.7)}
  else if(m==='rock'){p.tilt=.2*S(P*b);p.la=[.45,2.1];p.ra=[.45,2.1];p.ll=[.16,.35];p.rl=[.16,.35];p.head=-.1*S(P*b)}
  else if(m==='roof'){const q=d;p.la=[1.45+.45*q,1.45-.25*q];p.ra=[1.45+.45*q,1.45-.25*q];p.head=.08*q}
  else if(m==='shimmy'){const q=S(4*P*b);p.tilt=.07*q;p.la=[.45+.15*q,2.0];p.ra=[.45-.15*q,2.0];p.ll=[.14,.22];p.rl=[.14,.22]}
  else if(m==='heart'){p.la=[2.6,1.25];p.ra=[2.6,1.25];p.tilt=.06*S(P*b);p.head=.06*S(P*b)}
  else if(m==='point'){const f=b%2,up=f<1?sm(Math.min(1,f*2)):1-sm(Math.min(1,(f-1)*2));p.ra=[L(.7,2.55,up),.15];p.la=[.65,-2.2];p.tilt=L(-.08,.1,up);p.rl=[.12+.1*up,.1];p.head=L(.1,-.15,up)}
  else if(m==='salsa'){const q=b%4,st=q<3?S(P*q):0;p.bx=.05*S(P*b/2);p.tilt=.06*S(P*b);p.la=[1.0,1.1];p.ra=[1.0,1.1];p.ll=[.08,.32*Math.max(0,st)];p.rl=[.08,.32*Math.max(0,-st)+(q>=3?.1:0)]}
  else if(m==='spin'){const c=C(P*b/2);p.sx=Math.sign(c||1)*Math.max(.15,Math.abs(c));p.la=[1.4,.3];p.ra=[1.4,.3]}
  else if(m==='hit'){const h=Math.min(1,(b%8)/1.2),e=sm(h);p.ra=[L(.3,2.8,e),0];p.la=[L(.3,.65,e),L(.2,-2.2,e)];p.ll=[L(.1,.26,e),0];p.rl=[L(.1,.26,e),0];p.tilt=L(0,-.1,e);p.head=L(0,.15,e)}
  return p;
}
const mixPose=(a,b,k)=>({bx:L(a.bx,b.bx,k),tilt:L(a.tilt,b.tilt,k),sx:L(a.sx,b.sx,k),head:L(a.head,b.head,k),la:a.la.map((v,i)=>L(v,b.la[i],k)),ra:a.ra.map((v,i)=>L(v,b.ra[i],k)),ll:a.ll.map((v,i)=>L(v,b.ll[i],k)),rl:a.rl.map((v,i)=>L(v,b.rl[i],k))});
function poseAt(dance,t){
  const b=t*dance.bpm/60, st=dance.steps, i=Math.max(0,st.findIndex(s=>t<s.end)), s=st[i<0?st.length-1:i];
  const cur=movePose(s.m,b); const k=(t-s.start)/.45;
  if(i>0&&k<1)return mixPose(movePose(st[i-1].m,b),cur,sm(Math.max(0,k)));
  return cur;
}
function drawDancer(ctx,w,h,dance,t,flip){
  ctx.clearRect(0,0,w,h);
  const H=Math.min(h*.78,w*1.25), g=h*.93, p=poseAt(dance,t), lk=dance.look, b=t*dance.bpm/60;
  const T=.3*H,UA=.15*H,FA=.14*H,TH=.23*H,SH=.23*H,HR=.095*H;
  const leg=(dir,[a,kn])=>{const a1=a+kn,hx=dir*.05*H;const kx=hx+dir*S(a1)*TH,ky=C(a1)*TH;const a2=a1-2*kn;return[hx,0,kx,ky,kx+dir*S(a2)*SH,ky+C(a2)*SH]};
  const Lg=leg(-1,p.ll),Rg=leg(1,p.rl), low=Math.max(Lg[5],Rg[5]);
  const cx=w/2+p.bx*H, hy=g-low-.03*H;
  // צל ותאורת קצב
  const pulse=1-((b%1));
  ctx.save();ctx.translate(cx,g);ctx.fillStyle=`rgba(226,54,116,${.18+.15*pulse})`;ctx.beginPath();ctx.ellipse(0,0,H*(.32+.04*pulse),H*.055,0,0,2*P);ctx.fill();ctx.restore();
  ctx.save();ctx.translate(cx,hy);if(flip)ctx.scale(-1,1);ctx.scale(p.sx,1);
  ctx.lineCap='round';ctx.lineJoin='round';
  const sx0=S(p.tilt)*T, sy0=-C(p.tilt)*T;
  const nx=sx0+S(p.tilt+p.head)*(.06*H), ny=sy0-C(p.tilt+p.head)*(.06*H)-HR*.9;
  // קוקו מאחור
  const sw=.35*S(2*P*b/2);
  ctx.strokeStyle=lk.hair;ctx.lineWidth=HR*.55;ctx.beginPath();ctx.moveTo(nx+HR*.6,ny-HR*.5);ctx.quadraticCurveTo(nx+HR*1.6,ny+HR*.2,nx+HR*(1.2+sw),ny+HR*1.6);ctx.stroke();
  // רגליים
  for(const G of [Lg,Rg]){ctx.strokeStyle=lk.pants;ctx.lineWidth=.075*H;ctx.beginPath();ctx.moveTo(G[0],G[1]);ctx.lineTo(G[2],G[3]);ctx.lineTo(G[4],G[5]);ctx.stroke();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(G[4]+(G[0]<0?-1:1)*.025*H,G[5]+.01*H,.05*H,.028*H,0,0,2*P);ctx.fill();ctx.strokeStyle='#e23674';ctx.lineWidth=.008*H;ctx.stroke()}
  // גוף
  ctx.strokeStyle=lk.top;ctx.lineWidth=.17*H;ctx.beginPath();ctx.moveTo(0,-.02*H);ctx.lineTo(sx0*.92,sy0*.92);ctx.stroke();
  ctx.fillStyle=lk.pants;ctx.beginPath();ctx.moveTo(-.1*H,.03*H);ctx.lineTo(.1*H,.03*H);ctx.lineTo(.085*H,-.06*H);ctx.lineTo(-.085*H,-.06*H);ctx.closePath();ctx.fill();
  // ידיים
  const px=C(p.tilt)*.085*H, py=S(p.tilt)*.085*H;
  const arm=(dir,[a1,a2])=>{const ox=sx0+dir*px,oy=sy0+dir*py;const ex=ox+dir*S(a1)*UA,ey=oy+C(a1)*UA,a=a1+a2,hx=ex+dir*S(a)*FA,hy2=ey+C(a)*FA;
    ctx.strokeStyle=lk.top;ctx.lineWidth=.07*H;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(L(ox,ex,.55),L(oy,ey,.55));ctx.stroke();
    ctx.strokeStyle='#f1b48f';ctx.lineWidth=.05*H;ctx.beginPath();ctx.moveTo(L(ox,ex,.5),L(oy,ey,.5));ctx.lineTo(ex,ey);ctx.lineTo(hx,hy2);ctx.stroke();
    ctx.fillStyle='#f1b48f';ctx.beginPath();ctx.arc(hx,hy2,.032*H,0,2*P);ctx.fill()};
  arm(-1,p.la);arm(1,p.ra);
  // צוואר וראש
  ctx.strokeStyle='#f1b48f';ctx.lineWidth=.05*H;ctx.beginPath();ctx.moveTo(sx0,sy0);ctx.lineTo(nx,ny+HR*.8);ctx.stroke();
  ctx.fillStyle='#f6c3a1';ctx.beginPath();ctx.arc(nx,ny,HR,0,2*P);ctx.fill();
  ctx.fillStyle=lk.hair;ctx.beginPath();ctx.arc(nx,ny,HR*1.04,P*1.02,P*1.98);ctx.quadraticCurveTo(nx+HR*.4,ny-HR*.35,nx-HR*.2,ny-HR*.55);ctx.quadraticCurveTo(nx-HR*.7,ny-HR*.4,nx-HR*1.02,ny-HR*.05);ctx.fill();
  if(p.sx>0){ctx.fillStyle='#2b0f1e';ctx.beginPath();ctx.arc(nx-HR*.36,ny+HR*.08,HR*.1,0,2*P);ctx.arc(nx+HR*.36,ny+HR*.08,HR*.1,0,2*P);ctx.fill();
    ctx.strokeStyle='#c2245e';ctx.lineWidth=HR*.12;ctx.beginPath();ctx.arc(nx,ny+HR*.3,HR*.32,.2*P,.8*P);ctx.stroke();
    ctx.fillStyle='rgba(255,79,139,.35)';ctx.beginPath();ctx.arc(nx-HR*.62,ny+HR*.38,HR*.16,0,2*P);ctx.arc(nx+HR*.62,ny+HR*.38,HR*.16,0,2*P);ctx.fill()}
  else{ctx.fillStyle=lk.hair;ctx.beginPath();ctx.arc(nx,ny,HR*1.02,0,2*P);ctx.fill()}
  ctx.restore();
}
function Dancer({dance,t,flip,still}){
  const cv=useRef(null),sz=useRef([0,0]);
  const paint=useCallback(()=>{const c=cv.current;if(!c)return;const [w,h]=sz.current;if(!w)return;const ctx=c.getContext('2d');ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);drawDancer(ctx,w,h,dance,t,flip)},[dance,t,flip]);
  useEffect(()=>{const c=cv.current;const ro=new ResizeObserver(()=>{const r=c.getBoundingClientRect();sz.current=[r.width,r.height];c.width=r.width*devicePixelRatio;c.height=r.height*devicePixelRatio;paint()});ro.observe(c);return()=>ro.disconnect()},[paint]);
  useEffect(paint,[paint]);
  return <canvas ref={cv} className="absolute inset-0 w-full h-full" aria-label={still?'':'הדמות המדריכה רוקדת'}/>;
}

function Stage3D({dance,t,flip}){
  const box=useRef(null),st=useRef(null),[pct,setPct]=useState(0),[ready,setReady]=useState(false),[err,setErr]=useState(false);
  useEffect(()=>{let dead=false,s=null;
    import('./stage3d.js').then(m=>{if(dead)return;s=m.createStage(box.current,dance,{onReady:()=>setReady(true),onProgress:setPct,onError:()=>setErr(true)});st.current=s})
      .catch(()=>setErr(true));
    return()=>{dead=true;s&&s.dispose();st.current=null}},[dance.id]);
  useEffect(()=>{st.current&&st.current.setTime(t)},[t,ready]);
  return <div ref={box} className="absolute inset-0" style={{transform:flip?'scaleX(-1)':''}}>
    {!ready&&!err&&<div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white font-bold"><span>הרקדנית מתכוננת…</span><span className="w-40 h-2 rounded-full bg-white/30 overflow-hidden"><span className="block h-full bg-white transition-all" style={{width:Math.round(pct*100)+'%'}}/></span></div>}
    {err&&<p className="absolute inset-0 grid place-items-center text-white text-center p-4">לא הצלחתי לטעון את הדמות. בדקי את החיבור לאינטרנט ונסי שוב.</p>}
  </div>;
}

/* ---------- אייקונים ---------- */
const PATHS={
  play:'M8 5v14l11-7z',pause:'M6 5h4v14H6zM14 5h4v14h-4z',
  back:'M9.3 5.3 8 6.6 13.4 12 8 17.4l1.3 1.3L16 12z',
  loop:'M7 7h10v3l4-4-4-4v3H5v6h2zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2z',
  cam:'M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11z',
  flip:'M11 1h2v22h-2zM3 5a2 2 0 0 1 2-2h4v2H5v14h4v2H5a2 2 0 0 1-2-2zm12-2h2v2h-2zm4 0a2 2 0 0 1 2 2h-2zm0 4h2v2h-2zm0 4h2v2h-2zm0 4h2v2h-2zm0 4h2a2 2 0 0 1-2 2zm-4 0h2v2h-2z',
  check:'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
  flame:'M13.5.7s.7 2.6.7 4.8c0 2-1.3 3.7-3.4 3.7S7.3 7.5 7.3 5.5v-.4C5.3 7.6 4 10.8 4 14.3 4 18.6 7.6 22 12 22s8-3.4 8-7.7C20 9 17.5 4.3 13.5.7z',
  home:'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  chart:'M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z',
  upload:'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z'
};
const Ic=({n,c='w-6 h-6'})=><svg viewBox="0 0 24 24" className={c} fill="currentColor" aria-hidden="true"><path d={PATHS[n]}/></svg>;
function Butterfly({c,c2,s,f}){return <svg viewBox="0 0 50 40" width={s} height={s*.8} aria-hidden="true">
  <g className="wing" style={{'--f':f}}><path d="M25 20C19 6 4 2 3 12c-1 7 10 10 22 8z" fill={c}/><path d="M25 20c-6 3-15 9-12 15 3 4 9-4 12-15z" fill={c2}/><path d="M25 20C31 6 46 2 47 12c1 7-10 10-22 8z" fill={c}/><path d="M25 20c6 3 15 9 12 15-3 4-9-4-12-15z" fill={c2}/></g>
  <ellipse cx="25" cy="21" rx="1.8" ry="9" fill="#2b0f1e"/><path d="M25 12q-3-6-6-7M25 12q3-6 6-7" stroke="#2b0f1e" strokeWidth="1" fill="none"/></svg>}
const FLIES=[[8,12,46,'#ffd23f','#fff3b0',14,0,'.45s'],[78,8,34,'#ffffff','#ffd1e1',18,-4,'.38s'],[62,38,28,'#16c2b0','#b6f3eb',16,-8,'.5s'],[12,52,38,'#fff','#ffd23f',20,-2,'.42s'],[85,64,44,'#ffd23f','#ff9fc1',15,-6,'.47s'],[30,80,30,'#b6f3eb','#fff',17,-10,'.4s'],[50,6,24,'#ffe680','#fff',19,-3,'.36s'],[70,88,36,'#fff','#16c2b0',22,-7,'.44s']];
const Sky=()=><div className="fixed inset-0 pointer-events-none overflow-hidden opacity-40" aria-hidden="true">
  {FLIES.map(([x,y,s,c,c2,d,dl,f],i)=><div key={i} className="bf" style={{left:x+'%',top:y+'%','--d':d+'s','--dl':dl+'s'}}><Butterfly c={c} c2={c2} s={s} f={f}/></div>)}</div>;

/* ---------- מסך בית ---------- */
function WeekStrip({days}){
  const names=['א','ב','ג','ד','ה','ו','ש'];
  return <div className="grid grid-cols-7 gap-1.5 mt-4">{[6,5,4,3,2,1,0].map(n=>{const d=new Date();d.setDate(d.getDate()-n);const ok=(days[dk(d)]||0)>=60;
    return <div key={n} className={`flex flex-col items-center rounded-2xl py-2 ${n===0?'bg-blush ring-2 ring-rose':'bg-blush/60'}`}>
      <span className="text-[13px] font-bold text-ink/60">{names[d.getDay()]}</span>
      <span className={`mt-1 grid place-items-center w-8 h-8 rounded-full ${ok?'bg-rose':'bg-white border-2 border-dashed border-rose/40'}`}>{ok?<Butterfly c="#ffd23f" c2="#fff" s={24} f="0s"/>:null}</span></div>})}</div>;
}
function DanceCard({d,done,onOpen}){
  const g=GRAD[d.style];
  return <button onClick={()=>onOpen(d.id)} className="text-right bg-white rounded-3xl overflow-hidden shadow-lg shadow-rose-deep/30 active:scale-[.98] transition">
    <div className="relative h-36" style={{background:`linear-gradient(160deg,${g[0]},${g[1]})`}}>
      {d.model?<img src={d.poster} alt="" className="absolute inset-0 w-full h-full object-cover"/>:<Dancer dance={d} t={d.steps[Math.min(2,d.steps.length-1)].start+.6} still/>}
      {d.model&&<span className="absolute bottom-2 left-2 bg-ink/70 text-white text-[13px] font-bold rounded-full px-2.5 py-0.5">תלת-ממד</span>}
      <span className="absolute top-2 right-2 bg-white/90 text-ink text-[13px] font-bold rounded-full px-2.5 py-0.5">{styleN(d.style)}</span>
      {done&&<span className="absolute top-2 left-2 bg-mint text-white rounded-full w-8 h-8 grid place-items-center" title="למדת"><Ic n="check" c="w-5 h-5"/></span>}
    </div>
    <div className="p-3">
      <div className="font-t text-lg leading-tight text-ink">{d.title}</div>
      <div className="flex items-center gap-2 mt-1 text-[13px] text-ink/70"><span className="flex gap-0.5" aria-label={'רמה '+LEVELS[d.level]}>{[1,2,3].map(i=><i key={i} className={`block w-2 h-2 rounded-full ${i<=d.level?'bg-rose':'bg-rose/20'}`}/>)}</span>{LEVELS[d.level]} · {fmt(d.dur)} דק׳ · {d.steps.length} צעדים</div>
    </div></button>;
}
function Home({st,onOpen}){
  const [sty,setSty]=useState('all'),[lv,setLv]=useState(0);
  const list=DANCES.filter(d=>(sty==='all'||d.style===sty)&&(!lv||d.level===lv));
  const todaySec=st.days[today()]||0, streak=streakOf(st.days), pct=Math.min(100,todaySec/60*100);
  const next=DANCES.find(d=>!st.done[d.id])||DANCES[0];
  return <div className="max-w-3xl mx-auto px-4 pt-[max(20px,env(safe-area-inset-top))] pb">
    <header className="flex items-center justify-between text-white">
      <div><p className="text-white/85 font-medium">היי רקדנית</p><h1 className="font-t text-[40px] leading-[1.05]">בואי נרקוד</h1></div>
      <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5 font-bold"><Ic n="flame" c="w-5 h-5 text-sun"/>{streak} ימים</div>
    </header>
    <section className="mt-5 bg-white rounded-[28px] p-4 shadow-xl shadow-rose-deep/30">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <h2 className="font-t text-2xl leading-tight">אתגר דקה ביום</h2>
          <p className="text-ink/70 text-[15px]">{todaySec>=60?'הושלם להיום! הרצף שלך ממשיך.':`עוד ${Math.ceil(60-todaySec)} שניות של ריקוד היום כדי לשמור על הרצף`}</p>
        </div>
        <div className="text-center"><div className="font-t text-[44px] leading-none text-rose">{streak}</div><div className="text-[13px] font-bold text-ink/60">ימי רצף</div></div>
      </div>
      <div className="mt-3 h-3 rounded-full bg-blush overflow-hidden"><div className="h-full rounded-full bg-gradient-to-l from-rose to-sun transition-all" style={{width:pct+'%'}}/></div>
      <WeekStrip days={st.days}/>
      <button onClick={()=>onOpen(next.id)} className="mt-4 w-full min-h-[52px] rounded-2xl bg-rose text-white font-bold text-lg flex items-center justify-center gap-2 shadow-lg shadow-rose/40 active:scale-[.98] transition"><Ic n="play"/>{todaySec>=60?'עוד ריקוד בשביל הכיף':'לרקוד את הדקה של היום'} · {next.title}</button>
    </section>
    <section className="mt-4 rounded-[28px] p-4 text-white shadow-xl shadow-rose-deep/30" style={{background:`linear-gradient(150deg,${GRAD.workout[0]},${GRAD.workout[1]})`}}>
      <div className="flex items-center gap-2"><Ic n="flame" c="w-6 h-6 text-sun"/><h2 className="font-t text-2xl leading-tight">אימון ריקוד</h2></div>
      <p className="text-white/90 text-[15px] leading-snug mt-0.5">חימום, תנועות מכל הסגנונות ברצף, והרגעה בסוף. רק ללחוץ ולרקוד יחד עם מישל.</p>
      <div className="grid grid-cols-3 gap-2 mt-3">{WORKOUTS.map(w=><button key={w.id} onClick={()=>onOpen(w.id)} aria-label={w.title} className="min-h-[64px] rounded-2xl bg-white text-ink flex flex-col items-center justify-center active:scale-[.97] transition shadow"><span className="font-t text-3xl leading-none text-rose">{w.workout}</span><span className="text-[13px] font-bold text-ink/60">דקות</span></button>)}</div>
    </section>
    <h2 className="font-t text-2xl text-white mt-7">בחרי ריקוד</h2>
    <div className="flex gap-2 overflow-x-auto nobar mt-2 -mx-4 px-4 pb-1" role="tablist" aria-label="סגנון">
      {STYLES.map(s=><button key={s.id} role="tab" aria-selected={sty===s.id} onClick={()=>setSty(s.id)} className={`shrink-0 min-h-[44px] px-4 rounded-full font-bold transition ${sty===s.id?'bg-white text-rose shadow':'bg-white/20 text-white'}`}>{s.n}</button>)}
    </div>
    <div className="flex gap-2 mt-2" aria-label="רמת קושי">
      {[0,1,2,3].map(l=><button key={l} onClick={()=>setLv(l)} aria-pressed={lv===l} className={`min-h-[40px] px-3 rounded-full text-[15px] font-medium border-2 transition ${lv===l?'bg-sun border-sun text-ink':'border-white/50 text-white'}`}>{l?LEVELS[l]:'כל הרמות'}</button>)}
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
      {list.map(d=><DanceCard key={d.id} d={d} done={!!st.done[d.id]} onOpen={onOpen}/>)}
      {!list.length&&<p className="col-span-full text-white text-center py-8">אין עדיין ריקוד בשילוב הזה. נסי רמה אחרת.</p>}
    </div>
  </div>;
}

/* ---------- מסך התקדמות ---------- */
function Progress({st,setSt}){
  const [ask,setAsk]=useState(false);
  const learned=DANCES.filter(d=>st.done[d.id]), streak=streakOf(st.days);
  const total=Object.values(st.days).reduce((a,b)=>a+b,0);
  const best=(()=>{let b=0,c=0;for(let i=60;i>=0;i--){if((st.days[daysAgo(i)]||0)>=60){c++;b=Math.max(b,c)}else c=0}return b})();
  return <div className="max-w-3xl mx-auto px-4 pt-[max(20px,env(safe-area-inset-top))] pb text-white">
    <h1 className="font-t text-[40px] leading-[1.05]">ההתקדמות שלי</h1>
    <div className="grid grid-cols-3 gap-2 mt-4">
      {[[streak,'ימי רצף'],[best,'הרצף הכי ארוך'],[Math.round(total/60),'דקות ריקוד']].map(([v,l])=><div key={l} className="bg-white rounded-3xl p-3 text-center text-ink"><div className="font-t text-4xl text-rose leading-none">{v}</div><div className="text-[13px] font-bold text-ink/60 mt-1">{l}</div></div>)}
    </div>
    <section className="bg-white rounded-[28px] p-4 mt-4 text-ink">
      <h2 className="font-t text-xl">ארבעה שבועות אחרונים</h2>
      <p className="text-[14px] text-ink/60">כל פרפר הוא יום שבו רקדת לפחות דקה</p>
      <div className="grid grid-cols-7 gap-1.5 mt-3">{Array.from({length:28},(_,i)=>27-i).map(n=>{const s=st.days[daysAgo(n)]||0;return <div key={n} title={daysAgo(n)} className={`aspect-square rounded-xl grid place-items-center ${s>=60?'bg-rose':s>0?'bg-rose/25':'bg-blush'} ${n===0?'ring-2 ring-sun':''}`}>{s>=60&&<Butterfly c="#ffd23f" c2="#fff" s={26} f="0s"/>}</div>})}</div>
    </section>
    <section className="bg-white rounded-[28px] p-4 mt-4 text-ink">
      <h2 className="font-t text-xl">ריקודים שלמדתי · {learned.length} מתוך {DANCES.length}</h2>
      <div className="mt-2 h-3 rounded-full bg-blush overflow-hidden"><div className="h-full bg-mint rounded-full" style={{width:learned.length/DANCES.length*100+'%'}}/></div>
      <ul className="mt-3 divide-y divide-blush">{DANCES.map(d=><li key={d.id} className="flex items-center gap-3 py-2.5"><span className={`w-8 h-8 rounded-full grid place-items-center ${st.done[d.id]?'bg-mint text-white':'bg-blush text-ink/30'}`}><Ic n="check" c="w-5 h-5"/></span><span className="flex-1 font-medium">{d.title}</span><span className="text-[13px] text-ink/60">{styleN(d.style)} · {LEVELS[d.level]}</span></li>)}</ul>
    </section>
    <div className="mt-5 text-center">
      {!ask?<button onClick={()=>setAsk(true)} className="min-h-[44px] px-5 rounded-full border-2 border-white/60 font-bold">איפוס כל ההתקדמות</button>
      :<div className="bg-white text-ink rounded-3xl p-4 pop"><p className="font-bold">לאפס את הרצף ואת הריקודים שסימנת? אי אפשר לבטל.</p><div className="flex gap-2 justify-center mt-3"><button onClick={()=>{setSt({v:1,done:{},days:{}});setAsk(false)}} className="min-h-[44px] px-5 rounded-full bg-rose text-white font-bold">כן, לאפס</button><button onClick={()=>setAsk(false)} className="min-h-[44px] px-5 rounded-full bg-blush font-bold">ביטול</button></div></div>}
    </div>
  </div>;
}

/* ---------- הנגן החכם ---------- */
function Player({dance,st,setSt,onBack,toast}){
  const [playing,setPlaying]=useState(false),[rate,setRate]=useState(1),[t,setT]=useState(0);
  const [A,setA]=useState(null),[B,setB]=useState(null),[loop,setLoop]=useState(false);
  const [flip,setFlip]=useState(false),[mirror,setMirror]=useState(false),[cam,setCam]=useState('off');
  const [own,setOwn]=useState(dance.video||null),[ownDur,setOwnDur]=useState(60),[selfVid,setSelfVid]=useState(null),[ended,setEnded]=useState(false);
  const tR=useRef(0),vid=useRef(null),camV=useRef(null),stream=useRef(null),selfV=useRef(null),bar=useRef(null),live=useRef({});
  const dur=own?ownDur:dance.dur;
  const steps=own?Array.from({length:Math.ceil(ownDur/8)},(_,i)=>({m:'',start:i*8,end:Math.min(ownDur,i*8+8),n:'קטע '+(i+1),tip:'קטע של 8 שניות מהסרטון שלך'})):dance.steps;
  const cur=steps.find(s=>t<s.end)||steps[steps.length-1];
  const count=Math.floor(t*dance.bpm/60)%8+1;

  const addPractice=sec=>setSt(s=>({...s,days:{...s.days,[today()]:(s.days[today()]||0)+sec}}));
  const [mus,setMus]=useState(loadMusic),[song,setSong]=useState(null);const songA=useRef(null);
  const musicOn=playing&&!own;
  const [pl,setPl]=useState(0);
  const tracks=TRACKS[dance.style]||TRACKS.pop, ti=Math.min(mus.pick[dance.style]||0,tracks.length-1), list=tracks[ti][2], track=list?list[pl%list.length]:tracks[ti];
  const audioSrc=mus.mode==='track'?'music/'+track[0]+'.m4a':mus.mode==='song'&&song?song.url:null;
  const fileMode=mus.mode==='track'||mus.mode==='song';
  useEffect(()=>{try{localStorage.setItem(MKEY,JSON.stringify(mus))}catch(e){}},[mus]);
  useEffect(()=>{let url;idb('readonly',x=>x.get('song')).then(v=>{if(v&&v.blob){url=URL.createObjectURL(v.blob);setSong({url,name:v.name})}}).catch(()=>{});return()=>url&&URL.revokeObjectURL(url)},[]);
  useEffect(()=>{const m=MUS;if(m){if(musicOn&&mus.mode==='beat'){m.setRate(rate);m.setVolume(mus.vol);m.start(dance.style)}else m.stop()}
    const a=songA.current;if(a){a.volume=mus.vol;a.playbackRate=rate;if(musicOn&&fileMode)a.play().catch(()=>{});else a.pause()}},[musicOn,rate,mus,audioSrc,dance.style]);
  useEffect(()=>()=>{MUS&&MUS.stop()},[]);
  // בלחיצה הראשונה: לפתוח את השמע (דפדפנים בטלפון מאפשרים צליל רק אחרי נגיעה)
  const prime=e=>{music();const a=songA.current;if(a&&a.paused&&(fileMode||e.target.closest('[data-song]')))a.play().then(()=>{if(!(live.current.musicOn&&live.current.fileMode))a.pause()}).catch(()=>{})};
  const pickSong=e=>{const f=e.target.files[0];if(!f)return;idb('readwrite',x=>x.put({blob:f,name:f.name},'song')).catch(()=>{});
    setSong(o=>{o&&URL.revokeObjectURL(o.url);return{url:URL.createObjectURL(f),name:f.name}});setMus(m=>({...m,mode:'song'}))};
  live.current={playing,rate,loop,A,B,dur,own,addPractice,musicOn,fileMode,onEnd:()=>{setPlaying(false);setEnded(true)}};

  useEffect(()=>{let raf,last=performance.now(),acc=0;
    const step=now=>{const dt=Math.min(.1,(now-last)/1000);last=now;const Lv=live.current;let tt=tR.current;
      if(Lv.playing){const v=vid.current;
        if(Lv.own&&v)tt=v.currentTime;else tt+=dt*Lv.rate;
        if(Lv.loop&&Lv.A!=null&&Lv.B!=null&&tt>=Lv.B){tt=Lv.A;if(Lv.own&&v)v.currentTime=tt}
        if(tt>=Lv.dur){tt=Lv.dur;Lv.onEnd()}
        acc+=dt;if(acc>=1){Lv.addPractice(acc);acc=0}}
      if(tt!==tR.current){tR.current=tt;setT(tt)}
      raf=requestAnimationFrame(step)};
    raf=requestAnimationFrame(step);return()=>cancelAnimationFrame(raf)},[]);

  useEffect(()=>{const v=vid.current;if(own&&v){v.playbackRate=rate;playing?v.play().catch(()=>{}):v.pause()}const s=selfV.current;if(s){s.playbackRate=rate;playing?s.play().catch(()=>{}):s.pause()}},[playing,rate,own,selfVid]);
  useEffect(()=>{if(cam==='on'&&camV.current&&stream.current){camV.current.srcObject=stream.current;camV.current.play().catch(()=>{})}},[cam,mirror]);
  useEffect(()=>()=>{stream.current&&stream.current.getTracks().forEach(x=>x.stop())},[]);

  const seek=x=>{x=Math.max(0,Math.min(dur,x));tR.current=x;setT(x);if(own&&vid.current)vid.current.currentTime=x;setEnded(false)};
  const toggle=()=>{if(!playing&&tR.current>=dur-.05)seek(loop&&A!=null?A:0);setEnded(false);setPlaying(p=>!p)};
  const loop5=()=>{const a=tR.current,b=Math.min(dur,a+5);setA(a);setB(b);setLoop(true);toast('לופ של 5 שניות מ-'+fmt(a))};
  const loopStep=s=>{setA(s.start);setB(s.end);setLoop(true);seek(s.start);setPlaying(true)};
  const markA=()=>{const a=tR.current;setA(a);if(B!=null&&B<=a+.5)setB(null)};
  const markB=()=>{const b=tR.current;if(A==null||b<=A+.5){toast('סמני קודם A, ואז נקודה מאוחרת יותר כ-B');return}setB(b);setLoop(true)};
  const clearLoop=()=>{setA(null);setB(null);setLoop(false)};
  const scrub=e=>{const r=bar.current.getBoundingClientRect();seek((r.right-e.clientX)/r.width*dur)};
  async function toggleMirror(){
    if(mirror){stream.current&&stream.current.getTracks().forEach(x=>x.stop());stream.current=null;setMirror(false);setCam('off');return}
    setMirror(true);setCam('loading');
    try{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw 0;stream.current=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});setCam('on')}
    catch(e){setCam('blocked')}
  }
  const learned=!!st.done[dance.id];
  const setLearned=v=>{setSt(s=>({...s,done:{...s.done,[dance.id]:v}}));if(v)toast('איזה יופי! "'+dance.title+'" סומן כנלמד')};
  const g=GRAD[dance.style];
  const pct=x=>x/dur*100;

  return <div onClickCapture={prime} className="max-w-3xl mx-auto px-4 pt-[max(14px,env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom,0px))]">
    <audio ref={songA} src={audioSrc||undefined} loop={!(list&&mus.mode==='track')} onEnded={()=>setPl(i=>i+1)} preload="auto"/>
    <header className="flex items-center gap-2 text-white">
      <button onClick={onBack} className="w-11 h-11 rounded-full bg-white/20 grid place-items-center" aria-label="חזרה"><Ic n="back"/></button>
      <div className="flex-1"><h1 className="font-t text-2xl leading-tight">{dance.title}</h1><p className="text-[14px] text-white/85">{styleN(dance.style)} · {LEVELS[dance.level]}{dance.bpm?` · ${dance.bpm} BPM`:' · תלת-ממד'}</p></div>
      {learned&&<span className="bg-mint text-white rounded-full px-3 py-1 text-[14px] font-bold flex items-center gap-1"><Ic n="check" c="w-4 h-4"/>למדת</span>}
    </header>

    <div className={`mt-3 grid gap-2 ${mirror?'grid-cols-2':'grid-cols-1'}`}>
      <div className="relative rounded-[28px] overflow-hidden h-[46vh] min-h-[300px] max-h-[520px]" style={own?{background:'#000'}:{background:`linear-gradient(180deg,${g[0]},${g[1]})`}} onClick={dance.model&&!own?undefined:toggle}>
        {own?<video ref={vid} src={own} playsInline muted={false} className="absolute inset-0 w-full h-full object-contain" style={{transform:flip?'scaleX(-1)':''}} onLoadedMetadata={e=>{setOwnDur(e.target.duration||60);seek(0)}}/>
        :dance.model?<Stage3D dance={dance} t={t} flip={flip}/>:<Dancer dance={dance} t={t} flip={flip}/>}
        {!own&&!dance.model&&<div className="absolute top-3 right-3 bg-white/90 rounded-2xl px-3 py-1 text-ink font-t text-2xl leading-none min-w-[48px] text-center" aria-label="ספירה">{count}</div>}
        <div className="absolute top-3 left-3 bg-ink/60 text-white rounded-full px-2.5 py-0.5 text-[13px] font-bold">{rate}x{loop&&A!=null&&B!=null?' · לופ':''}{flip?' · הפוך':''}</div>
        {!playing&&!ended&&<div className="absolute inset-0 grid place-items-center pointer-events-none"><button onClick={e=>{e.stopPropagation();toggle()}} aria-label="ניגון" className="pointer-events-auto w-20 h-20 rounded-full bg-white/90 text-rose grid place-items-center shadow-xl"><Ic n="play" c="w-10 h-10"/></button></div>}
        {dance.model&&!own&&<span className="absolute bottom-3 inset-x-0 mx-auto w-fit bg-ink/55 text-white text-[13px] font-bold rounded-full px-3 py-1 pointer-events-none">גררי כדי לסובב את המצלמה</span>}
      </div>
      {mirror&&<div className="relative rounded-[28px] overflow-hidden h-[46vh] min-h-[300px] max-h-[520px] bg-ink">
        {cam==='on'&&<video ref={camV} playsInline muted autoPlay className="absolute inset-0 w-full h-full object-cover" style={{transform:'scaleX(-1)'}}/>}
        {selfVid&&cam!=='on'&&<video ref={selfV} src={selfVid} playsInline muted className="absolute inset-0 w-full h-full object-cover" style={{transform:'scaleX(-1)'}}/>}
        {cam==='loading'&&<p className="absolute inset-0 grid place-items-center text-white text-center p-3">מבקשת גישה למצלמה…</p>}
        {cam==='blocked'&&!selfVid&&<div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white text-center p-3">
          <Ic n="cam" c="w-10 h-10 text-sun"/><p className="text-[14px] leading-snug">אין גישה למצלמה. אפשר לאשר אותה בהגדרות הדפדפן, או לצלם את עצמך ולצפות לצד ההדרכה.</p>
          <label className="min-h-[44px] px-3 rounded-full bg-white text-ink font-bold text-[14px] flex items-center gap-1 cursor-pointer"><Ic n="upload" c="w-4 h-4"/>צלמי את עצמך<input type="file" accept="video/*" capture="user" className="sr-only" onChange={e=>{const f=e.target.files[0];if(f){setSelfVid(URL.createObjectURL(f));seek(0)}}}/></label></div>}
        <span className="absolute bottom-2 right-2 bg-white/90 text-ink text-[13px] font-bold rounded-full px-2.5 py-0.5">את</span>
      </div>}
    </div>

    <div className="mt-3 bg-white rounded-[28px] p-4 shadow-xl shadow-rose-deep/30">
      <div className="flex items-baseline justify-between gap-2"><h2 className="font-t text-xl text-ink">{cur.n}</h2><span className="text-[14px] text-ink/60 tabular-nums" dir="ltr">{fmt(t)} / {fmt(dur)}</span></div>
      <p className="text-ink/70 text-[15px] leading-snug">{cur.tip}</p>
      {dance.workout&&!own&&(()=>{const i=steps.indexOf(cur),nx=steps[i+1];return <p className="text-[14px] font-bold text-rose mt-1">{nx?`הבא: ${nx.n} · בעוד ${fmt(cur.end-t)}`:`תנועה אחרונה · נשארו ${fmt(dur-t)}`}</p>})()}

      <div ref={bar} className="relative h-11 mt-2 cursor-pointer touch-none" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);scrub(e)}} onPointerMove={e=>e.buttons&&scrub(e)} role="slider" aria-label="מיקום בסרטון" aria-valuemin={0} aria-valuemax={Math.round(dur)} aria-valuenow={Math.round(t)} tabIndex={0} onKeyDown={e=>{if(e.key==='ArrowLeft')seek(t+2);if(e.key==='ArrowRight')seek(t-2)}}>
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 rounded-full bg-blush overflow-hidden">
          {A!=null&&B!=null&&<div className="absolute inset-y-0 bg-sun" style={{right:pct(A)+'%',width:pct(B-A)+'%'}}/>}
          <div className="absolute inset-y-0 right-0 bg-rose/70 rounded-full" style={{width:pct(t)+'%'}}/>
        </div>
        {steps.slice(1).map(s=><i key={s.start} className="absolute top-1/2 -translate-y-1/2 w-0.5 h-3 bg-white" style={{right:pct(s.start)+'%'}}/>)}
        {A!=null&&<span className="absolute -top-0.5 text-[12px] font-bold text-ink translate-x-1/2" style={{right:pct(A)+'%'}}>A</span>}
        {B!=null&&<span className="absolute -top-0.5 text-[12px] font-bold text-ink translate-x-1/2" style={{right:pct(B)+'%'}}>B</span>}
        <span className="absolute top-1/2 -translate-y-1/2 translate-x-1/2 w-5 h-5 rounded-full bg-rose border-[3px] border-white shadow" style={{right:pct(t)+'%'}}/>
      </div>

      <div className="flex items-center justify-center gap-4 mt-1">
        <button onClick={()=>seek(t-5)} className="w-12 h-12 rounded-full bg-blush text-ink font-bold" aria-label="5 שניות אחורה">5-</button>
        <button onClick={toggle} className="w-16 h-16 rounded-full bg-rose text-white grid place-items-center shadow-lg shadow-rose/40" aria-label={playing?'השהיה':'ניגון'}><Ic n={playing?'pause':'play'} c="w-8 h-8"/></button>
        <button onClick={loop5} className="w-12 h-12 rounded-full bg-sun text-ink grid place-items-center" aria-label="לופ 5 שניות מכאן"><Ic n="loop"/></button>
      </div>

      <div className="mt-4">
        <div className="text-[14px] font-bold text-ink/60 mb-1">מהירות</div>
        <div className="grid grid-cols-3 gap-1 bg-blush rounded-2xl p-1" role="radiogroup" aria-label="מהירות ניגון">
          {[.5,.75,1].map(r=><button key={r} role="radio" aria-checked={rate===r} onClick={()=>setRate(r)} className={`min-h-[44px] rounded-xl font-bold transition ${rate===r?'bg-white text-rose shadow':'text-ink/70'}`} dir="ltr">{r}x</button>)}
        </div>
      </div>

      <div className="mt-4">
        <div className="text-[14px] font-bold text-ink/60 mb-1">מוזיקה</div>
        {own?<p className="text-[14px] text-ink/60">בסרטון משלך שומעים את הצליל של הסרטון</p>:<>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="מוזיקה">
          {[...tracks.map(([,n],k)=>['track',n,k]),['beat',(STYLE_MUSIC[dance.style]||STYLE_MUSIC.pop).name+' מובנה'],['song','השיר שלי'],['off','בלי']].map(([m,n,k])=>{const on=mus.mode===m&&(m!=='track'||k===ti);
            return <button key={m+n} data-song="" role="radio" aria-checked={on} onClick={()=>setMus(x=>({...x,mode:m,pick:m==='track'?{...x.pick,[dance.style]:k}:x.pick}))} className={`min-h-[44px] px-3.5 rounded-full font-bold text-[15px] transition ${on?'bg-rose text-white shadow':'bg-blush text-ink/75'}`}>{m==='track'?'♪ ':''}{n}</button>})}
        </div>
        {mus.mode==='track'&&<p className="text-[12px] text-ink/50 mt-1.5" dir="ltr">{list?`${pl%list.length+1}/${list.length} · `:''}"{track[1]}" Kevin MacLeod (incompetech.com) · CC BY 4.0</p>}
        {mus.mode==='song'&&<label className="mt-2 min-h-[44px] rounded-2xl border-2 border-dashed border-rose/40 px-3 text-[15px] font-medium flex items-center justify-center gap-2 cursor-pointer text-ink/80"><Ic n="upload" c="w-5 h-5 text-rose"/><span className="truncate">{song?`♪ ${song.name.replace(/\.[^.]+$/,'')} · להחליף`:'בחרי שיר מהטלפון'}</span><input type="file" accept="audio/*" className="sr-only" onChange={pickSong}/></label>}
        {mus.mode!=='off'&&<div className="flex items-center gap-2 mt-2"><span className="text-[13px] font-bold text-ink/60 shrink-0">עוצמה</span><input type="range" min="0" max="1" step="0.05" value={mus.vol} onChange={e=>setMus(m=>({...m,vol:+e.target.value}))} aria-label="עוצמת המוזיקה" className="flex-1 accent-[#ff4f8b] h-11"/></div>}
        </>}
      </div>

      <div className="mt-4">
        <div className="text-[14px] font-bold text-ink/60 mb-1">לופ A-B {A!=null&&<span className="font-normal" dir="ltr">({fmt(A)}{B!=null?' – '+fmt(B):''})</span>}</div>
        <div className="grid grid-cols-4 gap-2">
          <button onClick={markA} className="min-h-[44px] rounded-xl bg-blush font-bold text-ink">סמני A</button>
          <button onClick={markB} className="min-h-[44px] rounded-xl bg-blush font-bold text-ink">סמני B</button>
          <button onClick={()=>A!=null&&B!=null?setLoop(l=>!l):toast('סמני A ו-B, או לחצי על צעד ברשימה')} aria-pressed={loop} className={`min-h-[44px] rounded-xl font-bold ${loop?'bg-sun text-ink':'bg-blush text-ink/70'}`}>{loop?'לופ פעיל':'לופ כבוי'}</button>
          <button onClick={clearLoop} className="min-h-[44px] rounded-xl bg-blush font-bold text-ink/70">ניקוי</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-4">
        <button onClick={toggleMirror} aria-pressed={mirror} className={`min-h-[52px] rounded-2xl font-bold flex items-center justify-center gap-2 ${mirror?'bg-ink text-white':'bg-blush text-ink'}`}><Ic n="cam" c="w-5 h-5"/>מצב מראה</button>
        <button onClick={()=>setFlip(f=>!f)} aria-pressed={flip} className={`min-h-[52px] rounded-2xl font-bold flex items-center justify-center gap-2 ${flip?'bg-ink text-white':'bg-blush text-ink'}`}><Ic n="flip" c="w-5 h-5"/>היפוך ימין-שמאל</button>
      </div>
    </div>

    <section className="mt-3 bg-white rounded-[28px] p-4 shadow-xl shadow-rose-deep/30">
      <h2 className="font-t text-xl text-ink">הצעדים</h2>
      <p className="text-[14px] text-ink/60">לחיצה על צעד מנגנת אותו בלופ, עד שהוא יושב</p>
      <ol className="mt-2 grid gap-1.5">{steps.map((s,i)=>{const on=s===cur,lp=loop&&A===s.start&&B===s.end;return <li key={s.start}><button onClick={()=>loopStep(s)} className={`w-full min-h-[48px] rounded-2xl px-3 flex items-center gap-3 text-right transition ${on?'bg-rose text-white':'bg-blush text-ink'}`}>
        <span className={`w-7 h-7 rounded-full grid place-items-center text-[14px] font-bold ${on?'bg-white text-rose':'bg-white text-ink/60'}`}>{i+1}</span>
        <span className="flex-1 font-medium">{s.n}</span>{lp&&<Ic n="loop" c="w-5 h-5"/>}<span className="text-[13px] opacity-75 tabular-nums" dir="ltr">{fmt(s.start)}</span></button></li>})}</ol>
      <label className="mt-3 min-h-[44px] rounded-2xl border-2 border-dashed border-rose/40 text-ink/70 text-[15px] font-medium flex items-center justify-center gap-2 cursor-pointer"><Ic n="upload" c="w-5 h-5 text-rose"/>{own?'להחליף סרטון':'לנסות עם סרטון הדרכה משלך'}<input type="file" accept="video/*" className="sr-only" onChange={e=>{const f=e.target.files[0];if(f){setPlaying(false);clearLoop();setOwn(URL.createObjectURL(f))}}}/></label>
      {own&&<button onClick={()=>{setPlaying(false);clearLoop();setOwn(null);seek(0)}} className="mt-2 w-full min-h-[44px] text-rose font-bold">חזרה לדמות המונפשת</button>}
    </section>

    {!dance.workout&&<button onClick={()=>setLearned(!learned)} className={`mt-3 w-full min-h-[56px] rounded-2xl font-bold text-lg flex items-center justify-center gap-2 ${learned?'bg-white/25 text-white':'bg-mint text-white shadow-lg'}`}><Ic n="check"/>{learned?'סומן כנלמד · לבטל':'למדתי את הריקוד!'}</button>}

    {ended&&<div className="fixed inset-0 z-30 grid place-items-center bg-ink/50 p-4" onClick={()=>setEnded(false)}>
      <div className="bg-white rounded-[32px] p-6 text-center max-w-sm w-full pop" onClick={e=>e.stopPropagation()}>
        <Butterfly c="#ff4f8b" c2="#ffd23f" s={72} f=".4s"/>
        <h2 className="font-t text-3xl mt-2">{dance.workout?`סיימת אימון של ${dance.workout} דקות!`:'רקדת דקה שלמה!'}</h2>
        <p className="text-ink/70 mt-1">{dance.workout?'כל הכבוד, את מדהימה. עכשיו מים ומתיחה קלה':'יצא לך כמו שצריך?'}</p>
        <div className="grid gap-2 mt-4">
          {!learned&&!dance.workout&&<button onClick={()=>{setLearned(true);setEnded(false)}} className="min-h-[52px] rounded-2xl bg-mint text-white font-bold text-lg">כן! סמני שלמדתי</button>}
          <button onClick={()=>{setEnded(false);seek(0);setPlaying(true)}} className="min-h-[48px] rounded-2xl bg-blush font-bold">עוד פעם מההתחלה</button>
          <button onClick={onBack} className="min-h-[44px] font-bold text-rose">{dance.workout?'חזרה לבית':'לריקוד הבא'}</button>
        </div></div></div>}
  </div>;
}

/* ---------- שלד האפליקציה ---------- */
function App({boot}){
  const [st,setSt]=useState(load);
  const [tab,setTab]=useState(boot.tab||'home'),[open,setOpen]=useState(boot.open||null),[msg,setMsg]=useState(null);
  const prevToday=useRef(st.days[today()]||0), tm=useRef();
  const toast=useCallback(m=>{setMsg(m);clearTimeout(tm.current);tm.current=setTimeout(()=>setMsg(null),2600)},[]);
  const setS=setSt;
  useEffect(()=>save(st),[st]);
  useEffect(()=>{const v=st.days[today()]||0;if(prevToday.current<60&&v>=60)toast(`אתגר הדקה הושלם! רצף של ${streakOf(st.days)} ימים`);prevToday.current=v},[st]);
  useEffect(()=>{window.claude?.hot?.snapshot?.(()=>({tab,open}))},[tab,open]);
  useEffect(()=>{window.scrollTo(0,0)},[tab,open]);
  const dance=DANCES.find(d=>d.id===open)||WORKOUTS.find(d=>d.id===open);
  return <div className="sky min-h-full relative">
    <Sky/>
    <main className="relative">
      {dance?<Player key={dance.id} dance={dance} st={st} setSt={setS} onBack={()=>setOpen(null)} toast={toast}/>
       :tab==='home'?<Home st={st} onOpen={setOpen}/>:<Progress st={st} setSt={setS}/>}
    </main>
    {!dance&&<nav className="fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur border-t border-rose/10 pb-[env(safe-area-inset-bottom,0px)]">
      <div className="max-w-3xl mx-auto grid grid-cols-2">
        {[['home','home','ריקודים'],['progress','chart','ההתקדמות שלי']].map(([id,ic,n])=><button key={id} onClick={()=>setTab(id)} aria-current={tab===id} className={`min-h-[64px] flex flex-col items-center justify-center gap-0.5 font-bold text-[14px] ${tab===id?'text-rose':'text-ink/50'}`}><Ic n={ic}/>{n}</button>)}
      </div></nav>}
    {msg&&<div role="status" className="fixed z-40 top-[max(16px,env(safe-area-inset-top))] inset-x-4 mx-auto max-w-sm bg-ink text-white rounded-2xl px-4 py-3 text-center font-bold shadow-2xl pop">{msg}</div>}
  </div>;
}

const start=data=>ReactDOM.createRoot(document.getElementById('root')).render(<App boot={data||{}}/>);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
