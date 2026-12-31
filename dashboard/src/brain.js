// ---------- brain ----------
// Your own pages, in their own private list (data/users/<id>/lists/brain), apart from the day documents. Never put in a prompt.
// A page is {k:'p',g:group,n:title,b:text,l:[linked ids],ph:[photo ids],made,at}. A renamed or added group is {k:'g',n,c}.
const BRK=KEY+'brain',BRG=[['people','People','#ff8570'],['business','Business','#ffc857'],['goals','Goals','#7ddc7a'],['close','Close to me','#ff86bd'],['health','Health','#3fd6c6'],['voice','Voice','#b08cff'],['decisions','Decisions','#5fa8ff'],['claude','Claude’s files','#cdd6e4']],BRX=['#c9e265','#ffa765','#7fe3ff','#e2a8ff'];
const brHash=s=>{let a=5381,b=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=a*33^c;b=b*31^c}return(a>>>0).toString(36)+(b>>>0).toString(36)},brSig=p=>p?brHash(JSON.stringify([p.k,p.g,p.n,p.b,p.l,p.ph,p.c])):'';
const brStrs=(x,n)=>Array.isArray(x)?[...new Set(x.filter(v=>typeof v==='string'&&/^[\w-]{1,64}$/.test(v)))].slice(0,n):[];
// a page can be written by a chat too, so nothing is trusted to have the right shape
function brClean(o){if(!o||typeof o!=='object')return null;const n=typeof o.n==='string'?o.n.slice(0,120):'',at=Number(o.at)||0;if(o.k==='g')return{k:'g',n,c:/^#[0-9a-f]{6}$/i.test(o.c)?o.c:BRX[0],at};if(o.k!=='p')return null;return{k:'p',g:typeof o.g==='string'?o.g.slice(0,64):'',n,b:typeof o.b==='string'?o.b.slice(0,50000):'',l:brStrs(o.l,60),ph:brStrs(o.ph,40),made:Number(o.made)||at,at}}
const brRead=j=>{let q;try{q=JSON.parse(j)}catch{}const r={p:{},d:{},b:{}};for(const id in q?.p||{}){const c=brClean(q.p[id]);if(c)r.p[id]=c}if(q){r.d=q.d||{};r.b=q.b||{}}return r};
let brl=brRead((()=>{try{return localStorage.getItem(BRK)}catch{}})()),brCol=null,brLive=false,brPics=null,brGuide='',brMsg='',brOff=false,brT=0,brUn=null,brs={v:'home'},brWas=null,brNew=null,brQ='',brFull=false;
const brSending=new Set(),brSent=new Set(),brOwn={};
const BR=()=>sample?sample.br||(sample.br=brSample()):brl;
const brStore=()=>{try{localStorage.setItem(BRK,JSON.stringify(brl));brOff=false}catch{brOff=true}};
addEventListener('storage',e=>{if(e.key!==BRK||!e.newValue)return;brl=brRead(e.newValue);if(!sample)brRefresh()});
function brSave(id){if(sample)return;brl.d[id]=(brl.d[id]||0)+1;brStore();brPush()}
function brPush(ms=700){if(!brLive)return;clearTimeout(brT);brT=setTimeout(()=>{for(const id of Object.keys(brl.d))brSend(id)},ms)}
addEventListener('online',()=>{if(Object.keys(brl.d).length)brPush(0)});
async function brSend(id){if(!brLive||brSending.has(id))return;brSending.add(id);const n=brl.d[id],p=brl.p[id],s=brSig(p);let wait=0;if(p)brSent.add(s);brOwn[id]=Date.now();
 try{if(p)await brCol.doc(id).set(JSON.parse(JSON.stringify(p)));else await brCol.doc(id).delete();brOwn[id]=Date.now();if(p)brl.b[id]=s;else delete brl.b[id];if(brl.d[id]===n)delete brl.d[id];brStore();brFull=false}
 catch(e){const c=e?.code;if(c==='quota_exceeded'||c==='invalid_argument')brFull=true;else if(c==='revoked'||c==='not_granted')brLive=false;else wait=15000}
 brSending.delete(id);brState();if(brl.d[id]&&!brFull)brPush(wait||0)}
function brTake(s){if(s.metadata?.fromCache)return;const seen=new Set(),L=brl;let ch=false;
 for(const d of s.docs){const r=brClean(d.data()),id=d.id;if(!r||!/^[\w-]{1,64}$/.test(id))continue;seen.add(id);const sg=brSig(r),me=brSig(L.p[id]);
  if(sg===me){if(!L.d[id])L.b[id]=sg;continue}if(brSent.has(sg)||brSending.has(id))continue;
  if(L.d[id]){if(L.b[id]===sg)continue;
   if(!L.p[id]){delete L.d[id]} // deleted here, but changed somewhere else since: keep it
   else{if(r.k==='p'){const c='p'+uid();L.p[c]={...r,n:(brName(r).slice(0,100)+' (other copy)')};L.d[c]=1}L.b[id]=sg;ch=true;continue}}
  L.p[id]=r;L.b[id]=sg;ch=true}
 for(const id in L.p)if(!seen.has(id)&&L.b[id]&&!L.d[id]&&!brSending.has(id)&&!(Date.now()-brOwn[id]<1e4)){delete L.p[id];delete L.b[id];ch=true}
 brLive=true;if(ch){brStore();if(!sample)brRefresh()}else brStore();if(Object.keys(L.d).length)brPush(0);brState()}
function brStart(c,db,id){brCol=db.collection('data/users/'+id+'/lists/brain');brCol.onSnapshot(brTake,()=>{brLive=false;brState()});c.use('assets').then(a=>{brPics=a;if(view==='brain'&&brs.v==='edit')$('brph').hidden=!a||!!sample}).catch(()=>{});
 try{db.doc?.('guide/claude').get().then(d=>{const g=d.exists&&d.data();if(!g)return;const f=(o,h)=>Object.entries(o).map(([k,v])=>v&&typeof v==='object'?`${h} ${cap(k)}\n${f(v,h+'#')}`:h.length>2?`- **${k}**: ${v}`:`${h} ${cap(k)}\n${v}`).join('\n\n');brGuide=f(g,'##');if(view==='brain'&&!sample)brRefresh()}).catch(()=>{})}catch{}}
// ---------- what's in it ----------
const brName=p=>p.n.trim()||p.b.trim().split('\n')[0].replace(/^#+ /,'').slice(0,60)||'Untitled';
function brGroups(){const P=BR().p,o=BRG.map(([id,n,c])=>({id,n:P['g-'+id]?.n.trim()||n,c,own:0}));for(const id of Object.keys(P).sort())if(P[id].k==='g'&&!BRG.some(g=>'g-'+g[0]===id))o.splice(-1,0,{id,n:P[id].n.trim()||'Untitled',c:P[id].c,own:1});
 if(Object.values(P).some(p=>p.k==='p'&&!o.some(g=>g.id===p.g&&g.id!=='claude')))o.splice(-1,0,{id:'loose',n:'Loose pages',c:'#aab2bf',own:0});return o}
const brFiles=()=>[...BRF,...(brGuide&&!sample?[['c-guide','How chats log for you',brGuide]]:[])].map(([id,n,b])=>({id,k:'p',g:'claude',n,b,l:[],ph:[],ro:1}));
function brPages(){const G=new Set(brGroups().map(g=>g.id)),P=BR().p;return[...Object.keys(P).filter(id=>P[id].k==='p').map(id=>({...P[id],id,g:G.has(P[id].g)&&P[id].g!=='claude'?P[id].g:'loose'})).sort((a,b)=>a.made-b.made||(a.id<b.id?-1:1)),...brFiles()]}
const brGet=id=>brPages().find(p=>p.id===id),brLinks=(p,A=brPages())=>A.filter(q=>q.id!==p.id&&(p.l.includes(q.id)||q.l.includes(p.id)));
function brSample(){const t=+today(),P={},a=(id,g,n,b,l=[])=>P[id]={k:'p',g,n,b,l,ph:[],made:t-(30-Object.keys(P).length)*864e5,at:t-864e5};
 a('s1','people','A good friend','How we met, their birthday, what they’re into right now.');a('s2','people','Business partner','What they’re best at, and how we split the work.',['s4']);a('s3','people','Family','Birthdays, and the things I don’t want to forget.');
 a('s4','business','What we sell','The offer in one sentence.\n\n- Who it’s for\n- What it costs\n- Why they say yes');a('s5','business','Lessons learned','The ones that cost something.');a('s6','business','Dream clients','Who I’d love to work with, and why.');
 a('s7','goals','This year','The three things that would make it a good year.',['s8']);a('s8','goals','Why I’m doing this','My reason, in my own words.');
 a('s9','close','Letter to myself','This is where your own words go. Write as much or as little as you want.\n\nAdd a photo, or something someone told you that you never want to lose.',['s8','s3']);a('s10','close','Good days','Days worth keeping.');a('s11','close','Quotes','Lines that stuck.');
 a('s12','health','Training split','Push, pull, legs.');a('s13','health','Sleep','What helps, what doesn’t.');a('s14','voice','How I write','Short. Plain. No hype.');a('s15','voice','Words I avoid','The ones that don’t sound like me.');a('s16','decisions','Big calls','What I decided, and why.',['s7']);a('s17','decisions','Changed my mind','What I used to think.');return{p:P,d:{},b:{}}}
// a few marks only, on text that is already escaped
function brText(b){const inl=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)|\[([^\]]+)\]\([^)]*\)|(https:\/\/[^\s<)]+[^\s<).,;:!?])/g,(m,t,u,p,w)=>p||`<a href="${u||w}" target="_blank" rel="noopener">${t||w}</a>`);let o='',li=false;
 for(const x of b.replace(/\r/g,'').split('\n')){const m=/^\s*(?:[-*]|\d+\.) +(.*)$/.exec(x);if(!m&&li){o+='</ul>';li=false}if(m){if(!li){o+='<ul>';li=true}o+=`<li>${inl(m[1])}</li>`}else if(/^\s*\|?[\s:|-]*-{3}[\s:|-]*$/.test(x)||!x.trim())continue;else if(/^#{1,6} /.test(x))o+=`<h4>${inl(x.replace(/^#+ /,''))}</h4>`;else if(/^\|.*\|\s*$/.test(x))o+=`<p>${x.trim().slice(1,-1).split('|').map(s=>inl(s.trim())).filter(Boolean).join('<br>')}</p>`;else o+=`<p>${inl(x)}</p>`}
 return o+(li?'</ul>':'')}
// ---------- the panel ----------
const brDot=c=>`<i class="brd" style="--c:${c}"></i>`,brDay=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const brRow=(p,G,sub)=>`<li><button class="brr" data-bp="${esc(p.id)}">${brDot(G.find(g=>g.id===p.g).c)}<span><b>${esc(brName(p))}</b>${sub?`<small>${esc(sub)}</small>`:''}</span></button></li>`;
const brSub=p=>p.n.trim()?p.b.replace(/[#*`|]/g,'').replace(/\s+/g,' ').trim().slice(0,90):'';
function brFind(q){const w=q.toLowerCase().split(/\s+/).filter(Boolean);return brPages().filter(p=>{const t=(p.n+' '+p.b).toLowerCase();return w.every(x=>t.includes(x))}).sort((a,b)=>b.n.toLowerCase().includes(w[0])-a.n.toLowerCase().includes(w[0]))}
function brPanel(){const e=$('brp'),G=brGroups(),A=brPages(),g=G.find(x=>x.id===brs.g);let h='';
 if(brs.v==='find'){const L=brFind(brQ);h=`<h3>${L.length||'No'} ${L.length===1?'page':'pages'}</h3><ul class="brl">${L.slice(0,60).map(p=>brRow(p,G,brSub(p))).join('')}</ul>${L.length?'':'<p class="sm">Nothing has those words in it.</p>'}`}
 else if(brs.v==='group'&&g){const L=A.filter(p=>p.g===g.id);h=`<button class="brb" data-bh>‹ Everything</button><h3>${brDot(g.c)}${esc(g.n)}</h3>${g.id==='claude'?'<p class="sm">Copies of what Claude works from. Read only here. Ask Claude to change them.</p>':''}<ul class="brl">${L.map(p=>brRow(p,G,g.id==='claude'?'':brSub(p))).join('')}</ul>${L.length?'':'<p class="sm">Nothing here yet.</p>'}${g.id==='claude'?'':`<div class="brf">${g.id==='loose'?'':`<button class="solid" data-ba>Add a page</button><button data-bn>Rename</button>`}${g.own&&!L.length?'<button data-bx>Remove group</button>':''}</div>`}`}
 else if(brs.v==='name'&&g)h=`<h3>${brDot(g.c)}Rename</h3><form id="brn" class="add"><input id="brni" maxlength="40" autocomplete="off" aria-label="Group name" value="${esc(g.n)}"><button class="solid">Save</button></form>`;
 else if(brs.v==='page'&&brGet(brs.id)){const p=brGet(brs.id),q=G.find(x=>x.id===p.g),L=brLinks(p,A);h=`<button class="brb" data-bg="${esc(q.id)}">‹ ${esc(q.n)}</button><h3>${esc(brName(p))}</h3><p class="sm">${p.ro?'Read only':p.at?'Changed '+brDay(p.at):''}</p>${brShots(p)}<div class="brt">${brText(p.n.trim()?p.b:p.b.trim().split('\n').slice(1).join('\n'))||(p.ph.length?'':'<p class="sm">Nothing written yet.</p>')}</div>${L.length?`<p class="sm">Linked to</p><div class="brc">${L.map(x=>`<button data-bp="${esc(x.id)}">${brDot(G.find(y=>y.id===x.g).c)}${esc(brName(x))}</button>`).join('')}</div>`:''}${p.ro?'':'<div class="brf"><button class="solid" data-be>Edit</button><button data-bl>Link to</button></div>'}`}
 else if(brs.v==='link'&&brGet(brs.id)){const p=brGet(brs.id);h=`<h3>Link “${esc(brName(p))}” to</h3><div class="add"><input id="brlq" autocomplete="off" aria-label="Find a page to link" placeholder="Find a page"></div><ul class="brl" id="brll"></ul><div class="brf"><button class="solid" data-bp="${esc(p.id)}">Done</button></div>`}
 else if(brs.v==='edit'&&brCur()){const p=brCur();h=`<label class="sm" for="brti">Title</label><input id="brti" class="bri" maxlength="120" autocomplete="off" value="${esc(p.n)}"><label class="sm" for="brgi">Group</label><select id="brgi" class="bri">${G.filter(x=>x.id!=='claude'&&(x.id!=='loose'||!G.some(y=>y.id===p.g&&y.id!=='loose'))).map(x=>`<option value="${esc(x.id)}"${x.id===p.g?' selected':''}>${esc(x.n)}</option>`).join('')}</select><label class="sm" for="brbi">Words</label><textarea id="brbi" class="bri" maxlength="50000">${esc(p.b)}</textarea><div id="brsh">${brShots(p,1)}</div><div class="brf"><button class="solid" data-bd>Done</button><button id="brph" data-bi ${brPics&&!sample?'':'hidden'}>Add a photo</button><button data-bz>Delete</button></div>`}
 else{brs={v:'home'};h=`<h3>Everything</h3><p class="sm">Spin the galaxy, zoom in, or pick a group. A line means two pages are linked.</p><ul class="brl">${G.map(x=>{const n=A.filter(p=>p.g===x.id).length;return`<li><button class="brr" data-bg="${esc(x.id)}">${brDot(x.c)}<span><b>${esc(x.n)}</b></span><small>${n||''}</small></button></li>`}).join('')}</ul><form id="brg" class="add"><input id="brgn" maxlength="40" autocomplete="off" aria-label="New group" placeholder="New group"><button>Add</button></form>`}
 e.innerHTML=h;if(brs.v==='link')brPick('');brState();brBuild()}
const brShots=(p,x)=>p.ph.length?`<div class="brs">${p.ph.map((i,n)=>`<figure><img src="/_blob/${esc(i)}" alt="Photo ${n+1}" loading="lazy">${x?`<button data-by="${esc(i)}" aria-label="Remove photo ${n+1}">✕</button>`:''}</figure>`).join('')}</div>`:'';
$('brp').addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.parentNode.classList.add('gone')},true);
function brPick(q){const p=brGet(brs.id),G=brGroups();if(!p)return;$('brll').innerHTML=(q.trim()?brFind(q):brPages()).filter(x=>x.id!==p.id).slice(0,80).map(x=>`<li><button class="brr" data-bk="${esc(x.id)}" aria-pressed="${p.l.includes(x.id)||x.l.includes(p.id)}">${brDot(G.find(y=>y.id===x.g).c)}<span><b>${esc(brName(x))}</b></span></button></li>`).join('')||'<li class="sm">No page like that.</li>'}
function brState(){const e=$('brst');if(!e)return;const w=sample?'':brOff&&!brLive?'This browser isn’t saving, so new words will be gone when you reload.':brFull?'Couldn’t save online. It’s kept on this device.':brLive?Object.keys(brl.d).length?'Saving…':'Saved to your private space':'Saved on this device only';$('brsv').textContent=w;e.hidden=!brMsg;$('brsm').textContent=brMsg;$('brun').hidden=!brUn}
// something else changed the pages: redraw, but never under your cursor
function brRefresh(){if(view!=='brain')return;if(brs.v==='edit'){const p=brCur();if(p){for(const[i,k]of[['brti','n'],['brbi','b'],['brgi','g']])if($(i)&&$(i).value!==p[k])$(i).value=p[k];$('brsh').innerHTML=brShots(p,1);return brBuild()}}if($('brp').contains(document.activeElement)&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))return brBuild();brPanel()}
const brCur=()=>brNew?.id===brs.id?brNew.p:BR().p[brs.id];
const brEmpty=p=>!p.n.trim()&&!p.b.trim()&&!p.ph.length;
// leaving the editor: an untouched new page leaves nothing behind
function brLeave(){if(brs.v==='edit'){const p=BR().p[brs.id];if(p&&brEmpty(p)){delete BR().p[brs.id];brSave(brs.id)}}brNew=null}
function brGo(s,o={}){brLeave();if(!o.keep)brSay('');brs=s;if(s.v!=='find'&&brQ){brQ='';$('brq').value=''}brPanel();$('bread').scrollTop=0;if(o.focus!==0){const f=$('brp').querySelector(s.v==='edit'?'#brti':s.v==='link'?'#brlq':s.v==='name'?'#brni':'h3');if(f){if(f.tagName==='H3')f.tabIndex=-1;f.focus({preventScroll:true})}}if(['page','edit','link'].includes(s.v)&&innerWidth<1240)$('bread').scrollIntoView({block:'start',behavior:calm.matches?'auto':'smooth'})}
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let brUT=0;function brSay(t,un,end){clearTimeout(brUT);const o=brUn;brUn=un?{un,end}:null;brMsg=t;o?.end?.();if(end)brUT=setTimeout(()=>{if(brUn?.end===end){brUn=null;brMsg='';end();brState()}},30000);brState()}
// a photo is only destroyed once Undo is gone and no page shows it
const brDrop=(ids,box)=>()=>{if(box!==brl||sample&&box!==brl)return;for(const i of ids)if(brPics&&!Object.values(brl.p).some(p=>p.ph?.includes(i)))brPics.delete(i).catch(()=>{})};
addEventListener('pagehide',()=>brUn?.end?.());
const brTouch=(id,f)=>{const p=BR().p[id];if(!p)return;f(p);p.at=Math.max(Date.now(),p.at+1);brSave(id)};
function brAdd(g){const id='p'+uid();brLeave();brSay('');brQ='';$('brq').value='';brs={v:'home'};const s={v:'edit',id};const t=+today();const p={k:'p',g:g&&g!=='claude'&&g!=='loose'?g:'close',n:'',b:'',l:[],ph:[],made:t,at:t};brs=s;brNew={id,p};brPanel();$('brti').focus({preventScroll:true});if(innerWidth<1240)$('bread').scrollIntoView({block:'start'})}
const brKeep=()=>{if(brNew?.id===brs.id){BR().p[brs.id]=brNew.p;brNew=null}};
$('brp').oninput=e=>{const i=e.target.id,v=e.target.value;if(i==='brlq')return brPick(v);const k={brti:'n',brbi:'b',brgi:'g'}[i];if(!k||!brCur())return;if(brNew&&k==='g'){brNew.p.g=v;return}const had=!!BR().p[brs.id];brKeep();brTouch(brs.id,p=>p[k]=v);if(k!=='b'||!had)brBuild();brState()};
$('brp').onsubmit=e=>{e.preventDefault();if(e.target.id==='brg'){const n=$('brgn').value.trim();if(!n)return;const c=brGroups().filter(g=>g.own).length,id='g'+uid();BR().p[id]={k:'g',n,c:BRX[c%BRX.length],at:Date.now()};brSave(id);brGo({v:'group',g:id})}
 else if(e.target.id==='brn'){const n=$('brni').value.trim(),g=brGroups().find(x=>x.id===brs.g);if(n&&g){const id=g.own?g.id:'g-'+g.id;BR().p[id]={k:'g',n,c:g.c,at:Date.now()};brSave(id)}brGo({v:'group',g:brs.g})}};
