// محرك المشاهد: كل مشهد دالة (t ثانية من بداية المشهد, d مدة المشهد, p إعدادات)
const W=1080,H=1920,FLOOR=1060,RED='#dc2626',INK='#050507',LIGHT='#f1f1f5',DIM='#5b5b66';
const c=document.getElementById('c').getContext('2d');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const io=x=>{x=cl(x);return x*x*(3-2*x)};
const back=x=>{x=cl(x);const s=1.7;return 1+(s+1)*(x-1)**3+s*(x-1)**2};
const pop=(t,a,l=.45)=>back((t-a)/l);           // ظهور بارتداد
const mv=(t,a,l)=>io((t-a)/l);                   // حركة ناعمة
function at(x,y,s,f,r=0){if(s<=0.001)return;c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()}
function rr(x,y,w,h,r,fill,st,lw=6){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=lw;c.stroke()}}
function ln(pts,col,lw){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=col;c.lineWidth=lw;c.lineCap=c.lineJoin='round';c.stroke()}
function curve(a,b,d,col,lw){c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...b,...d);c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.stroke()}
function circ(x,y,r,f,st,lw=6){c.beginPath();c.arc(x,y,Math.max(0,r),0,7);if(f){c.fillStyle=f;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=lw;c.stroke()}}
function txt(s,x,y,size,col,al='center'){c.font=`600 ${size}px Readex`;c.direction='rtl';c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)}

