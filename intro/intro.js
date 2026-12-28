(()=>{
if(!document.documentElement.classList.contains('intro-on'))return; // ya se vio en esta visita
const $=q=>document.querySelector(q),root=document.documentElement,intro=$('#intro'),btn=$('#entrar'),disco=$('.disco');
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const {sin,cos,PI,min,max,abs,hypot}=Math,TAU=PI*2;
let W=0,H=0,S=1,retrato=false,raf=0,mx=0,my=0,px=0,py=0,ptr={x:-1e4,y:-1e4};
const halves=['#mq','#mb'].map(q=>{const el=$(q),cv=el.querySelector('canvas');return{el,cv,c:cv.getContext('2d'),chispas:[]}});

/* ---------- utilidades ---------- */
const sprites={};
function esfera(c,x,y,r,col){
  let s=sprites[col];
  if(!s){s=sprites[col]=document.createElement('canvas');s.width=s.height=128;const g=s.getContext('2d'),[a,b,d]=col.split('|');
    let q=g.createRadialGradient(64,64,30,64,64,64);q.addColorStop(0,a+'88');q.addColorStop(1,a+'00');g.fillStyle=q;g.fillRect(0,0,128,128);
    q=g.createRadialGradient(50,46,3,64,64,42);q.addColorStop(0,'#f4ffff');q.addColorStop(.25,a);q.addColorStop(.72,b);q.addColorStop(1,d);
    g.fillStyle=q;g.beginPath();g.arc(64,64,42,0,TAU);g.fill()}
  const k=r*128/42;c.drawImage(s,x-k/2,y-k/2,k,k)}
const AZ='#6fd0f5|#2b86bd|#12507f',VI='#a9a4f7|#6460c4|#39378a',CL='#d5f3ff|#86bfe0|#4682ad',RO='#8fe9e4|#2aa5a5|#126a72',
      VE='#a4ec86|#4fa54a|#25652f',VC='#e0ffd0|#98cf86|#588f52',VA='#8ff0c0|#33a37c|#176650';
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const circ=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,TAU)};
function burbuja(c,x,y,r,a=1){c.save();c.globalAlpha*=a;circ(c,x,y,r);c.fillStyle='rgba(170,225,255,.16)';c.fill();c.lineWidth=max(.7,r*.09);c.strokeStyle='rgba(200,240,255,.75)';c.stroke();
  c.beginPath();c.arc(x,y,r*.68,PI*1.08,PI*1.5);c.lineWidth=max(.7,r*.14);c.strokeStyle='rgba(255,255,255,.85)';c.stroke();c.restore()}

/* ---------- moléculas 3D ---------- */
const tet=[[0,1,0],[.943,-.333,0],[-.471,-.333,.816],[-.471,-.333,-.816]];
const MOL={
 metano:{a:[[0,0,0,.42,0],...tet.map(v=>[...v,.27,1])],b:[[0,1],[0,2],[0,3],[0,4]]},
 agua:{a:[[0,.2,0,.44,2],[.79,-.41,0,.28,1],[-.79,-.41,0,.28,1]],b:[[0,1],[0,2]]},
 oxigeno:{a:[[-.62,0,0,.42,2],[.62,0,0,.42,2]],b:[[0,1,2]]},
 etanol:{a:[[-1.25,-.25,0,.42,0],[0,.55,0,.42,0],[1.2,-.25,0,.42,2],[2,.3,0,.27,1],[-2.1,.4,0,.27,1],[-1.25,-.9,.85,.27,1],[-1.25,-.9,-.85,.27,1],[0,1.2,.85,.27,1],[0,1.2,-.85,.27,1]],b:[[0,1],[1,2],[2,3],[0,4],[0,5],[0,6],[1,7],[1,8]]},
 glicina:{a:[[-1.9,-.3,0,.42,2],[-.65,.45,0,.42,0],[.6,-.35,0,.42,0],[.6,-1.6,0,.42,3],[1.8,.35,0,.42,3],[2.55,-.25,0,.27,1],[-.65,1.1,.85,.27,1],[-.65,1.1,-.85,.27,1],[-2,-.95,.75,.27,1],[-2,-.95,-.75,.27,1]],b:[[0,1],[1,2],[2,3,2],[2,4],[4,5],[1,6],[1,7],[0,8],[0,9]]},
 cubo:{a:[...[-1,1].flatMap(x=>[-1,1].flatMap(y=>[-1,1].map(z=>[x,y,z,.24,0]))),[0,0,0,.34,2]],b:[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]]}};
