const {chromium}=require('playwright');const D=(require('path').join(__dirname,'..')+'/');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),errs=[],store=new Map(),pages=new Set(),calls=[];
const mock=()=>{const subs=[];const cache=new Map();window.__emit=async()=>{const all=await window.__all();const docs=all.map(([id,j])=>{const c=cache.get(id);if(c&&c.j===j)return c.d;const v=JSON.parse(j);const d={id,exists:true,data:()=>v,metadata:{fromCache:false,hasPendingWrites:false}};cache.set(id,{j,d});return d});subs.forEach(f=>f({docs,metadata:{fromCache:false}}))};
 const db={collection:p=>({doc:id=>({set:async o=>{if(window.__down)throw{code:'unavailable'};await window.__set(id,JSON.stringify(o))}}),onSnapshot:f=>{subs.push(f);setTimeout(()=>f({docs:[],metadata:{fromCache:true}}),50);setTimeout(window.__emit,300);return()=>{}}})};
 const s=async()=>({text:''});s.limits=async()=>({images:{maxCount:5}});s.json=async(p,o)=>window.__ai(p,(o.images||[]).length);
 window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>'u1'}:n==='sample'?s:null}};
const reply={v:0};
const ctx=async(w,h,m=true)=>{const c=await b.newContext({viewport:{width:w,height:h}});if(m){await c.exposeFunction('__all',()=>[...store]);await c.exposeFunction('__set',(i,j)=>{store.set(i,j);setTimeout(()=>pages.forEach(p=>p.evaluate(()=>__emit()).catch(()=>{})),30)});await c.exposeFunction('__ai',(p,n)=>{calls.push([p.split('Note: ')[1],n]);if(reply.v)throw reply.v;return n?{sleepMin:431,sleepScore:86,hrv:58,rhr:52,spo2:97,stress:31,steps:9999999}:{woke:'6:40',waterOz:34,mood:7,food:[{n:'eggs <img src=x onerror=window.__x=1>',kcal:210.4,p:18},{n:'white rice',kcal:200,p:4}],workout:[{n:'bench press',sets:5,reps:5,w:185,mus:['chest','triceps','wings']}],unclear:'the thing'}});await c.addInitScript(mock)}
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));if(m)pages.add(p);await p.goto('file://'+D+'dist/index.html');await p.waitForTimeout(1200);return p};
const L=(...a)=>console.log(...a);
const a=await ctx(1440,900);L('sync',await a.evaluate(()=>sync.textContent),'docs',[...store.keys()]);
await a.click('[data-v=body]');
await a.fill('#said','up at 6:40, 2 bottles of water, eggs and rice, bench 185 5x5, mood 7');await a.press('#said','Enter');await a.waitForTimeout(900);
L('told',await a.innerText('#told'));L('vit',await a.inputValue('#v-woke'),'water',await a.getAttribute('#woz','data-v'),'food',await a.getAttribute('#kcal','data-v'),(await a.innerText('#meals')).slice(0,60),'xss',await a.evaluate(()=>window.__x));L('lifts',await a.innerText('#lifts'),'');
await a.setInputFiles('#shot',D+'assets/wave.jpg');await a.waitForTimeout(700);L('photo',await a.innerText('#told'),await a.inputValue('#v-sleepMin'),'steps(blank expected):',await a.inputValue('#v-steps'));
const n0=calls.length;await a.fill('#said','slept 7h 20m, drank 16 oz water, squat 5x5 at 225, 10,500 steps, bed at 11, mood 8');await a.click('#logit');await a.waitForTimeout(700);L('local only, ai calls',calls.length-n0,await a.innerText('#told'),await a.inputValue('#v-bed'),await a.inputValue('#v-steps'),await a.getAttribute('#woz','data-v'));
await a.click('#told button');await a.waitForTimeout(700);L('undone',await a.getAttribute('#woz','data-v'),await a.inputValue('#v-sleepMin'));
await a.fill('#v-weight','176.5');await a.press('#v-weight','Tab');await a.fill('#v-hrv','abc');await a.press('#v-hrv','Tab');L('bad',await a.innerText('#told'),'hrv kept',await a.inputValue('#v-hrv'));await a.fill('#v-spo2','');await a.press('#v-spo2','Tab');L('cleared',JSON.stringify(await a.inputValue('#v-spo2')));await a.click('[data-v=day]');await a.click('[data-w="8"]');await a.waitForTimeout(900);await a.click('[data-v=body]');
const f=await ctx(390,844);await f.click('[data-v=body]');await f.waitForTimeout(400);L('PHONE sees',await f.getAttribute('#woz','data-v'),await f.inputValue('#v-weight'),await f.innerText('#mcount'));
await f.click('[data-m="9"]');await f.waitForTimeout(1200);L('laptop sees phone mood',await a.innerText('#mword'));
await f.screenshot({path:D+'shots/b-phone0.png',fullPage:true});
// offline on phone, laptop also edits, reload merges
await f.evaluate(()=>window.__down=1);await f.click('[data-v=day]');await f.click('[data-w="24"]');await f.waitForTimeout(900);L('offline',await f.evaluate(()=>sync.textContent));
await f.click('[data-h=q1]');await a.click('[data-v=day]');await a.click('[data-h=q2]');await a.waitForTimeout(900);await f.reload();await f.waitForTimeout(1800);L('merged phone',await f.innerText('#lock'),'laptop',await a.innerText('#lock'),await f.evaluate(()=>sync.textContent));
// yesterday, compare
await a.click('[data-v=body]');await a.click('#prev');await a.fill('#said','bench press 3x5 at 175');await a.click('#logit');await a.waitForTimeout(400);await a.click('#next');L('delta',(await a.innerText('#lifts')).replace(/\n/g,' '));
for(const c of ['rate_limited','not_granted']){reply.v={code:c};await a.fill('#said','ate a burrito');await a.click('#logit');await a.waitForTimeout(500);L(c,'|',await a.innerText('#told'),'| box:',await a.inputValue('#said'))}
L('days',[...store.keys()]);
// no claude at all, old v3 data carried
const o=await ctx(1280,720,false);await o.evaluate(()=>{localStorage.setItem('lockedin',JSON.stringify({habits:[{id:'zz',n:'Train'}],days:{},goals:[{n:'g',now:1,to:2},{n:'',now:'',to:''},{n:'',now:'',to:''}]}))});await o.reload();await o.waitForTimeout(600);L('no claude',await o.evaluate(()=>sync.textContent),await o.innerText('#lock'),await o.inputValue('#g0n'));
const js=JSON.stringify([...store]);
for(const[n,p]of[['desk',a],['phone',f],['lap',o],['pane',await ctx(720,900,false)]]){if(await p.locator('[data-v=day]').getAttribute('aria-pressed')!=='true')await p.click('[data-v=day]');await p.evaluate(()=>set.open=true);await p.click('#demo');await p.waitForTimeout(500);await p.screenshot({path:D+`shots/d-${n}.png`});await p.click('[data-v=body]');await p.waitForTimeout(1500);await p.screenshot({path:D+`shots/b-${n}.png`,fullPage:true});L(n,'over',await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]));await p.click('[data-v=day]');await p.click('[data-w="8"]');await p.waitForTimeout(700)}
L('sample never saved',js===JSON.stringify([...store]));L('errors',errs);await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
