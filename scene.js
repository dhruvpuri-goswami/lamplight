// The 3D desk. Exposes window.Desk, or null when WebGL or three.js is missing.
window.Desk=(()=>{
if(!window.THREE)return null;
const T=THREE,cv=document.getElementById('gl');let R;
try{R=new T.WebGLRenderer({canvas:cv,antialias:true})}catch(e){return null}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.3;
R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene();S.background=new T.Color(0x0b0806);
const cam=new T.PerspectiveCamera(34,1,.1,80);

/* helpers */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const texts=[];let stale=true;const wake=()=>{stale=true;R.shadowMap.needsUpdate=true};
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(/fillText/.test(draw))texts.push(()=>{draw(c.getContext('2d'),w,h);t.needsUpdate=true});t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
const mat=(color,roughness=.6,metalness=0,o={})=>new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness,metalness,...o});
const put=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(r,h,n=32,r2=r)=>new T.CylinderGeometry(r2,r,h,n);
const lathe=(pts,n=40)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n);
const tube=(pts,r,n=40)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,8);
const group=(x,y,z,ry=0,p=S)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g};

/* reflections: a tiny room with a warm lamp side and a cool window side */
{const r=new T.Scene();r.background=new T.Color(0x0a0706);
const pane=(c,k,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);r.add(m)};
pane(0xffb765,7,3,2,-5,4,2);pane(0x7f9bc4,1.6,3,4,6,3,1);pane(0xffd9a0,2.2,8,1,0,6,-2);pane(0x5a2c12,1,12,12,0,-4,0);
const g=new T.PMREMGenerator(R);S.environment=g.fromScene(r,.03).texture}

const steel=mat(0xb9b4ab,.28,.95),brass=mat(0xc98f38,.27,.95),enamel=mat(0x17181a,.3,.35),dark=mat(0x0c0b0b,.75),rubber=mat(0x15120f,.55),cream=mat(0xe9dcc0,.85);