function molecula(nom,k,pal,vy=.6,vx=.23){const m=MOL[nom];let giro=0,prev=0,extra=0;
  return(c,t,o)=>{const dt=min(.1,t-prev);prev=t;extra+=((o.cerca?4.5:0)-extra)*min(1,dt*4);giro+=dt*(vy+extra);
    const A=giro,B=.35+sin(t*vx)*.5,ca=cos(A),sa=sin(A),cb=cos(B),sb=sin(B);
    const p=m.a.map(([x,y,z,r,i])=>{const X=x*ca+z*sa,Z=-x*sa+z*ca,Y=y*cb-Z*sb,Q=y*sb+Z*cb,f=1+Q*.09;return{x:X*k*f,y:-Y*k*f,z:Q,r:r*k*f,i}});
    const L=[...p.map(q=>({z:q.z,q})),...m.b.map(([i,j,n])=>({z:(p[i].z+p[j].z)/2-.05,a:p[i],b:p[j],n:n||1}))].sort((a,b)=>a.z-b.z);
    c.lineCap='round';
    for(const e of L){if(e.q){esfera(c,e.q.x,e.q.y,e.q.r,pal[e.q.i]);continue}
      const dx=e.b.x-e.a.x,dy=e.b.y-e.a.y,d=hypot(dx,dy)||1,w=k*(e.n>1?.09:.15);
      for(let q=0;q<e.n;q++){const o2=e.n>1?(q-.5)*k*.24:0,ox=-dy/d*o2,oy=dx/d*o2;
        c.beginPath();c.moveTo(e.a.x+ox,e.a.y+oy);c.lineTo(e.b.x+ox,e.b.y+oy);c.lineWidth=w;c.strokeStyle=pal[4];c.stroke();c.lineWidth=w*.35;c.strokeStyle='rgba(255,255,255,.45)';c.stroke()}}}}
const PQ=[AZ,CL,VI,RO,'#5b9fcb'],PB=[VE,VC,VA,'#e6ef8a|#a3ab3a|#606a1c','#6fb869'];

/* ---------- vidrio de laboratorio ---------- */
const formas={
 erlen(c){c.beginPath();c.moveTo(-15,-158);c.lineTo(-15,-112);c.lineTo(-55,-14);c.quadraticCurveTo(-60,0,-46,0);c.lineTo(46,0);c.quadraticCurveTo(60,0,55,-14);c.lineTo(15,-112);c.lineTo(15,-158)},
 balon(c){c.beginPath();c.moveTo(-10,-116);c.lineTo(-10,-66);c.arc(0,-36,34,-1.87,-1.27,true);c.lineTo(10,-116)},
 tubo(c){c.beginPath();c.moveTo(-10,-112);c.lineTo(-10,-10);c.arc(0,-10,10,PI,0,true);c.lineTo(10,-112)}};
function vidrio(forma,alto,labio,nivel,color,sem){return(c,t)=>{const f=formas[forma];
  c.save();f(c);c.closePath();c.fillStyle='rgba(160,220,255,.1)';c.fill();c.clip();
  const y=-nivel,ola=x=>y+sin(x*.09+t*2.1+sem)*2.2+sin(x*.17-t*1.5)*1.1;
  c.beginPath();c.moveTo(-70,2);for(let x=-70;x<=70;x+=5)c.lineTo(x,ola(x));c.lineTo(70,2);c.closePath();
  const g=c.createLinearGradient(0,y,0,0),col=typeof color=='function'?color(t):color;g.addColorStop(0,`hsl(${col} 85% 66%/.85)`);g.addColorStop(1,`hsl(${col} 75% 38%/.8)`);c.fillStyle=g;c.fill();
  c.beginPath();for(let x=-70;x<=70;x+=5)c.lineTo(x,ola(x));c.lineWidth=1.6;c.strokeStyle='rgba(225,250,255,.8)';c.stroke();
  for(let i=0;i<9;i++){const q=(t*(.16+i%4*.04)+i*.37+sem)%1,x=sin(i*5.3+sem)*(forma=='tubo'?6:forma=='balon'?22:38)*(1-q*.35)+sin(t*2+i)*2;burbuja(c,x,-4-q*(nivel-6),1.4+i%3*1.1,min(1,q*6))}
  c.restore();
  f(c);c.lineWidth=2.2;c.lineJoin='round';c.strokeStyle='rgba(185,232,255,.85)';c.stroke();
  c.beginPath();c.ellipse(0,-alto,labio,labio*.22,0,0,TAU);c.fillStyle='rgba(160,220,255,.22)';c.fill();c.stroke();
  c.beginPath();if(forma=='erlen'){c.moveTo(-14,-96);c.lineTo(-43,-24)}else if(forma=='balon')c.arc(0,-36,27,PI*.85,PI*1.25);else{c.moveTo(-5.5,-96);c.lineTo(-5.5,-18)}
  c.lineWidth=3.2;c.lineCap='round';c.strokeStyle='rgba(255,255,255,.4)';c.stroke();
  if(forma!='tubo')for(let i=0;i<4;i++){const q=(t*.13+i/4+sem)%1;burbuja(c,sin(q*7+i*2)*(5+q*13),-alto-4-q*62,2.5+i%3*2,sin(q*PI))}}}
const VID={
 erlen:vidrio('erlen',158,17,78,t=>232+sin(t*.35)*42,.3),
 balon:vidrio('balon',116,12,40,192,.7),
 balonV:vidrio('balon',116,12,42,268,.1),
 t1:vidrio('tubo',112,12,72,190,.5),t2:vidrio('tubo',112,12,58,270,.9)};