function stage(t){
  c.fillStyle='#000';c.fillRect(0,0,W,H);
  let g=c.createRadialGradient(W/2,520,50,W/2,520,800);g.addColorStop(0,'#17171a');g.addColorStop(1,'#000');
  c.fillStyle=g;c.fillRect(0,0,W,FLOOR);
  g=c.createLinearGradient(0,FLOOR,0,FLOOR+110);g.addColorStop(0,'#1c1c22');g.addColorStop(1,'#000');
  c.fillStyle=g;c.fillRect(0,FLOOR,W,110);c.fillStyle='#3a3a44';c.fillRect(0,FLOOR,W,3);
}
function lamp(t,x=540,wide=400,on=1){
  const y=95+Math.sin(t*1.3)*4, fl=t<.22?(Math.floor(t*30)%3?1:.35):1; on*=fl;
  const sw=Math.sin(t*.9)*14;
  const g=c.createLinearGradient(0,y,0,FLOOR);g.addColorStop(0,`rgba(255,255,255,${.34*on})`);g.addColorStop(.6,`rgba(255,255,255,${.12*on})`);g.addColorStop(1,`rgba(255,255,255,${.05*on})`);
  c.beginPath();c.moveTo(x-125,y);c.lineTo(x+125,y);c.lineTo(x+wide+sw,FLOOR);c.lineTo(x-wide+sw,FLOOR);c.fillStyle=g;c.fill();
  c.beginPath();c.ellipse(x+sw,FLOOR+22,wide*.95,24,0,0,7);c.fillStyle=`rgba(255,255,255,${.06*on})`;c.fill();
  ln([[x,0],[x,y-30]],'#26262c',8);
  c.beginPath();c.ellipse(x,y-8,160,48,0,Math.PI,0);c.fillStyle='#101013';c.fill();c.strokeStyle='#2c2c33';c.lineWidth=4;c.stroke();
  c.save();c.shadowColor='#fff';c.shadowBlur=50*on;c.beginPath();c.ellipse(x,y,148,30,0,0,7);c.fillStyle=on>.5?'#f4f4f4':'#777';c.fill();c.restore();
}
// وجه: mood = smile | flat | angry | sad | shock | laser
function face(x,y,r,t,o={}){
  const dark=o.dark,m=o.mood||'smile';
  c.save();if(!dark){c.shadowColor='rgba(255,255,255,.45)';c.shadowBlur=r*.35}
  const g=c.createRadialGradient(x-r*.2,y-r*.25,r*.1,x,y,r);
  if(dark){g.addColorStop(0,'#85858f');g.addColorStop(1,'#4a4a54')}else{g.addColorStop(0,'#fff');g.addColorStop(.7,'#ececf1');g.addColorStop(1,'#c4c4cd')}
  circ(x,y,r,g);c.restore();circ(x,y,r,null,INK,r*.07);
  const lk=(o.look||0)*r*.16,ink='#08080a',bl=((t+(o.ph||0))%2.9)<.13&&m!='laser'&&m!='shock';
  for(const s of[-1,1]){const ex=x+s*r*.24+lk,ey=y-r*.06;
    if(m=='laser'){circ(ex,ey,r*.16,'#fff',RED,r*.05);circ(ex,ey,r*.07,RED)}
    else if(bl)ln([[ex-r*.09,ey],[ex+r*.09,ey]],ink,r*.05);
    else{c.beginPath();c.ellipse(ex,ey,r*.065,r*(m=='shock'?.16:.12),0,0,7);c.fillStyle=ink;c.fill()}
    const by=y-r*.31,tilt={angry:.13,laser:.15,sad:-.11,shock:-.05}[m]||0;
    const up=m=='smile'&&s>0?r*.08:m=='shock'?r*.1:0;
    ln([[ex-s*r*.14,by+tilt*r-up],[ex+s*r*.14,by-tilt*r-up]],ink,r*.05)}
  const mx=x+lk,my=y+r*.32;
  if(o.talk&&Math.sin(t*19)>-.1){c.beginPath();c.ellipse(mx,my,r*.15,r*(.06+.07*Math.abs(Math.sin(t*11))),0,0,7);c.fillStyle=ink;c.fill()}
  else if(m=='smile')curve([mx-r*.2,my],[mx+r*.05,my+r*.16],[mx+r*.22,my-r*.09],ink,r*.05);
  else if(m=='angry'||m=='sad')curve([mx-r*.18,my+r*.07],[mx,my-r*.1],[mx+r*.18,my+r*.07],ink,r*.05);
  else if(m=='shock'||m=='laser')circ(mx,my,r*.1,ink);
  else ln([[mx-r*.17,my],[mx+r*.17,my]],ink,r*.05);
}
// شخصية كاملة: x مكان الرجل، h الطول. tie = كرافتة عمار الحمرا، R/L هدف اليد
function man(x,h,t,o={}){
  const y0=o.y??FLOOR,dark=o.dark,r=h*(o.big||.19),ph=o.ph||0,b=Math.sin(t*2.6+ph)*h*.006;
  const wk=o.walk?Math.sin(t*9+ph):0, hip=y0-h*.36+b, neck=y0-h+2*r+b*2;
  const col=dark?'#6a6a75':'#0a0a0c', edge=dark?'#2a2a30':'#8d8d98', lw=h*.026;
  const limbs=[];const st=h*.075;
  limbs.push([[x,hip],[x-st*.9+wk*st*.6,hip+h*.18],[x-st-wk*st*1.6,y0]],[[x,hip],[x+st*.9-wk*st*.6,hip+h*.18],[x+st+wk*st*1.6,y0]]);
  const sh=neck+h*.04, sw=Math.sin(t*2.2+ph)*h*.012;
  const hand=(s,trg)=>trg||[x+s*h*.13+sw*s,sh+h*.27];
  const HL=hand(-1,o.L),HR=hand(1,o.R);
  const el=(s,q)=>[(x+q[0])/2+s*h*.075,(sh+q[1])/2+h*.035];
  for(const pass of[0,1]){const w=pass?lw:lw+h*.014,k=pass?col:edge;
    limbs.forEach(q=>curve(q[0],q[1],q[2],k,w));ln([[x,neck-4],[x,hip]],k,w*1.15);
    curve([x,sh],el(-1,HL),HL,k,w);curve([x,sh],el(1,HR),HR,k,w)}
  if(!dark)for(const q of[HL,HR]){circ(q[0],q[1],h*.03,LIGHT,INK,h*.008)}
  else for(const q of[HL,HR])circ(q[0],q[1],h*.018,col);
  if(o.tie){const ty=neck+h*.012;c.beginPath();c.moveTo(x-h*.022,ty);c.lineTo(x+h*.022,ty);c.lineTo(x+h*.012,ty+h*.03);c.lineTo(x+h*.03,ty+h*.145);c.lineTo(x,ty+h*.18);c.lineTo(x-h*.03,ty+h*.145);c.lineTo(x-h*.012,ty+h*.03);c.closePath();c.fillStyle=RED;c.fill()}
  face(x+(o.lean||0),neck-r+b,r,t+ph,o);
  return{r,head:[x,neck-r+b],HL,HR};
}
function doc(w,h,title){rr(-w/2,-h/2,w,h,18,LIGHT,INK,10);txt(title,0,-h/2+h*.17,w*.145,INK);
  for(let i=0;i<4;i++)rr(-w*.36+(i%2)*w*.16,-h*.17+i*h*.12,w*.72-(i%2)*w*.16,h*.045,6,'#a9a9b4');rr(-w*.36,h*.33,w*.34,h*.09,10,RED)}
