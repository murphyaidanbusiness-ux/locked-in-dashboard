// Instagram goal fills itself in, with a stand-in for the connector
const {chromium}=require('playwright');const D=(require('path').join(__dirname,'..')+'/');
(async()=>{const b=await chromium.launch(),er=[];let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok  ':'BAD ',n,x)};
const init=o=>{window.calls=[];const R=f=>({payload:{result:{instagram:{followers:f,as_of:new Date().toISOString()}}}});
 const m={watchTool:(s,t,i,f)=>{if(s==='Upload Post'){calls.push([t,i]);window.fire=f;if(o.deny&&!window.okd)setTimeout(()=>f({type:'error',error:{code:'approval_required'}}),20);else if(o.junk)setTimeout(()=>f({type:'data',result:{payload:{result:{instagram:{success:false,followers:'<img src=x onerror=window.__x=1>'}}}}}),20);else setTimeout(()=>f({type:'data',result:R(12406)}),20)}return()=>{}},callTool:async(s,t,i)=>{if(s==='Upload Post'){window.okd=1;return R(12500)}return{payload:{calendars:[]}}}};
 window.claude={use:async k=>k==='mcp'?(o.none?null:m):null};
 if(!localStorage.lockedin)localStorage.lockedin=JSON.stringify({habits:[],days:{},goals:[{n:'$8k a month',now:'',to:'8,000'},{n:'50K on Instagram',now:'',to:'50,000'},{n:'165–170 lb, lean',now:'',to:'165-170'}]});
 if(o.old){const d=new Date();d.setDate(d.getDate()-3);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');localStorage['lockedinig']=JSON.stringify({f:12000,at:+d,h:{[k]:12000}})}};
const open=async(o,w=1440)=>{const p=await(await b.newContext({viewport:{width:w,height:900},timezoneId:'Etc/GMT+7'})).newPage();p.on('pageerror',e=>er.push(e.message));await p.addInitScript(init,o);await p.goto('file://'+D+'dist/index.html');await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('nav [data-v=goals]').click());await p.waitForTimeout(300);return p};
const now=p=>p.inputValue('#g1now'),sm=p=>p.locator('.goal').nth(1).locator('small').innerText();
let p=await open({old:1});ok('live number',await now(p)==='12,406',await now(p));ok('note',/as of/.test(await sm(p))&&/\+406 since/.test(await sm(p)),await sm(p));ok('read only',await p.evaluate(()=>g1now.readOnly));ok('one read, right input',await p.evaluate(()=>calls.length===1&&JSON.stringify(calls[0])==='["get_analytics",{"profileUsername":"default","platforms":["instagram"]}]'));
await p.screenshot({path:D+'shots/ig_d.png'});
await p.fill('#said','instagram 30k');await p.press('#said','Enter');await p.waitForTimeout(400);ok('typing does not fight it',await now(p)==='12,406',await p.innerText('#told'));
await p.evaluate(()=>fire({type:'error',error:{code:'upstream_error'}}));ok('keeps last number on failure',await now(p)==='12,406'&&/didn’t answer/.test(await sm(p)),await sm(p));
await p.evaluate(()=>{set.open=true});await p.click('#demo');await p.waitForTimeout(200);ok('preview uses sample',await now(p)==='13');
p=await open({deny:1});ok('denied: connect button',await p.locator('[data-ig]').count()===1,await sm(p));await p.click('[data-ig]');await p.waitForTimeout(300);ok('connects',await now(p)==='12,500',await now(p));
p=await open({junk:1});ok('junk ignored',await now(p)===''&&!(await p.evaluate(()=>window.__x)));
p=await open({none:1});ok('no connector',/Type/.test(await sm(p)));await p.fill('#said','instagram 12.4k');await p.press('#said','Enter');await p.waitForTimeout(300);ok('typed still works',await now(p)==='12,400',await now(p));
p=await open({old:1},390);const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok('phone no overflow',o<=0,o);await p.locator('#goals').screenshot({path:D+'shots/ig_p.png'});
ok('no errors',!er.length,er.join('|'));console.log(bad?bad+' BAD':'ALL OK');await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})