function gradilla(c,t){
  c.fillStyle='#2a5f8f';rr(c,-42,-2,92,9,3);c.fill();c.fillRect(42,-72,5,72);
  [[-18,VID.t1],[20,VID.t2]].forEach(([x,f],i)=>{c.save();c.translate(x,-6);f(c,t);
    for(let k=0;k<2;k++){const q=(t*.17+k*.5+i*.3)%1;c.beginPath();for(let j=0;j<=12;j++){const v=j/12;c.lineTo(sin(v*6+t*1.4+k*2+i)*(2+v*8),-118-q*18-v*42)}c.lineWidth=5;c.strokeStyle=`rgba(200,225,250,${.17*sin(q*PI)})`;c.stroke()}c.restore()});
  c.fillStyle='#3f80b3';rr(c,-44,-78,94,8,3);c.fill();c.fillStyle='rgba(255,255,255,.3)';c.fillRect(-42,-77,90,1.5)}

/* ---------- átomo ---------- */
function atomo(c,t,o){const r=62;const v=o.cerca?1:0;atomo.f=(atomo.f||0)+(v-(atomo.f||0))*.06;atomo.g=(atomo.g||0)+.022*(1+atomo.f*2.5);
  const el=[];for(let i=0;i<3;i++){const a=i*PI/3+t*.12;c.save();c.rotate(a);c.beginPath();c.ellipse(0,0,24,r,0,0,TAU);c.lineWidth=2;c.strokeStyle='rgba(120,205,245,.75)';c.stroke();c.restore();
    for(let k=0;k<2;k++){const u=atomo.g*(1+i*.13)+k*PI+i,x=24*cos(u),y=r*sin(u);el.push([x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)])}}
  const n=[[0,-7,AZ],[7,-2,VI],[-7,-2,VI],[4,6,AZ],[-4,6,AZ],[0,0,VI]];const la=1+sin(t*2.4)*.05;n.forEach(([x,y,k])=>esfera(c,x*la,y*la,7,k));el.forEach(e=>esfera(c,e[0],e[1],5.2,CL))}

/* ---------- tabla periódica (datos reales) ---------- */
const TP=[];
[['1H1Hidrógeno','2He18Helio'],['3Li1Litio','4Be2Berilio','5B13Boro','6C14Carbono','7N15Nitrógeno','8O16Oxígeno','9F17Flúor','10Ne18Neón'],
['11Na1Sodio','12Mg2Magnesio','13Al13Aluminio','14Si14Silicio','15P15Fósforo','16S16Azufre','17Cl17Cloro','18Ar18Argón'],
'19K1Potasio 20Ca2Calcio 21Sc3Escandio 22Ti4Titanio 23V5Vanadio 24Cr6Cromo 25Mn7Manganeso 26Fe8Hierro 27Co9Cobalto 28Ni10Níquel 29Cu11Cobre 30Zn12Zinc 31Ga13Galio 32Ge14Germanio 33As15Arsénico 34Se16Selenio 35Br17Bromo 36Kr18Kriptón'.split(' '),
'37Rb1Rubidio 38Sr2Estroncio 39Y3Itrio 40Zr4Circonio 41Nb5Niobio 42Mo6Molibdeno 43Tc7Tecnecio 44Ru8Rutenio 45Rh9Rodio 46Pd10Paladio 47Ag11Plata 48Cd12Cadmio 49In13Indio 50Sn14Estaño 51Sb15Antimonio 52Te16Telurio 53I17Yodo 54Xe18Xenón'.split(' '),
'55Cs1Cesio 56Ba2Bario 72Hf4Hafnio 73Ta5Tantalio 74W6Wolframio 75Re7Renio 76Os8Osmio 77Ir9Iridio 78Pt10Platino 79Au11Oro 80Hg12Mercurio 81Tl13Talio 82Pb14Plomo 83Bi15Bismuto 84Po16Polonio 85At17Astato 86Rn18Radón'.split(' ')
].forEach((f,p)=>f.forEach(e=>{const m=e.match(/^(\d+)([A-Za-z]+?)(\d+)(.+)$/);TP.push({z:m[1],s:m[2],g:+m[3]-1,p,n:m[4]})}));
const ORDEN=[5,7,25,10,16,28,0,75,19,6];
function tabla(c,t,o){const w=13.6,h=16,x0=-9*w,y0=-3*h;c.textAlign='center';c.textBaseline='middle';
  let sel=TP[ORDEN[Math.floor(t/2.4)%ORDEN.length]],fijo=false;
  for(const e of TP){const x=x0+e.g*w,y=y0+e.p*h;if(o.lx>=x&&o.lx<x+w&&o.ly>=y&&o.ly<y+h){sel=e;fijo=true}}
  c.lineWidth=.8;c.font='500 6.6px Montserrat,sans-serif';
  for(const e of TP){const x=x0+e.g*w,y=y0+e.p*h,br=.5+.5*sin(t*1.1-e.g*.45-e.p*.5);c.fillStyle=`rgba(110,200,245,${.05+br*.13})`;c.fillRect(x+.6,y+.6,w-1.2,h-1.2);c.strokeStyle='rgba(140,215,250,.42)';c.strokeRect(x+.6,y+.6,w-1.2,h-1.2);c.fillStyle='rgba(205,240,255,.85)';c.fillText(e.s,x+w/2,y+h/2+.5)}
  const u=fijo?1:min(1,(t%2.4)*4,(2.4-t%2.4)*4),x=x0+(sel.g+.5)*w,y=y0+(sel.p+.5)*h;c.save();c.translate(x,y);c.scale(.35+.65*u,.35+.65*u);c.globalAlpha=u;
  c.fillStyle='#0f4a7c';rr(c,-24,-27,48,54,5);c.fill();c.lineWidth=1.5;c.strokeStyle='#7fe0ff';c.stroke();c.fillStyle='#fff';c.font='800 21px Montserrat,sans-serif';c.fillText(sel.s,0,1);c.font='500 7.5px Montserrat,sans-serif';c.fillText(sel.z,-15,-19);c.font=`500 ${sel.n.length>9?6.4:7.4}px Montserrat,sans-serif`;c.fillText(sel.n,0,19);c.restore()}

