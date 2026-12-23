{
const $=i=>document.getElementById(i),D=window.Desk,COLS=56,LS='lamplight.unsaved.v1';
const pad=$('pad'),sheet=$('sheet'),lines=$('lines');
let saved=new Map(),dirty={},col=null,cur=null,mode='desk',busy=false,reading=null,gone=null,where='wait';
try{dirty=JSON.parse(localStorage.getItem(LS))||{}}catch{}
const keep=()=>{try{localStorage.setItem(LS,JSON.stringify(dirty));return true}catch{return false}};
const all=()=>{const m=new Map(saved);for(const[k,v]of Object.entries(dirty))if(!m.has(k)||v.updated>=m.get(k).updated)m.set(k,v);return[...m].filter(([,v])=>!v.deleted&&v.text).map(([id,v])=>({id,...v})).sort((a,b)=>b.created-a.created)};
const day=t=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}),num=n=>String(n).padStart(4,'0');

/* saving: every change lands in this browser first, then in the private store */
const rec=v=>({text:v.text,created:v.created,updated:v.updated,no:v.no,title:v.title||'',kind:Pdf.KINDS[v.kind]?v.kind:'journal'});
let flushing=false,again=0;
async function flush(){if(!col||flushing)return;flushing=true;
try{for(const id of Object.keys(dirty)){const v=dirty[id],r=saved.get(id);if(r&&r.updated>v.updated){delete dirty[id];continue}
if(v.deleted)await col.doc(id).delete();else await col.doc(id).set(rec(v));
v.deleted?saved.delete(id):saved.set(id,v);if(dirty[id]===v)delete dirty[id]}where='safe'}
catch(e){where='retry';clearTimeout(again);again=setTimeout(flush,8000)}
flushing=false;keep();show();if(where==='safe'&&Object.keys(dirty).length)flush()}
function store(id,v){dirty[id]=v;const ok=keep();if(!ok&&!col)where='fail';show();flush()}
let conn=false;async function connect(){if(conn)return;conn=true;
try{const[db,user]=await Promise.all([window.claude?.use('db'),window.claude?.use('user')]);const id=user&&await user.id();if(!db||!id)throw 0;
const c=db.collection('data/users/'+id);c.onSnapshot(s=>{if(s.metadata?.fromCache&&!col&&!s.docs.length)return;saved=new Map(s.docs.map(d=>[d.id,d.data()]));if(!s.metadata?.fromCache&&!col){col=c;where='safe';flush()}show()},()=>{where=col?'retry':'local';show()});
setTimeout(()=>{if(!col&&where==='wait'){where='local';show()}},10000)}
catch{where='local';show()}}
const note={wait:'Opening your journal…',safe:'Saved privately to your account',local:'Saved in this browser only',retry:'Kept in this browser. Trying to save again…',fail:'This browser is blocking storage. Copy your text before you leave.'};

/* desk */
let stamp='';
function show(){const a=all();$('arch').textContent=`Archive (${a.length})`;$('status').textContent=note[where];count();if(!busy)D?.setPile(a.length);
const s=JSON.stringify(a.map(e=>[e.id,e.updated]));if($('archive').open&&s!==stamp)cards();stamp=s}
function place(){if(innerWidth<=720){for(const i of['new','arch'])$(i).style.left=$(i).style.top='';return}const p=D?D.tags():[[innerWidth*.35,innerHeight*.6],[innerWidth*.65,innerHeight*.6]];['new','arch'].forEach((i,n)=>{$(i).style.left=Math.min(innerWidth-110,Math.max(120,p[n][0]))+'px';$(i).style.top=Math.min(innerHeight-96,p[n][1])+'px'})}
D?D.onFrame(()=>mode==='desk'&&place()):addEventListener('resize',place);place();

/* sound, made from noise and sine waves */
let ac=null,loud=true;try{loud=localStorage.getItem('lamplight.sound')!=='off'}catch{}
const sl=()=>{$('snd').textContent=loud?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',loud)};sl();
$('snd').onclick=()=>{loud=!loud;sl();try{localStorage.setItem('lamplight.sound',loud?'on':'off')}catch{}if(mode==='write')pad.focus()};
let nb;function burst(at,len,freq,vol,q=1){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+at;s.buffer=nb;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f).connect(g).connect(ac.destination);s.start(t,Math.random()*.5,len)}
function tone(f,len,vol,at=0){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)}
function sound(k){if(!loud)return;try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}ac.resume();const j=.9+Math.random()*.2;
if(k==='key'){burst(0,.035,2600*j,.7);burst(.012,.05,900*j,.5);tone(120*j,.05,.18)}
if(k==='space'){burst(0,.05,700*j,.5);tone(90,.05,.15)}
if(k==='bell'){tone(2093,1.1,.12);tone(4190,.7,.05)}
if(k==='return'){for(let i=0;i<9;i++)burst(i*.035,.02,1800+i*90,.28,3);burst(.34,.07,500,.8);tone(80,.09,.25,.34)}
if(k==='paper')burst(0,.4,3200,.22,.5);
if(k==='stamp'){burst(0,.07,300,1);tone(65,.14,.4)}}catch{}}