/* desk and wall */
const wood=tex(2048,1024,(c,w,h)=>{c.fillStyle='#6b2c12';c.fillRect(0,0,w,h);
for(let i=0;i<1500;i++){const y=rnd()*h,a=rnd();c.strokeStyle=a>.55?`rgba(30,8,2,${.05+rnd()*.2})`:`rgba(205,103,45,${.03+rnd()*.12})`;c.lineWidth=.6+rnd()*2.4;c.beginPath();c.moveTo(0,y);
for(let x=0;x<=w;x+=128)c.lineTo(x,y+Math.sin(x*.003+y*.02)*9+Math.sin(x*.009+y*.004)*4);c.stroke()}
for(const y of[256,512,768]){c.fillStyle='rgba(15,4,0,.75)';c.fillRect(0,y,w,4)}});
put(box(17,.35,8.4),mat(0xffffff,.42,0,{map:wood}),S,0,-.175,-.3);
put(box(17,2.6,.3),mat(0x2a120a,.6),S,0,-1.6,3.7);
const wall=tex(1024,512,(c,w,h)=>{c.fillStyle='#2b3329';c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){c.fillStyle=`rgba(${rnd()>.5?'0,0,0':'150,160,125'},${rnd()*.07})`;c.fillRect(rnd()*w,rnd()*h,rnd()*7,rnd()*7)}});
put(new T.PlaneGeometry(34,14),mat(0xffffff,.95,0,{map:wall}),S,0,4,-5);
put(box(34,.18,.2),mat(0x2a150b,.6),S,0,.9,-4.9);
const chart=tex(1024,640,(c,w,h)=>{c.fillStyle='#cdb78a';c.fillRect(0,0,w,h);
const land=(x,y,r,col)=>{c.beginPath();for(let i=0;i<=46;i++){const a=i/46*6.283,k=r*(1+.2*Math.sin(a*3+x)+.12*Math.sin(a*7+y)+.05*Math.sin(a*15));c.lineTo(x+Math.cos(a)*k*1.45,y+Math.sin(a)*k)}c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#5c4024';c.lineWidth=3;c.stroke()};
c.fillStyle='#8fa294';c.fillRect(26,26,w-52,h-52);land(250,250,150,'#c4874a');land(690,390,170,'#b99c58');land(720,120,70,'#c4874a');land(330,520,60,'#a8935a');
c.strokeStyle='#4d382266';c.lineWidth=1.5;for(let x=90;x<w;x+=90){c.beginPath();c.moveTo(x,26);c.lineTo(x,h-26);c.stroke()}for(let y=90;y<h;y+=90){c.beginPath();c.moveTo(26,y);c.lineTo(w-26,y);c.stroke()}
const p=[[230,210],[420,330],[640,350],[730,130],[800,430]];c.strokeStyle='#a8221a';c.lineWidth=4;c.beginPath();p.forEach(q=>c.lineTo(...q));c.stroke();c.fillStyle='#c9281e';p.forEach(q=>{c.beginPath();c.arc(...q,10,0,7);c.fill()});
c.strokeStyle='#4d3822';c.lineWidth=5;c.strokeRect(26,26,w-52,h-52)});
{const g=group(-.4,4.35,-4.85);put(box(6.5,4.1,.12),mat(0x3b1d0d,.5),g);put(new T.PlaneGeometry(6.1,3.7),mat(0xffffff,.9,0,{map:chart}),g,0,0,.07)}
[[4.3,4.9,-.05,'Mon'],[5.6,4.7,.04,'Tue'],[4.4,3.8,.06,'Wed'],[5.7,3.6,-.04,'Thu']].forEach(([x,y,r,s])=>{const m=put(new T.PlaneGeometry(.95,.6),mat(0xffffff,.9,0,{map:tex(190,120,c=>{c.fillStyle='#d8c497';c.fillRect(0,0,190,120);c.fillStyle='#2a1c12';c.font='44px "Special Elite",monospace';c.textAlign='center';c.fillText(s,95,78);c.fillStyle='#b3261e';c.beginPath();c.arc(95,14,8,0,7);c.fill()})}),S,x,y,-4.93);m.rotation.z=r});

/* blotter */
put(box(6.4,.05,5),mat(0x1e2c20,.95),S,0,.025,.25);

/* typewriter */
const tw=group(0,.05,-.15);tw.scale.setScalar(1.08);
const prof=new T.Shape();[[2.35,.12],[2.35,.34],[.62,1.02],[.5,1.6],[-1.3,1.72],[-1.55,1.4],[-1.6,.12]].forEach((p,i)=>i?prof.lineTo(...p):prof.moveTo(...p));
const bg=new T.ExtrudeGeometry(prof,{depth:3.9,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:4});bg.rotateY(-Math.PI/2);bg.translate(1.95,0,0);put(bg,enamel,tw);
for(const x of[-1.7,1.7])for(const z of[-1.3,2.1])put(cyl(.17,.12),rubber,tw,x,.02,z);
// side rails so the keyboard sits in a well
for(const x of[-2.02,2.02]){const m=put(box(.16,.26,1.95),enamel,tw,x,.82,1.48);m.rotation.x=.375}
const plate=put(new T.PlaneGeometry(2.5,.32),mat(0xffffff,.45,.3,{map:tex(800,102,c=>{c.fillStyle='#120f0d';c.fillRect(0,0,800,102);c.strokeStyle='#c98f38';c.lineWidth=5;c.strokeRect(6,6,788,90);c.fillStyle='#e0ac55';c.font='50px "Special Elite",monospace';c.textAlign='center';c.fillText('THE NIGHT OFFICE  No. 9',400,70)})}),tw,0,1.36,.672);plate.rotation.x=-.2;
const keys={},rows=['1234567890','QWERTYUIOP','ASDFGHJKL;','ZXCVBNM,.?'];
const kg=cyl(.145,.05,24),ring=new T.TorusGeometry(.15,.022,8,28);ring.rotateX(Math.PI/2);const stem=cyl(.03,.34,8);
rows.forEach((r,i)=>[...r].forEach((ch,j)=>{const z=.92+.36*i,k=group((j-4.5)*.375+(i%2?.09:-.05),1.13-.393*(z-.62)+.12,z,0,tw);
const top=mat(0xffffff,.35,0,{map:tex(96,96,c=>{c.fillStyle='#efe5cd';c.fillRect(0,0,96,96);c.fillStyle='#19130f';c.font='bold 54px "Courier Prime",monospace';c.textAlign='center';c.fillText(ch,48,66)})});
const cap=new T.Mesh(kg,[steel,top,steel]);cap.rotation.y=Math.PI/2;cap.castShadow=true;k.add(cap);const rr=new T.Mesh(ring,steel);rr.position.y=.02;k.add(rr);const st=new T.Mesh(stem,steel);st.position.y=-.18;k.add(st);
k.rotation.x=.25;k.userData.y=k.position.y;keys[ch]=k}));
const bar=put(new T.BoxGeometry(2.3,.09,.2),mat(0xe4d8bd,.4),tw,0,.62,2.33);keys[' ']=bar;bar.userData.y=.62;
// type basket
{const g=group(0,1.72,.42,0,tw);g.rotation.x=.06;const d=put(new T.CircleGeometry(1.08,48,0,Math.PI),dark,g,0,.015,0);d.rotation.x=-Math.PI/2;
for(let i=0;i<37;i++){const a=.16+i/36*(Math.PI-.32),b=put(box(.82,.03,.018),steel,g,Math.cos(a)*.62,.06,-Math.sin(a)*.62);b.rotation.y=a}
const rim=put(new T.TorusGeometry(1.08,.04,8,48,Math.PI),steel,g,0,.04,0);rim.rotation.x=-Math.PI/2}
for(const x of[-1.5,1.5]){put(cyl(.44,.1),steel,tw,x,1.76,-.12);put(cyl(.36,.12),mat(0x5e1410,.7),tw,x,1.78,-.12);put(cyl(.1,.2),steel,tw,x,1.82,-.12)}
put(tube([[-1.15,1.83,-.2],[-.6,1.95,-.6],[-.15,2.2,-.82],[.15,2.2,-.82],[.6,1.95,-.6],[1.15,1.83,-.2]],.028),mat(0xa3201a,.6),tw);
// carriage
const car=group(0,0,0,0,tw);put(box(4.9,.16,.5),enamel,car,0,1.86,-1.2);
const pl=put(cyl(.27,4.5,40),rubber,car,0,2.16,-1.14);pl.rotation.z=Math.PI/2;
for(const s of[-1,1]){const k=put(cyl(.24,.24,24),mat(0x0e0d0d,.35),car,s*2.6,2.16,-1.14);k.rotation.z=Math.PI/2;put(box(.12,.62,.7),enamel,car,s*2.32,2.05,-1.2)}
put(tube([[-2.4,2.3,-1],[-2.75,2.5,-.8],[-3,2.55,-.4]],.045),steel,car);
const bail=put(cyl(.035,4.4,12),steel,car,0,2.43,-.95);bail.rotation.z=Math.PI/2;for(const x of[-.8,.8]){const m=put(cyl(.075,.2,16),rubber,car,x,2.43,-.95);m.rotation.z=Math.PI/2}
const loaded=put(new T.PlaneGeometry(2.7,1.5),mat(0xe9dabb,.9,0,{side:2}),car,0,2.95,-1.3);loaded.rotation.x=-.18;

/* banker's lamp */
const lamp=group(-4.3,0,-1.7,.32);put(lathe([[0,0],[.95,0],[.95,.1],[.8,.2],[.35,.26],[.14,.42],[.1,.7],[0,.7]]),brass,lamp);put(cyl(.075,2.7),brass,lamp,0,1.75,0);put(new T.SphereGeometry(.15,20,16),brass,lamp,0,.95,0);
const glass=mat(0x0b7a3a,.18,0,{side:2,emissive:0x04682a,emissiveIntensity:.55});
{const g=group(0,3.05,.2,0,lamp),L=2.3,r=.62;const c=put(new T.CylinderGeometry(r,r,L,36,1,true,0,Math.PI),glass,g);c.rotation.set(0,0,Math.PI/2);c.castShadow=false;c.rotation.order='ZYX';
for(const s of[-1,1]){const e=put(new T.SphereGeometry(r,28,14,0,Math.PI*2,0,Math.PI/2),glass,g,s*L/2);e.scale.set(1,.45,1);e.rotation.z=-s*Math.PI/2;e.castShadow=false;e.visible=false;
const cap=put(new T.CircleGeometry(r,30,0,Math.PI),glass,g,s*L/2);cap.rotation.y=Math.PI/2;cap.castShadow=false}
put(box(L+.08,.05,.05),brass,g,0,0,r);put(cyl(.09,.24),brass,g,0,r+.08,0);
const b=put(cyl(.1,1.7,16),new T.MeshBasicMaterial({color:0xffe2a6}),g,0,.16,0);b.rotation.z=Math.PI/2;b.castShadow=false;lamp.userData.bulb=b}
put(tube([[.25,2.75,.3],[.26,2.4,.32],[.25,2.15,.3]],.014),brass,lamp);

/* telephone */
const ph=group(4.25,0,-1.75,-.42);{const m=mat(0x100f0f,.22,.1);
const s=new T.Shape();s.moveTo(-1,0);s.lineTo(1,0);s.quadraticCurveTo(.92,.5,.5,1);s.lineTo(-.5,1);s.quadraticCurveTo(-.92,.5,-1,0);
const g=new T.ExtrudeGeometry(s,{depth:.9,bevelEnabled:true,bevelSize:.1,bevelThickness:.14,bevelSegments:5});put(g,m,ph,0,.1,-.5);
const d=group(0,.62,.6,0,ph);d.rotation.x=1.35;put(cyl(.44,.08,40),steel,d);put(cyl(.4,.1,40),m,d);put(cyl(.16,.13,30),cream,d);for(let i=0;i<10;i++){const a=i/10*5.2+.6;put(cyl(.052,.115,14),cream,d,Math.cos(a)*.29,0,Math.sin(a)*.29)}
for(const x of[-.42,.42])put(box(.14,.3,.3),m,ph,x,1.28,0);
put(tube([[-.95,1.45,0],[-.5,1.56,0],[0,1.6,0],[.5,1.56,0],[.95,1.45,0]],.12),m,ph);for(const x of[-1,1]){const e=put(cyl(.3,.28,28,.22),m,ph,x,1.3,0);e.rotation.z=x*.12}}

/* mug, stamp, pencils */
{const g=group(2.95,0,-.9,-.5),m=mat(0xe8e2d2,.3);put(lathe([[0,.02],[.36,.02],[.38,.08],[.38,.84],[.34,.84],[.34,.1],[0,.1]]),m,g);const c=put(cyl(.33,.02),mat(0x1d0c05,.12),g,0,.7,0);c.castShadow=false;const h=put(new T.TorusGeometry(.24,.05,10,26),m,g,.42,.45,0);h.scale.x=.8;put(new T.TorusGeometry(.36,.022,8,40).rotateX(Math.PI/2),mat(0x1b2c4e,.4),g,0,.85,0)}
{const g=group(2.65,.05,1.75,.4);put(box(.85,.12,.5),mat(0x8d1c16,.5),g,0,.06,0);put(lathe([[0,.12],[.17,.12],[.15,.2],[.07,.34],[.07,.5],[.17,.66],[.17,.8],[.08,.9],[0,.9]],24),mat(0x3a1a0c,.3),g)}
[[-2.9,2.75,.25,0xb58a2d],[-3.1,2.95,.12,0x8d231b]].forEach(([x,z,r,c])=>{const g=group(x,.06,z,r);const p=put(cyl(.055,1.9,6),mat(c,.5),g);p.rotation.z=Math.PI/2;const t=put(new T.ConeGeometry(.055,.2,6),mat(0xdcb98a,.8),g,1.05);t.rotation.z=-Math.PI/2});

/* blank paper and the archive pile */
const blank=group(-4.15,0,1.2,.16);for(let i=0;i<16;i++){const m=put(box(2,.032,2.6),cream,blank,(rnd()-.5)*.08,.016+i*.034,(rnd()-.5)*.08);m.rotation.y=(rnd()-.5)*.05}
const pile=group(4.35,0,1.25,-.14);const manila=mat(0xc08f4e,.85),PH=()=>.12+Math.min(shown,14)*.055;let shown=-1;
const label=mat(0xffffff,.85,0,{map:tex(512,340,(c,w,h)=>{c.fillStyle='#c99a58';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=`rgba(80,40,10,${rnd()*.1})`;c.fillRect(rnd()*w,rnd()*h,rnd()*20,2)}c.save();c.translate(w/2,h/2);c.rotate(-.1);c.strokeStyle=c.fillStyle='#a8221a';c.lineWidth=9;c.strokeRect(-180,-52,360,104);c.font='66px "Special Elite",monospace';c.textAlign='center';c.fillText('PRIVATE',0,24);c.restore()})});
function setPile(n){if(n===shown)return;shown=n;pile.clear();const k=Math.min(n,14);put(box(2.5,.06,1.75),manila,pile,0,.03,0);
for(let i=0;i<k;i++){const m=put(box(2.2,.045,1.42),cream,pile,Math.sin(i*5)*.07,.09+i*.055,Math.cos(i*3)*.05);m.rotation.y=Math.sin(i*7)*.06}
const t=put(box(2.4,.05,1.65),[manila,manila,label,manila,manila,manila],pile,0,.1+k*.055,0);t.rotation.y=.05;wake()}
setPile(0);