$('brp').onclick=e=>{const b=e.target.closest('button');if(!b||b.type==='submit'&&b.form)return;const s=b.dataset,id=brs.id;
 if('bh'in s)return brGo({v:'home'});if(s.bg)return brGo({v:'group',g:s.bg});if(s.bp)return brGo({v:'page',id:s.bp});if('ba'in s)return brAdd(brs.g);if('bn'in s)return brGo({v:'name',g:brs.g});if('be'in s)return brGo({v:'edit',id});if('bl'in s)return brGo({v:'link',id});
 if('bx'in s){const g=brs.g,o=BR().p[g],B=BR();delete B.p[g];brSave(g);brGo({v:'home'});return brSay(`Removed “${o.n}”.`,()=>{B.p[g]=o;if(B===BR())brSave(g);brGo({v:'group',g})})}
 if('bd'in s){const p=brCur();return brGo(!p||brEmpty(p)?{v:'group',g:p?.g||'close'}:{v:'page',id})}
 if(s.bk){const p=BR().p[id],q=BR().p[s.bk];if(!p)return;const on=p.l.includes(s.bk)||q?.l.includes(id);if(on){if(p.l.includes(s.bk))brTouch(id,p=>p.l=p.l.filter(x=>x!==s.bk));if(q?.l.includes(id))brTouch(s.bk,q=>q.l=q.l.filter(x=>x!==id))}else brTouch(id,p=>p.l.push(s.bk));b.setAttribute('aria-pressed',!on);return brBuild()}
 if('bz'in s){const B=BR(),o=B.p[id];brNew=null;const g=(o||{}).g||'close';if(!o)return brGo({v:'group',g});delete B.p[id];brSave(id);brs={v:'group',g:brGroups().some(x=>x.id===g)?g:'home'};brGo(brs);return brSay(`Deleted “${brName(o)}”.`,()=>{if(B!==BR())return;B.p[id]=o;brSave(id);brGo({v:'page',id})},brDrop(o.ph,B))}
 if(s.by){const B=BR();brTouch(id,p=>p.ph=p.ph.filter(x=>x!==s.by));$('brsh').innerHTML=brShots(brCur(),1);return brSay('Photo removed.',()=>{if(B!==BR()||!B.p[id])return;brTouch(id,p=>p.ph.push(s.by));brRefresh()},brDrop([s.by],B))}
 if('bi'in s)$('brfi').click()};