/* typing */
const seg=window.Intl?.Segmenter?new Intl.Segmenter():null,chars=s=>seg?Array.from(seg.segment(s),x=>x.segment):Array.from(s);
function wrap(text){const out=[];for(const para of text.split('\n')){let l=[];for(const w of para.split(/(?<= )/)){let g=chars(w);if(l.length&&l.length+g.filter(c=>c!==' ').length>COLS){out.push(l);l=[]}while(g.length>COLS+1){out.push(g.slice(0,COLS));g=g.slice(COLS)}l=l.concat(g)}out.push(l)}return out}
let old=[],last={r:0,c:0};
function paint(jump){const w=wrap(pad.value);w.forEach((l,r)=>{const s=l.join('');if(old[r]===s&&lines.children[r])return;let d=lines.children[r];if(!d)d=lines.appendChild(document.createElement('div'));
const had=old[r]!==undefined&&s.startsWith(old[r])?d.childNodes.length:0;if(!had)d.textContent='';
l.slice(had).forEach((ch,i)=>{const c=i+had,h=Math.sin(r*91.7+c*37.3)*43758.5,f=h-Math.floor(h),e=document.createElement('span');e.textContent=ch;e.style.cssText=`opacity:${(.82+f*.18).toFixed(2)};transform:translateY(${((f*7%1)*2-1).toFixed(1)}px) rotate(${((f*13%1)*2-1).toFixed(1)}deg)`;d.append(e)});old[r]=s});
while(lines.children.length>w.length)lines.lastChild.remove();old.length=w.length;
const r=w.length-1,row=lines.children[r],e=row.lastChild,x=e?e.offsetLeft+e.offsetWidth:100;
const ret=r!==last.r||jump;sheet.classList.toggle('ret',ret);
const H=window.visualViewport?.height||innerHeight;document.documentElement.style.setProperty('--h',H+'px');
sheet.style.minHeight=270+(r+1)*38+H+'px';sheet.style.transform=`translate(${(innerWidth/2-x).toFixed(1)}px,${(H*.62-270-(r+1)*38).toFixed(1)}px)`;
const c=w[r].length;if(!jump){if(r>last.r)sound('return');else if(c===COLS-7&&c>last.c)sound('bell')}last={r,c};count()}
function count(){if(mode!=='write')return;const n=(pad.value.match(/\S+/g)||[]).length;$('count').textContent=n?`${n} ${n===1?'word':'words'}. ${note[where]}`:'Start typing. Press Escape to file the page.'}
let timer=0;const save=()=>{clearTimeout(timer);timer=0;if(!cur)return;const t=pad.value;if(t===cur.text)return;const had=cur.text;cur.text=t;cur.updated=Date.now();if(t.trim())store(cur.id,rec(cur));else if(had)store(cur.id,{deleted:true,updated:cur.updated})};
const end=()=>{const n=pad.value.length;if(pad.selectionStart!==n||pad.selectionEnd!==n)pad.setSelectionRange(n,n)};
let len=0;pad.addEventListener('input',e=>{const n=pad.value.length;if(n>len)sound(e.data===' '?'space':'key');else sound('space');len=n;const g=$('guide');g.classList.remove('hit');void g.offsetWidth;g.classList.add('hit');paint();clearTimeout(timer);timer=setTimeout(save,700)});
pad.addEventListener('keydown',e=>{if(/^(Arrow|Home|End|Page)/.test(e.key))e.preventDefault()});
document.addEventListener('selectionchange',()=>{if(document.activeElement===pad&&!pad.matches(':active'))end()});pad.addEventListener('pointerup',()=>setTimeout(end));
addEventListener('keydown',e=>{if(e.key==='Escape'&&mode==='write'&&!document.querySelector('dialog[open]')){e.preventDefault();fileIt()}});
addEventListener('resize',()=>mode==='write'&&paint(true));window.visualViewport?.addEventListener('resize',()=>mode==='write'&&paint(true));
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden&&save());

async function begin(e,fast,meta){if(busy||mode!=='desk')return;busy=true;mode='write';
cur=e?{...e}:{title:'',kind:'journal',...meta,id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),text:'',created:Date.now(),updated:0,no:Math.max(0,...all().map(x=>x.no||0))+1};
pad.value=cur.text;len=pad.value.length;lines.textContent='';old=[];$('no').textContent='File no. '+num(cur.no);$('date').textContent=day(cur.created);$('stitle').textContent=cur.title||'The Night Office';$('skind').textContent=cur.title?Pdf.KINDS[cur.kind]||'Journal':'Private papers, kept by lamplight';paint(true);
$('write').inert=false;pad.focus({preventScroll:true});end();$('desk').hidden=true;sound('paper');if(!fast)await D?.open();else D?.open();$('write').classList.add('on');busy=false;paint(true);pad.focus({preventScroll:true})}
async function fileIt(){if(busy||mode!=='write')return;busy=true;save();const t=pad.value.trim();pad.blur();$('write').classList.remove('on');$('write').inert=true;sound(t?'stamp':'paper');
const w=t?{lines:wrap(pad.value).map(l=>l.join('')),no:'File '+num(cur.no),date:day(cur.created)}:null;await D?.close(w);if(t)sound('paper');mode='desk';cur=null;busy=false;$('desk').hidden=false;show();place();$('new').focus({preventScroll:true})}

