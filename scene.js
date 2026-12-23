// The lighthouse, the sea and the floating lanterns. Exposes window.Sea, or null when WebGL or three.js is missing.
window.Sea=(()=>{
if(!window.THREE)return null;
const T=THREE,cv=document.getElementById('gl');let R;
try{R=new T.WebGLRenderer({canvas:cv,antialias:true})}catch(e){return null}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let dpr=Math.min(devicePixelRatio||1,1.5);R.setPixelRatio(dpr);R.outputEncoding=T.sRGBEncoding;
const S=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,700);

/* moods: every value fades from one to the next */
const MOODS={
dusk:{top:'#1f1a52',mid:'#8b4a86',hor:'#ff9d66',deep:'#1b2250',glow:'#ffd9a0',stars:.55,aur:0,wave:1,amb:.62,rain:0,snow:0},
night:{top:'#050a26',mid:'#143062',hor:'#3f7d9b',deep:'#041a34',glow:'#dcebff',stars:1,aur:1,wave:.8,amb:.4,rain:0,snow:0},
rain:{top:'#18222e',mid:'#3a4e5b',hor:'#81979b',deep:'#10262e',glow:'#5d6d75',stars:0,aur:0,wave:2,amb:.55,rain:1,snow:0},
snow:{top:'#2a3560',mid:'#6f7fae',hor:'#e2d0dc',deep:'#23386a',glow:'#f5e9ff',stars:.12,aur:0,wave:.6,amb:.8,rain:0,snow:1}};
const vec=h=>{const c=new T.Color(h);return new T.Vector3(c.r,c.g,c.b)};
const U={uT:{value:0},uTop:{value:vec('#1f1a52')},uMid:{value:vec('#8b4a86')},uHor:{value:vec('#ff9d66')},uDeep:{value:vec('#1b2250')},uGlow:{value:vec('#ffd9a0')},uStars:{value:.55},uAur:{value:0},uWave:{value:1},uMoon:{value:new T.Vector3(.34,.2,-.92).normalize()},uBeam:{value:new T.Vector2(1,0)},uLamp:{value:1},uRain:{value:0},uSnow:{value:0},uRip:{value:Array.from({length:6},()=>new T.Vector3(0,0,-99))}};
let mood='dusk',amb=.62;
const SKY=`uniform vec3 uTop,uMid,uHor,uGlow,uMoon;uniform float uAur,uT;
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uMid,smoothstep(0.,.2,h));c=mix(c,uTop,smoothstep(.13,.62,h));float s=max(dot(d,uMoon),0.);c+=uGlow*(pow(s,9.)*.22+pow(s,90.)*.35);
if(uAur>.01){float x=atan(d.x,-d.z)*3.;float b=.27+.07*sin(x*1.3+uT*.1)+.04*sin(x*3.1-uT*.17);float a=smoothstep(b-.05,b,h)*exp(-max(h-b,0.)*9.)*(.55+.45*sin(x*9.+sin(x*4.+uT*.3)*2.));c+=uAur*a*mix(vec3(.12,.75,.5),vec3(.5,.25,.8),smoothstep(b,b+.25,h))*.6;}return c;}`;
const add={transparent:true,blending:T.AdditiveBlending,depthWrite:false};

S.add(new T.Mesh(new T.SphereGeometry(400,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,
vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:SKY+`uniform float uStars;varying vec3 d;float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){vec3 n=normalize(d),c=sky(n);if(n.y>0.){vec2 p=n.xz/(n.y+.45)*34.,i=floor(p),f=fract(p)-.5;float h=H(i);if(h>.8){vec2 o=vec2(H(i+3.),H(i+7.))-.5;float r=length(f-o*.7);c+=uStars*smoothstep(.09*(h-.6)*2.4,0.,r)*(.6+.4*sin(uT*2.*h+h*90.))*smoothstep(.03,.25,n.y);}
float m=dot(n,uMoon);vec3 q=normalize(uMoon+vec3(.018,.012,0.));c=mix(c,uGlow*1.05,smoothstep(.99885,.99905,m)*(1.-.75*smoothstep(.9989,.9991,dot(n,q))));}gl_FragColor=vec4(c,1.);}`})));

