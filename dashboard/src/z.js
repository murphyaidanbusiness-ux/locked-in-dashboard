// ---------- saved to your private space, same on every device ----------
let col=null,live=false,state='',sending=new Set();const seen=new Map();
const say=t=>{state=t;$('sync').textContent=sample?'':t},docId=k=>k==='profile'||k==='learn'?k:'d'+k;
const bodyOf=k=>JSON.parse(JSON.stringify(k==='profile'?{habits:real.habits,goals:real.goals,wgoal:real.wgoal||null,inc:real.inc||null,top:real.top||null,supps:real.supps||null,pgoal:real.pgoal||null,cgoal:real.cgoal||null,meals:real.meals||null,me:real.me||null}:k==='learn'?real.learn:real.days[k]));
const some=d=>d&&(d.done?.length||d.plan?.length||d.min||d.locked||d.sup?.length||d.water||d.mood||d.food?.length||d.lifts?.length||d.cardio?.length||d.med?.length||d.cash?.length||d.les?.length||d.brain||Object.keys(d.v||{}).length);
const uni=(a=[],b=[])=>[...a.filter(x=>!b.some(y=>(y.id??y)===(x.id??x))),...b];
const merge=(r,l)=>({...r,...l,done:uni(r.done,l.done),plan:uni(r.plan,l.plan),food:uni(r.food,l.food),sup:uni(r.sup,l.sup),lifts:uni(r.lifts,l.lifts),cardio:uni(r.cardio,l.cardio),med:uni(r.med,l.med),cash:uni(r.cash,l.cash),les:uni(r.les,l.les),brain:r.brain||l.brain||null,v:{...r.v,...l.v},min:Math.max(r.min||0,l.min||0),water:Math.max(r.water||0,l.water||0),mood:l.mood||r.mood||null,locked:!!(r.locked||l.locked)});
const shape=d=>({done:[],plan:[],min:0,locked:false,...d});
let pt=0;function push(ms=500){if(!live)return;clearTimeout(pt);pt=setTimeout(()=>{for(const k of Object.keys(dirty))send(k)},ms)}
async function send(k){if(sending.has(k)||!live)return;sending.add(k);const n=dirty[k];say('Saving…');
 try{await col.doc(docId(k)).set(bodyOf(k));if(dirty[k]===n)delete dirty[k];store();sending.delete(k);if(dirty[k])push(0);else if(!Object.keys(dirty).length)say('Saved to your Claude account')}
 catch(e){sending.delete(k);const c=e?.code;if(c==='quota_exceeded'||c==='invalid_argument'){say('Couldn’t save online. It’s kept on this device.')}else if(c==='revoked'||c==='not_granted'){live=false;say('Saved on this device only')}else{say('Not saved online yet. Kept on this device, will retry.');push(15000)}}}
function first(docs){const R=new Map(docs.map(d=>[d.id,d.data()])),P=R.get('profile'),ids={},mineWins=real.me&&P&&!P.me&&blankP(P); // answered here before the connection came, and nothing was set up elsewhere
 if(mineWins)dirty.profile=(dirty.profile||0)+1;
 if(P&&!real.synced&&!mineWins){for(const h of real.habits){const q=P.habits?.find(x=>x.n===h.n);if(q)ids[h.id]=q.id}
  const g=JSON.parse(JSON.stringify(P.goals||real.goals));real.goals.forEach((x,i)=>{if(x.n&&g[i]&&!g[i].n){g[i]=x;dirty.profile=1}});real.habits=JSON.parse(JSON.stringify(P.habits||real.habits));real.goals=g;real.wgoal=P.wgoal||real.wgoal;real.inc=P.inc||real.inc;real.top=P.top||real.top;real.supps=P.supps||real.supps;real.pgoal=P.pgoal||real.pgoal;real.cgoal=P.cgoal||real.cgoal;real.meals=P.meals||real.meals;real.me=P.me||real.me}
 else if(!P)dirty.profile=(dirty.profile||0)+1;
 for(const k in real.days)if(some(real.days[k])&&(dirty[k]||!real.synced)){const l=real.days[k];l.done=l.done.map(x=>ids[x]||x);const r=R.get('d'+k);real.days[k]=r?merge(shape(r),l):l;dirty[k]=(dirty[k]||0)+1}
 if(R.get('learn')||real.learn){const a=JSON.parse(JSON.stringify(R.get('learn')||{got:{},made:[]})),b=real.learn||{got:{},made:[]};if(!R.get('learn')||dirty.learn||!real.synced){for(const id in b.got||{}){const x=a.got?.[id],y=b.got[id];if(!x||y.n>x.n||y.due>x.due)(a.got||(a.got={}))[id]=y}a.made=uni(a.made,b.made);for(const g in b.best||{})if(!(a.best?.[g]>=b.best[g]))(a.best||(a.best={}))[g]=b.best[g];if(Object.keys(b.got||{}).length||b.made?.length||b.best)dirty.learn=(dirty.learn||0)+1}real.learn=a}
 real.synced=true;live=true}
