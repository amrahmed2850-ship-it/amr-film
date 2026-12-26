// الفيلم: فريمات من لقطات حقيقية الحركة، والسكرول هو اللي بيمشّيهم. الفريمات بتتعمل من src/frames.py
// كله حركة واحدة متصلة لحد الغطسة، و e→g بينهم ضلمة بُق الكهف. أول فريم في كل باب: L النص، S و T الجنبين
const C={...CLIP,dark:CLIP.g,dgap:16,end:CLIP.L,hold:20},END=C.end-1+C.dgap+C.hold;
const $=s=>document.querySelector(s),cv=$('canvas'),g=cv.getContext('2d'),film=$('#film'),head=$('header'),cards=[...document.querySelectorAll('article')],doors=[...document.querySelectorAll('.door')];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
// ظهور كل كلام: من فريم لفريم
const SHOW=[[-99,20],[C.b-18,C.b+26],[C.p+8,C.p+62],[C.d-35,C.d+13],[C.d+53,C.d+97],[C.end+C.dgap-14,1e4]];
// أماكن الأبواب في الصورة الأصلية: الشمال، النص، اليمين
const BOX=[[.173,.338],[.414,.586],[.661,.825]],LINTEL=[.233,.302,.72];
const ROOMS=[['videos','فيديوهات'],['sites','مواقع'],['cv','C.V']];
let W,H,D,tall,set,im=[],cur=0,goal=0,raf=0,walk=null;

function load(){
  const s=tall?'m':'d'; if(s===set)return; set=s; const mine=im=[]; const q=[];
  // الأول كل 16 فريم عشان الفيلم كله يشتغل بسرعة، وبعدين الباقي بيملا الفراغات
  for(let st=16;st;st>>=1)for(let i=0;i<C.n;i+=st)if(!q.includes(i))q.push(i);
  const next=()=>{if(im!==mine||!q.length)return; if(room.open)return void setTimeout(next,400); // النت كله لشغل الأوضة وهي مفتوحة
    const i=q.shift(),x=new Image();x.onload=()=>{mine[i]=x;ask();next()};x.onerror=next;x.src=`f/${s}/${i}.webp?v=3`};
  const early=q.splice(0,Math.ceil(C.n/8)),late=q.splice(0),go=l=>{q.push(...l);for(let k=0;k<8;k++)next()};
  new Image().src='m/wall.webp';
  // الباقي بعد فتح الصفحة، عشان علامة التحميل في المتصفح متفضلش تلف
  go(early); const rest=()=>setTimeout(()=>im===mine&&go(late)); document.readyState==='complete'?rest():addEventListener('load',rest,{once:true});
}
const near=(i,lo,hi)=>{for(let d=0;d<=hi-lo;d++){if(i-d>=lo&&im[i-d])return im[i-d];if(i+d<=hi&&im[i+d])return im[i+d]}};
// مكان الصورة على الشاشة. z: على الموبايل الكهف بيبعد لحد ما التلات أبواب يبانوا. zoom حوالين نقطة (cx,cy)
function rect(wide,z=0,zoom=1,cx=.5,cy=.5){
  const box=tall?H*.66:H,r=tall?(wide?720/614:506/720):16/9;
  let h=Math.max(box,W/r); if(tall&&wide)h=mix(h,W/r,z); h*=zoom; const w=h*r,fx=tall?.5:.55;
  let x=zoom>1?mix((W-w/zoom)*fx,W/2-w*cx,1-1/zoom):(W-w)*fx, y=tall?(zoom>1?(box-h)*cy:(box-h)/2+(wide?z*H*.09:0)):zoom>1?(H-h)*cy:(box-h)*.4;
  if(w>=W)x=Math.min(0,Math.max(W-w,x)); return{x,y,w,h};
}
function put(img,R,dx=0){if(img){g.drawImage(img,R.x+dx,R.y,R.w,R.h);if(dx===0)edge(R)}}
function edge(R){ // على الموبايل: حواف الصورة بتدوب في الضلمة، والكلام تحتها
  if(!tall)return; const b=R.y+R.h,f=g.createLinearGradient(0,b-H*.2,0,b);f.addColorStop(0,'#0a1a2600');f.addColorStop(1,'#0a1a26');g.fillStyle=f;g.fillRect(0,b-H*.2,W,H);
  if(R.y>1){const t=g.createLinearGradient(0,R.y,0,R.y+H*.09);t.addColorStop(0,'#0a1a26');t.addColorStop(1,'#0a1a2600');g.fillStyle=t;g.fillRect(0,0,W,R.y+H*.09)}
}
const clear=()=>{g.setTransform(D,0,0,D,0,0);g.globalAlpha=1;g.fillStyle='#0a1a26';g.fillRect(0,0,W,H)};
const black=a=>{g.fillStyle=`rgba(5,8,10,${a})`;g.fillRect(0,0,W,H)};
const caveZ=p=>ease(cl((p-C.end-C.dgap+34)/18));