function bubble(s,w,col,fg,dir){const h=128;c.beginPath();c.moveTo(dir*w*.2,h/2-4);c.lineTo(dir*w*.34,h/2+48);c.lineTo(dir*w*.36,h/2-4);c.fillStyle=col;c.fill();rr(-w/2,-h/2,w,h,36,col);txt(s,0,4,50,fg)}
function check(x,y,r,p){circ(x,y,r,LIGHT,INK,8);const q=cl(p*2),z=cl(p*2-1),a=[x-r*.45,y],b=[x-r*.1,y+r*.35],d=[x+r*.48,y-r*.38];if(q>0)ln(z>0?[a,b,[b[0]+(d[0]-b[0])*z,b[1]+(d[1]-b[1])*z]]:[a,[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]],INK,r*.17)}
function clock(x,y,r,t,sp=5){circ(x,y,r,LIGHT,INK,12);for(let i=0;i<12;i++){const a=i*Math.PI/6;ln([[x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8],[x+Math.cos(a)*r*.89,y+Math.sin(a)*r*.89]],INK,6)}
  const A=(a,l,k,w)=>ln([[x,y],[x+Math.sin(a)*l,y-Math.cos(a)*l]],k,w);A(t*sp/6,r*.45,INK,14);A(t*sp,r*.7,RED,9);circ(x,y,r*.07,RED)}

