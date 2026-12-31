// ---------- cardio, vitamins and minerals, and how the fat loss is going ----------
// what is counted: key, name, unit, a day's worth (FDA daily value), most believable in one entry, then a limit note
const NU=[['fib','Fiber','g',28,200],['na','Sodium','mg',2300,20000,'limit'],['k','Potassium','mg',4700,20000],['mg','Magnesium','mg',420,5000],['ca','Calcium','mg',1300,10000],['fe','Iron','mg',18,500],['vd','Vitamin D','mcg',20,2500,100]];
const r1=x=>Math.round(x*10)/10,nuIn=j=>{const x={};for(const[k,,,,hi]of NU){const q=nn(j?.[k],0,hi);if(q!=null)x[k]=r1(q)}return Object.keys(x).length?x:null};
// a day's totals. Food is an estimate; a supplement counts what its label says, once for each tick
function nut(D){const sup=SUPS().filter(s=>(D.sup||[]).includes(s.id)&&s.x),t={food:{},sup:{},n:(D.food||[]).length,x:(D.food||[]).filter(f=>f.x).length};
 for(const f of D.food||[])for(const[k,v]of Object.entries({kcal:f.kcal,p:f.p,...f.x}))if(v!=null)t.food[k]=(t.food[k]||0)+v;
 for(const s of sup)for(const[k,v]of Object.entries(s.x))if(v!=null)t.sup[k]=(t.sup[k]||0)+v;return t}
const nuSum=(D,k)=>{const t=nut(D);return t.food[k]==null&&t.sup[k]==null?null:r1((t.food[k]||0)+(t.sup[k]||0))};
// targets are only ever what the person typed. Blank means no target, and nothing makes one up
const pGoal=()=>S().pgoal||null,cGoal=()=>S().cgoal||null;
const nfmt=x=>r1(x).toLocaleString('en-US');
// ---------- meals saved for one tap ----------
// {id, n, says: other names for it, kcal, p, x, cr: grams of creatine in the usual one}. They live in the profile, never in here
const MEALS=()=>S().meals||[],mealItem=(m,cr)=>{const g=cr??m.cr;return{n:m.n,kcal:m.kcal,p:m.p,...(m.x?{x:{...m.x}}:{}),...(g?{cr:g}:{}),m:m.id}};
const crNum=w=>WN[w]||(/^an?$/.test(w)?1:+w),CR='(\\d+(?:\\.\\d+)?|an?|one|two|three) ?(g|grams?|scoops?|servings?)(?: of)? creatine';
// grams of creatine in "10 g creatine" or "2 scoops of creatine", 0 for none, null when it says something else
function crSaid(s,m){if(/^(?:no|without(?: any)?) creatine$/.test(s))return 0;const q=new RegExp('^(?:with )?'+CR+'$').exec(s);if(!q)return null;return nn(crNum(q[1])*(/^g/.test(q[2])?1:m.cr||5),.5,30)}
// "made the protein shake", "had my shake with 10 g creatine for lunch" -> the food to log, or null when any word is left over
function mealSaid(s){let q=s.replace(/ (?:today|this morning|this afternoon|just now|now)$/,'').replace(/ (?:for|as) (?:my )?(?:breakfast|lunch|dinner|a snack)$/,'');const v=/^(?:i )?(?:just )?(?:made|had|drank|ate|finished|downed) /.exec(q);if(v)q=q.slice(v[0].length);q=q.replace(/^(?:my|the|a|another|one)(?: usual| normal)? /,'');
 for(const m of MEALS())for(const n of[m.n,...(m.says||[])].map(x=>x.toLowerCase()).sort((a,b)=>b.length-a.length))if(q===n||q.startsWith(n+' ')){const r=q.slice(n.length).trim();if(!r)return mealItem(m);const c=crSaid(r.replace(/^(?:with |and |\+ ?|w\/ ?)/,''),m);if(c!=null)return{...mealItem(m,c),cr:c||undefined}}
 return null}
const mealSay=f=>`${f.n}: ${[f.kcal!=null&&`${f.kcal} cal`,f.p!=null&&`${f.p} g protein`,f.cr&&`${nfmt(f.cr)} g creatine`].filter(Boolean).join(', ')}`;
let mealAt=0;function mealTap(id){const m=MEALS().find(m=>m.id===id);if(!m||Date.now()-mealAt<800)return;mealAt=Date.now();const r=apply({food:[mealItem(m)]},bk());draw();told(r.t,r.u);refocus(`[data-ml="${id}"]`)}
// ---------- supplement labels ----------
// {id or n, serving, kcal, p, the keys in NU, other:[{n,amt,u}]}, all for one usual dose
function labelIn(j){const x={...nuIn(j)};for(const[k,hi]of[['kcal',2000],['p',200]]){const q=nn(j?.[k],0,hi);if(q!=null)x[k]=r1(q)}
 const o=(Array.isArray(j?.other)?j.other:[]).slice(0,12).filter(q=>str(q?.n)&&nn(q.amt,0,1e6)!=null).map(q=>({n:str(q.n).slice(0,40),amt:+q.amt,u:str(q.u).slice(0,8)}));
 return Object.keys(x).length||o.length?{sv:str(j.serving).slice(0,40),x,o}:null}