/* archive */
function picked(){const q=$('q').value.trim().toLowerCase(),k=$('kinds').value;return all().filter(e=>(!k||(e.kind||'journal')===k)&&(!q||((e.title||'')+' '+e.text+' '+day(e.created)+' '+num(e.no)).toLowerCase().includes(q)))}
function cards(){const a=all(),f=picked(),c=$('cards');c.textContent='';$('allpdf').disabled=!f.length;$('allpdf').textContent=f.length<a.length?'Download these':'Download all';
if(!f.length){const p=document.createElement('p');p.id='none';p.textContent=a.length?'No page matches that.':'Nothing filed yet. Your first page will be kept here.';c.append(p);return}
for(const e of f){const b=document.createElement('button'),s=document.createElement('small'),t=document.createElement('strong'),m=document.createElement('em');for(const x of[(Pdf.KINDS[e.kind]||'Journal')+' '+num(e.no),day(e.created)]){const i=document.createElement('span');i.textContent=x;s.append(i)}t.textContent=(e.title||e.text.trim()).slice(0,160);const sub=document.createElement('p');if(e.title){sub.textContent=Pdf.bare(e.text).join(' ').slice(0,140);t.style.webkitLineClamp=2}m.textContent='FILED';b.append(s,t,...(e.title?[sub]:[]),m);b.onclick=()=>read(e.id);c.append(b)}}
function openArchive(){if(busy||mode!=='desk')return;$('q').value='';$('kinds').value='';cards();$('archive').showModal()}
function read(id){reading=all().find(e=>e.id===id);if(!reading)return;$('rh').textContent=reading.title||day(reading.created);$('text').textContent=reading.text;$('copy').textContent='Copy text';if(!$('reader').open)$('reader').showModal();$('text').scrollTop=0}
$('q').oninput=cards;$('kinds').onchange=cards;$('new').onclick=()=>ask();$('arch').onclick=openArchive;$('file').onclick=fileIt;D?.onAct(a=>a==='new'?ask():openArchive());
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('more').onclick=()=>{const e=reading;$('reader').close();$('archive').close();begin(e)};
$('copy').onclick=()=>navigator.clipboard.writeText(reading.text).then(()=>$('copy').textContent='Copied',()=>$('copy').textContent='Select the text to copy');
let tt=0;$('del').onclick=()=>{gone=reading;store(gone.id,{deleted:true,updated:Date.now()});$('reader').close();cards();const t=$('toast');($('archive').open?$('archive'):document.body).append(t);t.firstElementChild.textContent='Page deleted';t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,9000)};
$('undo').onclick=()=>{store(gone.id,rec({...gone,updated:Date.now()}));$('toast').hidden=true;cards()};

/* title and type, and PDF */
let editing=null;function ask(e){if(busy||(!e&&mode!=='desk'))return;editing=e||null;$('nt').value=e?.title||'';document.querySelector(`input[name=kind][value=${Pdf.KINDS[e?.kind]?e.kind:'journal'}]`).checked=true;$('sh').textContent=e?'Title and type':'New page';$('sgo').textContent=e?'Save changes':'Start typing';$('start').showModal()}
$('sform').onsubmit=ev=>{ev.preventDefault();const meta={title:$('nt').value.trim(),kind:document.querySelector('input[name=kind]:checked').value};$('start').close();if(editing){store(editing.id,rec({...editing,...meta,updated:Date.now()}));read(editing.id);cards()}else begin(null,false,meta)};
$('ren').onclick=()=>ask(reading);
$('rpdf').onclick=()=>Pdf.open([reading],false,title=>{store(reading.id,rec({...reading,title,updated:Date.now()}));read(reading.id);cards()});
$('topdf').onclick=()=>{if(!pad.value.trim()){$('count').textContent='Type something first, then download it.';pad.focus();return}save();Pdf.open([{...cur}],false,title=>{cur.title=title;cur.updated=Date.now();$('stitle').textContent=title||'The Night Office';store(cur.id,rec(cur))})};
$('allpdf').onclick=()=>Pdf.open(picked().sort((a,b)=>a.created-b.created),true);
$('pdf').addEventListener('close',()=>{if(mode==='write')pad.focus({preventScroll:true})});

/* a new version of the page reopens the sheet you were typing on */
const start=d=>{show();connect();if(d?.id){const e=all().find(x=>x.id===d.id);begin({id:d.id,text:d.text,created:d.created,updated:e?.updated||0,no:d.no,title:d.title||'',kind:d.kind},true).then(()=>{if(e?.text!==d.text){cur.text=null;save()}})}};
window.claude?.hot?.snapshot(()=>mode==='write'&&cur?{id:cur.id,text:pad.value,created:cur.created,no:cur.no,title:cur.title,kind:cur.kind}:{});
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
}