/* sea */
const WAVE=`uniform float uT,uWave;vec3 wv(vec2 p){vec3 r=vec3(0.);
#define W(a,b,f,s,k) {float q=(p.x*a+p.y*b)*f+uT*s;r+=k*vec3(sin(q),cos(q)*a*f,cos(q)*b*f);}
W(.8,.6,.42,.9,.16) W(-.5,.86,.63,1.1,.1) W(.97,-.24,.9,1.4,.05) W(-.7,-.71,.3,.7,.13) return r*uWave;}`;
const seaH=(x,z)=>{let r=0;for(const[a,b,f,s,k]of[[.8,.6,.42,.9,.16],[-.5,.86,.63,1.1,.1],[.97,-.24,.9,1.4,.05],[-.7,-.71,.3,.7,.13]])r+=k*Math.sin((x*a+z*b)*f+U.uT.value*s);return r*U.uWave.value};
const seaG=new T.PlaneGeometry(320,320,170,170);seaG.rotateX(-Math.PI/2);
{const p=seaG.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),l=Math.hypot(x,z)||1,r=Math.max(Math.abs(x),Math.abs(z)),q=r*(1+1.4*(r/160)**3)/l;p.setXYZ(i,x*q,0,z*q)}} // a round sea with a level horizon
const sea=new T.Mesh(seaG,new T.ShaderMaterial({uniforms:U,vertexShader:WAVE+'varying vec3 P;void main(){P=position;P.y=wv(P.xz).x*smoothstep(150.,60.,length(P.xz));gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',
fragmentShader:WAVE+SKY.replace('uniform float uAur,uT;','uniform float uAur;')+`uniform vec3 uDeep;uniform vec2 uBeam;uniform float uLamp;uniform vec3 uRip[6];varying vec3 P;
void main(){vec2 p=P.xz;float L=length(p),D=distance(P,cameraPosition),near=smoothstep(130.,15.,D);vec3 w=wv(p);vec2 g=w.yz;
g+=near*.07*uWave*vec2(sin(p.x*3.1+p.y*1.7+uT*2.1)+sin(p.x*5.3-p.y*3.+uT*2.7),cos(p.y*3.7-p.x*1.3+uT*1.9)+sin(p.y*6.1+uT*2.3));float rip=0.;
for(int i=0;i<6;i++){float a=uT-uRip[i].z;if(a<4.){vec2 q=p-uRip[i].xy;float r=length(q),k=exp(-abs(r-a*2.6)*2.2)*(1.-a/4.);g+=q/max(r,.1)*k*sin((r-a*2.6)*5.)*.8;rip+=k;}}
vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=normalize(cameraPosition-P),r=reflect(-v,n);r.y=abs(r.y)+.02;
float f=.1+.85*pow(1.-max(dot(n,v),0.),3.);vec3 c=mix(uDeep,sky(normalize(r)),f);c+=uGlow*pow(max(dot(normalize(r),uMoon),0.),150.)*.75;
c+=vec3(1.,.66,.3)*uLamp*exp(-L*.13)*.34*(.6+n.x*2.+n.z);
float bm=abs(dot(p/max(L,.1),uBeam));c+=vec3(1.,.82,.5)*uLamp*pow(bm,160.)*exp(-L*.022)*.34*(.7+w.x);
float foam=smoothstep(.9,.0,abs(L-6.4-w.x*1.4-.35*sin(atan(p.y,p.x)*9.+uT*.6)));c+=foam*.28*mix(uHor,vec3(1.),.6);c+=rip*.12*uGlow;
c=mix(c,uHor*.96,smoothstep(45.,150.,D));gl_FragColor=vec4(c,1.);}`}));sea.frustumCulled=false;S.add(sea);

