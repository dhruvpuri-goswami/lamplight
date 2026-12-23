{
const $=i=>document.getElementById(i),D=window.Sea,LS='lamplight.unsaved.v1',pad=$('pad'),ghost=$('ghost');
const pref=(k,v)=>{try{if(v===undefined)return localStorage.getItem('lamplight.'+k);localStorage.setItem('lamplight.'+k,v)}catch{return null}};
let saved=new Map(),dirty={},col=null,cur=null,mode='home',busy=false,gone=null,where='wait';
try{dirty=JSON.parse(localStorage.getItem(LS))||{}}catch{}
const keep=()=>{try{localStorage.setItem(LS,JSON.stringify(dirty));return true}catch{return false}};
const all=()=>{const m=new Map(saved);for(const[k,v]of Object.entries(dirty))if(!m.has(k)||v.updated>=m.get(k).updated)m.set(k,v);return[...m].filter(([,v])=>!v.deleted&&(v.text||v.title)).map(([id,v])=>({id,...v})).sort((a,b)=>b.created-a.created)};
const day=t=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}),kindOf=e=>Pdf.KINDS[e.kind]?e.kind:'journal';
const rec=v=>({text:v.text,created:v.created,updated:v.updated,no:v.no,title:v.title||'',kind:kindOf(v)});

/* saving: every change lands in this browser first, then in the private store when there is one */
let flushing=false,again=0,conn=false;
async function flush(){if(!col||flushing)return;flushing=true;
try{for(const id of Object.keys(dirty)){const v=dirty[id],r=saved.get(id);if(r&&r.updated>v.updated){delete dirty[id];continue}
if(v.deleted)await col.doc(id).delete();else await col.doc(id).set(rec(v));
v.deleted?saved.delete(id):saved.set(id,v);if(dirty[id]===v)delete dirty[id]}where='safe'}
catch(e){where='retry';clearTimeout(again);again=setTimeout(flush,8000)}
flushing=false;keep();show();if(where==='safe'&&Object.keys(dirty).length)flush()}
function store(id,v){dirty[id]=v;if(!keep()&&!col)where='fail';show();flush()}
async function connect(){if(conn)return;conn=true;
try{const[db,user]=await Promise.all([window.claude?.use('db'),window.claude?.use('user')]);const id=user&&await user.id();if(!db||!id)throw 0;
const c=db.collection('data/users/'+id);c.onSnapshot(s=>{if(s.metadata?.fromCache&&!col&&!s.docs.length)return;saved=new Map(s.docs.map(d=>[d.id,d.data()]));if(!s.metadata?.fromCache&&!col){col=c;where='safe';flush()}show()},()=>{where=col?'retry':'local';show()});
setTimeout(()=>{if(!col&&where==='wait'){where='local';show()}},10000)}
catch{where='local';show()}}
const note={wait:'Opening your pages…',safe:'Saved privately to your account',local:'Saved in this browser only',retry:'Kept in this browser. Trying to save again…',fail:'This browser is blocking storage. Copy your text before you leave.'};
let stamp='';function show(){const a=all();$('arch').textContent=`All pages (${a.length})`;$('status').textContent=note[where];if(a.length)$('hint').textContent='Tap a lantern to open its page. Drag to look around.';
const s=JSON.stringify(a.map(e=>[e.id,e.updated]));if(s!==stamp){stamp=s;D?.setPages(a.slice().reverse().map(e=>({id:e.id,kind:kindOf(e)})));if($('all').classList.contains('on'))cards()}count()}

/* sound: waves, rain, and a note for each word, all made here */
let ac=null,loud=pref('sound')!=='off',nb,sea,rn,out;const sl=()=>{$('snd').textContent=loud?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',loud)};sl();
function wake(){if(!loud)return false;try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const d=nb.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.09;d[i]=l*3}
const loop=(type,f,v)=>{const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;q.type=type;q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(out);s.start();return g};
sea=loop('lowpass',520,.1);const o=ac.createOscillator(),og=ac.createGain();o.frequency.value=.11;og.gain.value=.055;o.connect(og).connect(sea.gain);o.start();rn=loop('highpass',2400,0);weather()}ac.resume();out.gain.setTargetAtTime(1,ac.currentTime,.2);return true}catch{return false}}
const weather=()=>rn?.gain.setTargetAtTime($('mood').value==='rain'?.55:0,ac.currentTime,.8);
function tone(f,len,vol,at=0,type='sine'){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len)}
const SCALE=[0,2,4,7,9,12,14,16,19,21],hz=n=>293.66*2**(SCALE[n%SCALE.length]/12);
const word=w=>{if(!wake())return;let h=0;for(const c of w.toLowerCase())h=(h*31+c.codePointAt(0))>>>0;const f=hz(h);tone(f,1.3,.07);tone(f*2,.7,.018)};
const chord=(...n)=>{if(wake())n.forEach((x,i)=>tone(hz(x),1.8,.06,i*.11))};
$('snd').onclick=()=>{loud=!loud;sl();pref('sound',loud?'on':'off');if(loud)wake();else if(ac)out.gain.setTargetAtTime(0,ac.currentTime,.1)};
addEventListener('pointerup',()=>wake(),{once:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();ac?.suspend()}else if(loud)ac?.resume()});
const mood=pref('mood');if(mood&&[...$('mood').options].some(o=>o.value===mood))$('mood').value=mood;D?.setMood($('mood').value);
$('mood').onchange=()=>{D?.setMood($('mood').value);pref('mood',$('mood').value);if(wake())weather()};