$('brun').onclick=()=>{const u=brUn;brUn=null;clearTimeout(brUT);brMsg='';u?.un();brState()};
$('brfi').onchange=async e=>{const L=[...e.target.files].slice(0,8),id=brs.id;e.target.value='';if(!L.length||!brPics||sample||!brCur())return;let ok=0,bad=0;brSay(L.length>1?`Adding ${L.length} photos…`:'Adding the photo…');
 for(const f of L)try{const m=await createImageBitmap(f),k=Math.min(1,2000/Math.max(m.width,m.height)),c=document.createElement('canvas');c.width=Math.round(m.width*k);c.height=Math.round(m.height*k);c.getContext('2d').drawImage(m,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86)),r=await brPics.upload(b);
  if(brNew?.id===id){brl.p[id]=brNew.p;brNew=null}if(!brl.p[id]){brPics.delete(r.id).catch(()=>{});continue}const p=brl.p[id];p.ph.push(r.id);p.at=Math.max(Date.now(),p.at+1);brl.d[id]=(brl.d[id]||0)+1;brStore();brPush();ok++}catch(x){bad=x?.code==='quota_or_state'?2:1}
 if(brs.id===id&&!sample&&brs.v==='edit'&&$('brsh'))$('brsh').innerHTML=brShots(brCur()||{ph:[]},1);else if(!sample)brRefresh();brBuild();brSay(bad===2?'There’s no room left for more photos.':bad?ok?'Some photos wouldn’t save. Try those again.':'That photo wouldn’t save. Try a JPG or PNG.':'')};