const supTxt=s=>s.x?[s.sv,...NU.filter(([k])=>s.x[k]).map(([k,n,u])=>`${n} ${nfmt(s.x[k])} ${u}`),...(s.x.p?[`Protein ${nfmt(s.x.p)} g`]:[]),...(s.o||[]).map(q=>`${q.n} ${nfmt(q.amt)}${q.u?' '+q.u:''}`)].filter(Boolean).join(', '):'Add a photo of the label to count what’s in it';
// a label counts from a photo of one, or, when typed, only for the numbers in the message. Whatever is left out is said
const WN={one:1,two:2,three:3,four:4,five:5,six:6,half:.5};
function labelOk(a,txt){if(!a.label?.length)return[];const no=t=>{a.note=[a.note,t].filter(Boolean).join(', and ')};
 if(a.photo){if(!(a.food.length||a.lifts.length||a.cardio.length)||/\blabels?\b|supplement facts/i.test(txt))return a.label;no('the supplement label, so send it on its own or say “label”');return[]}
 const B=[...(txt.replace(/(\d),(?=\d{3})/g,'$1').match(/\d+(?:\.\d+)?|\.\d+/g)||[]).map(Number),...(txt.toLowerCase().match(/\b(?:one|two|three|four|five|six|half)\b/g)||[]).map(w=>WN[w])];
 // the same amount in another unit (g, mg, mcg, IU), or for a few of them ("two capsules, 500 mg each")
 const P=[...B,...B.flatMap((x,i)=>B.filter((_,k)=>k!==i).map(y=>x*y))],N=P.flatMap(x=>[x,x*1000,x/1000,x/40]),has=v=>N.some(x=>Math.abs(x-v)<=Math.max(.051,v*.001)),unit=/\d ?(?:g|mg|mcg|µg|iu|grams?|cals?|calories)\b/i.test(txt);let cut=0;
 const L=a.label.map(q=>{const x=Object.fromEntries(Object.entries(q.l.x).filter(([,v])=>v&&unit&&has(v))),o=q.l.o.filter(z=>unit&&has(z.amt)),n=(q.l.sv.match(/\d+(?:\.\d+)?/)||[])[0];if(Object.values(q.l.x).filter(Boolean).length>Object.keys(x).length||q.l.o.length>o.length)cut=1;return{...q,l:{sv:n&&B.includes(+n)?q.l.sv:'',x,o}}}).filter(q=>Object.keys(q.l.x).length||q.l.o.length);
 if(cut)no('some amounts that weren’t in your message, so I left them out');return L}
