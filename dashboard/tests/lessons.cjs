// lessons, brain games, money, discipline
const {chromium}=require('playwright');const D=(require('path').join(__dirname,'..')+'/');
(async()=>{const b=await chromium.launch(),er=[],L=(...a)=>console.log(...a);const open=async(pre,o={})=>{const c=await b.newContext({viewport:{width:1440,height:900},...o}),p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>er.push(e.message));if(pre)await p.addInitScript(pre);await p.goto('file://'+D+'dist/index.html');await p.waitForTimeout(500);await p.click('[data-v=mind]');return p};
const S=p=>p.evaluate(()=>JSON.parse(localStorage.lockedin)),T=async(p,s)=>(await p.innerText(s)).replace(/\n+/g,' ');
const p=await open();const right=(p,n)=>p.evaluate(n=>{const q=document.querySelector('#lesson h3').textContent,l=[...LESSONS,...(JSON.parse(localStorage.lockedin||'{}').learn?.made||[])];for(const x of l)for(const y of x.q)if(y[0]===q)return n?y[2]:(y[2]+1)%3},n);
const quiz=async(p,wrong=[])=>{let i=0;while(await p.locator('[data-o]').count()){const a=await right(p,!wrong.includes(i++));await p.click(`[data-o="${a}"]`);await p.click('[data-a=on]')}};
await p.click('[data-a=read]');L('1 read |',(await T(p,'#lesson')).slice(0,90));await p.click('[data-a=quiz]');await quiz(p,[1]);L('  end |',await T(p,'#lesson'));let s=await S(p),dk=Object.keys(s.days)[0];L('  saved',JSON.stringify(s.learn),JSON.stringify(s.days[dk].les),'quest ticked',s.days[dk].done);
await p.click('[data-a=home]');L('  home |',(await T(p,'#lesson')).slice(0,60),'|',await T(p,'#knowc'));
// time passes
const later=n=>p.evaluate(n=>{const j=JSON.parse(localStorage.lockedin);for(const g of Object.values(j.learn.got)){const d=new Date();g.due=d.getFullYear()+'-01-01'}localStorage.lockedin=JSON.stringify(j)},n);
for(const w of [[],[],[0]]){await later();await p.reload();await p.click('[data-v=mind]');await p.click('[data-a=back]');await quiz(p,w);const g=(await S(p)).learn.got.b1;L('2 bring back',w.length?'wrong':'right','| n',g.n,'days until next',Math.round((new Date(g.due)-new Date(g.d))/864e5))}
// Claude lessons
const c=await open(()=>{const f=async()=>({});f.limits=async()=>({});f.json=async(q,o)=>{window.Q=[q,o];if(window.Z==='err')throw{code:'rate_limited'};return window.Z||{t:'Loops <b>x</b>',b:['One <img src=x onerror=window.__x=1>','Two','Three'],q:[0,1,2].map(i=>({ask:'Q'+i,options:['a','b','c'],answer:i,why:'w'}))}};window.claude={use:async n=>n==='sample'?f:null}});
await c.fill('#topic','loops in code');await c.press('#topic','Enter');await c.waitForTimeout(200);L('3 topic |',(await T(c,'#lesson')).slice(0,80),'xss',await c.evaluate(()=>window.__x),JSON.stringify(await c.evaluate(()=>Q[1])));await c.click('[data-a=quiz]');await quiz(c);await c.click('[data-a=home]');L('  kept',(await S(c)).learn.made.length,await c.innerText('#know'));
for(const z of ['err',{t:'x'},{t:'x',b:['a','b'],q:[{ask:'q',options:['a'],answer:9}]}]){await c.evaluate(z=>Z=z,z);await c.fill('#topic','x');await c.press('#topic','Enter');await c.waitForTimeout(150);L('  bad |',await c.innerText('#lmsg'))}
L('errors',er);await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