$('brq').oninput=e=>{brQ=e.target.value;if(brs.v!=='find')brLeave();brs=brQ.trim()?{v:'find'}:{v:'home'};brSay('');brPanel()};
$('brq').onkeydown=e=>{if(e.key==='Escape'&&brQ){e.stopPropagation();brQ=e.target.value='';brs={v:'home'};brPanel()}else if(e.key==='Enter'){const p=brQ.trim()&&brFind(brQ)[0];if(p)brGo({v:'page',id:p.id})}};
$('bradd').onclick=()=>brAdd(brs.g||brGet(brs.id)?.g);
function brShow(){if(view!=='brain'){if(brs.v==='edit'||brUn){brGo({v:'home'},{focus:0})}return}if(brWas!==sample){brWas=sample;brNew=null;brUn=null;brMsg='';brs={v:'home'};brQ='';$('brq').value='';brN.clear();brFo='';brAim();$('brp').innerHTML=''}
 if(!$('brp').children.length||brs.v==='home'&&!$('brp').contains(document.activeElement))brPanel();else brBuild();brKick()}
// ---------- the galaxy ----------
// Two canvases, one camera. #brsky (WebGL) is the sky: the spiral, its dust and thousands of stars. #brc (2D) is what you press:
// you at the core, each group a sun on an arm, its pages in orbit. A line is only ever a real link between two pages.
const brc=$('brc'),brx=brc.getContext('2d'),brN=new Map(),brHome={yaw:null,pitch:.74,roll:.2,up:.085,T:[0,0,0]},BRO={yaw:.35,pitch:1.4,roll:-.3,up:0,D:11,T:[0,0,0]},brTo={...brHome,D:5};
let brSkyT,brTick=0,brSlow=[],brE=[],brR=[],brDrag=null,brHov=null,brRaf=0,brLast=0,brVy=0,brFo='',brVis=true,brW=0,brH=0,brZ=1,brFit=0,brSuns=[],brSky=null,brPts=new Map(),brPin=0;
const TAU=6.28319,brClamp=(x,a,b)=>Math.max(a,Math.min(b,x)),brRnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},brRgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
// the spiral both canvases follow: where an arm is at a distance r from the core
const BRW=2.6,brArm=(r,n)=>.4+BRW*Math.log(r/.8)+n*Math.PI;
const brSp={};
// real skies are nearly colorless, so a group's color is only ever a hint: k of the way to a plain grey, or to a brighter w
const brDull=(c,k,w)=>{const h=brRgb(c),g=w??(h[0]*.3+h[1]*.59+h[2]*.11);return h.map(x=>Math.round(x+(g-x)*k))};
// one planet surface, soft uneven bands with mottling, worked out once and shared by every color
let brSurf;const brSkin=()=>{if(brSurf)return brSurf;const H=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)},N=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=(x-i)**2*(3-2*(x-i)),g=(y-j)**2*(3-2*(y-j));return(H(i,j)*(1-f)+H(i+1,j)*f)*(1-g)+(H(i,j+1)*(1-f)+H(i+1,j+1)*f)*g},F=(x,y)=>N(x,y)*.55+N(x*2.1,y*2.1)*.28+N(x*4.3,y*4.3)*.17;
 brSurf=new Float32Array(16384);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const u=(x-63.5)/62,v=(y-63.5)/62,q=u*u+v*v;if(q>1.05)continue;const w=u/(.35+Math.sqrt(Math.max(0,1-q)));brSurf[y*128+x]=.62+.72*F(w*1.5+F(w*3,v*4)*1.1,v*6+4)}return brSurf};
// a sun, its glow, and a planet lit from its sun's side in seven phases, drawn once per color
function brBall(c){if(brSp[c])return brSp[c];const h=brDull(c,.34),pale=brDull(c,.72,232),mk=(n,f)=>{const v=document.createElement('canvas');v.width=v.height=n;f(v.getContext('2d'));return v},m=(k,t)=>`rgba(${h.map(x=>Math.round(k>0?x+(255-x)*k:x*(1+k))).join()},${t??1})`;
 const S=brSkin(),ph=i=>mk(128,g=>{const d=g.createImageData(128,128),a=i/6*Math.PI,lx=Math.sin(a),lz=Math.cos(a);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const u=(x-63.5)/62,v=(y-63.5)/62,q=u*u+v*v;if(q>1.05)continue;const z=Math.sqrt(Math.max(0,1-q)),l=Math.pow(brClamp((u*lx+z*lz)*.78+.3,0,1),1.25),b=S[y*128+x],rim=Math.pow(1-z,3),sh=Math.pow(Math.max(0,u*lx*.75+z*Math.max(lz,.25)*.8-v*.3),16),o=(y*128+x)*4;
  for(let k=0;k<3;k++)d.data[o+k]=h[k]*(.13+1.02*l)*b+255*(.16*sh*l)+h[k]*rim*l*.45;d.data[o+3]=255*brClamp((1.01-Math.sqrt(q))*32,0,1)}g.putImageData(d,0,0)});
 return brSp[c]={ph:[...Array(7)].map((_,i)=>ph(i)),line:pale.join(),
  sun:mk(128,g=>{const q=g.createRadialGradient(64,64,0,64,64,62);q.addColorStop(0,'#fff');q.addColorStop(.3,m(.9));q.addColorStop(.52,m(.42,.92));q.addColorStop(.74,m(.12,.42));q.addColorStop(1,m(0,0));g.fillStyle=q;g.fillRect(0,0,128,128)}),
  glow:mk(128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,m(.6,.6));q.addColorStop(.16,m(.4,.2));q.addColorStop(.5,m(.25,.04));q.addColorStop(1,m(0,0));g.fillStyle=q;g.fillRect(0,0,128,128)}),
  flare:mk(256,g=>{g.translate(128,128);g.globalCompositeOperation='lighter';for(const[a,l]of[[0,126],[Math.PI/2,96]]){g.save();g.rotate(a);g.scale(1,.011);const q=g.createRadialGradient(0,0,0,0,0,l);q.addColorStop(0,m(.7,.9));q.addColorStop(.35,m(.2,.3));q.addColorStop(1,m(0,0));g.fillStyle=q;g.beginPath();g.arc(0,0,l,0,7);g.fill();g.restore()}})}}
// where the suns sit: along two arms, more room for a fuller group, never into each other
function brPlace(C){const n=C.length,P=[];for(const s of[0,1]){const I=C.map((_,i)=>i).filter(i=>i%2===s),w=I.map(i=>.75+.32*Math.sqrt(C[i])),sum=w.reduce((a,b)=>a+b,0)-(w[0]+w.at(-1))/2||1;let at=0;I.forEach((i,j)=>{if(j)at+=(w[j-1]+w[j])/2;const r=.84*Math.pow(2.5,I.length>1?at/sum:.4),a=brArm(r,s);P[i]={pos:[Math.cos(a)*r,.13*Math.sin(i*2.4+.6),Math.sin(a)*r],R:.17+.088*Math.sqrt(C[i])}})}
 let k=1.25;for(let i=0;i<n;i++)for(let j=0;j<i;j++)k=Math.min(k,Math.hypot(...P[i].pos.map((x,q)=>x-P[j].pos[q]))*.96/(P[i].R+P[j].R));for(const p of P)p.R=Math.min(.62,p.R*k);return P}
