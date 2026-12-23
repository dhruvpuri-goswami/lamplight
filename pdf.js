// Lays out pages on canvas, previews them, and saves them as a PDF.
// Each PDF page is a sharp picture with an invisible text layer, so text can be searched and copied.
{
const $=i=>document.getElementById(i),SE='"Special Elite","Courier Prime",monospace',EB='"EB Garamond",Georgia,serif',KA='"Kalam","Comic Sans MS",cursive';
const SIZES={a4:[595.28,841.89],letter:[612,792]};
const LI='Literata,Georgia,serif',YS='"Young Serif",Georgia,serif';
const LOOKS={
sea:{font:LI,head:YS,s:12,L:20.5,m:[80,78,84,78],ink:'#2a2140',red:'#c23f2e'},
typewriter:{font:SE,head:SE,s:12.5,L:21,m:[78,72,70,72],ink:'#2a1d15',red:'#a8221a',jit:1},
essay:{font:EB,head:EB,s:13.5,L:20,m:[88,92,92,92],ink:'#1b1716',red:'#7c1f1f',just:1},
notebook:{font:KA,head:KA,s:15,L:25,m:[75,50,60,92],ink:'#1f3a78',red:'#b8322a',grid:1}};
const KINDS={journal:'Journal',notes:'Notes',essay:'Essay',letter:'Letter'},FIT={journal:'sea',letter:'sea',essay:'essay',notes:'notebook'};
const mc=document.createElement('canvas').getContext('2d');
const seg=window.Intl?.Segmenter?new Intl.Segmenter():null,chars=s=>seg?Array.from(seg.segment(s),x=>x.segment):Array.from(s);
const wid=(t,f)=>{mc.font=f;return mc.measureText(t).width};
const day=t=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'});
const bare=s=>s.split('\n').map(l=>l.replace(/^\s*(#+|[-*>]|\[.?\])\s+/,'').trim()).filter(Boolean);
const nameOf=e=>{if(e.title)return e.title;const l=bare(e.text||'')[0]||'Untitled';return l.length<=60?l:l.slice(0,61).replace(/\s+\S*$/,'').replace(/[,;:.\s]+$/,'')};

function wrap(text,f,width){ // width(i) is the room on line i
const out=[];let l='';const push=()=>{out.push(l);l=''};
for(let w of text.trim().split(/\s+/)){while(true){const t=l?l+' '+w:w;if(wid(t,f)<=width(out.length)){l=t;break}if(l){push();continue}
const g=chars(w);let n=1;while(n<g.length&&wid(g.slice(0,n+1).join(''),f)<=width(out.length))n++;l=g.slice(0,n).join('');push();w=g.slice(n).join('');if(!w)break}}
if(l)push();return out}

function layout(e,look,size,who){
const T=LOOKS[look],[W,H]=SIZES[size],[mt,mr,mb,ml]=T.m,inner=W-ml-mr,L=T.L,pages=[];let pg,y;
const base=T.s+'px '+T.font,fresh=()=>{pg=[];pages.push(pg);y=T.grid?L*4:mt};
const add=(t,x,yy,f,o={})=>pg.push({t,x,y:yy,f,c:T.ink,w:o.w||wid(t,f),...o});
const need=h=>{if(y+h>H-mb)fresh()};
const center=(t,f,step,o)=>{for(const l of wrap(t,f,()=>inner)){need(step);y+=step;add(l,(W-wid(l,f))/2,y,f,o)}};
fresh();
const kind=KINDS[e.kind]||'Journal',title=nameOf(e),given=!!e.title;
if(look==='sea'){const f='29px '+YS,ls=wrap(given?title:day(e.created),f,()=>inner*.66),h=168+ls.length*35;pg.push({band:1,h});ls.forEach((l,i)=>add(l,ml,h-58-(ls.length-1-i)*35,f,{c:'#fff6e4'}));add([who,given?day(e.created):kind].filter(Boolean).join('   ·   '),ml,h-32,'12px '+LI,{c:'#fff6e4'});y=h+22}
if(look==='typewriter'){pg.push({stamp:kind.toUpperCase(),x:W-mr-40,y:mt-14});
if(given){y+=22;center(title,'25px '+SE,30)}else{y+=12}
y+=26;const f='11.5px '+T.font,d=day(e.created);add(who||'File no. '+String(e.no||1).padStart(4,'0'),ml,y,f);add(d,W-mr-wid(d,f),y,f);y+=9;pg.push({rule:'double',x:ml,y,w:inner});y+=14}
if(look==='essay'){y+=26;center(given?title:kind,'500 31px '+EB,36);y+=8;center([who,day(e.created)].filter(Boolean).join('   ·   '),'italic 13.5px '+EB,20,{c:'#5b504b'});y+=20;pg.push({orn:1,x:W/2,y});y+=20}
if(look==='notebook'){const f='13px '+KA,d=day(e.created);add(d,W-mr-wid(d,f),L*3-5,f,{c:'#5a6070'});if(who)add(who,ml+8,L*3-5,f,{c:'#5a6070'});for(const l of wrap(given?title:kind,'700 25px '+KA,()=>inner-8)){y+=L;add(l,ml+8,y-5,'700 25px '+KA,{c:T.red})}y+=L}
const off=T.grid?-5:0,x0=ml+(T.grid?8:0),room=inner-(T.grid?8:0);let gap=true,first=true;
for(const raw of(e.text||'').replace(/\t/g,'    ').split('\n')){
if(!raw.trim()){if(!gap&&y>mt+L){y+=T.just?L*.45:L}gap=true;continue}
let m,t=raw.trim(),f=base,ind=0,mark='',o={},x=x0,h=L;
if(m=t.match(/^(#{1,3})\s+(.+)/)){const z=T.s*(m[1].length===1?1.5:1.22);f=(T.jit?'':T.grid?'700 ':'600 ')+z+'px '+T.head;t=m[2];if(T.grid||T.jit)o.c=T.red;h=T.grid?L:Math.max(L,z*1.3);if(!first&&!gap)y+=T.grid?L:L*.6;need(h+L*2)}
else if(m=t.match(/^\[( |x|X)?\]\s*(.*)/)){mark=(m[1]||' ').trim()?'done':'todo';t=m[2]||' ';x+=20}
else if(m=t.match(/^[-*•]\s+(.+)/)){mark='dot';t=m[1];x+=18}
else if(m=t.match(/^(\d{1,3}[.)])\s+(.+)/)){mark=m[1];t=m[2];x+=24}
else if(m=t.match(/^>\s*(.+)/)){t=m[1];x+=26;f=(T.jit||T.grid?'':'italic ')+base;mark='quote';if(!gap&&!T.grid&&!first)y+=L*.45}
else if(T.just&&!gap)ind=18;
const right=mark==='quote'?20:0,plain=f===base&&!mark;
let cap=0;if(T.just&&first&&plain&&e.kind==='essay'&&/^[A-Za-zÀ-ɏ]/.test(t)){const cf='500 '+(L*3.05)+'px '+EB,cw=wid(t[0],cf)+6,rest=t.slice(1).trimStart(),tl=wrap(rest,f,i=>room-(i<3?cw:0));if(tl.length>=3&&!/^[^\s]?\s/.test(t.slice(0,2))){cap=cw;need(L*3);add(t[0],x,y+L*2.92,cf,{c:T.red});t=rest}}
const ls=wrap(t,f,i=>room-(x-x0)-right-(i<3?cap:0)-(i?0:ind));
ls.forEach((l,i)=>{if(ls.length>2&&i===ls.length-2&&y+h*2>H-mb&&y+h<=H-mb)fresh();need(h);y+=h;const dx=(i<3?cap:0)+(i?0:ind),full=room-(x-x0)-right-dx,w=wid(l,f);
if(!i&&mark&&mark!=='quote'){if(/^\d/.test(mark))add(mark,x-24,y+off,f);else pg.push({mark,x:x-(mark==='dot'?11:20),y:y+off-T.s*.3})}
if(mark==='quote')pg.push({bar:1,x:x-13,y:y-h*.72,h});
const j=T.just&&i<ls.length-1&&(full-w)/Math.max(1,l.split(' ').length-1)<9;add(l,x+dx,y+off,f,{...o,...(j?{w:full,just:1}:{}),...(mark==='done'?{strike:1}:{})})});
gap=/^#/.test(raw.trim());first=false}
return pages}

let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
function band(c,W,h){ // dusk, a lighthouse and lanterns
const hz=h-86,g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#1f1a52');g.addColorStop(.62,'#7b4384');g.addColorStop(1,'#f08d68');c.fillStyle=g;c.fillRect(0,0,W,hz+1);
for(let i=0;i<70;i++){c.fillStyle=`rgba(255,244,220,${.25+rnd()*.7})`;c.beginPath();c.arc(rnd()*W,rnd()*hz*.6,.4+rnd()*.8,0,7);c.fill()}
const s=c.createLinearGradient(0,hz,0,h);s.addColorStop(0,'#5a3f7c');s.addColorStop(.25,'#2b2a66');s.addColorStop(1,'#171a48');c.fillStyle=s;c.fillRect(0,hz,W,h-hz);
const X=W-104,Y=hz-88;{const q=c.createLinearGradient(X,0,X-W*.62,0);q.addColorStop(0,'rgba(255,214,130,.6)');q.addColorStop(1,'rgba(255,214,130,0)');c.fillStyle=q;c.beginPath();c.moveTo(X,Y);c.lineTo(X-W*.62,Y-46);c.lineTo(X-W*.62,Y+22);c.fill()}
c.fillStyle='#33295c';c.beginPath();c.moveTo(X-66,hz+7);c.quadraticCurveTo(X-42,hz-16,X-8,hz-17);c.quadraticCurveTo(X+44,hz-18,X+74,hz+7);c.fill();
c.fillStyle='#fbead6';c.beginPath();c.moveTo(X-9,Y+9);c.lineTo(X+9,Y+9);c.lineTo(X+15,hz-14);c.lineTo(X-15,hz-14);c.fill();c.save();c.clip();c.fillStyle='#e2513f';for(const q of[9,39])c.fillRect(X-20,Y+q,40,15);c.restore();
c.fillStyle='#241c4a';c.fillRect(X-13,Y+6,26,3.4);c.fillStyle='#ffe3a0';c.fillRect(X-6,Y-6,12,12);c.fillStyle='#e2513f';c.beginPath();c.moveTo(X-10,Y-6);c.lineTo(X,Y-17);c.lineTo(X+10,Y-6);c.fill();
const q=c.createRadialGradient(X,Y,0,X,Y,44);q.addColorStop(0,'rgba(255,220,140,.75)');q.addColorStop(1,'rgba(255,220,140,0)');c.fillStyle=q;c.fillRect(X-44,Y-44,88,88);
for(let i=0;i<34;i++){c.fillStyle=`rgba(255,190,140,${.08+rnd()*.2})`;c.fillRect(X-150+rnd()*230,hz+8+rnd()*(h-hz-12),8+rnd()*26,.9)}
[[X-92,34,'#ffb347'],[X-46,56,'#4fe3c1'],[X+6,37,'#ff6f86'],[X+56,60,'#ffb347']].forEach(([x,y,k])=>{y+=hz;const v=c.createRadialGradient(x,y,0,x,y,20);v.addColorStop(0,k+'99');v.addColorStop(1,k+'00');c.fillStyle=v;c.fillRect(x-20,y-20,40,40);c.fillStyle=k;c.fillRect(x-4.5,y-7,9,11);c.fillStyle='#fff3d8';c.fillRect(x-2.5,y-2,5,5);c.fillStyle='#120f33';c.fillRect(x-7,y+4,14,2)})}
function draw(c,pg,look,size,k,n,foot){
const T=LOOKS[look],[W,H]=SIZES[size];c.setTransform(k,0,0,k,0,0);c.globalAlpha=1;seed=n*7919+13;
if(look==='typewriter'){c.fillStyle='#f2e7cd';c.fillRect(0,0,W,H);for(let i=0;i<7;i++){const x=rnd()*W,y=rnd()*H,r=70+rnd()*170,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(168,122,62,${.05+rnd()*.08})`);g.addColorStop(1,'rgba(168,122,62,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
for(let i=0;i<900;i++){c.fillStyle=`rgba(90,55,20,${rnd()*.13})`;c.fillRect(rnd()*W,rnd()*H,.4+rnd()*2.2,.4)}
const g=c.createRadialGradient(W/2,H/2,H*.38,W/2,H/2,H*.72);g.addColorStop(0,'rgba(120,72,25,0)');g.addColorStop(1,'rgba(120,72,25,.24)');c.fillStyle=g;c.fillRect(0,0,W,H)}
else if(look==='notebook'){c.fillStyle='#fdfbf1';c.fillRect(0,0,W,H);c.strokeStyle='#a9c3dc';c.lineWidth=.6;for(let y=T.L*3;y<H-26;y+=T.L){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.strokeStyle='#d98983';c.lineWidth=.9;c.beginPath();c.moveTo(82,0);c.lineTo(82,H);c.stroke();for(const q of[.14,.5,.86]){c.beginPath();c.arc(36,H*q,9,0,7);c.fillStyle='#d9d5c8';c.fill();c.strokeStyle='#bdb8a8';c.stroke()}}
else{c.fillStyle=look==='sea'?'#fffaf0':'#fff';c.fillRect(0,0,W,H)}
if(look==='sea'&&foot){c.strokeStyle='#5b7fa8';c.lineWidth=.9;for(const q of[0,1]){c.beginPath();for(let x=W/2-60;x<=W/2+60;x+=2)c.lineTo(x,H-58+q*4+Math.sin(x*.21+q*2)*1.8);c.stroke()}}
c.textBaseline='alphabetic';c.textAlign='left';
for(const o of pg){c.globalAlpha=1;c.fillStyle=c.strokeStyle=o.c||T.ink;
if(o.band)band(c,W,o.h);else if(o.t!==undefined){c.font=o.f;if(o.just){const ws=o.t.split(' '),g=(o.w-ws.reduce((a,w)=>a+c.measureText(w).width,0))/(ws.length-1);let x=o.x;for(const w of ws){c.fillText(w,x,o.y);x+=c.measureText(w).width+g}}
else if(T.jit&&/^[\x20-\u024f\u2010-\u2026]*$/.test(o.t)){let i=0;for(const ch of o.t){c.globalAlpha=.8+rnd()*.2;c.fillText(ch,o.x+c.measureText(o.t.slice(0,i)).width,o.y+(rnd()-.5)*.7);i+=ch.length}}
else c.fillText(o.t,o.x,o.y);if(o.strike){c.globalAlpha=.7;c.fillRect(o.x,o.y-4,o.w,.9)}}
else if(o.stamp){c.save();c.translate(o.x,o.y);c.rotate(.09);c.globalAlpha=.75;c.font='15px '+SE;c.textAlign='center';const w=c.measureText(o.stamp).width+20;c.strokeStyle=c.fillStyle=T.red;c.lineWidth=1.8;c.strokeRect(-w/2,-17,w,26);c.fillText(o.stamp,0,1.5);c.restore()}
else if(o.rule){c.fillRect(o.x,o.y,o.w,1);c.fillRect(o.x,o.y+3,o.w,.6)}
else if(o.orn){c.fillStyle=T.red;c.fillRect(o.x-60,o.y-.3,46,.6);c.fillRect(o.x+14,o.y-.3,46,.6);c.save();c.translate(o.x,o.y);c.rotate(Math.PI/4);c.fillRect(-3,-3,6,6);c.restore()}
else if(o.dots){c.globalAlpha=.55;for(let x=o.x;x<o.x+o.w;x+=5)c.fillRect(x,o.y-1,1,1)}
else if(o.bar){c.fillStyle=T.red;c.fillRect(o.x,o.y,1.4,o.h)}
else if(o.mark==='dot'){c.fillStyle=T.red;c.beginPath();c.arc(o.x+1,o.y,2.1,0,7);c.fill()}
else if(o.mark){c.lineWidth=1.1;c.strokeRect(o.x,o.y-4.5,9,9);if(o.mark==='done'){c.strokeStyle=T.red;c.lineWidth=1.8;c.beginPath();c.moveTo(o.x+1.5,o.y);c.lineTo(o.x+4,o.y+3);c.lineTo(o.x+10,o.y-6);c.stroke()}}}
c.globalAlpha=1;if(foot){c.font=(look==='essay'?'12px ':'11px ')+T.font;c.fillStyle=look==='essay'?'#5b504b':T.ink;c.textAlign='center';c.fillText(foot,W/2,H-(T.grid?11:38));c.textAlign='left'}}

function book(list,look,size,who){ // title page with contents, then every piece
const T=LOOKS[look],[W,H]=SIZES[size],[,mr,mb,ml]=T.m,step=T.grid?T.L:26,parts=list.map(e=>({e,pages:layout(e,look,size,who)}));
const top=T.grid?T.L*14:H*.42,fit1=Math.floor((H-mb-top)/step),fitN=Math.floor((H-mb-120)/step),front=1+Math.max(0,Math.ceil((parts.length-fit1)/fitN));
const out=[],marks=[];let at=front+1;const x0=ml+(T.grid?8:0);for(let i=0;i<front;i++)out.push([]);
const cen=(t,f,y,c)=>wrap(t,f,()=>W-ml-mr).forEach((l,i)=>out[0].push({t:l,x:(W-wid(l,f))/2,y:y+i*34,f,w:wid(l,f),c:c||T.ink}));
const g=T.grid?T.L:0,li=look==='sea'?'#fff6e4':0;if(li)out[0].push({band:1,h:H*.34});cen('Collected pages',(T.grid?'700 ':'')+'36px '+T.head,g?g*7-5:li?H*.11:H*.2,T.grid?T.red:li);if(who)cen(who,'17px '+T.font,g?g*9-5:H*(li?.11:.2)+30,li);const ds=list.map(e=>e.created),a=day(Math.min(...ds)),b=day(Math.max(...ds));cen(a===b?a:a+' to '+b,'13px '+T.font,g?g*10-5:H*(li?.11:.2)+(who?52:30),li);if(!g&&!li)out[0].push({orn:1,x:W/2,y:H*.2+88});
parts.forEach((p,i)=>{const n=i<fit1?0:1+Math.floor((i-fit1)/fitN),r=i<fit1?i:(i-fit1)%fitN,y=n?(g?g*5:120)+r*step-(g?5:0):top+r*step-(g?5:0),f=T.s+'px '+T.font,num=String(at);let t=nameOf(p.e);while(wid(t,f)>W-x0-mr-70)t=chars(t).slice(0,-2).join('').replace(/…?$/,'…');
const w=wid(t,f),nw=wid(num,f);out[n].push({t,x:x0,y,f,w},{dots:1,x:x0+w+8,y,w:W-mr-nw-16-x0-w},{t:num,x:W-mr-nw,y,f,w:nw});marks.push([nameOf(p.e),at]);at+=p.pages.length});
parts.forEach(p=>out.push(...p.pages));return{pages:out,marks,front}}

/* dialog */
let list=[],many=false,made=null,turn=0,onTitle=()=>{};const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem('lamplight.'+k)||'';localStorage.setItem('lamplight.'+k,v)}catch{return''}};
const say=t=>$('pmsg').textContent=t,val=n=>document.querySelector(`input[name=${n}]:checked`).value;
async function build(){const me=++turn,look=val('look'),size=$('psize').value,who=$('pwho').value.trim();
const all=list.map(e=>(e.title||'')+e.text).join('').slice(0,20000)+who+'0123456789Page of';const T=LOOKS[look];
await Promise.all([...new Set([T.s+'px '+T.font,...(look==='essay'?['500 30px '+EB,'600 20px '+EB,'italic 14px '+EB]:look==='sea'?['600 18px '+LI,'italic 12px '+LI,'28px '+YS]:look==='notebook'?['700 24px '+KA]:[])])].map(f=>document.fonts.load(f,all).catch(()=>{})));
if(me!==turn)return;const b=many?book(list,look,size,who):{pages:layout(list[0],look,size,who),marks:[],front:0};made={...b,look,size};
const box=$('prev');box.textContent='';const[W,H]=SIZES[size],show=Math.min(b.pages.length,6),k=Math.min(2,devicePixelRatio||1)*.95;
for(let i=0;i<show;i++){const c=document.createElement('canvas');c.width=W*k;c.height=H*k;c.setAttribute('role','img');c.setAttribute('aria-label','Preview of page '+(i+1));draw(c.getContext('2d'),b.pages[i],look,size,k,i+1,foot(i));box.append(c)}
const n=b.pages.length;say(n+(n===1?' page':' pages')+(n>show?`. The preview shows the first ${show}.`:''))}
const foot=i=>made.pages.length>1&&i>=made.front?(made.look==='typewriter'?`- ${i+1} -`:String(i+1)):'';
let lib=null;const loadLib=()=>lib||(lib=new Promise((r,j)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';s.onload=()=>r(window.jspdf.jsPDF);s.onerror=()=>{lib=null;j(Error('lib'))};document.head.append(s)}));
const plain=s=>s.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/…/g,'...');
async function make(){const J=await loadLib(),{pages,look,size,marks}=made,[W,H]=SIZES[size],k=3,d=new J({unit:'pt',format:[W,H],compress:true}),c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);const x=c.getContext('2d');
d.setProperties({title:many?'Collected pages':nameOf(list[0]),author:$('pwho').value.trim(),creator:'Lamplight'});d.setFont('helvetica');
for(let i=0;i<pages.length;i++){if(i)d.addPage([W,H]);draw(x,pages[i],look,size,k,i+1,foot(i));d.addImage(c.toDataURL('image/jpeg',.92),'JPEG',0,0,W,H,undefined,'FAST');
for(const o of pages[i])if(o.t){const t=plain(o.t);if(!/^[\x20-\xff]+$/.test(t))continue;const s=parseFloat(o.f.match(/([\d.]+)px/)[1]);d.setFontSize(s);const w=d.getTextWidth(t);d.text(t,o.x,o.y,{renderingMode:'invisible',horizontalScale:w?o.w/w:1})}
say(`Printing page ${i+1} of ${pages.length}…`);await new Promise(r=>setTimeout(r))}
for(const[t,n]of marks)d.outline.add(null,plain(t),{pageNumber:n});return d.output('blob')}
$('pgo').onclick=async()=>{const b=$('pgo');b.disabled=true;try{await build();const blob=await make(),n=(many?'Collected pages':nameOf(list[0])).replace(/[\\/:*?"<>|\u0000-\u001f]/g,'').trim().slice(0,80)||'Lamplight page',filename=n+'.pdf';
if(window.claude){const dl=await window.claude.use('downloads');if(!dl)throw{code:'unavailable'};await dl.save({filename,data:blob})}else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}say('Your PDF is ready: '+filename)}
catch(e){say(e?.code==='declined'?'Download cancelled. Your page is still here.':e?.code==='rate_limited'?'A download is already waiting. Try again in a moment.':e?.message==='lib'?'The PDF maker could not load. Check your connection and try again.':e?.code==='host_unavailable'||e?.code==='unavailable'?'Downloads are not available here. Open this page in a web browser to save the PDF.':'The PDF could not be made. Please try again.')}b.disabled=false};
let wait=0;const soon=()=>{clearTimeout(wait);wait=setTimeout(build,250)};
document.querySelectorAll('input[name=look]').forEach(r=>r.onchange=build);$('psize').onchange=()=>{store('size',$('psize').value);build()};
$('pwho').oninput=()=>{store('author',$('pwho').value);soon()};$('ptitle').oninput=()=>{list=[{...list[0],title:$('ptitle').value.trim()}];soon()};$('ptitle').onchange=()=>onTitle($('ptitle').value.trim());
$('pwho').value=store('author')||'';$('psize').value=SIZES[store('size')]?store('size'):'a4';
window.Pdf={KINDS,nameOf,bare,open(entries,isMany,titled){list=entries;many=isMany;onTitle=titled||(()=>{});$('ptl').hidden=many;$('ptitle').value=many?'':entries[0].title||'';$('ph').textContent=many?'Download your archive':'Download as PDF';
const l=many?'sea':FIT[entries[0].kind]||'sea';document.querySelector(`input[name=look][value=${l}]`).checked=true;$('prev').textContent='';say('Laying out your pages…');$('pdf').showModal();loadLib().catch(()=>{});return build()}};
}