/* light */
S.add(new T.HemisphereLight(0x8292b0,0x3a1c0c,.12));
const spot=(c,i,x,y,z,tx,ty,tz,a,p)=>{const l=new T.SpotLight(c,i,30,a,p,1.2);l.position.set(x,y,z);l.target.position.set(tx,ty,tz);S.add(l,l.target);return l};
const key=spot(0xffb768,1.75,-3.4,8.2,4.6,.5,.2,-.4,.68,.75);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0004;key.shadow.normalBias=.03;key.shadow.radius=4;
const pool=new T.PointLight(0xffa748,4.6,9,1.6);pool.position.set(-4.1,2.75,-1.2);S.add(pool);
const rim=spot(0x86a4d8,1.1,7,6,-3,0,1,0,.6,.9);
let on=true;const setLamp=v=>{on=v;pool.intensity=v?4.6:0;key.intensity=v?1.75:.45;glass.emissiveIntensity=v?.55:.02;lamp.userData.bulb.visible=v;wake()};

/* the page that folds */
const page=new T.Group();page.visible=false;S.add(page);const PW=2.7,PHH=1.75;let pageTex=null;
const pm=new T.MeshStandardMaterial({roughness:.9,side:0,color:0xffffff}),bm=mat(0xe9dabb,.9),fm=pm.clone();let backTex=null;
const half=(v0,v1)=>{const g=new T.PlaneGeometry(PW,PHH);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setY(i,u.getY(i)?v1:v0);return g};
put(half(0,.5),pm,page,0,-PHH/2,0);const hinge=new T.Group();page.add(hinge);put(half(.5,1),pm,hinge,0,PHH/2,0);
put(new T.PlaneGeometry(PW,PHH),bm,page,0,-PHH/2,-.004).rotation.y=Math.PI;put(new T.PlaneGeometry(PW,PHH),fm,hinge,0,PHH/2,-.004).rotation.x=Math.PI;
function paint(e){texts.length=0;if(pageTex)pageTex.dispose();pageTex=tex(540,700,(c,w,h)=>{c.fillStyle='#e9dabb';c.fillRect(0,0,w,h);if(!e)return;c.fillStyle='#241a14';c.textAlign='center';c.font='30px "Special Elite",monospace';c.fillText('The Night Office',w/2,60);c.fillRect(40,80,w-80,3);c.textAlign='left';c.font='20px "Courier Prime",monospace';
e.lines.slice(0,17).forEach((l,i)=>c.fillText(l.slice(0,38),44,125+i*30));});pm.map=pageTex;pm.needsUpdate=true;
if(backTex)backTex.dispose();backTex=tex(540,350,(c,w,h)=>{c.fillStyle='#e9dabb';c.fillRect(0,0,w,h);if(!e)return;c.fillStyle='#241a14';c.font='22px "Courier Prime",monospace';c.fillText(e.no,36,56);c.textAlign='right';c.fillText(e.date,w-36,56);c.textAlign='left';c.fillRect(36,72,w-72,2);c.font='30px "Special Elite",monospace';
const t=e.lines.find(l=>l.trim())||'';c.fillText(t.length>26?t.slice(0,25)+'…':t,36,132);c.translate(430,275);c.rotate(-.1);c.strokeStyle=c.fillStyle='#b3261e';c.lineWidth=5;c.strokeRect(-72,-30,144,58);c.font='36px "Special Elite",monospace';c.textAlign='center';c.fillText('FILED',0,13)});fm.map=backTex;fm.needsUpdate=true}