function take2(snap){if(snap.metadata.fromCache)return;if(!live)first(snap.docs);let ch=false;const ids=new Set();
 for(const d of snap.docs){const k=d.id==='profile'||d.id==='learn'?d.id:d.id.slice(1);ids.add(k);if(seen.get(k)===d||dirty[k]||sending.has(k)||d.metadata.hasPendingWrites)continue;seen.set(k,d);const b=JSON.parse(JSON.stringify(d.data()));
  if(k==='profile'){real.habits=b.habits||real.habits;real.goals=b.goals||real.goals;real.wgoal=b.wgoal;real.inc=b.inc;real.top=b.top;real.supps=b.supps||null;real.pgoal=b.pgoal;real.cgoal=b.cgoal;real.meals=b.meals||null;real.me=b.me||null}else if(k==='learn')real.learn={got:{},made:[],...b};else if(/^\d{4}-\d\d-\d\d$/.test(k))real.days[k]=shape(b);ch=true}
 store();meIn();if(ivOn()&&!iv.redo&&!isNew())ivClose();ivMaybe();if(ch&&!sample){if(!$('glist').contains(document.activeElement))goals();draw()}
 if(Object.keys(dirty).length)push(0);else say('Saved to your Claude account')}
const start=(async()=>{const c=window.claude;c?.use?.('desktop').then(async d=>{if(!d)return;if(d.app?.dock){const v=document.createElement('canvas');v.width=v.height=256;const g=v.getContext('2d'),G=g.createLinearGradient(0,0,0,256);G.addColorStop(0,'#5a2440');G.addColorStop(.6,'#d9663c');G.addColorStop(1,'#1a0d18');g.fillStyle=G;g.fillRect(0,0,256,256);g.fillStyle='#ffd08a';g.beginPath();g.arc(128,150,62,0,7);g.fill();g.fillStyle='#1a0d18';g.fillRect(0,168,256,88);d.app.dock.setIcon(v.toDataURL('image/png')).catch(()=>{});return}
 const B=$('inst'),paint=s=>{if(s==='cancelled'||s==='opened')return;const o=s==='installed'&&d.install.open;B.hidden=!(o||s==='available');B.textContent=o?'Open the app':'Install as an app';B.onclick=()=>d.install[o?'open':'request']().then(paint,()=>{B.hidden=true})};paint(await d.install.state())}).catch(()=>{});
 c?.use?.('dictation').then(d=>{if(!d)return;const M=$('mic');let on=false,base='';M.hidden=false;const add=t=>(base+' '+t).trim();
 M.onclick=()=>{if(on)return d.stop();base=$('said').value;d.start().catch(e=>{if(e?.code==='not_granted')M.hidden=true})};d.onPartial(({text})=>$('said').value=add(text));d.onFinal(({text})=>{base=add(text);$('said').value=base});d.onState(({state})=>{on=state!=='idle';M.classList.toggle('on',on);M.setAttribute('aria-label',on?'Stop listening':'Talk instead')})}).catch(()=>{});
 calStart(c);
 if(!c?.use){ivMaybe();return say('Saved on this device only')};say('Connecting…');
 c.use('sample').then(async s=>{if(!s)return;ai=s;aiImg=!!(await s.limits().catch(()=>null))?.images;$('photo').hidden=!aiImg}).catch(()=>{});
 try{const[db,u]=await Promise.all([c.use('db'),c.use('user')]),id=u&&await u.id();if(!db||!id){ivMaybe();return say('Saved on this device only')};
  brStart(c,db,id);col=db.collection('data/users/'+id);const t=setTimeout(()=>say('Can’t reach your saved data yet. Kept on this device.'),10000);
  col.onSnapshot(s=>{if(!s.metadata.fromCache)clearTimeout(t);take2(s)},()=>{clearTimeout(t);live=false;ivMaybe();say('Lost the connection. Saved on this device; reload to sync.')})}
 catch{ivMaybe();say('Saved on this device only')}});
// a slow account never means the generic page: ask now, and take2 steps aside if they turn out to be set up
$('art').src=SC[scn].f;theme();goals();if(isNew()){document.documentElement.classList.add('ivwait');setTimeout(ivMaybe,5000)}meIn();addEventListener('resize',lay);idb('readonly',s=>s.get('img')).then(m=>m&&bg(m)).catch(()=>{});
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('set').open){$('set').open=false;$('set').firstElementChild.focus()}});$('set').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('set').contains(e.relatedTarget))$('set').open=false});addEventListener('scroll',()=>document.body.classList.toggle('scrolled',scrollY>40),{passive:true});
// keep the keyboard where it was when a card redraws itself
$('mindv').addEventListener('click',()=>setTimeout(()=>{if(view==='mind'&&document.activeElement===document.body){const h=$('lesson').querySelector('h3,h2');h.tabIndex=-1;h.focus({preventScroll:true})}}));
const ro=new ResizeObserver(()=>lay());ro.observe($('page'));
start();