function draw(){
  clear(); const p=cur,d0=C.dark-1;
  if(p<=d0){const k=cl((p-d0+8)/8);put(near(Math.round(p),0,d0),rect(0,0,1+k*k*.35,.17,.8))}
  else if(p<d0+C.dgap+1){ // الكاميرا بتدخل بُق الكهف
    const k=(p-d0)/(C.dgap+1);
    if(k<.55){put(near(d0,0,d0),rect(0,0,1.35+k*3,.17,.8));black(cl(k/.5))}else{put(near(C.dark,C.dark,C.end-1),rect(1));black(1-cl((k-.6)/.4))}
  }else put(near(Math.min(C.end-1,Math.round(p-C.dgap)),C.dark,C.end-1),rect(1,caveZ(p)));
  if(p>d0)place(rect(1,caveZ(p)));
  const open=p>=SHOW[5][0];doors.forEach(b=>b.classList.toggle('on',open));
  text(p);
}
function text(p){
  cards.forEach((c,j)=>{const a=cl((p-SHOW[j][0])/10),b=1-cl((p-SHOW[j][1]+10)/10),o=Math.min(a,b);c.style.opacity=o;c.style.visibility=o>.01?'visible':'hidden';c.style.transform=still?'':`translateY(${(1-a)*24-(1-b)*24}px)`});
  head.classList.toggle('ink',p>C.d-53&&p<C.d+25);
}
function place(R){
  const X=x=>R.x+R.w*(tall?(x*1280-218)/844:x);
  doors.forEach((b,i)=>{const[a,c]=BOX[i],l=X(a),y=R.y+R.h*LINTEL[0],lh=R.h*(LINTEL[1]-LINTEL[0]),w=X(c)-l;
    Object.assign(b.style,{left:l+'px',top:y+'px',width:w+'px',height:R.h*(LINTEL[2]-LINTEL[0])+'px',fontSize:Math.min(lh*.7,w*.145)+'px'});b.firstChild.style.height=lh+'px'});
}
// الدخول من الباب: النص مشي على طول، والجنبين خطوتين ولفّة كاميرا سريعة وبعدها داخل. اليمين هو الشمال معكوس
function step(now){
  const t=(now-walk.t0)/1000,{i}=walk; clear(); const z0=1;
  g.save(); if(i===2){g.translate(W,0);g.scale(-1,1)}
  let T;
  if(i===1){T=3;const k=cl(t/T);put(near(C.L+Math.round(k*50),C.L,C.S-1),rect(1,mix(z0,0,ease(cl(k*1.6))),1+k*k*.35,.5,.5))}
  else{
    T=3.5;const pan=cl((t-1)/.38),e=pan*pan*(3-2*pan),k=cl((t-1.2)/(T-1.2));
    const A=near(C.S+Math.round(cl(t/1.3)*24),C.S,C.T-1),B=near(C.T+Math.round(k*30),C.T,C.n-1),RA=rect(1,mix(z0,.55,cl(t))),RB=rect(1,mix(.5,0,ease(k)),1+k*k*.5,.5,.55);
    const n=pan>0&&pan<1?14:1; // تكرار الصورة بشفافية = لخبطة الحركة السريعة
    for(let q=0;q<n;q++){g.globalAlpha=1/(q+1);const s=(e+(n>1?(q/n-.5)*.16:0))*W;if(pan<1)put(A,RA,Math.max(1e-3,s));if(pan>0)put(B,RB,Math.min(-1e-3,s-W))}
    g.globalAlpha=1;edge({y:mix(RA.y,RB.y,e),h:mix(RA.h,RB.h,e)});
  }
  g.restore();
  // الصورة المعكوسة بتدخل بدوبان بسيط فوق الأصلية
  if(i===2&&t<.3){g.globalAlpha=1-t/.3;put(near(C.end-1,C.dark,C.end-1),rect(1,1));g.globalAlpha=1}
  const out=cl((t-T+.45)/.45);if(out)black(out);
  if(t>=T){walk=null;show(i);return}
  requestAnimationFrame(step);
}
function enter(i){
  if(walk)return; history.pushState({room:i},''); document.documentElement.style.overflow='hidden';
  doors.forEach(b=>b.classList.remove('on')); cards[5].style.opacity=0; hang(i);
  if(still)return show(i); walk={i,t0:performance.now()}; requestAnimationFrame(step);
}