/* camera and tweens */
const home={p:new T.Vector3(),t:new T.Vector3(0,1.35,-.4)},near={p:new T.Vector3(0,4.1,4.1),t:new T.Vector3(0,2.5,-1.1)};
let zoom=0,mx=0,my=0,cx=0,cy=0,live=true,onframe=()=>{};const tw_=new Set();
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const tween=(ms,f)=>new Promise(r=>{if(calm){f(1);return r()}tw_.add({s:performance.now(),ms,f,r})});
function size(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;const need=w<720?8.2:12.6;const d=Math.max(10.6,need/2/(Math.tan(cam.fov*Math.PI/360)*cam.aspect));const up=w<720?.62:.42;home.t.y=w<720?.7:1.35;home.p.set(0,home.t.y+d*up,d*Math.sqrt(1.06-up*up));cam.updateProjectionMatrix();wake()}
const mix=(a,b,k)=>a+(b-a)*k,V=new T.Vector3(),V2=new T.Vector3();
function frame(now){for(const t of[...tw_]){const k=Math.min(1,(now-t.s)/t.ms);t.f(ease(Math.max(0,k)));if(k>=1){tw_.delete(t);t.r()}}
cx+=(mx-cx)*.05;cy+=(my-cy)*.05;V.lerpVectors(home.p,near.p,zoom);V.x+=cx*.7*(1-zoom);V.y-=cy*.35*(1-zoom);cam.position.copy(V);cam.lookAt(V2.lerpVectors(home.t,near.t,zoom));cam.updateMatrixWorld();R.render(S,cam);onframe()}
(function loop(now){requestAnimationFrame(loop);if(!live)return;if(tw_.size)wake();if(stale||Math.abs(mx-cx)+Math.abs(my-cy)>.002){stale=false;frame(now||0)}})();
addEventListener('resize',size);size();
if(!calm)addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}});
const ray=new T.Raycaster(),hits=[[blank,'new'],[tw,'new'],[pile,'archive'],[lamp,'lamp']];
const pick=e=>{ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);let best=null,d=1e9;for(const[g,n]of hits){const h=ray.intersectObject(g,true)[0];if(h&&h.distance<d){d=h.distance;best=n}}return best};
let act=()=>{};cv.addEventListener('click',e=>{const a=pick(e);if(a==='lamp')setLamp(!on);else if(a)act(a)});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')cv.style.cursor=pick(e)?'pointer':''});
const project=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight]};
const arc=(a,b,h,k)=>{page.position.lerpVectors(a,b,k);page.position.y+=Math.sin(k*Math.PI)*h};
const inRoller=new T.Vector3(0,3.55,-1.55);
Promise.all(['"Special Elite"','bold 20px "Courier Prime"','"Courier Prime"'].map(f=>document.fonts.load(f.startsWith('bold')?f:'20px '+f))).then(()=>{texts.splice(0).forEach(f=>f());wake()},()=>{});
return{setPile,onAct:f=>act=f,onFrame:f=>onframe=f,
tags:()=>[project(-4.1,0,2.95),project(4.35,0,2.6)],
async open(){loaded.visible=false;paint(null);hinge.rotation.x=0;page.visible=true;const a=new T.Vector3(-4.15,.7,1.2);
await tween(900,k=>{zoom=k*.55;arc(a,inRoller,1.6,k);page.rotation.set(mix(-1.5,-.18,k),mix(.16,0,k),0)});
await tween(520,k=>{zoom=mix(.55,1,k);page.position.y=mix(3.55,2.9,k)});page.visible=false;loaded.visible=true;live=false},
async close(e){live=true;wake();if(!e){await tween(700,k=>{zoom=1-k});wake();return}
paint(e);loaded.visible=false;page.visible=true;hinge.rotation.x=0;page.rotation.set(-.18,0,0);
await tween(700,k=>{zoom=mix(1,.35,k);page.position.set(0,mix(2.9,4.6,k),mix(-1.55,-.9,k))});
await tween(650,k=>{hinge.rotation.x=k*3.1});await tween(450,()=>{});
const b=new T.Vector3(4.35,PH()+.12,.4),a=page.position.clone();
await tween(850,k=>{zoom=mix(.35,0,k);arc(a,b,.7,k);page.rotation.set(mix(-.18,-1.57,k),0,mix(0,-.14,k))});page.visible=false;loaded.visible=true;wake()}}
})();
