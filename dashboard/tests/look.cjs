// The sidebar's lit line, the hourglass, and the figure: tapping a muscle, the lines between them, and no 3D.
const {chromium}=require('playwright');(async()=>{let bad=0;const er=[],ok=(n,x,m='')=>{if(!x)bad++;console.log(x?'ok  ':'BAD ',n,m)};
const go=async(args,W=1440,H=900)=>{const b=await chromium.launch({args}),p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>er.push(e.message));await p.clock.install({time:new Date('2027-07-14T09:00:00')});await p.goto('file://'+__dirname+'/../dist/index.html');await p.waitForTimeout(400);await p.evaluate(()=>demo.click());await p.waitForTimeout(400);return[b,p]};
const gl=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'];
await Promise.all([(async()=>{const[b,p]=await go(gl);
 const line=()=>p.evaluate(()=>{const n=document.querySelector('nav'),r=n.getBoundingClientRect(),a=n.querySelector('[aria-pressed=true]').getBoundingClientRect(),s=getComputedStyle(n,'::after'),m=new DOMMatrix(s.transform);return Math.abs(r.top+parseFloat(s.top)+m.m42+parseFloat(s.height)/2-(a.top+a.height/2))});
 for(const v of['money','brain','day']){await p.click(`nav [data-v=${v}]`);await p.waitForTimeout(700);ok('line sits on '+v,await line()<2)}
 const st=()=>p.evaluate(()=>+document.querySelector('.hg').dataset.n);
 await p.click('[data-l="25"]');ok('hourglass full before',await st()===24);await p.click('#go');await p.clock.fastForward(750000);await p.clock.runFor(1500);ok('half gone at half time',[11,12].includes(await st()),await st());ok('sand falls while running',await p.evaluate(()=>getComputedStyle(document.querySelector('.hg u')).animationPlayState)==='running');
 await p.click('#go');await p.waitForTimeout(700);ok('sand stops on pause',await p.evaluate(()=>{const s=getComputedStyle(document.querySelector('.hg u'));return s.animationPlayState==='paused'&&+s.opacity<.1}));
 await p.click('nav [data-v=body]');await p.waitForSelector('.b3');await p.waitForTimeout(1500);await p.getByRole('button',{name:'Front'}).click();await p.waitForTimeout(2500);const c=await p.locator('.b3').boundingBox();
 // the figure fills the panel, or its width when the panel is tall and narrow: chest is a quarter down it, a thigh about six tenths
 const H=Math.min(c.height,c.width*1.45);const hit=async(x,y)=>{await p.mouse.click(c.x+c.width/2+x*H,c.y+(c.height-H)/2+y*H);await p.waitForTimeout(400);return p.innerText('#mhit')};
 const a=await hit(.05,.25),q=await hit(.05,.6),s=await hit(.02,.38);ok('tap chest',/^Chest/.test(a),a);ok('tap thigh',/^Quads/.test(q),q);ok('tap abs',/^Abs/.test(s),s);
 await b.close()})(),
(async()=>{const[b,p]=await go(['--disable-gpu','--disable-3d-apis','--disable-webgl','--disable-webgl2']);await p.click('nav [data-v=body]');await p.waitForTimeout(1200);ok('no 3D shows the flat figures',await p.locator('#figs').isVisible()&&!await p.locator('.b3').count());await b.close()})()]);
console.log(bad,'bad',er)})()