/* ---------- fórmulas ---------- */
function acetico(c,t){c.strokeStyle='rgba(150,220,250,.8)';c.fillStyle='rgba(185,235,255,.95)';c.lineWidth=1.6;c.lineCap='round';c.font='500 16px Montserrat,sans-serif';c.textAlign='center';c.textBaseline='middle';
  const l=(a,b,d,e)=>{c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()};l(-34,14,-10,2);l(-3,-11,-3,-30);l(3,-11,3,-30);l(10,2,30,13);c.fillText('H₃C',-52,22);c.fillText('C',0,-1);c.fillText('O',0,-41);c.fillText('OH',45,21)}
const texto=(s,k)=>(c)=>{c.font=`500 ${k}px Montserrat,system-ui,sans-serif`;c.textAlign='center';c.fillStyle='rgba(165,225,250,.75)';c.fillText(s,0,0)};
const benceno=k=>(c,t)=>{c.rotate(t*.05);c.strokeStyle='rgba(120,195,235,.28)';c.lineWidth=2;const P=[...Array(6)].map((_,i)=>[k*cos(i*PI/3),k*sin(i*PI/3)]);c.beginPath();P.forEach(p=>c.lineTo(...p));c.closePath();c.stroke();for(let i=0;i<6;i+=2){const a=P[i],b=P[i+1];c.beginPath();c.moveTo(a[0]*.8,a[1]*.8);c.lineTo(b[0]*.8,b[1]*.8);c.stroke()}};
const pompas=(n,an,al)=>(c,t)=>{for(let i=0;i<n;i++){const q=(t*(.03+i%5*.009)+i*.618)%1;burbuja(c,(((i*.377)%1)-.5)*an+sin(t*.6+i)*10,al/2-q*al,3+(i*7%10),sin(q*PI)*.65)}};

/* ---------- biología ---------- */
function hoja(c,l,w,col='#5fbb58',col2='#2d7c40',nerv=true){const g=c.createLinearGradient(0,-w,0,w);g.addColorStop(0,col);g.addColorStop(1,col2);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.25,-w*1.25,l*.7,-w,l,0);c.bezierCurveTo(l*.7,w,l*.25,w*1.25,0,0);c.fillStyle=g;c.fill();
  if(nerv){c.strokeStyle='rgba(205,255,175,.55)';c.lineWidth=max(.6,l*.013);c.beginPath();c.moveTo(0,0);c.lineTo(l*.97,0);c.stroke()}}
const rama=(alto,n,lh,am,sem,c1,c2)=>(c,t)=>{const f=u=>[sin(t*.9+sem+u*1.3)*am*u*u+u*u*alto*.12,-alto*u];c.strokeStyle=c2;c.lineWidth=2.4;c.lineCap='round';c.beginPath();for(let i=0;i<=14;i++)c.lineTo(...f(i/14));c.stroke();
  for(let i=1;i<=n;i++){const u=.18+.78*i/n,[x,y]=f(u),k=lh*(1.15-u*.5),v=sin(t*1.3+i+sem)*.09;for(const s of[-1,1]){c.save();c.translate(x,y);c.rotate(-PI/2+s*(.95+v));hoja(c,k,k*.24,c1,c2);c.restore()}}
  const[x,y]=f(1);c.save();c.translate(x,y);c.rotate(-PI/2+sin(t+sem)*.12);hoja(c,lh*.8,lh*.2,c1,c2);c.restore()};