// pages share rings around their sun; 3 on the first, 5 on the next, and so on
function brOrbit(m,R){const rings=[];let left=m,k=0;while(left>0){const c=Math.min(left,3+2*k+(left-3-2*k===1?1:0));rings.push(c);left-=c;k++}const o=[];rings.forEach((c,q)=>{const r=R*(rings.length===1?.72:.46+.54*q/(rings.length-1));for(let j=0;j<c;j++)o.push({r,a:j/c*TAU+q*1.1,w:.075*Math.pow(R*.5/r,1.5)+.012})});return o}
function brBuild(){if(view!=='brain')return;const G=brGroups(),A=brPages(),keep=new Set(['you']),put=(id,o,from)=>{keep.add(id);const x=brN.get(id);brN.set(id,x?Object.assign(x,o):{...o,id,cur:[...(calm.matches&&o.pos?o.pos:from)],s:calm.matches?1:0})};
 const me=(getComputedStyle(document.body).getPropertyValue('--a1').trim().match(/^#[0-9a-f]{6}$/i)||['#fff3dc'])[0];put('you',{t:'y',pos:[0,0,0],r:.088,c:me,n:'You'},[0,0,0]);
 const S=brPlace(G.map(g=>A.filter(p=>p.g===g.id).length));brSuns=[];
 G.forEach((g,i)=>{const L=A.filter(p=>p.g===g.id),{pos,R}=S[i],tl=.13+.1*Math.sin(i*1.7),tz=i*2.1,sun={t:'g',g:g.id,pos,R,r:.05+Math.min(.022,L.length*.003),c:g.c,n:g.n,
   // the ring's own tilted plane
   u:[Math.cos(tz),0,Math.sin(tz)],v:[-Math.sin(tz)*Math.cos(tl),Math.sin(tl),Math.cos(tz)*Math.cos(tl)]};put('g:'+g.id,sun,[0,0,0]);const at=brN.get('g:'+g.id);brSuns.push(at);const O=brOrbit(L.length,R);at.rings=[...new Set(O.map(o=>o.r))];
  L.forEach((p,j)=>put(p.id,{t:'p',g:g.id,o:O[j],sun:at,r:L.length>24?.022:.033,c:g.c,n:brName(p)},at.cur))});
 brE=[];const on=new Set();for(const p of A)for(const l of p.l){const k=[p.id,l].sort().join('|');if(l!==p.id&&brN.get(l)?.t==='p'&&keep.has(l)&&!on.has(k)){on.add(k);brE.push([p.id,l])}}
 for(const id of[...brN.keys()])if(!keep.has(id))brN.delete(id);
 const sel=brSel(),f=sel?(brGet(sel)?.g||'')+'|'+sel:brs.g&&brs.v!=='home'?brs.g+'|':'';if(f!==brFo){brFo=f;brAim()}
 brc.setAttribute('aria-label',`Galaxy of your brain: ${G.length} groups, ${A.length} pages, ${brE.length} links. Everything in it is also in the list next to it.`);brKick()}
const brSel=()=>['page','edit','link'].includes(brs.v)?brs.id:null,brFoG=()=>brFo.split('|')[0],brNear=id=>{const s=new Set();for(const[a,b]of brE){if(a===id)s.add(b);if(b===id)s.add(a)}return s};
const brSpot=(n,t)=>{if(n.t!=='p')return n.pos;const a=n.o.a+(calm.matches?0:t*.001*n.o.w),x=Math.cos(a)*n.o.r*n.s,y=Math.sin(a)*n.o.r*n.s,s=n.sun;return[0,1,2].map(i=>s.cur[i]+s.u[i]*x+s.v[i]*y)};
const brF=()=>Math.min(brH*1.15,brW*1.5);
// how far back to stand so everything within R of the middle fits
const brBack=(R,p)=>{const F=brF();return Math.max(R*F/(brW*.47),R*F*Math.sin(Math.abs(p)+.12)/(brH*.4))+R*.28};
// a group: fly in. A page: hold it and everything it links to in view. Nothing: the whole galaxy
function brAim(){if(!brW){brFit=0;return}brFit=1;brZ=1;const[g,id]=brFo.split('|'),s=brN.get('g:'+g),p=brN.get(id);if(!s){const tall=brH>brW*1.15,pitch=tall?1.02:brHome.pitch;Object.assign(brTo,brHome,{T:[0,0,0],pitch,up:tall?.03:brHome.up,D:brBack(tall?1.82:1.98,pitch)});return}
 let T=s.pos,R=s.R*1.25;if(p){const at=[p,...[...brNear(id)].map(i=>brN.get(i)).filter(Boolean)].map(n=>n.t==='p'?n.sun.pos:n.pos);if(at.length>1){T=[0,1,2].map(i=>at.reduce((a,q)=>a+q[i],0)/at.length);R=Math.max(R,...at.map(q=>Math.hypot(q[0]-T[0],q[2]-T[2])+.3))}}
 brTo.T=[...T];brTo.up=R<.9?0:.05;brTo.pitch=R<.9?.6:.74;brTo.roll=R<.9?.07:.13;brTo.D=Math.max(.95,brBack(R,brTo.pitch));const y=Math.atan2(-s.pos[0],s.pos[2])+.25;brTo.yaw=y+Math.round((BRO.yaw-y)/TAU)*TAU}
let brC=[1,0,1,0,1,0,1,0];
function brAt(p){const X=p[0]-BRO.T[0],Y=p[1]-BRO.T[1],Z=p[2]-BRO.T[2],[a,b,c,s,F,oy,m,n]=brC,x=X*a+Z*b,z0=Z*a-X*b,y=Y*c-z0*s,z=Y*s+z0*c,w=BRO.D-z;if(w<.12)return null;const U=F/w;return{x:brW/2+(x*m-y*n)*U,y:oy-(x*n+y*m)*U,z,w,s:U}}
function brPaint(t,dt){const g=brx,S=Math.min(2,devicePixelRatio||1),q=brc.getBoundingClientRect();if(!q.width)return;const sized=brW!==q.width||brH!==q.height;brW=q.width;brH=q.height;if(brc.width!==Math.round(brW*S)||brc.height!==Math.round(brH*S)){brc.width=Math.round(brW*S);brc.height=Math.round(brH*S)}
 if(sized||!brFit){const z=brZ;brAim();brZ=z}
 const still=calm.matches,ez=still?1:1-Math.pow(.0022,dt/1000),ec=still?1:1-Math.pow(.035,dt/1000);BRO.D+=(brTo.D*brZ-BRO.D)*ec;for(let i=0;i<3;i++)BRO.T[i]+=(brTo.T[i]-BRO.T[i])*ec;
 if(!brDrag){if(Math.abs(brVy)>.0002){BRO.yaw+=brVy;if(brTo.yaw!=null)brTo.yaw+=brVy;brVy*=.94}if(brTo.yaw!=null)BRO.yaw+=(brTo.yaw+(still?0:Math.sin(t/5200)*.12)-BRO.yaw)*ec;else if(!still&&!brHov)BRO.yaw+=dt*.00004;BRO.pitch+=(brTo.pitch-BRO.pitch)*ec}for(const k of['roll','up'])BRO[k]+=(brTo[k]-BRO[k])*ec;
 brC=[Math.cos(BRO.yaw),Math.sin(BRO.yaw),Math.cos(BRO.pitch),Math.sin(BRO.pitch),brF(),brH/2+16-brH*BRO.up,Math.cos(BRO.roll),Math.sin(BRO.roll)];
 if(brSky)brSky.draw(t);else brSkyT??=setTimeout(()=>{brSky=brSkyMake();brKick()},60); // the tab opens first, the sky a moment later
 g.setTransform(S,0,0,S,0,0);g.clearRect(0,0,brW,brH);g.lineCap=g.lineJoin='round';
 const P=new Map(),hit=brQ.trim()?new Set(brFind(brQ).map(p=>p.id)):null,sel=brSel(),fg=brFoG(),hv=brHov&&brN.get(brHov),lit=hv?.t==='p'?brHov:sel,near=lit?brNear(lit):new Set();
 for(const n of brN.values()){const to=brSpot(n,t);n.s+=(1-n.s)*ez;for(let i=0;i<3;i++)n.cur[i]=n.t==='p'&&n.s>.98?to[i]:n.cur[i]+(to[i]-n.cur[i])*ez;const p=brAt(n.cur);if(!p)continue;p.n=n;p.r=Math.max(n.t==='p'?4.2:n.t==='g'?7:12,n.r*p.s)*n.s;
  let a=1;if(hit)a=n.t==='p'?hit.has(n.id)?1:.14:.4;else if(lit)a=n.id===lit||near.has(n.id)?1:n.t==='p'?.2:n.t==='g'?.45:.6;else if(fg&&n.t!=='y'&&n.g!==fg)a=.34;p.k=a;p.fog=brClamp(1.02-(p.w-BRO.D)*.17,.45,1);p.a=a*p.fog;P.set(n.id,p)}
 brPts=P;
 // glow of each sun, then its rings
 g.globalCompositeOperation='lighter';for(const n of brSuns){const p=P.get(n.id);if(!p)continue;const r=p.s*n.R*1.5;g.globalAlpha=.12*p.a;g.drawImage(brBall(n.c).glow,p.x-r,p.y-r,2*r,2*r)}g.globalCompositeOperation='source-over';
 for(const n of brSuns){const p=P.get(n.id);if(!p)continue;g.strokeStyle=`rgb(${brBall(n.c).line})`;g.lineWidth=1;for(const R of n.rings){for(const back of[true,false]){g.globalAlpha=(back?.09:.2)*p.a*n.s;g.beginPath();let on=false;for(let i=0;i<=56;i++){const a=i/56*TAU,x=Math.cos(a)*R,y=Math.sin(a)*R,o=brAt([0,1,2].map(k=>n.cur[k]+n.u[k]*x+n.v[k]*y));if(!o||(o.z<p.z)!==back){on=false;continue}on?g.lineTo(o.x,o.y):g.moveTo(o.x,o.y);on=true}g.stroke()}}}
 brLinksDraw(g,P,t,lit,near,hit,fg);
 const ring=front=>{const y=P.get('you');if(!y)return;for(const[R,tx,tz,sp]of[[.17,.5,.2,.00035],[.225,-.35,.55,-.00024]]){let o=null;for(let i=0;i<=60;i++){const a=i/60*TAU,x=Math.cos(a)*R,z=Math.sin(a)*R,p=brAt([x,x*tz+z*tx,z]);if(o&&p&&((o.z+p.z)/2>y.z)===front){g.globalAlpha=.16*y.k*(front?1:.5)*(still?1:.6+.4*Math.sin(a+t*sp*6));g.strokeStyle='#fff';g.lineWidth=1.2;g.beginPath();g.moveTo(o.x,o.y);g.lineTo(p.x,p.y);g.stroke()}o=p}}};ring(false);
 const O=[...P.values()].sort((a,b)=>a.z-b.z);
 for(const p of O){const n=p.n,b=brBall(n.c),h=n.id===brHov||n.id===sel,r=p.r*(h?1.16:1);g.globalCompositeOperation='lighter';
  if(n.t==='p'){const k=2.6;g.globalAlpha=.22*p.a*(h?2.2:1);g.drawImage(b.glow,p.x-r*k,p.y-r*k,2*r*k,2*r*k);g.globalCompositeOperation='source-over';
   // lit by its own sun: the near side goes dark as it passes in front
   const s=P.get(n.sun.id),dx=s?s.x-p.x:0,dy=s?s.y-p.y:0,dz=n.sun.cur&&s?(s.z-p.z)*p.s:0,L=Math.hypot(dx,dy,dz)||1,f=brClamp(Math.round(Math.acos(brClamp(dz/L*.8+.2,-1,1))/Math.PI*6),0,3);g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(dy,dx));g.globalAlpha=p.k;g.drawImage(b.ph[f],-r,-r,2*r,2*r);g.restore();
   if(p.fog<.98){g.globalAlpha=(1-p.fog)*.7*p.k;g.fillStyle='#07060b';g.beginPath();g.arc(p.x,p.y,r,0,7);g.fill()}}
  else{const k=n.t==='g'?4.2:4.6,fl=r*(n.t==='g'?5.4:7)*(still?1:1+.04*Math.sin(t*.0011+n.r*900+p.n.pos[0]*9));g.globalAlpha=.85*p.a*(h?1.25:1);g.drawImage(b.glow,p.x-r*k,p.y-r*k,2*r*k,2*r*k);g.globalAlpha=.42*p.a;g.drawImage(b.flare,p.x-fl,p.y-fl,2*fl,2*fl);g.globalCompositeOperation='source-over';g.globalAlpha=p.k<1?.35+.65*p.k:1;g.drawImage(b.sun,p.x-r*1.22,p.y-r*1.22,2.44*r,2.44*r)}
  g.globalCompositeOperation='source-over';if(n.id===sel){g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=1.6;g.beginPath();g.arc(p.x,p.y,r+6,0,7);g.stroke()}if(n.t==='y')ring(true)}
 brNames(g,O,{hit,sel,near,fg,lit})}
// a real link: an arc over the disc from page to page, in both their colors. Light runs along the ones you're looking at
function brLinksDraw(g,P,t,lit,near,hit,fg){for(const[a,b]of brE){const A=P.get(a),B=P.get(b);if(!A||!B)continue;const hot=lit&&(a===lit||b===lit),ca=brBall(A.n.c),cb=brBall(B.n.c),p=A.n.cur,q=B.n.cur,len=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),m=[0,1,2].map(i=>(p[i]+q[i])/2);m[1]+=.05+len*.21;
  const at=u=>{const v=1-u;return brAt([0,1,2].map(i=>v*v*p[i]+2*v*u*m[i]+u*u*q[i]))},own=fg&&(A.n.g===fg||B.n.g===fg);
  let al=hot?.85:lit?.03:hit?(hit.has(a)&&hit.has(b)?.5:.05):fg?(own?.3:.05):.17;al*=Math.min(A.n.s,B.n.s);if(!hot)al*=Math.min(1,(A.fog+B.fog)/1.7);
  g.beginPath();let on=false;const N=len<.7?10:18;for(let i=0;i<=N;i++){const o=at(i/N);if(!o){on=false;continue}on?g.lineTo(o.x,o.y):g.moveTo(o.x,o.y);on=true}
  const G=g.createLinearGradient(A.x,A.y,B.x+.01,B.y);G.addColorStop(0,`rgb(${ca.line})`);G.addColorStop(1,`rgb(${cb.line})`);g.strokeStyle=G;g.globalCompositeOperation='lighter';if(hot){g.globalAlpha=.09;g.lineWidth=6;g.stroke()}g.globalAlpha=al;g.lineWidth=hot?1.5:1;g.stroke();
  if(!calm.matches&&(hot||!lit&&!hit&&al>.1)){const h=parseInt(brHash(a+b).slice(0,5),36)%1000/1000,u=(t*(hot?.00026:.00007)/Math.max(.5,len)+h)%1,o=at(a===lit?u:b===lit?1-u:u);if(o){const r=hot?7:3.5;g.globalAlpha=(hot?.9:.4)*Math.sin(u*Math.PI);g.drawImage((u<.5?ca:cb).glow,o.x-r,o.y-r,2*r,2*r)}}g.globalCompositeOperation='source-over'}}