// ---------- cardio ----------
const CV={ran:'Run',run:'Run',running:'Run',jogged:'Jog',jog:'Jog',walked:'Walk',walk:'Walk',walking:'Walk',biked:'Bike',bike:'Bike',cycled:'Bike',cycling:'Bike',hiked:'Hike',hike:'Hike',swam:'Swim',swim:'Swim',swimming:'Swim',rowed:'Row machine',row:'Row machine',rower:'Row machine',rowing:'Row machine',stairs:'Stairs'};
const CN=/^(?:(?:incline|outdoor|indoor|stationary|assault|easy|spin) )*(?:treadmill|walk(?:ed|ing)?|ran|run(?:ning)?|jog(?:ged)?|bike[d]?|cycl(?:ed|ing)|spin(?: class)?|hik(?:ed|e)|sw(?:am|im|imming)|row(?:ed|er|ing)?|elliptical|stairs?(?: ?(?:master|climber|mill|stepper))?|cardio|jump rope)(?: (?:treadmill|machine|walk|run|bike))?$/;
const isCardio=n=>CN.test(n.toLowerCase().trim())||/treadmill|elliptical|stair ?(?:master|climb|mill)|cardio/i.test(n);
// "walked 20 min at 12% incline 3.1 mph" -> a session, or null when any word is left over. more: only the numbers, for the piece after a comma
function cardioSaid(s,more){const o={};let q=' '+s+' ';const g=(re,f)=>{const m=re.exec(q);if(m){f(m);q=q.replace(m[0],' ')}};
 g(/(?<!\d ?)\b(?:avg |average )?(?:hr|heart rate)(?: of| is| was)? (\d+)(?: ?bpm)?\b/,m=>o.hr=+m[1]);g(/\b(\d+) ?bpm\b/,m=>o.hr=+m[1]);
 g(/\bincline(?: of| at| is| was)? (\d+(?:\.\d+)?) ?(?:%|percent)?/,m=>o.inc=+m[1]);g(/\b(\d+(?:\.\d+)?) ?(?:%|percent)?(?: incline|(?<=%|percent))/,m=>o.inc=+m[1]);
 g(/\b(\d+(?:\.\d+)?) ?mph\b/,m=>o.mph=+m[1]);g(/\blevel (\d+)\b/,m=>o.lvl=+m[1]);g(/\b(\d+) ?(?:cals?|calories|kcal)\b/,m=>o.cal=+m[1]);
 g(/\b(\d+(?:\.\d+)?) ?(miles?|mi|km|k)\b/,m=>o.mi=+m[1]*(m[2][0]==='k'?.621371:1));
 g(/\b(\d+(?:\.\d+)?) ?(?:meters?|metres?)\b/,m=>o.mi=m[1]/1609.344);g(/\b(\d{3,}) ?m\b/,m=>o.mi=m[1]/1609.344); // "400 m" is a distance, "40 m" is minutes
 g(/\b(\d+(?:\.\d+)?) ?(?:hours?|hrs?|h)\b(?: (?:and )?(\d+) ?(?:minutes?|mins?|m)\b)?/,m=>o.min=m[1]*60+ +(m[2]||0));g(/\b(\d+(?:\.\d+)?) ?(?:minutes?|mins?|m)\b/,m=>o.min=(o.min||0)+ +m[1]);
 const n=q.replace(/\b(?:i|did|for|at|on|the|a|an|of|in|with|and|burned|it|was|is)\b/g,' ').replace(/\s+/g,' ').trim();if(more){const c=!n&&cardioIn({n:'x',...o});return c&&Object.keys(c).length>1?c:null}
 const c=CN.test(n)&&cardioIn({n:cap(n.split(' ').map((w,i,a)=>a.length<2?CV[w]||w:w==='walked'?'walk':w==='ran'?'run':w).join(' ')),...o});return c&&(c.min||c.mi)?c:null}
// "incline was 12%" corrects the last session of the day
const cardioFix=(s,on)=>(on?/^(?:the |my )?(?:incline|speed|heart rate|hr|level)\b/:/^(?:the |my )?(?:incline|speed|level)\b/).test(s)?cardioSaid(s.replace(/^((?:the |my )?speed) (?:is |was )?/,''),1):null;
const fixSay=c=>[c.min&&mm(c.min),c.mi&&`${c.mi} mi`,c.inc&&`${c.inc}% incline`,c.mph&&`${c.mph} mph`,c.lvl&&`level ${c.lvl}`,c.hr&&`${c.hr} bpm`,c.cal&&`${c.cal} calories`,c.climb&&`${c.climb} ft climbed`].filter(Boolean).join(', ');
// everything is checked again here, whoever read it. Some machines show feet climbed where others show percent
function cardioIn(j){const o={n:str(j.n)&&cap(str(j.n))},f=(k,lo,hi)=>{const q=nn(j[k],lo,hi);if(q!=null&&q>0)o[k]=Math.round(q*100)/100};f('min',.1,1000);f('mi',.01,300);f('inc',.1,40);f('mph',.1,60);f('hr',30,240);f('cal',1,6000);f('climb',1,40000);f('lvl',1,100);
 if(j.inc>40&&!o.climb&&j.inc<40000)o.climb=Math.round(j.inc);return o}