/* helpers */
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const lin=c=>new T.Color(c).convertSRGBToLinear(),mat=(c,o={})=>new T.MeshStandardMaterial({color:lin(c),roughness:.85,...o});
const put=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t};
const glowTex=canvasTex(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.25,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
const warm=new T.MeshBasicMaterial({color:lin('#ffd07a')}),wood=mat('#5b3a2e'),white=mat('#f6ead9'),coral=mat('#e2513f'),iron=mat('#2a2440',{roughness:.5});

/* island */
const isle=new T.Group();S.add(isle);
{let g=new T.IcosahedronGeometry(6.2,5);const p=g.attributes.position,col=[],cs=['#4c3f63','#5d4c70','#3e3556'].map(lin),gr=['#3f6b57','#4c7a5c','#35604f'].map(lin);
for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const n=Math.sin(x*1.3+z*.7)*.3+Math.sin(z*1.9-x*.8)*.22+Math.sin(x*3.1+y*2)*.13,k=1+n*.12;p.setXYZ(i,x*k,Math.min(y*.4,1.62+n*.14),z*k)}
for(let i=0;i<p.count;i+=3){const y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,c=(y>1.4?gr:cs)[Math.floor(rnd()*3)];for(let j=0;j<3;j++)col.push(c.r,c.g,c.b)}
g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();put(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1}),isle)}
for(const[x,z,s]of[[-6.4,3.4,.9],[6.6,-2.2,1.1],[-7,-1.5,.6],[5.4,5,.5]]){const m=put(new T.DodecahedronGeometry(s),mat('#4c3f63',{flatShading:true}),isle,x,.1,z);m.rotation.set(s,s*3,0)}
for(const[x,z,s]of[[-3.2,.6,1],[-2.6,-1.9,1.35],[-3.7,-1,.8],[2.7,-2.2,1.15],[3.6,-1.3,.75]])for(let i=0;i<3;i++)put(new T.ConeGeometry((.72-i*.17)*s,.95*s,7),mat(['#24524c','#2c6156','#357062'][i],{flatShading:true}),isle,x,1.6+(.6+i*.52)*s,z);
const LY=9.5;
{const t=canvasTex(8,256,c=>{for(let i=0;i<5;i++){c.fillStyle=i%2?'#f6ead9':'#e2513f';c.fillRect(0,i*51.2,8,52)}});
put(new T.CylinderGeometry(.82,1.32,7.1,28),new T.MeshStandardMaterial({map:t,roughness:.75}),isle,0,5.1,0);put(new T.CylinderGeometry(1.5,1.65,.4,28),mat('#8f7f95'),isle,0,1.75,0);
put(new T.CylinderGeometry(1.28,.9,.28,28),iron,isle,0,8.7,0);for(const y of[9.02,9.24])put(new T.TorusGeometry(1.22,.025,6,40).rotateX(Math.PI/2),iron,isle,0,y,0);for(let i=0;i<14;i++){const a=i/14*6.283;put(new T.CylinderGeometry(.022,.022,.45,5),iron,isle,Math.cos(a)*1.22,9.02,Math.sin(a)*1.22)}
for(let i=0;i<8;i++){const a=i/8*6.283;put(new T.CylinderGeometry(.03,.03,1.2,5),iron,isle,Math.cos(a)*.7,9.45,Math.sin(a)*.7)}
put(new T.CylinderGeometry(.7,.7,1.15,24,1,true),new T.MeshBasicMaterial({color:lin('#ffcf80'),...add,opacity:.22,side:2}),isle,0,9.45,0);
put(new T.ConeGeometry(1,.75,24),coral,isle,0,10.42,0);put(new T.SphereGeometry(.12,12,8),iron,isle,0,10.85,0);
put(new T.BoxGeometry(.6,1.05,.1),mat('#3b2a4c'),isle,0,2.4,1.28);for(const[y,r]of[[4.4,1.14],[6.6,.98]])put(new T.BoxGeometry(.28,.5,.08),warm,isle,0,y,r)}
const bulb=put(new T.SphereGeometry(.27,18,12),new T.MeshBasicMaterial({color:0xfff2cf}),isle,0,LY,0);
{const h=new T.Group();h.position.set(2.75,1.6,.7);h.rotation.y=-.35;isle.add(h);put(new T.BoxGeometry(1.9,1.1,1.4),white,h,0,.5,0);
const s=new T.Shape();s.moveTo(-.9,0);s.lineTo(.9,0);s.lineTo(0,.8);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:2.15,bevelEnabled:false});g.translate(0,0,-1.075);g.rotateY(Math.PI/2);put(g,mat('#5a3f7a',{flatShading:true}),h,0,1.05,0);
put(new T.BoxGeometry(.25,.7,.25),coral,h,.55,1.6,-.2);for(const x of[-.55,.55])put(new T.BoxGeometry(.38,.4,.05),warm,h,x,.6,.71);put(new T.BoxGeometry(.36,.7,.05),wood,h,0,.36,.71)}
for(let i=0;i<9;i++)put(new T.BoxGeometry(1.05,.08,.34),wood,isle,-1.2,.62,4.7+i*.42);for(const x of[-1.7,-.7])for(const z of[5.6,8])put(new T.CylinderGeometry(.07,.07,1.6,6),wood,isle,x,.2,z);
const halo=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffc873,...add}));halo.position.set(0,LY,0);S.add(halo);