const flor=(alto,sem)=>(c,t)=>{for(let k=0;k<5;k++){const a=(k-2)*.24+sin(t*.8+sem+k*.5)*.05,l=alto*(1-abs(k-2)*.13),x=sin(a)*l,y=-cos(a)*l;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(x*.2,y*.6,x,y);c.strokeStyle='#58a558';c.lineWidth=1.8;c.stroke();for(let j=0;j<6;j++){const b=j*TAU/6;circ(c,x+cos(b)*5,y+sin(b)*5,3);c.fillStyle='#b8ee8a';c.fill()}circ(c,x,y,3);c.fillStyle='#f0f7a8';c.fill()}};
function mito(c,l){rr(c,-l,-l*.48,l*2,l*.96,l*.48);c.fillStyle='rgba(196,200,95,.6)';c.fill();c.lineWidth=1.1;c.strokeStyle='rgba(235,245,160,.8)';c.stroke();c.beginPath();for(let i=0;i<=8;i++)c.lineTo(-l*.72+i*l*.18,(i%2?-1:1)*l*.25);c.stroke()}
function organelas(c,t,r,sem){
  c.lineCap='round';for(let i=0;i<4;i++){c.beginPath();for(let j=0;j<=14;j++){const a=2.5+j*.1,q=r*(.42+i*.085)+sin(j*1.3+t*1.2+i)*r*.018;c.lineTo(cos(a)*q,sin(a)*q)}c.lineWidth=r*.03;c.strokeStyle='rgba(150,235,180,.55)';c.stroke()}
  for(let i=0;i<5;i++){const a=i*1.26+sem+t*.07,q=r*(.66+.07*sin(t*.5+i*2));if(i==2)continue;c.save();c.translate(cos(a)*q,sin(a)*q);c.rotate(a+t*.15+i);mito(c,r*.14);c.restore()}
  for(let i=0;i<16;i++){const a=i*2.4+t*.05*(i%2?1:-1),q=r*(.38+(i*.173%1)*.5);circ(c,cos(a)*q,sin(a)*q,r*(.014+i%4*.012));c.fillStyle=i%3?'rgba(185,255,175,.6)':'rgba(130,230,235,.6)';c.fill()}
  const n=r*.3*(1+sin(t*1.3)*.025),g=c.createRadialGradient(-n*.3,-n*.3,1,0,0,n);g.addColorStop(0,'#a8e0ea');g.addColorStop(1,'#2f7f92');circ(c,0,0,n);c.fillStyle=g;c.fill();c.lineWidth=1.6;c.strokeStyle='rgba(200,250,240,.7)';c.stroke();circ(c,n*.2,n*.1,n*.34);c.fillStyle='rgba(20,70,95,.65)';c.fill()}
const celula=(r,sem,am)=>(c,t)=>{const p=q=>{c.beginPath();for(let i=0;i<=48;i++){const a=i/48*TAU,k=r*q*(1+am*sin(a*3+t*.7+sem)+am*.6*sin(a*2-t*.5));c.lineTo(cos(a)*k,sin(a)*k)}c.closePath()};
  p(1);const g=c.createRadialGradient(0,0,r*.1,0,0,r*1.1);g.addColorStop(0,'rgba(75,165,100,.75)');g.addColorStop(1,'rgba(35,110,75,.75)');c.fillStyle=g;c.fill();c.lineWidth=2.6;c.strokeStyle='rgba(175,245,170,.85)';c.stroke();p(.94);c.lineWidth=1;c.strokeStyle='rgba(175,245,170,.4)';c.stroke();organelas(c,t,r,sem)};