const grade=c=>c.inc?[c.inc,'']:c.climb&&c.mi?[r1(100*c.climb/(c.mi*5280)),'about ']:null;
const mm=x=>x>=60?hm(x):`${r1(x)} min`,carMin=k=>(peek(k).cardio||[]).reduce((a,c)=>a+(c.min||0),0),moved=D=>!!(D.lifts?.length||D.cardio?.length);
const back7=(n=7)=>[...Array(n)].map((_,i)=>{const d=bd();d.setDate(d.getDate()-(n-1)+i);return d});
const carSay=c=>[c.n,c.min&&mm(c.min),c.mi&&`${c.mi} mi`,c.inc&&`${c.inc}% incline`].filter(Boolean).join(' ');
function cardio(k,D){const L=D.cardio||[],W=back7(),T=W.map(d=>carMin(iso(d))),sum=Math.round(T.reduce((a,b)=>a+b,0)),top=Math.max(30,...T);
 $('cwk').textContent=sum;put($('cgoal'),cGoal());$('cbar').firstElementChild.style.width=(cGoal()?Math.min(100,100*sum/cGoal()):0)+'%';
 $('cdays').innerHTML=W.map((d,i)=>`<div class="${iso(d)===k?'now':''}"><i style="height:calc((100% - 19px)*${T[i]?Math.max(.08,T[i]/top):0})"></i><small>${d.toLocaleDateString('en-US',{weekday:'narrow'})}</small></div>`).join('');$('cdays').setAttribute('aria-label','Cardio minutes, last 7 days: '+T.map(x=>Math.round(x)).join(', '));
 $('clst').innerHTML=L.map(c=>{const g=grade(c),mph=c.mph||(c.mi&&c.min?r1(c.mi/c.min*60):0),F=[c.min&&['Time',mm(c.min)],c.mi&&['Distance',`${c.mi} mi`],g&&['Incline',`${g[1]}${g[0]}%`],mph&&['Speed',`${mph} mph`],c.lvl&&['Level',c.lvl],c.hr&&['Heart rate',`${c.hr} bpm`],c.climb&&['Climbed',`${c.climb.toLocaleString('en-US')} ft`],c.cal&&['Machine calories',c.cal.toLocaleString('en-US')]].filter(Boolean);
  return`<li class="ccd"><div class="lch"><h3>${esc(c.n)}</h3><button class="x" data-cx="${esc(c.id)}" aria-label="Remove ${esc(c.n)}">✕</button></div><dl>${F.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></li>`}).join('')||'<li><p class="empty">Nothing yet. Send a photo of the machine, or say “walked 20 min at 12% incline”.</p></li>'}
function cardioTap(id){const k=bk(),D=day(k),c=D.cardio.find(c=>c.id===id),was={[k]:nowOf(k)};D.cardio=D.cardio.filter(x=>x!==c);save(k);keepUndo(was);draw();told(`Removed ${c.n}.`,1)}
$('cform').onsubmit=e=>{e.preventDefault();const n=$('cfn').value.trim(),a=$('cfm').value.trim(),b=$('cfd').value.trim(),m=a?dur(/^\d+(\.\d+)?$/.test(a)?a+' min':a)??nn(a,.1,1000):null,d=b?nn(b,.01,300):null;if(!n)return $('cfn').focus();if(a&&!m||b&&!d)return told(`“${a&&!m?a:b}” doesn’t look right, so I didn’t add it.`);if(!m&&!d)return $('cfm').focus();
 const r=apply({cardio:[cardioIn({n,min:m,mi:d})]},bk());for(const i of['cfn','cfm','cfd'])$(i).value='';draw();told(r.t,r.u)};
$('cgoal').onchange=$('pgoal').onchange=e=>{const t=e.target,p=t.id==='pgoal',q=t.value.trim()?nn(t.value.replace(/[^\d.]/g,''),p?30:10,p?400:2000):0;if(q==null)told(`“${t.value}” doesn’t look like ${p?'grams':'minutes'}.`);else S()[t.id]=q?Math.round(q):null;save('profile');t.value=(p?pGoal():cGoal())??'';draw()};
// ---------- vitamins and minerals ----------
function nutrition(D){const t=nut(D);$('nun').textContent=t.n>t.x&&t.n?t.x?`${t.x} of ${t.n} foods estimated`:'Not estimated for this food yet':'';
 $('nul').innerHTML=NU.map(([k,n,u,dv,,lim])=>{const f=t.food[k]||0,s=t.sup[k]||0,a=f+s,any=t.food[k]!=null||t.sup[k]!=null,m=Math.max(dv,a),over=lim==='limit'?a>dv:lim&&a>lim,note=lim==='limit'?over?'Over the daily limit':'Stay under':over?`Over ${lim} ${u}, the upper limit for adults`:a>=dv?'Done':'';
  return`<li class="${over?'toomuch':''}"><b>${n}</b><span>${any?nfmt(a):'–'} <small>${lim==='limit'?'/':'of'} ${dv.toLocaleString('en-US')} ${u}</small></span><div class="mt" role="img" aria-label="${n}: ${any?nfmt(a):'nothing yet'} of ${dv} ${u}. ${nfmt(f)} from food, ${nfmt(s)} from supplements"><i style="width:${100*f/m}%"></i><i class="s" style="width:${100*s/m}%"></i></div><small class="nt">${note}</small></li>`}).join('')}
