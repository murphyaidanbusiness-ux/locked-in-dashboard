const {chromium}=require('playwright');const D=(require('path').join(__dirname,'..')+'/');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),errs=[],store=new Map(),pages=new Set(),calls=[];
const mock=()=>{const subs=[];const cache=new Map();window.__emit=async()=>{const all=await window.__all();const docs=all.map(([id,j])=>{const c=cache.get(id);if(c&&c.j===j)return c.d;const v=JSON.parse(j);const d={id,exists:true,data:()=>v,metadata:{fromCache:false,hasPendingWrites:false}};cache.set(id,{j,d});return d});subs.forEach(f=>f({docs,metadata:{fromCache:false}}))};
 const db={collection:p=>({doc:id=>({set:async o=>{if(window.__down)throw{code:'unavailable'};await window.__set(id,JSON.stringify(o))}}),onSnapshot:f=>{subs.push(f);setTimeout(()=>f({docs:[],metadata:{fromCache:true}}),50);setTimeout(window.__emit,300);return()=>{}}})};
 const s=async()=>({text:''});s.limits=async()=>({images:{maxCount:5}});s.json=async(p,o)=>window.__ai(p,(o.images||[]).length,{model:o.model,tier:o.modelTier});
 window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>'u1'}:n==='sample'?s:null}};

const R={};let sent=[];
const ctx=async(w,h,m=true)=>{const c=await b.newContext({viewport:{width:w,height:h}});if(m){await c.exposeFunction('__all',()=>[...store]);await c.exposeFunction('__set',(i,j)=>{store.set(i,j);setTimeout(()=>pages.forEach(p=>p.evaluate(()=>__emit()).catch(()=>{})),30)});await c.exposeFunction('__ai',(p,n,o)=>{sent.push({p,n,o});if(R.err)throw R.err;return R.v});await c.addInitScript(mock)}
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));if(m)pages.add(p);await p.goto('file://'+D+'dist/index.html');await p.waitForTimeout(1200);return p};
const L=(...a)=>console.log(...a),a=await ctx(1440,900),f=await ctx(390,844);
const say=async(t,p=a)=>{await p.fill('#said',t);await p.press('#said','Enter');await p.waitForTimeout(350);return (await p.innerText('#told')).replace(/\n/g,' ')};
const it=async(p=a)=>(await p.innerText('#items')).replace(/\n/g,' ');
L('sync',await a.evaluate(()=>sync.textContent));
L('1 plan local |',await say('gym at 8, call Sam at 2 for 45 min'),'|',await it(),'| calls',sent.length);
L('2 mixed local |',await say('drank 16 oz water, bench 185 5x5, mood 7, slept 7h 20m'),'| woz',await a.innerText('#woz'),'| calls',sent.length);
L('3 done |',await say('done with gym'),'|',await say('train done'),'|',await a.locator('#habits [aria-pressed=true]').count());
L('4 timer |',await say('focus 25'),await a.innerText('#clock'),await a.innerText('#golab'));await a.click('#go');
L('5 lock early |',await say('lock the day'));
const plan=JSON.parse(store.get([...store.keys()].find(k=>k[0]==='d'))).plan,cm=plan.find(p=>p.n==='Call Sam').id;
const y=new Date();y.setDate(y.getDate()+1);const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),tm=iso(y);y.setDate(y.getDate()-2);const ye=iso(y);
R.v={waterOz:-8,food:[{n:'burrito <img src=x onerror=window.__x=1>',kcal:700,p:30}],planEdit:[{id:cm,t:'15:30'},{id:'nope',remove:true}],plan:[{n:'dentist',t:'10:00',min:30,date:tm},{n:'late',date:'1999-01-01'}],quests:[{id:'q2',done:true},{id:'zz',done:true}],questAdd:['Read 10 pages'],goals:[{i:0,n:'Monthly income',now:4200,to:6000},{i:9,now:1}],waterGoal:80,timer:7,lock:false,junk:{a:1}};
L('6 AI everything |',await say('messy sentence about everything'),'|',await it(),'| woz',await a.innerText('#woz'),'xss',await a.evaluate(()=>window.__x));
L('  model',JSON.stringify(sent.at(-1).o),'state in prompt',/"Call Sam"/.test(sent.at(-1).p),'hist',/Last 14/.test(sent.at(-1).p));
await a.click('[data-v=goals]');L('  goals',await a.inputValue('#g0now'),await a.locator('#hedit li').count());await a.click('[data-v=day]');
L('  tomorrow doc',store.get('d'+tm));
await a.waitForTimeout(700);await a.click('#told button');await a.waitForTimeout(800);L('7 undo |',await it(),await a.innerText('#woz'),'quests',await a.locator('#habits li').count(),'tomorrow',JSON.parse(store.get('d'+tm)).plan.length,'goal',JSON.parse(store.get('profile')).goals[0]);
R.v={reply:'You slept 7h 20m. <b>Nice</b>'};L('8 question |',await say('how did I sleep?'),'| hist',/Last 14 days/.test(sent.at(-1).p),'box',JSON.stringify(await a.inputValue('#said')));
R.v={day:ye,food:[{n:'pizza',kcal:900,p:35}]};L('9 yesterday |',await say('had pizza yesterday'),store.has('d'+ye)||'(pending)');
for(const v of [null,'hi',[],{plan:'x',food:3,quests:{},goals:'q',planEdit:[null]}]){R.v=v;L('10 junk |',await say('zzz'))}
for(const c of ['rate_limited','oops','not_granted']){R.err={code:c};L('11',c,'|',await say('remind me to stretch'),'| box',await a.inputValue('#said'))}
await a.waitForTimeout(900);L('12 phone sees |',await it(f),await f.innerText('#woz'));
// Claude writes from a chat
const k='d'+iso(new Date()),d=JSON.parse(store.get(k));d.water=72;d.plan.push({id:'chat1',n:'From the Claude app',t:1200,d:0,ok:false});store.set(k,JSON.stringify(d));for(const p of pages)await p.evaluate(()=>__emit());await a.waitForTimeout(400);L('13 written from a chat |',await a.innerText('#woz'),/From the Claude app/.test(await it()),/From the Claude app/.test(await it(f)));
for(const i of [0,1,2,3]){const h=a.locator('#habits .tick').nth(i);if(await h.getAttribute('aria-pressed')!=='true')await h.click()}L('14 lock |',await a.innerText('#lock'),await say('lock the day'),await a.innerText('#lock'),await a.innerText('#lvt'));
await a.waitForTimeout(1200);const js=JSON.stringify([...store]);await a.evaluate(()=>set.open=true);await a.click('#demo');await a.waitForTimeout(300);await say('drank 16 oz water');await a.waitForTimeout(700);L('15 sample unsaved',js===JSON.stringify([...store]));
const o=await ctx(1280,720,false);L('16 no Claude |',await say('buy creatine, gym at 6',o),'|',await say('how am I doing?',o),'|',await it(o));
await o.reload();await o.waitForTimeout(500);L('reload keeps |',await it(o));L('errors',errs);await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