const metal=(c,x,w)=>{const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#3c7d5f');g.addColorStop(.3,'#c3efd2');g.addColorStop(.6,'#74b894');g.addColorStop(1,'#2c6249');return g};
function microscopio(c,t){const LX=138,LY=-168,R=58,q=.2+.05*sin(t*2.3);
  const px0=26,py0=-72,b=c.createLinearGradient(px0,py0,LX,LY);b.addColorStop(0,`rgba(190,255,200,${q*2.2})`);b.addColorStop(1,`rgba(190,255,200,${q*.5})`);c.fillStyle=b;c.beginPath();c.moveTo(px0,py0);c.lineTo(LX-R*.88,LY-R*.48);c.lineTo(LX+R*.35,LY+R*.94);c.closePath();c.fill();
  c.save();c.lineCap='round';
  c.beginPath();c.moveTo(-32,-18);c.bezierCurveTo(-88,-62,-84,-140,-18,-150);c.lineWidth=23;c.strokeStyle='#2f6b50';c.stroke();c.lineWidth=17;c.strokeStyle='#79bd99';c.stroke();c.lineWidth=4;c.strokeStyle='rgba(225,255,235,.55)';c.stroke();
  c.fillStyle='#2f6b50';rr(c,-78,-20,144,20,9);c.fill();c.fillStyle='#8fd0ab';rr(c,-76,-20,140,10,6);c.fill();
  c.fillStyle='#57997a';rr(c,-20,-56,9,40,3);c.fill();c.save();c.translate(20,-38);c.scale(1,.42);c.rotate(.0);circ(c,0,0,19);c.fillStyle='#d8fbe6';c.fill();c.lineWidth=4;c.strokeStyle='#4c8d6e';c.stroke();c.restore();c.beginPath();c.moveTo(20,-31);c.lineTo(20,-20);c.lineWidth=4;c.strokeStyle='#4c8d6e';c.stroke();
  c.fillStyle='#2f6b50';rr(c,-52,-70,112,11,4);c.fill();c.fillStyle='#a5dfbd';rr(c,-52,-72,112,6,3);c.fill();c.fillStyle='rgba(205,255,245,.9)';rr(c,8,-75,36,3,1);c.fill();
  const f=sin(t*.6)*2.5;c.translate(2,-134+f);c.rotate(-.17);
  c.fillStyle=metal(c,-9,18);rr(c,-9,-100,18,32,3);c.fill();c.fillStyle=metal(c,-12,24);rr(c,-12,-104,24,8,3);c.fill();
  c.fillStyle=metal(c,-15,30);rr(c,-15,-70,30,74,4);c.fill();c.fillStyle='#25573f';c.fillRect(-15,-58,30,3);c.fillRect(-15,-6,30,3);
  c.fillStyle=metal(c,-19,38);rr(c,-19,4,38,10,5);c.fill();
  [[-.42,20],[.42,24],[0,31]].forEach(([a,l])=>{c.save();c.translate(a*24,12);c.rotate(-a);c.fillStyle=metal(c,-6,12);rr(c,-6,0,12,l,2);c.fill();c.fillStyle='#25573f';c.fillRect(-6,l*.55,12,2);c.restore()});
  c.restore();
  [[-58,-112,12],[-46,-90,8]].forEach(([x,y,r],i)=>{circ(c,x,y,r);c.fillStyle='#25573f';c.fill();circ(c,x,y,r*.72);c.fillStyle='#a5dfbd';c.fill();c.save();c.translate(x,y);c.rotate(sin(t*.6)*1.2*(i?2:1));c.fillStyle='#3c7d5f';c.fillRect(-1,-r*.65,2,r*.65);c.restore()});
  c.save();c.translate(LX,LY);circ(c,0,0,R+4);c.fillStyle='rgba(20,70,50,.8)';c.fill();celula(R,1,.006)(c,t);circ(c,0,0,R+3);c.lineWidth=3;c.strokeStyle='#bff5c6';c.stroke();c.beginPath();c.arc(0,0,R-6,PI*1.1,PI*1.4);c.lineWidth=4;c.strokeStyle='rgba(255,255,255,.4)';c.stroke();c.restore()}
function adn(c,t,o){adn.f=(adn.f||0)+((o.cerca?1:0)-(adn.f||0))*.05;adn.g=(adn.g||0)+.013*(1+adn.f*3);const L=o.l||400,A=30,n=74,P=[];for(let i=0;i<=n;i++){const a=i*.155+adn.g,x=(i/n-.5)*L;P.push([x,A*sin(a),cos(a),A*sin(a+PI*.8),cos(a+PI*.8)])}
  const cs=['#8fe58a','#5cc9d6','#d9ee7c','#4fc39a'];for(let i=2;i<n;i+=4){const p=P[i],m=(p[1]+p[3])/2,k=(i/4|0)%4,al=.55+.4*abs(p[2]);c.globalAlpha=al;c.lineWidth=5;c.lineCap='butt';c.strokeStyle=cs[k];c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0],m);c.stroke();c.strokeStyle=cs[k^1];c.beginPath();c.moveTo(p[0],m);c.lineTo(p[0],p[3]);c.stroke()}
  c.globalAlpha=1;c.lineCap='round';const seg=[];for(let i=0;i<n;i++)for(const s of[1,3])seg.push([P[i],P[i+1],s,P[i][s+1]]);seg.sort((a,b)=>a[3]-b[3]);
  for(const[a,b,s,z]of seg){const l=42+z*20;c.beginPath();c.moveTo(a[0],a[s]);c.lineTo(b[0],b[s]);c.lineWidth=6.5+z*2.3;c.strokeStyle=`hsl(${s==1?140:168} 55% ${l}%)`;c.stroke()}}
function hojota(c,t){c.rotate(1.02+sin(t*.7)*.09);c.scale(1,.9+.1*cos(t*.55));const l=150,w=46;c.translate(-l/2,0);c.lineCap='round';c.beginPath();c.moveTo(l-4,0);c.quadraticCurveTo(l+14,2,l+26,-6);c.lineWidth=5;c.strokeStyle='#7fcf68';c.stroke();
  c.save();c.translate(l,0);c.scale(-1,1);hoja(c,l,w,'#86d964','#2f8a45');c.strokeStyle='rgba(215,255,180,.5)';c.lineWidth=1.3;
  for(let i=1;i<8;i++){const x=l*i/9,h=w*.9*sin(PI*min(1,(x+20)/l*.92));for(const s of[-1,1]){c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+12,s*h*.45,x+24,s*h*.74);c.stroke();const q=(t*.35+i*.13)%1;circ(c,x+24*(1-q),s*h*.74*(1-q),1.8);c.fillStyle=`rgba(250,255,190,${sin(q*PI)})`;c.fill()}}c.restore()}