/* beam */
const beam=new T.Group();beam.position.set(0,LY,0);S.add(beam);
{const g=new T.ConeGeometry(3.2,42,36,1,true);g.translate(0,-21,0);g.rotateZ(Math.PI/2);const m=new T.ShaderMaterial({...add,side:T.DoubleSide,uniforms:{uLamp:U.uLamp},vertexShader:'varying vec3 n,v;varying float a;void main(){a=length(position)/42.;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float uLamp;varying vec3 n,v;varying float a;void main(){float e=pow(abs(dot(normalize(n),normalize(v))),1.6);gl_FragColor=vec4(vec3(1.,.83,.52)*e*pow(max(1.-a,0.),1.7)*.42*uLamp,1.);}'});
for(const r of[0,Math.PI]){const b=new T.Mesh(g,m);b.rotation.y=r;b.frustumCulled=false;beam.add(b)}}

/* a small boat that keeps the island company */
const boat=new T.Group();S.add(boat);{const s=new T.Shape();s.moveTo(-1.1,.35);s.lineTo(1.35,.35);s.quadraticCurveTo(1,-.25,.5,-.28);s.lineTo(-.8,-.28);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.6,bevelEnabled:true,bevelSize:.06,bevelThickness:.1,bevelSegments:2});g.translate(0,0,-.3);put(g,coral,boat,0,.2,0);put(new T.CylinderGeometry(.035,.035,2.4,6),wood,boat,.1,1.6,0);
const sail=(pts,c)=>{const q=new T.Shape();pts.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));put(new T.ShapeGeometry(q),mat(c,{side:2}),boat)};sail([[0,.75],[0,2.75],[-1.05,.75]],'#fff3dc');sail([[.2,.75],[.2,2.5],[1.1,.75]],'#ffb98a');put(new T.SphereGeometry(.09,8,6),warm,boat,1.25,.85,0)}