// names: the nearest win, none on top of another
function brNames(g,O,{hit,sel,near,fg,lit}){brR=[];const S=Math.min(2,devicePixelRatio||1),F='Jost,'+getComputedStyle(document.body).fontFamily,box=[],rank=p=>p.n.id===sel||p.n.id===brHov?9:near.has(p.n.id)?8:p.n.t==='y'?6:p.n.t==='g'?(p.n.g===fg?7:5)+p.z*.1:p.z*.1;g.textAlign='center';g.textBaseline='top';
 for(const p of[...O].sort((a,b)=>rank(b)-rank(a))){const n=p.n;brR.push(p);const must=n.id===sel||n.id===brHov;if(n.t==='p'&&!must&&!near.has(n.id)&&!(lit?false:hit?hit.has(n.id):fg?n.g===fg:brW>640))continue;if(lit&&n.t==='y')continue;
  const z=n.t==='y'?19:n.t==='g'?brClamp(p.s*.095,16,22):brClamp(p.s*.066,13.5,17);g.font=`${n.t==='p'?400:500} ${z}px ${F}`;g.letterSpacing=n.t==='p'?'.2px':'.5px';const tx=n.n.length>26?n.n.slice(0,25)+'…':n.n,w=g.measureText(tx).width;if(p.x<-20||p.x>brW+20||p.y<50||p.y>brH+20)continue;
  const mid=brClamp(p.x,w/2+8,brW-w/2-8),fit=[[mid,p.y+p.r+6],[mid,p.y-p.r-z-7],[p.x+p.r+w/2+9,p.y-z/2],[p.x-p.r-w/2-9,p.y-z/2]].map(([x,y],i)=>({x,y,i,B:[x-w/2-5,y-2,x+w/2+5,y+z+3]})).sort((a,b)=>(b.i===n.side)-(a.i===n.side)).find(({y,B})=>B[0]>0&&B[2]<brW&&y>54&&y+z<brH-6&&(must||!box.some(c=>B[0]<c[2]&&B[2]>c[0]&&B[1]<c[3]&&B[3]>c[1])&&!O.some(o=>o!==p&&o.k>.3&&!(o.n.t==='p'&&!(lit&&n.t==='g')&&(n.t!=='p'||fg&&n.g===fg))&&o.x>B[0]-o.r&&o.x<B[2]+o.r&&o.y>B[1]-o.r&&o.y<B[3]+o.r)));if(!fit)continue;
  box.push(fit.B);p.box=fit.B;n.side=fit.i; // a name stays on its side, so it never slips out from under the pointer
  g.globalAlpha=must||near.has(n.id)?1:p.k<1?Math.max(.4,p.k):n.t==='p'?Math.max(.62,p.a*.9):1;g.shadowColor='rgba(2,2,6,.95)';g.shadowBlur=9*S;g.fillStyle=n.t==='p'?'#e4e5ea':'#fff';g.fillText(tx,fit.x,fit.y);g.shadowBlur=3*S;g.fillText(tx,fit.x,fit.y);g.shadowBlur=0}g.letterSpacing='0px';g.globalAlpha=1}