const room=$('#room'),view=$('#view'),wall=$('#wall'),LIVE='https://amrahmed2850-ship-it.github.io/amr-rokha/';
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
// بتتعلّق أول ما يدوس على الباب، عشان الصور تلحق تنزل وهو ماشي
function hang(i){
  const[key,name]=ROOMS[i],by=new Map(); WORKS[key].forEach(w=>by.set(w[0],[...(by.get(w[0])||[]),w]));
  $('#rt').textContent=name; const vid=key==='videos';let total=0;
  $('#run').replaceChildren(...[...by].map(([t,ws])=>{
    const n=vid?1:ws.length>20?3:2,ul=el('ul',{},...ws.map((w,k)=>{
      const b=el('button',{className:'w'+(k%n?'':' top'),type:'button',title:w[3]},el('img',{src:LIVE+(vid?'videos/':'shots/')+w[1]+'.webp',alt:'',loading:total++<9?'eager':'lazy'}),el('span',{},el('bdi',{},w[2])));
      b.onclick=()=>look(w,vid);return el('li',{},b)}));
    ul.style.cssText=`--n:${n};--r:${vid?.5625:1.6};--i:calc(var(--h)*${vid?.66:n===3?.17:.3})`;
    return el('section',{},el('h3',{},key==='cv'?'مواقعي الشخصية':t),ul)}));
}
function show(i){
  if(history.state?.room!==i)return ask(); // رجع قبل ما يوصل
  room.showModal(); wall.scrollLeft=0; wall.focus({preventScroll:true});
}
function look(w,vid){
  history.pushState({...history.state,look:1},''); $('#vt').textContent=w[2];
  $('#show').replaceChildren(vid?el('video',{src:LIVE+'videos/'+w[1]+'.mp4',poster:LIVE+'videos/'+w[1]+'.webp',controls:true,autoplay:true,playsInline:true}):el('iframe',{src:w[4],title:w[2],allow:'autoplay; fullscreen',onload(){this.style.background='#fff'}}));
  view.showModal();
}
// زرار الرجوع في الموبايل بيقفل الشغل، وبعده الأوضة، ومبيخرجش من الموقع
addEventListener('popstate',()=>{
  const s=history.state||{}; if(!s.look&&view.open){view.close();$('#show').replaceChildren()}
  if(s.room===undefined){walk=null;if(room.open)room.close();document.documentElement.style.overflow='';ask()}
});
for(const d of[room,view]){d.querySelector('.x').onclick=()=>history.back();d.addEventListener('cancel',e=>{e.preventDefault();history.back()})}
wall.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){wall.scrollLeft-=e.deltaY;e.preventDefault()}},{passive:false});
doors.forEach((b,i)=>{b.firstChild.append(ROOMS[i][1],el('small',{},WORKS[ROOMS[i][0]].length));b.onclick=()=>enter(i)});
$('nav a').onclick=e=>{e.preventDefault();scrollTo(0,film.offsetHeight)};

function size(){W=innerWidth;H=cv.clientHeight;D=Math.min(devicePixelRatio,1.75);tall=H>W;cv.width=W*D;cv.height=H*D;load();scroll()}
function frame(){raf=0;if(walk)return;const d=goal-cur;cur=still||Math.abs(d)>110||Math.abs(d)<.02?goal:cur+d*.16;draw();if(cur!==goal)ask()}
function ask(){raf||=requestAnimationFrame(frame)}
function scroll(){goal=cl(-film.getBoundingClientRect().top/(film.offsetHeight-H))*END;ask()}
if(history.state)history.replaceState(null,'');
addEventListener('scroll',scroll,{passive:true});addEventListener('resize',size);size();
