// the three games inside the real page: play, save best, reload, stop, leave, preview never saves
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),er=[],L=(...a)=>console.log(...a);
await Promise.all([[1440,900],[390,844]].map(async([w,h])=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<500}),p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>er.push(w+' '+e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&er.push(m.text()));
await p.clock.install({time:new Date('2027-03-20T09:00:00')});await p.goto('file://'+require('path').join(__dirname,'../dist/index.html'));await p.clock.runFor(300);await p.click('nav [data-v=mind]');await p.clock.runFor(200);
const names=await p.locator('[data-arc]').allInnerTexts();L(w,'cards',names.length,names.map(n=>n.replace(/\n/g,' | ')));
const best=()=>p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.lockedin||'{}').learn?.best||null));
const start=async i=>{await p.locator('.arc [data-arc]').nth(i).click();await p.clock.runFor(100);await p.locator('#arc .gx-go').click();await p.clock.runFor(300)};
const until=async(s,max)=>{for(let i=0;i<max;i++){await p.clock.runFor(1000);if(await p.locator('.ares').count())return i+1;const bo=await p.evaluate(()=>{const b=document.querySelector('.gx-boons .gx-b');b?.click();return!!b});if(bo)L(w,'   was waiting on an upgrade pick')}return'never ended: '+s+' '+await p.innerText('#arc')};
// Last Stand: answer sums
await start(2);const solve=()=>p.evaluate(()=>{const q=document.querySelector('.gx-q')?.textContent,B=[...document.querySelectorAll('.gx-four .gx-b')],bo=document.querySelector('.gx-boons .gx-b');if(bo){bo.click();return'boon'}if(!q||!/\d/.test(q)||B[0].classList.contains('gx-off')||B.some(b=>b.classList.contains('gx-yes')))return;const v=eval(q.replace(/×/g,'*').replace(/−|–/g,'-').replace(/÷/g,'/'));const x=B.find(b=>b.children[1].textContent.replace('−','-')==v);x?.click();return x?1:'no answer for '+q+' = '+v});
let good=0,bad=new Set();for(let i=0;i<60;i++){const r=await solve();if(r===1)good++;else if(typeof r==='string'&&r!=='boon')bad.add(r);await p.clock.runFor(400)}
await p.locator('#arc').screenshot({path:__dirname+`/../shots/g2-last-${w}.png`});L(w,'last stand right',good,'odd',[...bad]);L(w,'  then idle, seconds to end',await until('last',90),'|',(await p.innerText('.ares')).replace(/\n/g,' '),'| saved',await best());
await p.locator('#gamec').screenshot({path:__dirname+`/../shots/g2-res-${w}.png`});
await start(1);await p.locator('#arc').screenshot({path:__dirname+`/../shots/g2-clash-${w}.png`});L(w,'clash idle ends after',await until('clash',120),(await p.innerText('.ares')).replace(/\n/g,' '),await best());
await start(0);await p.clock.runFor(4200);await p.locator('#arc').screenshot({path:__dirname+`/../shots/g2-echo-${w}.png`});L(w,'echo idle ends after',await until('echo',150),(await p.innerText('.ares')).replace(/\n/g,' '));
await start(0);await p.click('#gstop');L(w,'stop returns cards',await p.locator('.arc [data-arc]').count(),await p.isVisible('#gstop'));
await start(2);await p.click('nav [data-v=money]');await p.clock.runFor(1000);await p.click('nav [data-v=mind]');await p.clock.runFor(200);L(w,'leaving ends it',await p.locator('.gx').count(),await p.locator('.arc [data-arc]').count());
await start(2);await p.locator('[data-g=go]').click();await p.clock.runFor(300);L(w,'brain mix ends it',await p.locator('.gx').count(),await p.isVisible('#bgame .pad'));
await p.reload();await p.clock.runFor(300);await p.click('nav [data-v=mind]');L(w,'after reload',await p.locator('.arc em').allInnerTexts(),'sideways',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
const b0=await best();await p.evaluate(()=>{set.open=true});await p.click('#demo');await p.evaluate(()=>{set.open=false});await start(2);for(let i=0;i<8;i++){await solve();await p.clock.runFor(500)}await until('s',90);L(w,'preview leaves best alone',b0===await best(),await p.locator('.ares').count());await c.close()}));
L('errors',er);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)})