document.fonts?.addEventListener?.('loadingdone',()=>brKick());
// ---------- the sky ----------
const BRV=`attribute vec3 p;attribute vec4 c;attribute vec3 k;uniform vec4 r;uniform vec3 T;uniform vec4 v;uniform vec4 e;uniform vec2 l;varying vec4 C;varying float K;
void main(){float far=step(1.5,k.y);vec3 q=p-T*(1.-far);float x=q.x*r.x+q.z*r.y,z0=q.z*r.x-q.x*r.y,y=q.y*r.z-z0*r.w,z=q.y*r.w+z0*r.z,w=mix(v.z-z,12.-z,far);
float s=mix(k.x*v.w/max(w,.01),k.x,far)*e.y,a=c.a;if(k.y<.5||far>.5){a*=.74+.26*sin(e.x*(.6+fract(k.z*7.)*1.6)+k.z*40.);}a*=mix(smoothstep(.12,.7,w),1.,far);float m=1.5*e.y;if(s<m){a*=max(.18,s/m);s=m;}
if(k.y>.5&&far<.5)a*=mix(.45,1.,smoothstep(1.,4.5,w));C=vec4(c.rgb,a);K=k.y;gl_PointSize=min(s,e.z);gl_Position=w<.1?vec4(2.,2.,2.,1.):vec4((x*l.x-y*l.y)*v.x,(x*l.y+y*l.x)*v.y-e.w*w,0.,w);}`,
BRP=`precision mediump float;varying vec4 C;varying float K;void main(){vec2 d=gl_PointCoord*2.-1.;float q=dot(d,d);if(q>1.)discard;float a=K>.5&&K<1.5?pow(1.-q,2.6):exp(-q*4.5)*(1.-q);gl_FragColor=vec4(C.rgb*C.a*a+vec3(C.a*a*a*.35)*(1.-step(.5,K)),0.);}`,
// the disc itself, painted once into a texture: arms, clumps, dark lanes, and each group's own color around its sun
BRD=`precision highp float;varying vec2 u;uniform vec4 g[16];uniform vec3 h[16];
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float B(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*N(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){vec2 p=u*3.;vec2 w=vec2(B(p*1.7),B(p*1.7+9.))-.5;vec2 q=p+w*.34;float r=length(q)+1e-3,t=atan(q.y,q.x),a=2.*(t-.4-${BRW.toFixed(2)}*log(r/.8));
float arm=pow(.5+.5*cos(a),3.2),two=pow(.5+.5*cos(a+3.14),6.)*.22,n=B(q*2.6+4.),f=B(q*7.+w*3.),e=B(q*19.+w*5.);
float fall=exp(-r*.82)*smoothstep(2.95,1.7,r),d=(arm*1.25+two+.06)*fall*(.35+1.5*n*n*2.)*(.3+.75*f+.75*e);
float lane=pow(.5+.5*cos(a+1.25),7.)*smoothstep(.22,.55,r)*smoothstep(2.6,1.2,r),dust=clamp(lane*(.25+1.1*f+.9*e)+smoothstep(.5,.75,B(q*4.3+17.))*.6*arm,0.,.93);
vec3 cool=mix(vec3(.50,.60,.80),vec3(.72,.71,.74),n),c=mix(vec3(.95,.80,.60),cool,smoothstep(.2,1.25,r))*d*1.35;
c+=vec3(.80,.36,.38)*pow(max(0.,f*e*3.3-.72),2.)*arm*fall*1.5;
for(int i=0;i<16;i++){float z=length(p+w*.5-g[i].xy);c+=h[i]*exp(-z*z/(g[i].z*g[i].z))*(.12+.75*n*f*2.)*.055*g[i].w;}
c+=vec3(1.,.84,.64)*(exp(-r*r*26.)*.30+exp(-r*4.)*.30);c*=1.-dust*vec3(.78,.86,.93);gl_FragColor=vec4(c*smoothstep(3.,2.3,length(p)),1.);}`;
// how bright the galaxy is behind the pages: 1 is a full photograph, this is a faint one
const BRDIM=.36;
function brSkyMake(){const cv=$('brsky'),none={draw(){brStarsFlat()},ease(){}},flat=()=>{gl?.getExtension('WEBGL_lose_context')?.loseContext();const c=cv.cloneNode();cv.replaceWith(c);dead=true;return none};let lv=0,dead=false,gl;try{gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'})}catch{}if(!gl)return none;
 let ok,prog,disc,quad,tex,fb,buf,vb,n=0,far=0,big=0,key='';const small=innerWidth<700||matchMedia('(pointer:coarse)').matches;
 const sh=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'sky');const c={};return{p,u:x=>c[x]??=gl.getUniformLocation(p,x),a:x=>gl.getAttribLocation(p,x)}};
 const TX=small?768:1280;
 function up(){prog=sh(BRV,BRP);disc=sh('attribute vec2 p;varying vec2 u;void main(){u=p;gl_Position=vec4(p,0.,1.);}',BRD);
  quad=sh(`attribute vec2 p;varying vec2 u;uniform vec4 r;uniform vec3 T;uniform vec4 v;uniform float y,o;uniform vec2 l;void main(){u=p*.5+.5;vec3 q=vec3(p.x*3.,y,p.y*3.)-T;float x=q.x*r.x+q.z*r.y,z0=q.z*r.x-q.x*r.y,Y=q.y*r.z-z0*r.w,z=q.y*r.w+z0*r.z;gl_Position=vec4((x*l.x-Y*l.y)*v.x,(x*l.y+Y*l.x)*v.y-o*(v.z-z),0.,v.z-z);}`,'precision mediump float;varying vec2 u;uniform sampler2D s;uniform float a;void main(){gl_FragColor=vec4(texture2D(s,u).rgb*a,0.);}');
  tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,TX,TX,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);buf=gl.createBuffer();key='';ok=true}
 // stars: thick along the arms, warm at the core, a cluster in its own color around every sun
 function stars(){const R=brRnd(7),gs=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(TAU*R()),V=[],add=(x,y,z,c,a,s,k=0)=>V.push(x,y,z,c[0]/255,c[1]/255,c[2]/255,a*(k===2?.7:k?BRDIM:BRDIM*1.25),s,k,R()),hue=()=>{const h=R();return h<.34?[198,214,250]:h<.72?[240,242,248]:h<.93?[255,236,212]:[255,208,176]};
  for(let i=0,N=small?500:1100;i<N;i++){const y=2*R()-1,a=TAU*R(),r=Math.sqrt(1-y*y),b=R();add(Math.cos(a)*r*9,y*9,Math.sin(a)*r*9,hue(),.25+.6*b*b,1.1+2.1*b*b*b*b,2)}far=V.length/10;
  for(let i=0,N=small?7000:17000;i<N;i++){let r;do r=-Math.log((1-R())*(1-R())+1e-6)*.52;while(r>2.9||r<.16);const inArm=R()<.84,a=inArm?brArm(r,R()<.5?0:1)+gs()*(.2+.09/r)*(R()<.5?1:.5):TAU*R(),b=R(),y=gs()*(.03+.05*Math.exp(-r*2));add(Math.cos(a)*r+gs()*.03,y,Math.sin(a)*r+gs()*.03,r<.5&&R()<.75?[255,228,192]:hue(),.22+.55*b,.005+.013*Math.pow(b,12))}
  for(let i=0,N=small?700:1500;i<N;i++){const r=Math.abs(gs())*.19;const y=2*R()-1,a=TAU*R(),q=Math.sqrt(1-y*y);add(Math.cos(a)*q*r,y*r*.72,Math.sin(a)*q*r,R()<.6?[255,226,190]:[255,242,226],.2+.3*R(),.006+.006*R())}
  for(let i=0;i<500;i++){const r=.6+2.6*R(),a=TAU*R(),y=gs()*.5;add(Math.cos(a)*r,y,Math.sin(a)*r,hue(),.3*R()+.1,.007)}
  for(const s of brSuns){const c=brRgb(s.c),N=small?90:210;for(let i=0;i<N;i++){const d=Math.abs(gs())*s.R*.62+.02,y=2*R()-1,a=TAU*R(),q=Math.sqrt(1-y*y),m=.72+.25*R();add(s.pos[0]+Math.cos(a)*q*d,s.pos[1]+y*d*.7,s.pos[2]+Math.sin(a)*q*d,c.map(x=>x+(255-x)*m),.25+.5*R(),.005+.009*Math.pow(R(),7))}
   for(let i=0;i<5;i++)add(s.pos[0]+gs()*s.R*.4,s.pos[1]+gs()*.05,s.pos[2]+gs()*s.R*.4,brDull(s.c,.6),.014,s.R*(1.1+R()),1)}
  add(0,0,0,[255,216,176],.09,1.5,1);add(0,0,0,[255,234,206],.2,.5,1);n=V.length/10;
  // the big glows first, then the stars shuffled, so any share of them still looks like the whole
  const W=[],Q=[];for(let i=far;i<n;i++)(V[i*10+8]===1?W:Q).push(V.slice(i*10,i*10+10));for(let i=Q.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[Q[i],Q[j]]=[Q[j],Q[i]]}big=W.length;V.length=far*10;for(const a of[W,Q])for(const s of a)for(const x of s)V.push(x);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW)}
 function paint(){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,TX,TX);gl.disable(gl.BLEND);gl.useProgram(disc.p);const A=new Float32Array(64),C=new Float32Array(48);brSuns.slice(0,16).forEach((s,i)=>{A.set([s.pos[0],s.pos[2],s.R*1.15,1],i*4);C.set(brRgb(s.c).map(x=>x/255),i*3)});for(let i=brSuns.length;i<16;i++)A[i*4+2]=1;gl.uniform4fv(disc.u('g[0]'),A);gl.uniform3fv(disc.u('h[0]'),C);tri(disc);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 const tri=o=>{gl.bindBuffer(gl.ARRAY_BUFFER,vb);const a=o.a('p');for(let i=0;i<4;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});cv.addEventListener('webglcontextrestored',()=>{try{up();brKick()}catch{brSky=flat()}});
 try{up()}catch{return flat()}
 // a device that can't keep up gets fewer pixels, then fewer stars, then a plain sky
 return{ease(k=1){if((lv+=k)>3)brSky=flat()},draw(t){if(dead||!ok)return;const k=brSuns.map(s=>s.id+s.c+s.R.toFixed(3)+s.pos.map(x=>x.toFixed(2))).join();if(k!==key){key=k;stars();paint()}
  const S=Math.min([small?1.5:2,1.25,1,.6][lv],devicePixelRatio||1),W=Math.round(brW*S),H=Math.round(brH*S);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  gl.viewport(0,0,W,H);gl.clearColor(.016,.014,.034,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);const[a,b,c,s,F,,m,q]=brC,cam=o=>{gl.useProgram(o.p);gl.uniform2f(o.u('l'),m,q);gl.uniform4f(o.u('r'),a,b,c,s);gl.uniform3f(o.u('T'),...BRO.T);gl.uniform4f(o.u('v'),2*F/brW,2*F/brH,BRO.D,F)};
  const pts=(from,m)=>{cam(prog);gl.uniform4f(prog.u('e'),calm.matches?0:t*.001,S,Math.max(brW,brH)*S,(32-2*brH*BRO.up)/brH);gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(const[x,z,o]of[['p',3,0],['c',4,12],['k',3,28]]){const l=prog.a(x);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,z,gl.FLOAT,false,40,o)}gl.drawArrays(gl.POINTS,from,m)};
  pts(0,far);cam(quad);gl.uniform1f(quad.u('o'),(32-2*brH*BRO.up)/brH);gl.bindTexture(gl.TEXTURE_2D,tex);const L=lv>1?[0]:small||lv?[-.03,0,.03]:[-.06,-.03,0,.03,.06];for(const y of L){gl.uniform1f(quad.u('y'),y);gl.uniform1f(quad.u('a'),(y?.8:1.4)*BRDIM/L.length);tri(quad)}
  pts(far,big);pts(far+big,Math.round((n-far-big)*[1,.75,.5,.3][lv]))}}}