/* lanterns, one for each page */
const MAX=240,COL={journal:'#ffb347',notes:'#4fe3c1',essay:'#ff6f86',letter:'#b79bff'};
const paper=canvasTex(64,128,c=>{const g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'#b9a48c');g.addColorStop(.55,'#ffeccb');g.addColorStop(.85,'#ffffff');g.addColorStop(1,'#ffe3b0');c.fillStyle=g;c.fillRect(0,0,64,128);c.fillStyle='rgba(60,30,30,.4)';for(const x of[0,60])c.fillRect(x,0,4,128);c.fillRect(0,0,64,5);c.fillRect(0,42,64,2);c.fillRect(0,84,64,2)});
const inst=(g,m)=>{const o=new T.InstancedMesh(g,m,MAX);o.setColorAt(0,new T.Color(1,1,1));o.count=0;o.frustumCulled=false;S.add(o);return o};
const bodyG=new T.CylinderGeometry(.62,.5,1.15,4,1);bodyG.rotateY(Math.PI/4);bodyG.translate(0,.75,0);const baseG=new T.BoxGeometry(1.15,.14,1.15);baseG.translate(0,.12,0);const poolG=new T.PlaneGeometry(6,6);poolG.rotateX(-Math.PI/2);
const body=inst(bodyG,new T.MeshBasicMaterial({map:paper})),base=inst(baseG,mat('#4a2c33')),pool=inst(poolG,new T.MeshBasicMaterial({map:glowTex,...add,opacity:.5}));
let pages=[],keep=null,fly=null,hot=-1;const spot=n=>{const r=9.6+2.35*Math.sqrt(n),a=1.15+n*2.39996;return[Math.sin(a)*r,Math.cos(a)*r]};
const O=new T.Object3D(),C=new T.Color(),V=new T.Vector3(),at=(i,o)=>{const[x,z]=spot(i);o.set(x,seaH(x,z)-.05,z);if(fly&&fly.i===i){const k=fly.k,e=k*k*(3-2*k);o.set(x*e,LY*(1-e)+Math.sin(k*Math.PI)*3.2+o.y*e,z*e)}return o};
function lanterns(t){const n=Math.min(pages.length,MAX);body.count=base.count=pool.count=n;for(let i=0;i<n;i++){at(i,V);const on=!keep||keep.has(pages[i].id),s=(i===hot?1.35:1)*(on?1:.6);O.position.copy(V);O.rotation.set(Math.sin(t*.9+i)*.07,i*1.7+t*.05,Math.cos(t*.8+i*2)*.07);O.scale.setScalar(s);O.updateMatrix();body.setMatrixAt(i,O.matrix);base.setMatrixAt(i,O.matrix);
O.rotation.set(0,0,0);O.position.y+=.42;O.scale.setScalar(s*(.92+.08*Math.sin(t*3+i*7)));O.updateMatrix();pool.setMatrixAt(i,O.matrix);C.set(COL[pages[i].kind]||COL.journal).convertSRGBToLinear();if(!on)C.multiplyScalar(.16);body.setColorAt(i,C);pool.setColorAt(i,C)}
for(const m of[body,base,pool]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}

/* sparks from the lamp, a shooting star, rain and snow */
const SP=90,sp=[],sg=new T.BufferGeometry(),spos=new Float32Array(SP*3).fill(-50);sg.setAttribute('position',new T.BufferAttribute(spos,3));const sparks=new T.Points(sg,new T.PointsMaterial({map:glowTex,color:0xffd488,size:.42,...add}));sparks.frustumCulled=false;S.add(sparks);let sn=0;
const star=new T.Mesh(new T.PlaneGeometry(34,.5),new T.MeshBasicMaterial({color:0xffffff,...add,opacity:0,side:2,map:canvasTex(128,8,c=>{const g=c.createLinearGradient(0,0,128,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'#fff');c.fillStyle=g;c.fillRect(0,0,128,8)})}));S.add(star);let sk=9;const sa=new T.Vector3(),sb=new T.Vector3();
const fall=(n,lines)=>{const g=new T.BufferGeometry(),p=[],e=[];for(let i=0;i<n;i++){const x=rnd()*50-25,y=rnd()*26,z=rnd()*50-25;p.push(x,y,z);e.push(0);if(lines){p.push(x,y,z);e.push(1)}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('e',new T.Float32BufferAttribute(e,1));
const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,o:lines?U.uRain:U.uSnow},vertexShader:`attribute float e;uniform float uT;void main(){vec3 p=position;${lines?'p.y=mod(p.y-uT*24.,26.)+e*.8;p.x+=e*.1;':'p.y=mod(p.y-uT*1.7,26.);p.x+=sin(uT*.8+p.z*3.)*.8;'}vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(70./-q.z,1.5,9.);gl_Position=projectionMatrix*q;}`,fragmentShader:`uniform float o;void main(){${lines?'gl_FragColor=vec4(.8,.9,1.,o*.28);':'float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,1.,1.,o*.85*smoothstep(.5,.1,r));'}}`});
const o=new(lines?T.LineSegments:T.Points)(g,m);o.frustumCulled=false;S.add(o);return o};const rain=fall(1300,true),snow=fall(900,false);

/* light on solid things */
const hemi=new T.HemisphereLight(0xffffff,0x20183a,.6),moon=new T.DirectionalLight(0xffffff,1.1),front=new T.DirectionalLight(0xffc9a0,.55),lampL=new T.PointLight(0xffb45a,1.6,16,1.6);moon.position.set(12,9,-16);front.position.set(-8,7,16);lampL.position.set(1.6,LY+.6,1.8);S.add(hemi,moon,front,lampL);