const bacteria=(sem,k,an)=>(c,t)=>{const u=t*.25+sem,x=sin(u)*an,y=sin(u*2)*an*.35,a=Math.atan2(cos(u*2)*.7,cos(u));c.translate(x,y);c.rotate(a);c.scale(k,k);c.lineCap='round';c.strokeStyle='rgba(185,245,150,.7)';c.lineWidth=1.3;for(const s of[-3,3]){c.beginPath();for(let i=0;i<=14;i++)c.lineTo(-15-i*2.2,s+sin(i*.8-t*9+s)*3.2*i/14);c.stroke()}for(let i=-3;i<=3;i++)for(const s of[-1,1]){c.beginPath();c.moveTo(i*4,s*7);c.lineTo(i*4+sin(t*6+i)*2,s*12);c.stroke()}rr(c,-16,-8,32,16,8);c.fillStyle='#4c9e50';c.fill();c.strokeStyle='#bdf09c';c.stroke();c.beginPath();for(let i=0;i<=10;i++)c.lineTo(-9+i*1.8,sin(i*1.4+t)*3);c.stroke()};
const virus=(c,t)=>{c.rotate(t*.3);for(let i=0;i<12;i++){const a=i*TAU/12;c.beginPath();c.moveTo(cos(a)*9,sin(a)*9);c.lineTo(cos(a)*14,sin(a)*14);c.lineWidth=1.4;c.strokeStyle='#a9d878';c.stroke();circ(c,cos(a)*15,sin(a)*15,1.8);c.fillStyle='#cdef9c';c.fill()}esfera(c,0,0,10,VE)};
const luces=(n,an,al)=>(c,t)=>{for(let i=0;i<n;i++){const x=(((i*.618)%1)-.5)*an+sin(t*.3+i*3)*24,y=(((i*.377)%1)-.5)*al+cos(t*.37+i*2)*16,b=.5+.5*sin(t*(1+i%3*.4)+i*4);circ(c,x,y,5);c.fillStyle=`rgba(180,255,110,${.1*b})`;c.fill();circ(c,x,y,1.5);c.fillStyle=`rgba(225,255,150,${.25+.7*b})`;c.fill()}};

/* ---------- composición: [función, x, y (fracción), profundidad, balanceo, radio de contacto, escala, ángulo, extra] ---------- */
const A4=PI*.22;
const ESC={
 ap:{d:[1288,362],q:[
  [benceno(62),.83,.04,.3,0],[benceno(56),.985,.5,.3,0],[pompas(16,1200,380),.5,.5,.5,0],
  [tabla,.595,.35,.5,3],[texto('C₂H₅OH',17),.944,.55,.6,5],[texto('H₂O',19),.622,.86,.6,5],[texto('PV = nRT',16),.335,.38,.6,6],
  [acetico,.292,.80,.7,5],[molecula('oxigeno',17,PQ,.9),.355,.585,1,7,34],[VID.balon,.415,.70,.9,3],[molecula('metano',29,PQ),.468,.33,1.2,7,48],
  [molecula('etanol',26,PQ,.5),.755,.235,1.2,7,66],[VID.balonV,.708,.875,.8,0,0,1.02],[gradilla,.836,.88,.8,0],[VID.erlen,.768,.9,1.1,0],
  [atomo,.92,.28,1,6,70],[molecula('cubo',27,PQ,.4,.15),.932,.79,1,5,55]],
 b:[[luces(34,1250,350),.5,.5,.4,0],[rama(120,5,40,9,0,'#6cc860','#2c7a41'),.04,.62,.7,0],[celula(98,2,.035),.028,.87,1.2,4],
  [flor(112,0),.30,1.02,.7,0],[flor(84,2),.345,1.02,.9,0],[rama(92,5,30,8,2,'#58b558','#246b3a'),.245,1.03,.8,0],[rama(60,4,24,6,4,'#4aa862','#1f6340'),.195,1.03,1,0],[rama(66,4,26,7,1,'#62bd5a','#256d3b'),.39,1.03,1.1,0],[rama(50,4,22,6,3,'#4aa862','#1f6340'),.60,1.03,1,0],[flor(62,4),.64,1.02,.8,0],
  [microscopio,.158,.79,1,0,0,.97],[bacteria(0,.8,30),.20,.12,1.1,0],[bacteria(2,.65,34),.37,.62,1.2,0],[virus,.345,.42,1,8],[virus,.665,.72,1,8,0,.75],
  [molecula('glicina',18,PB,.5),.70,.36,1.1,7,52],[adn,.915,.245,.9,0,60,1,A4*.95,{l:440}],[hojota,.785,.275,1.2,5,0,.92]]},
 re:{d:[390,422],q:[
  [benceno(48),.95,.02,.3,0],[pompas(10,390,400),.5,.5,.5,0],[tabla,.5,.455,.5,2,0,1.3],
  [atomo,.84,.17,1,4,60,.72],[molecula('etanol',16,PQ,.5),.17,.705,1.1,5,44],[VID.balon,.09,.985,.8,0,0,.72],[VID.balonV,.735,.985,.8,0,0,.72],[VID.erlen,.88,.985,1,0,0,.72],[texto('H₂O',14),.225,.86,.6,4]],
 b:[[luces(20,390,400),.5,.5,.4,0],[adn,.90,.30,.9,0,50,.8,A4*1.35,{l:420}],[celula(58,2,.035),.02,.97,1.2,3],[rama(70,4,26,7,1,'#62bd5a','#256d3b'),.24,1.02,.8,0],[flor(34,0),.36,1.01,.8,0],[rama(30,4,14,4,3,'#4aa862','#1f6340'),.47,1.02,1,0],
  [microscopio,.155,.72,1,0,0,.62],[bacteria(0,.6,20),.42,.60,1.1,0],[virus,.55,.66,1,5,0,.7],[hojota,.70,.585,1.2,4,0,.5]]}};