// no WebGL here: a plain field of stars, so it's still a sky
let brFlat;function brStarsFlat(){const cv=$('brsky');if(cv.width!==Math.round(brW)||cv.height!==Math.round(brH)){cv.width=Math.round(brW);cv.height=Math.round(brH)}const g=cv.getContext('2d');if(!g)return;const R=brRnd(3);brFlat??=[...Array(900)].map(()=>{const r=.15+2.6*R(),a=R()<.75?brArm(r,R()<.5?0:1)+(R()-.5)*.7:TAU*R();return[Math.cos(a)*r,(R()-.5)*.08,Math.sin(a)*r,.6+R()*1.2,.2+R()*.6]});g.fillStyle='#04040a';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#cfdcff';for(const s of brFlat){const p=brAt(s);if(p){g.globalAlpha=s[4]*.7;g.fillRect(p.x,p.y,s[3],s[3])}}g.globalAlpha=1}
// ---------- moving around ----------
const brBusy=()=>brDrag||brPin||Math.abs(brVy)>.0002||Math.abs(BRO.D-brTo.D*brZ)>.01||[...brN.values()].some(n=>n.s<.995);
function brLoop(t){brRaf=0;if(view!=='brain'||document.hidden||!brVis){brTick=0;return}if(brTick&&t-brTick<1000&&!calm.matches){brSlow.push(t-brTick);if(brSlow.length===6&&brSlow.filter(x=>x>85).length>4){brSky?.ease(2);brSlow=[]}else if(brSlow.length>=16){if(brSlow.filter(x=>x>42).length>10)brSky?.ease();brSlow=[]}}brTick=t;const dt=Math.min(60,t-brLast||16),b=brBusy();if(b||dt>30||calm.matches){brLast=t;brPaint(t,dt)}if(!calm.matches||brBusy())brRaf=requestAnimationFrame(brLoop)}
function brKick(){if(!brRaf&&view==='brain')brRaf=requestAnimationFrame(brLoop)}
document.addEventListener('visibilitychange',brKick);new IntersectionObserver(e=>{brVis=e.at(-1).isIntersecting;brKick()}).observe(brc);new ResizeObserver(brKick).observe(brc);
function brHit(e,pad){const q=brc.getBoundingClientRect(),x=e.clientX-q.left,y=e.clientY-q.top;let best=null,bd=1e9;for(const p of brR){if(p.k<.12)continue;const d=Math.hypot(p.x-x,p.y-y)-p.r,l=p.box&&x>p.box[0]&&x<p.box[2]&&y>p.box[1]&&y<p.box[3],v=l?0:d;if((l||d<pad)&&v<bd-(best&&p.z<best.z?4:0)){bd=v;best=p}}return best?.n}
const brZoom=k=>{brZ=brClamp(brZ*k,.32,1.7);brKick()},brTch=new Map(),brSpan=()=>{const[a,b]=[...brTch.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1};
brc.onpointerdown=e=>{if(e.button)return;brTch.set(e.pointerId,{x:e.clientX,y:e.clientY});try{brc.setPointerCapture(e.pointerId)}catch{}if(brTch.size===2){brDrag=null;brPin=brSpan();return}brDrag={x:e.clientX,y:e.clientY,yaw:BRO.yaw,p:BRO.pitch,m:0};brVy=0;brKick()};
brc.onpointermove=e=>{if(brTch.has(e.pointerId))brTch.set(e.pointerId,{x:e.clientX,y:e.clientY});if(brPin&&brTch.size===2){const s=brSpan();brZoom(brPin/s);brPin=s;return}if(!brDrag){if(e.pointerType==='touch')return;const h=brHit(e,8)?.id||null;if(h!==brHov){brHov=h;brc.style.cursor=h?'pointer':'';brKick()}return}
 const y=brDrag.yaw+(e.clientX-brDrag.x)*.0062;brVy=brClamp(y-BRO.yaw,-.05,.05);BRO.yaw=y;if(brTo.yaw!=null)brTo.yaw=y;BRO.pitch=brTo.pitch=brClamp(brDrag.p+(e.clientY-brDrag.y)*.005,-.35,1.5);brDrag.m=Math.max(brDrag.m,Math.hypot(e.clientX-brDrag.x,e.clientY-brDrag.y));brKick()};
brc.onpointerup=brc.onpointercancel=e=>{brTch.delete(e.pointerId);if(brPin){if(!brTch.size)brPin=0;return}const d=brDrag;brDrag=null;if(calm.matches)brVy=0;brKick();if(!d||e.type!=='pointerup'||d.m>=7)return;brVy=0;const n=brHit(e,e.pointerType==='touch'?20:10);if(!n){if(brFo&&brs.v!=='edit')brGo({v:'home'},{focus:0});return}brGo(n.t==='y'?{v:'home'}:n.t==='g'?{v:'group',g:n.g}:{v:'page',id:n.id},{focus:0})};
brc.onpointerleave=()=>{if(brHov){brHov=null;brKick()}};
// the wheel zooms, and once you're all the way in or out it scrolls the page again
brc.addEventListener('wheel',e=>{const z=brZ;brZoom(Math.exp(brClamp(e.deltaY*(e.deltaMode?16:1),-120,120)*.0016));if(brZ!==z||e.ctrlKey)e.preventDefault()},{passive:false});
$('brzi').onclick=()=>brZoom(.72);$('brzo').onclick=()=>brZoom(1/.72);