/* writing */
const fit=()=>document.documentElement.style.setProperty('--h',(window.visualViewport?.height||innerHeight)+'px');fit();
function glow(hit){ghost.textContent=pad.value.slice(0,pad.selectionEnd);const m=document.createElement('span');m.textContent='\u200b';ghost.append(m);const g=$('glow');g.style.transform=`translate(${m.offsetLeft}px,${m.offsetTop+16-pad.scrollTop}px)`;ghost.textContent='';if(hit){g.classList.remove('hit');void g.offsetWidth;g.classList.add('hit')}}
function count(){if(mode!=='write')return;const n=(pad.value.match(/\S+/g)||[]).length;$('count').textContent=(n?`${n} ${n===1?'word':'words'}. `:'')+note[where]}
let timer=0,last='';function save(){clearTimeout(timer);if(!cur)return;const t=pad.value,ti=$('title').value.trim(),k=$('kind').value;if(t===cur.text&&ti===cur.title&&k===cur.kind)return;const was=cur.text||cur.title;Object.assign(cur,{text:t,title:ti,kind:k});if(!t.trim()&&!ti&&!was)return;cur.updated=Date.now();store(cur.id,rec(cur))}
const later=()=>{clearTimeout(timer);timer=setTimeout(save,700)};
pad.addEventListener('input',e=>{const v=pad.value;if(v.length>last.length){D?.spark(1);const p=v.slice(0,pad.selectionEnd);if(/\s$/.test(p)&&!/\s\s$/.test(p)){const w=p.trimEnd().match(/\S+$/);if(w){word(w[0]);D?.spark(5)}}}last=v;glow(true);count();later()});
document.addEventListener('selectionchange',()=>{if(document.activeElement===pad)glow()});pad.addEventListener('scroll',()=>glow());
$('title').oninput=later;$('title').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();pad.focus()}};$('kind').onchange=save;
const MARK=/^(#{1,3} |- |\[[ xX]?\] |> )/;
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const v=pad.value,a=v.lastIndexOf('\n',pad.selectionStart-1)+1,z=pad.selectionEnd;let e=v.indexOf('\n',z);if(e<0)e=v.length;const m=b.dataset.m,ls=v.slice(a,e).split('\n'),off=ls.every(l=>l.startsWith(m)),t=ls.map(l=>(off?'':m)+l.replace(MARK,'')).join('\n');pad.focus();pad.setSelectionRange(a,e);if(t?!document.execCommand('insertText',false,t):!document.execCommand('delete'))pad.setRangeText(t,a,e,'end');const p=ls.length>1?a+t.length:Math.max(a,z+t.length-(e-a));pad.setSelectionRange(p,p);last=pad.value;glow();save()});
pad.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing||e.shiftKey)return;const s=pad.selectionStart,a=pad.value.lastIndexOf('\n',s-1)+1,l=pad.value.slice(a,s),m=l.match(/^(- |\[[ xX]?\] )/);if(!m||s!==pad.selectionEnd)return;e.preventDefault();if(l===m[0]){pad.setSelectionRange(a,s);document.execCommand('delete')}else document.execCommand('insertText',false,'\n'+(m[0]==='- '?m[0]:'[ ] '))});

function open(e){if(busy||mode!=='home')return;mode='write';drawer(false);
cur=e?{...e,title:e.title||'',kind:kindOf(e)}:{id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),text:'',title:'',kind:'journal',created:Date.now(),updated:0,no:Math.max(0,...all().map(x=>x.no||0))+1,fresh:true};
pad.value=last=cur.text;$('title').value=cur.title;$('kind').value=cur.kind;$('when').textContent=new Date(cur.created).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'});$('done').textContent=cur.fresh?'Set it afloat':'Done';
const p=$('page');p.classList.remove('gone');p.inert=false;p.classList.add('on');$('home').classList.add('off');$('home').inert=true;D?.write(true);pad.focus({preventScroll:true});pad.setSelectionRange(last.length,last.length);pad.scrollTop=last?pad.scrollHeight:0;glow();count();chord(0,3,5)}
async function close(drop){if(busy||mode!=='write')return;busy=true;const c=cur;if(!drop)save();const blank=!c.text.trim()&&!c.title;if(blank&&!drop&&c.updated)store(c.id,{deleted:true,updated:Date.now()});cur=null;clearTimeout(timer);
const p=$('page'),sail=c.fresh&&!blank&&!drop;pad.blur();p.inert=true;if(sail)p.classList.add('gone');p.classList.remove('on');mode='home';
if(sail){chord(0,2,4,5,7);await new Promise(r=>setTimeout(r,650));await(D?.launch(c.id));toast(`“${Pdf.nameOf(c)}” is afloat`)}else D?.write(false);
$('home').classList.remove('off');$('home').inert=false;busy=false;show();$('new').focus({preventScroll:true})}
$('done').onclick=()=>close();$('new').onclick=()=>open();
$('del').onclick=()=>{const c=cur;save();const has=c.text||c.title;if(has){gone={...c};store(c.id,{deleted:true,updated:Date.now()})}close(true);if(has)toast('Page deleted',true)};
let tt=0;function toast(t,undo){const o=$('toast');o.firstElementChild.textContent=t.length>46?t.slice(0,44)+'…':t;$('undo').hidden=!undo;o.hidden=false;clearTimeout(tt);tt=setTimeout(()=>o.hidden=true,undo?9000:4000)}
$('undo').onclick=()=>{store(gone.id,rec({...gone,updated:Date.now()}));$('toast').hidden=true};