function medir(){W=intro.clientWidth;H=intro.clientHeight;retrato=W/H<1.05;const e=retrato?ESC.re:ESC.ap,h=H/2;S=min(W/e.d[0],h/e.d[1]);
  const se=retrato?S*.62:S;intro.style.setProperty('--s',S);$('.centro').style.setProperty('--s',se);intro.classList.toggle('retrato',retrato);
  const d=min(devicePixelRatio||1,2);halves.forEach(x=>{x.cv.width=W*d;x.cv.height=h*d;x.k=d*S})}
let ult=0;
function cuadro(ms){const t=ms/1000+20;px+=(mx-px)*.06;py+=(my-py)*.06;const e=retrato?ESC.re:ESC.ap,h=H/2,dt=min(.05,t-ult);ult=t;
  halves.forEach((x,n)=>{const c=x.c;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,x.cv.width,x.cv.height);
    (n?e.b:e.q).forEach(([f,fx,fy,pr,ba,rad,k=1,an=0,ex],i)=>{const X=fx*W/S-px*pr*16,Y=fy*h/S-py*pr*9+sin(t*.8+i*1.7)*ba;
      const lx=ptr.x/S-X,ly=(ptr.y-n*h)/S-Y;c.setTransform(x.k,0,0,x.k,X*x.k,Y*x.k);if(k!=1)c.scale(k,k);if(an)c.rotate(an);
      c.save();f(c,t,{lx:lx/k,ly:ly/k,cerca:rad&&hypot(lx,ly)<rad,...ex});c.restore()});
    c.setTransform(x.k,0,0,x.k,0,0);x.chispas=x.chispas.filter(p=>(p.v-=dt*.7)>0);
    x.chispas.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(n?14:-46)*dt;p.vx*=.98;if(n){c.save();c.globalAlpha=min(1,p.v*2);c.translate(p.x,p.y);c.rotate(p.a+=dt*2);hoja(c,p.r*2.6,p.r*.8,'#b4ef86','#4fa54a');c.restore()}else burbuja(c,p.x,p.y,p.r,min(1,p.v*2))})});
  if(!quieto)raf=requestAnimationFrame(cuadro)}

/* ---------- interacción ---------- */
let abierto=false,tm=0;
intro.addEventListener('pointermove',e=>{ptr={x:e.clientX,y:e.clientY};mx=e.clientX/W*2-1;my=e.clientY/H*2-1});
intro.addEventListener('pointerleave',()=>{ptr={x:-1e4,y:-1e4};mx=my=0});
intro.addEventListener('pointerdown',e=>{if(abierto||quieto||btn.contains(e.target))return;const n=e.clientY>H/2?1:0;for(let i=0;i<11;i++){const a=Math.random()*TAU,v=25+Math.random()*75;halves[n].chispas.push({x:e.clientX/S,y:(e.clientY-n*H/2)/S,vx:cos(a)*v,vy:sin(a)*v,r:3+Math.random()*6,v:1.1+Math.random()*.6,a})}});
const asoma=v=>()=>intro.classList.toggle('asoma',v);
btn.addEventListener('pointerenter',asoma(true));btn.addEventListener('pointerleave',asoma(false));btn.addEventListener('focus',()=>btn.matches(':focus-visible')&&asoma(true)());btn.addEventListener('blur',asoma(false));
const resto=()=>[...document.body.children].filter(x=>x!==intro&&x.tagName!='SCRIPT');
function abrir(){if(abierto)return;abierto=true;scrollTo(0,0);try{sessionStorage.setItem('intro-isfd42','1')}catch(e){}
  const a=disco.getBoundingClientRect(),b=$('header .inst img').getBoundingClientRect();
  root.classList.add('intro-vuela');root.classList.remove('intro-on');intro.classList.remove('asoma');intro.classList.add('abre');
  disco.style.transform=`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(${b.width/a.width})`;
  resto().forEach(x=>x.inert=false);tm=setTimeout(()=>{intro.hidden=true;root.classList.remove('intro-vuela');cancelAnimationFrame(raf)},quieto?30:1560)}
function mostrar(){clearTimeout(tm);cancelAnimationFrame(raf);abierto=false;scrollTo(0,0);intro.hidden=false;intro.classList.remove('abre');disco.style.transform='';root.classList.remove('intro-vuela');root.classList.add('intro-on');resto().forEach(x=>x.inert=true);medir();raf=requestAnimationFrame(cuadro);intro.classList.remove('asoma')}
btn.addEventListener('click',abrir);
addEventListener('resize',()=>{if(intro.hidden)return;medir();if(quieto)requestAnimationFrame(cuadro)});
mostrar();document.fonts&&document.fonts.ready.then(()=>quieto&&requestAnimationFrame(cuadro));
})();