/* camera */
let az=.32,el=.17,zoom=1,taz=az,tel=el,tz=zoom,k=0,tk=0,idle=0,W=1,H=1,dirty=true,power=1,tp=1;const look=new T.Vector3();
function size(){W=innerWidth;H=innerHeight;R.setSize(W,H,false);cam.aspect=W/H;dirty=true}addEventListener('resize',size);size();
function place(dt){const s=calm?1:1-Math.exp(-dt*3.2);az+=(taz-az)*s;el+=(tel-el)*s;zoom+=(tz-zoom)*s;k+=(tk-k)*(calm?1:1-Math.exp(-dt*2.6));
const wide=W/H,d0=Math.max(25,30/Math.max(.55,wide)*(wide<1?.86:1))*zoom,d=d0+((W>820?10.5:19)-d0)*k,e=el+(.03-el)*k;look.set(0,4.5+(LY-.2-4.5)*k,0);cam.position.set(look.x+Math.sin(az)*Math.cos(e)*d,Math.max(1.2,look.y+Math.sin(e)*d),look.z+Math.cos(az)*Math.cos(e)*d);cam.lookAt(look);
const ox=W>820?W*.3*k:0,oy=W>820?-H*.03*(1-k):H*.4*k-H*.02*(1-k);cam.setViewOffset(W,H,ox,oy,W,H);cam.updateMatrixWorld()}
let last=0,slow=0,skip=0,onframe=()=>{};
function frame(now){const dt=Math.min(.05,(now-last)/1000||.016),raw=now-last;last=now;if(!calm){U.uT.value+=dt;idle+=dt;if(idle>6&&!tk&&!drag)taz+=dt*.02}
const t=U.uT.value,m=MOODS[mood],s=calm?1:1-Math.exp(-dt*1.8);for(const[u,key]of[['uTop','top'],['uMid','mid'],['uHor','hor'],['uDeep','deep'],['uGlow','glow']])U[u].value.lerp(vec(m[key]),s);for(const[u,key]of[['uStars','stars'],['uAur','aur'],['uWave','wave'],['uRain','rain'],['uSnow','snow']])U[u].value+=(m[key]-U[u].value)*s;amb+=(m.amb-amb)*s;
hemi.intensity=amb;hemi.color.setRGB(...U.uMid.value.toArray()).lerp(C.set('#fff'),.45);moon.color.setRGB(...U.uGlow.value.toArray());front.color.setRGB(...U.uHor.value.toArray()).lerp(C.set('#fff'),.25);rain.visible=U.uRain.value>.02;snow.visible=U.uSnow.value>.02;
tp+=(1-tp)*(calm?1:dt*1.4);power+=(tp-power)*(calm?1:Math.min(1,dt*9));U.uLamp.value=power;lampL.intensity=1.6*power;halo.scale.setScalar(5.2*(.7+.3*power));bulb.scale.setScalar(.9+.14*power);
if(!calm)beam.rotation.y-=dt*.28;U.uBeam.value.set(Math.cos(beam.rotation.y),-Math.sin(beam.rotation.y));
if(fly){fly.k=Math.min(1,fly.k+dt/3.4);if(fly.k>=1){const f=fly;fly=null;const[x,z]=spot(f.i);ripple(x,z);f.done()}}
place(dt);lanterns(t);
const ba=t*.045+2.2;boat.position.set(Math.cos(ba)*21,seaH(Math.cos(ba)*21,Math.sin(ba)*21)+.1,Math.sin(ba)*21);boat.rotation.set(Math.sin(t)*.05,-ba-Math.PI/2+Math.PI,Math.sin(t*1.2)*.05);
for(let i=0;i<SP;i++){const q=sp[i];if(!q)continue;q.l-=dt;if(q.l<=0){spos[i*3+1]=-50;sp[i]=null;continue}q.v[1]+=dt*.5;for(let j=0;j<3;j++)spos[i*3+j]+=q.v[j]*dt}sg.attributes.position.needsUpdate=true;
sk+=dt;if(sk<1.1){V.lerpVectors(sa,sb,sk/1.1);star.position.copy(V);star.lookAt(cam.position);star.rotateZ(sa.x<sb.x?-.35:Math.PI+.35);star.material.opacity=Math.sin(sk/1.1*Math.PI)}else star.material.opacity=0;
R.render(S,cam);onframe();
if(!calm&&raw>45&&raw<400){if(++slow>24&&dpr>.6){dpr=Math.max(.6,dpr*.75);R.setPixelRatio(dpr);R.setSize(W,H,false);slow=0}}else slow=Math.max(0,slow-1)}
(function loop(now){requestAnimationFrame(loop);if(document.hidden)return;if(calm){if(!dirty)return;dirty=false}else if(k>.98&&(skip=!skip))return;frame(now||performance.now())})();