// ---------- fat loss: weight, protein, cardio, and whether the lifts are holding ----------
// each lift's latest day against its best in the six weeks before
function holding(){const e=bk(),M=new Map(),from=n=>{const d=bd();d.setDate(d.getDate()-n);return iso(d)};for(const k of Object.keys(S().days).filter(k=>k<=e&&k>from(56)).sort())for(const l of S().days[k].lifts||[]){const R=setRows(l);if(!R.length)continue;const q=liftKey(l.n);if(!M.has(q))M.set(q,[]);M.get(q).push([k,R])}
 const r={up:0,same:0,down:0};for(const A of M.values()){const lb=A.some(([,R])=>R.some(s=>s.w)),P=A.map(([k,R])=>[k,Math.max(...R.map(s=>lb?(s.w||0)*(1+s.r/30):s.r))]).filter(p=>p[1]>0),z=P.pop();if(!z||z[0]<=from(14)||!P.length)continue;const c=z[1]/Math.max(...P.map(p=>p[1]));r[c>1.01?'up':c>=.97?'same':'down']++}return r}
// pounds a week from every weigh-in of the last four weeks, once they cover ten days
function pace(){const L=back7(28).map((d,i)=>[i,peek(iso(d)).v?.weight]).filter(p=>p[1]);if(!L.length)return{n:0};const av=L.slice(-7).filter(p=>p[0]>L.at(-1)[0]-7),o={n:L.length,now:r1(av.reduce((a,p)=>a+p[1],0)/av.length),span:L.at(-1)[0]-L[0][0]};
 if(L.length>2&&o.span>=10){const mx=L.reduce((a,p)=>a+p[0],0)/L.length,my=L.reduce((a,p)=>a+p[1],0)/L.length;o.wk=r1(7*L.reduce((a,p)=>a+(p[0]-mx)*(p[1]-my),0)/L.reduce((a,p)=>a+(p[0]-mx)**2,0));o.pc=100*o.wk/my}return o}
function fatloss(k,D){const aim=me().aim;$('flh').textContent={muscle:'Building muscle',healthy:'Staying healthy'}[aim]||'Fat loss';const P=pace(),H=holding(),hn=H.up+H.same+H.down,full=back7(8).slice(0,7).map(d=>peek(iso(d))).filter(d=>(d.food||[]).some(f=>f.p!=null)),avg=q=>full.length?Math.round(full.reduce((a,d)=>a+(nuSum(d,q)||0),0)/full.length):null,pg=pGoal(),p=Math.round(nuSum(D,'p')||0),cm=Math.round(back7().reduce((a,d)=>a+carMin(iso(d)),0)),held=hn&&!H.down;
 const C=[['Weight',P.now?`${P.now} <small>lb</small>`:'–',P.wk!=null?P.wk?`${P.wk<0?'Down':'Up'} ${Math.abs(P.wk)} lb a week`:'Holding steady':P.n?'A pace shows after 10 days of weigh-ins':'Say “weight 190” to start'],
  ['Protein',`${p} <small>${pg?`of ${pg} `:''}g</small>`,full.length?`${avg('p')} g and ${avg('kcal').toLocaleString('en-US')} cal a day lately`:'Averages start tomorrow'],
  ['Cardio',`${cm} <small>${cGoal()?`of ${cGoal()} `:''}min</small>`,'last 7 days'],
  ['Strength',hn?`${H.up+H.same} <small>of ${hn} ${hn===1?'lift':'lifts'} up or holding</small>`:'–',hn?[H.up&&`${H.up} up`,H.same&&`${H.same} holding`,H.down&&`${H.down} down`].filter(Boolean).join(', '):'Shows once you repeat a lift']];
 $('fls').innerHTML=C.map(([a,b,c])=>`<div><h3>${a}</h3><p class="big">${b}</p><small>${c}</small></div>`).join('');
 $('flw').textContent=P.pc==null?'':aim&&aim!=='fat'?P.pc<-1?'Dropping faster than 1% of your weight a week, which can cost muscle.':P.pc<=-.25?'Weight coming down.':P.pc<.25?H.up>H.down?'Weight steady, lifts going up.':'Weight is steady.':aim==='muscle'&&H.up>H.down?'Weight and lifts both going up.':'Weight is going up.':P.pc<-1?'Faster than 1% of your weight a week, which can cost muscle. Eat a little more.':P.pc<=-.25?held?'Good pace: weight coming down, lifts holding.':'Good pace for losing fat and keeping muscle.':P.pc<.25?H.up>H.down?'Weight steady, lifts going up.':'Weight is steady.':'Weight is going up.'}