/* the list, which also lights and dims lanterns in the scene */
const picked=()=>{const q=$('q').value.trim().toLowerCase(),k=$('kinds').value;return all().filter(e=>(!k||kindOf(e)===k)&&(!q||((e.title||'')+' '+e.text+' '+day(e.created)).toLowerCase().includes(q)))};
function cards(){const a=all(),f=picked(),c=$('cards');c.textContent='';D?.filter(f.length<a.length?new Set(f.map(e=>e.id)):null);$('allpdf').disabled=!f.length;$('allpdf').textContent=f.length<a.length?'Download these':'Download all';
if(!f.length){const p=document.createElement('p');p.id='none';p.textContent=a.length?'No page matches that.':'The sea is empty. Your first page will float here.';c.append(p);return}
for(const e of f){const b=document.createElement('button'),i=document.createElement('i'),t=document.createElement('b'),s=document.createElement('span');i.style.setProperty('--c',{journal:'#ffb347',notes:'#4fe3c1',essay:'#ff6f86',letter:'#b79bff'}[kindOf(e)]);t.textContent=Pdf.nameOf(e);s.textContent=`${Pdf.KINDS[kindOf(e)]}, ${day(e.created)}`;b.append(i,t,s);b.onclick=()=>open(e);const n=()=>{const x=all().reverse().findIndex(p=>p.id===e.id);D?.face(x)};b.onfocus=n;b.onmouseenter=n;c.append(b)}}
function drawer(on){$('all').classList.toggle('on',on);$('all').inert=!on;if(on){$('q').value='';$('kinds').value='';cards();$('q').focus({preventScroll:true})}else D?.filter(null)}
$('arch').onclick=()=>drawer(true);$('shut').onclick=()=>{drawer(false);$('arch').focus()};$('q').oninput=$('kinds').onchange=cards;
addEventListener('keydown',e=>{if(e.key!=='Escape'||$('pdf').open)return;if(mode==='write'){e.preventDefault();close()}else if($('all').classList.contains('on'))drawer(false)});

/* the scene answers back */
D?.onAct(a=>{if(mode!=='home'||busy)return;if(a.type==='page'){const e=all().find(x=>x.id===a.id);if(e)open(e)}else if(a.type==='write')open();else if(!wake());else if(a.type==='boat'){tone(146.8,.9,.12,0,'triangle');tone(110,1,.12,0,'triangle')}else if(a.type==='sea'){tone(hz(Math.floor(Math.random()*6)),1.6,.06)}else{tone(1318,1.4,.03);tone(1760,1.6,.025,.12)}});
D?.onHover(h=>{const t=$('tip');t.hidden=!h||mode!=='home';if(!h)return;const e=h.type==='page'&&all().find(x=>x.id===h.id);t.children[0].textContent=e?Pdf.nameOf(e):h.type==='boat'?'Sound the horn':'Write a page';t.children[1].textContent=e?day(e.created):'';t.style.left=Math.min(innerWidth-140,Math.max(140,h.x))+'px';t.style.top=Math.max(90,h.y)+'px'});

/* PDF */
$('topdf').onclick=()=>{save();if(!cur.text.trim()){$('count').textContent='Write something first, then download it.';pad.focus();return}Pdf.open([{...cur}],false,t=>{$('title').value=t;save()})};
$('allpdf').onclick=()=>Pdf.open(picked().sort((a,b)=>a.created-b.created),true);$('pshut').onclick=()=>$('pdf').close();
addEventListener('resize',()=>{fit();if(mode==='write')glow()});window.visualViewport?.addEventListener('resize',()=>{fit();if(mode==='write')glow()});addEventListener('pagehide',save);

/* a new version of the page reopens what you were writing */
const start=d=>{show();connect();if(d?.id){open({id:d.id,text:d.text,created:d.created,no:d.no,title:d.title||'',kind:d.kind,updated:0,fresh:d.fresh});cur.text=null;save()}};
window.claude?.hot?.snapshot(()=>mode==='write'&&cur?{id:cur.id,text:pad.value,created:cur.created,no:cur.no,title:$('title').value,kind:$('kind').value,fresh:cur.fresh}:{});
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
}