/* touch */
let rn=0;const ripple=(x,z)=>{U.uRip.value[rn++%6].set(x,z,U.uT.value);dirty=true};
const ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,1,0),0);let act=()=>{},hov=()=>{};
const pick=e=>{ray.setFromCamera({x:e.clientX/W*2-1,y:1-e.clientY/H*2},cam);const L=ray.intersectObject(body)[0],I=ray.intersectObject(isle,true)[0],B=ray.intersectObject(boat,true)[0],f=[[L,'page'],[I,'write'],[B,'boat']].filter(a=>a[0]).sort((a,b)=>a[0].distance-b[0].distance)[0];if(f)return f[1]==='page'?{type:'page',i:f[0].instanceId,id:pages[f[0].instanceId]?.id}:{type:f[1]};const p=ray.ray.intersectPlane(flat,new T.Vector3());return p&&p.length()<110?{type:'sea',p}:{type:'sky'}};
let drag=null;cv.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;drag={x:e.clientX,y:e.clientY,a:taz,l:tel,m:0};cv.setPointerCapture(e.pointerId);idle=0});
cv.addEventListener('pointermove',e=>{if(!e.isPrimary)return;if(drag){const x=e.clientX-drag.x,y=e.clientY-drag.y;drag.m=Math.max(drag.m,Math.hypot(x,y));if(drag.m>6&&!tk){taz=drag.a-x*.005;tel=Math.max(.02,Math.min(1,drag.l+y*.003));dirty=true;hov(null)}return}
if(e.pointerType!=='mouse'||tk)return;const q=pick(e),i=q.type==='page'?q.i:-1;if(i!==hot){hot=i;dirty=true}cv.style.cursor=['page','write','boat'].includes(q.type)?'pointer':'grab';hov(q.type==='page'||q.type==='write'||q.type==='boat'?{...q,x:e.clientX,y:e.clientY}:null)});
cv.addEventListener('pointerleave',()=>{hot=-1;hov(null)});cv.addEventListener('pointercancel',()=>drag=null);
cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.m>6)return;const q=pick(e);if(q.type==='sea')ripple(q.p.x,q.p.z);if(q.type==='sky')shoot();act(q)});
cv.addEventListener('wheel',e=>{if(tk)return;e.preventDefault();tz=Math.max(.55,Math.min(1.5,tz*(1+e.deltaY*.0008)));idle=0;dirty=true},{passive:false});
function shoot(){if(calm)return;const s=Math.random()<.5?1:-1;V.set(-s*.55,.75,.5).unproject(cam).sub(cam.position).normalize();sa.copy(cam.position).addScaledVector(V,240);V.set(s*.5,.35+Math.random()*.2,.5).unproject(cam).sub(cam.position).normalize();sb.copy(cam.position).addScaledVector(V,240);sk=0}
return{onAct:f=>act=f,onHover:f=>hov=f,onFrame:f=>onframe=f,colors:COL,
setPages(p){pages=p;dirty=true},filter(s){keep=s;dirty=true},setMood(m){if(MOODS[m]){mood=m;dirty=true}},
write(v){tk=v?1:0;idle=0;hot=-1;hov(null);dirty=true},
spark(n=2){tp=Math.min(1.9,tp+.1);if(calm)return;while(n--){const i=sn++%SP,a=Math.random()*6.28;spos.set([Math.cos(a)*.7,LY+Math.random()*.4,Math.sin(a)*.7],i*3);sp[i]={l:1+Math.random()*1.4,v:[Math.cos(a)*.7,.5+Math.random(),Math.sin(a)*.7]}}},
face(i){const[x,z]=spot(i);let a=Math.atan2(x,z);a-=Math.round((a-taz)/6.2832)*6.2832;taz=a+.12;idle=0;dirty=true},
launch(id){const i=pages.findIndex(p=>p.id===id);this.write(false);if(i<0||i>=MAX||calm)return Promise.resolve();this.face(i);return new Promise(done=>fly={i,k:0,done})}}
})();