const SC={
  // مستند + ساعة بتجري + بياع مستني
  wait(t,d,p){lamp(t);clock(770,430,150*pop(t,.15),t,5);at(310,430,pop(t,0),()=>doc(270,340,p.title||'عرض سعر'),Math.sin(t*2)*.03);
    man(540,520,t,{tie:1,mood:t>d*.55?'sad':'flat',look:Math.sin(t*1.6)})},
  // عميل ورا جبل ورق
  busy(t,d,p){lamp(t);man(540,640,t,{mood:'shock',look:Math.sin(t*4)*.8,L:[400,650+Math.sin(t*9)*25],R:[680,650-Math.sin(t*9)*25]});
    const n=14;for(let i=0;i<n;i++){const k=mv(t,.12*i*.9,.3);if(k<=0)continue;const col=i%2,row=i>>1,x=(col?800:280)+((i*37)%50-25),y=FLOOR-22-row*44;rr(x-140,y-20-(1-k)*700,280,40,8,i%5==3?RED:row%2?'#c9c9d2':LIGHT,INK,7)}
    ;(p.pings||['ميعاد','مكالمة','مشكلة']).forEach((s,i)=>at([230,850,540][i],[470,430,290][i]+Math.sin(t*3+i)*10,pop(t,.5+i*.45),()=>{rr(-120,-42,240,84,24,'#23232b','#777783',4);txt(s,0,3,42,LIGHT)}))},
  // منافس بياخد الصفقة وانت في الضلمة
  steal(t,d,p){const k=mv(t,.2,.9);lamp(t,690,330);man(190,470,t,{dark:1,mood:'sad',look:1});
    const m=[700,800+Math.sin(t*8)*12*(k>=1)];man(870,600,t,{mood:'smile',look:-1,L:m,ph:1});
    const x=560-(1-k)*200;man(x,600,t,{dark:1,mood:'smile',look:1,R:[x+(m[0]-x)*k,m[1]],walk:k<1,ph:2});
    at(700,290+Math.sin(t*2)*8,pop(t,d*.45),()=>doc(210,260,p.title||'الصفقة'),mv(t,d*.6,1)*-.12)},
  // سؤال وجواب بفقاعات
  chat(t,d,p){lamp(t);const s2=t>d*.52;man(800,560,t,{tie:1,talk:t<d*.45,mood:s2?'sad':'smile',look:-1});man(280,560,t,{dark:p.bad!==false,talk:s2&&t<d*.85,mood:p.bad===false?'smile':'flat',look:1,ph:1.3});
    at(790,350,pop(t,.15),()=>bubble(p.q,440,LIGHT,INK,1));at(280,350+(p.stack?150:0),pop(t,d*.52),()=>bubble(p.a,300,p.bad===false?LIGHT:RED,p.bad===false?INK:'#fff',-1))},
  // نتيجة عليها ميعاد
  calendar(t,d,p){lamp(t);at(540,560,pop(t,0),()=>{rr(-300,-270,600,560,30,LIGHT,INK,12);rr(-300,-270,600,120,30,RED);c.fillStyle=RED;c.fillRect(-300,-190,600,40);txt(p.title||'الخطوة الجاية',0,-208,56,'#fff');
      for(let i=0;i<15;i++)rr(-262+(i%5)*108,-115+((i/5)|0)*128,92,106,14,i==8?'#d5d5de':'#e2e2e9','#b5b5c0',3);
      });
    check(540+(-262+3*108+46),560+13+53,62*pop(t,d*.45),mv(t,d*.5,.4));for(const x of[390,690])rr(x-12,250,24,75,12,'#777783',INK,5)},
  // اتنين بيراجعوا العرض سوا
  together(t,d,p){lamp(t);const y=690+Math.sin(t*2)*6;man(250,600,t,{tie:1,look:1,talk:t<d*.6,R:[430,y+60]});man(830,600,t,{look:-1,ph:1.5,mood:t>d*.55?'smile':'flat',L:[650,y+60]});
    at(540,y-20,pop(t,.1),()=>doc(330,410,p.title||'عرض سعر'));for(const x of[392,688])circ(x,y+60,20,LIGHT,INK,5);at(540,320,pop(t,d*.5),()=>{rr(-190,-55,380,110,55,RED);txt(p.tag||'يوم الأربع',0,4,54,'#fff')})},
  // سلم: كل درجة قيمة جديدة
  stairs(t,d,p){lamp(t);const it=p.items,n=it.length,w=250;it.forEach((s,i)=>{const h=(150+i*150)*pop(t,.15+i*d*.2,.4),x=180+i*(w+10);rr(x,FLOOR-h,w,h,14,['#3b3b45','#777783',LIGHT][i],'#c9c9d2',5);if(h>90)txt(s,x+w/2,FLOOR-h+62,48,i==2?INK:'#fff')});
    const st=cl((t-.35)/(d*.2),0,n-1),i=Math.floor(st),f=st-i,lv=k=>FLOOR-150-k*150,xx=k=>305+k*260,j=io(cl((f-.35)/.65));
    const x=xx(i)+(j?260*j:0),y=lv(i)-150*j-Math.sin(j*Math.PI)*110;man(x,370,t,{tie:1,y:y,look:1,big:.2})},
  // بابين: نكمل ولا نقفل
  doors(t,d,p){lamp(t);const o=mv(t,d*.6,.7);[[810,p.a,1],[270,p.b,0]].forEach(([x,s,go],i)=>{const k=pop(t,.1+i*d*.22);at(x,FLOOR,k,()=>{rr(-135,-560,270,560,16,go?'#fff':'#15151a',go?LIGHT:'#777783',10);
        const w=go?270*(1-.75*o):270;rr(-135,-560,w,560,16,'#2b2b34',go?LIGHT:'#777783',8);circ(-135+w-34,-270,13,go?LIGHT:RED);
        rr(-125,-720,250,105,26,go?LIGHT:RED);txt(s,0,-664,54,go?INK:'#fff')})});
    man(540,500,t,{mood:t>d*.6?'smile':'flat',look:t>d*.6?1:Math.sin(t*3.5),ph:.6})},
  // عداد
  gauge(t,d,p){lamp(t);const k=pop(t,0),x=540,y=790,r=330;at(x,y,k,()=>{c.beginPath();c.arc(0,0,r,Math.PI,0);c.closePath();c.fillStyle=LIGHT;c.fill();c.strokeStyle=INK;c.lineWidth=12;c.stroke();
      c.beginPath();c.arc(0,0,r*.84,Math.PI*1.72,Math.PI*1.97);c.strokeStyle=RED;c.lineWidth=46;c.lineCap='butt';c.stroke();
      for(let i=1;i<8;i++){const a=Math.PI+i*Math.PI/8;ln([[Math.cos(a)*r*.86,Math.sin(a)*r*.86],[Math.cos(a)*r*.95,Math.sin(a)*r*.95]],INK,8)}
      const u=(p.down?.85-.75*mv(t,d*.3,1):.1+.76*back(cl((t-d*.3)/.9)))+Math.sin(t*14)*.008,a=Math.PI*(1+u);ln([[0,0],[Math.cos(a)*r*.72,Math.sin(a)*r*.72]],INK,20);circ(0,0,34,INK)});
    txt(p.label||'',540,890,58,LIGHT)},
  // ابعتها لزميلك
  share(t,d,p){lamp(t,790,270);const k0=mv(t,.4,d*.45);man(800,600,t,{tie:0,dark:k0<1,mood:k0<1?'sad':'smile',look:-1});man(230,560,t,{tie:1,mood:'smile',look:1,R:[330,560]});
    const k=mv(t,.4,d*.45),x=300+k*330,y=430-Math.sin(k*Math.PI)*150;at(x,y,pop(t,.2),()=>{c.beginPath();c.moveTo(90,0);c.lineTo(-80,-62);c.lineTo(-45,0);c.lineTo(-80,62);c.closePath();c.fillStyle=LIGHT;c.fill();ln([[-45,0],[90,0]],INK,7)},k<1?-.5+k*.9:.1);
    for(let i=0;i<9;i++){const q=i/9*k;if(q<k-.08)circ(300+q*330-70*(1-q),430-Math.sin(q*Math.PI)*150+20,6,RED)}},
  // وش كبير للختام
  face(t,d,p){lamp(t,540,460);const y=560+Math.sin(t*2)*6,r=290*pop(t,0,.5);curve([540,y+r],[430,y+r+80],[330,FLOOR+20],'#3a3a44',26);curve([540,y+r],[650,y+r+80],[750,FLOOR+20],'#3a3a44',26);ln([[540,y+r],[540,FLOOR+20]],'#3a3a44',30);
    if(r>200){c.beginPath();c.moveTo(505,y+r+12);c.lineTo(575,y+r+12);c.lineTo(560,y+r+50);c.lineTo(600,FLOOR+40);c.lineTo(480,FLOOR+40);c.lineTo(520,y+r+50);c.closePath();c.fillStyle=RED;c.fill()}
    face(540,y,r,t,{mood:t>.7?'smile':'flat',talk:t>.3&&t<d*.7})},
};
// نص الشاشة: كل قطعة {w, hi, t} بتظهر في وقتها
function caption(lines,t){lines.forEach((L,i)=>{let size=62;const meas=()=>{c.font=`600 ${size}px Readex`;c.direction='rtl';return L.map(s=>c.measureText(s.w).width+(s.hi?44:0))};let ws=meas(),gap=18;
    let tot=ws.reduce((a,b)=>a+b,0)+gap*(L.length-1);if(tot>1000){size*=1000/tot;ws=meas();tot=ws.reduce((a,b)=>a+b,0)+gap*(L.length-1)}
    let x=540+tot/2,y=1310+i*112;L.forEach((s,j)=>{const w=ws[j],k=(t-s.t)/.18;if(k>0){c.save();c.globalAlpha=cl(k);at(x-w/2,y+(1-io(k))*18,s.hi?.8+.2*back(k):1,()=>{if(s.hi)rr(-w/2,-46,w,92,16,RED);txt(s.w,0,2,size,'#fff')});c.restore()}x-=w+gap})})}
function pill(name,t){c.font='600 42px Readex';const w=c.measureText(name).width+170;rr(540-w/2,1552,w,78,39,'#060608',LIGHT,4);txt(name,540,1592,42,'#fff');
  for(const s of[-1,1])at(540+s*(w/2-42),1591,1+.15*Math.sin(t*4),()=>{c.beginPath();for(let i=0;i<8;i++){const r=i%2?4:13,a=i*Math.PI/4;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fillStyle=RED;c.fill()})}
window.frame=(T,tl)=>{const s=tl.scenes.findLast(s=>T>=s.start)||tl.scenes[0],t=T-s.start;stage(t);
  const z=1+.035*t/s.dur;c.save();c.beginPath();c.rect(0,0,W,FLOOR+130);c.clip();c.translate(540,FLOOR);c.scale(z,z);c.translate(-540,-FLOOR);
  if(!SC[s.scene])throw Error('مشهد غير معروف: '+s.scene);SC[s.scene](t,s.dur,s.p||{});c.restore();caption(s.lines,t);pill(tl.name,T)};
