// ---------- the opening: colors race past, you break through into your background, then the page piles in ----------
// Plays once each time the dashboard is opened, never on a refresh. Any press or key skips it.
// through: the light opens onto the background. clear: nothing but the background. pile: the page starts landing
const INT={through:650,clear:1100,pile:1650},inn=$('inn');let inRaf=0,film=false,inG=null,inLate=0;
const inEase=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},inRnd=n=>{const x=Math.sin(n*91.7+3.1)*47453.5;return x-Math.floor(x)};
const inHex=h=>[0,2,4].map(k=>parseInt(h.slice(k,k+2),16)/255),INC=['ff2d46','ff5a1f','ff9f0a','ffd60a','a6e22e','24c95a','00c2a8','12c4ff','1a7bff','3b46ff','7a3cff','b832ff','ff2fb3','ff6f91'].map(inHex);
// everything is built once and the graphics card moves it, so a frame costs next to nothing
function inBuild(){if(inG&&!inG.g.isContextLost())return inG;const g=inn.getContext('webgl',{antialias:true,alpha:true,preserveDrawingBuffer:true});if(!g)return null;
 const prog=(v,f,at)=>{const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);g.attachShader(P,o)}at.forEach((n,i)=>g.bindAttribLocation(P,i,n));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return null;const u={};for(let i=g.getProgramParameter(P,g.ACTIVE_UNIFORMS);i--;){const n=g.getActiveUniform(P,i).name;u[n]=g.getUniformLocation(P,n)}return{P,u,b:g.createBuffer(),n:0}};
 // the dark with a light far off, which opens from the middle until only the page's background is left
 const room=prog('attribute vec4 c;void main(){gl_Position=vec4(c.xy,0.,1.);}',`precision highp float;uniform vec3 dark,lit;uniform vec2 size;uniform float glow,hole;
void main(){vec2 p=(gl_FragCoord.xy-size*.5)/max(size.x,size.y);float r=dot(p,p),a=1./(1.+r*300.),b=a*a,q=sqrt(r),e=hole>0.?smoothstep(hole-.3,hole+.02,q):1.,rim=hole>0.?e*(1.-e)*2.2*(1.-hole):0.;
gl_FragColor=vec4((dark+mix(lit,vec3(1.),b*b*b)*(b*b*.95+.2/(1.+r*34.))*glow)*e+lit*rim*.5,e);}`,['c']),
 // streaks of light: hot down the middle, soft at both ends
 bars=prog(`attribute vec4 c;attribute vec4 b;attribute vec4 d;uniform float go,roll,wide;uniform vec2 fit;varying vec3 col;varying float far;varying vec2 at;
void main(){float a=b.x+roll,z=mod(floor(d.x/64.)-go,150.)-34.+c.z*mod(d.x,64.);vec2 p=vec2(cos(a),sin(a))*b.y+vec2(-sin(a),cos(a))*c.x*b.z;col=d.yzw;at=c.xz;far=z;gl_Position=vec4(p*fit*wide,z*1.002-.2,z);}`,
 `precision highp float;varying vec3 col;varying float far;varying vec2 at;uniform float lum;
void main(){float x=abs(at.x)*2.,body=1.-x*x,hot=max(0.,1.-x*2.4),e=1./(1.+max(far,0.)*.011),l=lum*e*e*smoothstep(.2,4.,far)*smoothstep(0.,.1,at.y)*(1.-smoothstep(.25,1.,at.y));vec3 k=(col*body*1.15+hot*hot*.55)*l;k=min(k,1.);gl_FragColor=vec4(k,max(k.r,max(k.g,k.b)));}`,['c','b','d']);
 if(!room||!bars)return null;const fill=(o,V,n)=>{g.bindBuffer(g.ARRAY_BUFFER,o.b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(V),g.STATIC_DRAW);o.k=n;o.n=V.length/n/4};
 fill(room,[-1,-1,0,0,1,-1,0,0,-1,1,0,0,1,1,0,0],1);
 const V=[];for(let i=0;i<1300;i++){const R=n=>inRnd(i*7+n),r=1.5+Math.pow(R(1),1.5)*9,w=(.03+Math.pow(R(2),3)*.3)*(1+r*.12),at=(R(5)*150|0)*64+10+R(4)*30;for(const f of[[-.5,0],[.5,0],[.5,1],[-.5,0],[.5,1],[-.5,1]])V.push(f[0],0,f[1],0,R(0)*6.2832,r,w,0,at,...INC[R(3)*INC.length|0])}
 fill(bars,V,3);
 const use=(o,U)=>{g.useProgram(o.P);g.bindBuffer(g.ARRAY_BUFFER,o.b);for(let i=0;i<3;i++)if(i<o.k){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,o.k*16,i*16)}else g.disableVertexAttribArray(i);for(const n in U)if(o.u[n])g['uniform'+([].concat(U[n]).length)+'fv'](o.u[n],[].concat(U[n]))};
 return inG={g,room,bars,use}}
function opening(){cancelAnimationFrame(inRaf);clearTimeout(inLate);const root=document.documentElement,w=innerWidth,h=innerHeight,k=Math.min(2,devicePixelRatio||1),v=n=>getComputedStyle(document.body).getPropertyValue(n).trim().replace('#','');
 try{sessionStorage.setItem(KEY+'in',1)}catch{}
 root.classList.remove('inopen','inpush');root.classList.add('inn');inn.style.animation='none';inn.style.opacity=inn.style.background='';
 let gone=false,t0=null,t1=0,left=0,last=0,slow=0;
 // the 3D body loads after the page has landed, so it can't make the landing stutter
 const finish=now=>{if(gone)return;gone=true;cancelAnimationFrame(inRaf);root.classList.remove('inn');removeEventListener('pointerdown',skip,true);removeEventListener('keydown',skip,true);removeEventListener('resize',cut);inn.width=inn.height=1;inLate=setTimeout(()=>{root.classList.remove('inopen','inpush');inDone()},now===true?0:2000)},cut=()=>finish(true);
 const skip=e=>{if(e.type==='keydown'){if(/^(Shift|Control|Alt|Meta|Tab)$/.test(e.key)||e.metaKey||e.ctrlKey)return;e.preventDefault();e.stopPropagation()}if(t0==null)return cut();left=left||performance.now()};
 inn.width=w*k;inn.height=h*k;const T=inBuild();if(!T)return cut();const{g,room,bars,use}=T,m=Math.max(w,h),fit=[m/w,m/h],R={size:[inn.width,inn.height]};g.viewport(0,0,inn.width,inn.height);g.disable(g.DEPTH_TEST);g.enable(g.BLEND);
 addEventListener('pointerdown',skip,true);addEventListener('keydown',skip,true);addEventListener('resize',cut);
 const frame=now=>{if(gone)return;if(g.isContextLost())return cut();if(t0==null){t0=t1=now;R.dark=inHex(v('--bg'));R.lit=inHex(v('--acc'));inn.style.background='none'}
  // a background still on its way keeps the colors going a little longer, never more than 1.5 seconds
  if(last&&now-t0>INT.through-60&&!root.classList.contains('inpush')&&!$('art').complete&&t0-t1<1500)t0+=now-last;
  const t=Math.max(0,now-t0),s=(now-t1)/1000,off=left?Math.max(0,now-left)/300:0;
  if(t>=INT.through)root.classList.add('inpush');if(t>=INT.pile||left)root.classList.add('inopen');if(t>=INT.pile||off>=1)return finish();inn.style.opacity=left?1-inEase(off):'';
  // a device that can't keep up gets fewer pixels, not fewer frames
  if(last&&now-last>45&&++slow>=3&&inn.width>w*.55){slow=0;const q=Math.max(.5,inn.width/w*.62);inn.width=w*q;inn.height=h*q;R.size=[inn.width,inn.height];g.viewport(0,0,inn.width,inn.height)}last=now;
  g.clear(g.COLOR_BUFFER_BIT);if(t<INT.clear){const x=(t-INT.through)/(INT.clear-INT.through);
   R.glow=inEase(t/250)*(1+1.2*inEase((t-250)/500));R.hole=x>0?x*x*1.05+.001:0;g.blendFunc(g.ONE,g.ZERO);use(room,R);g.drawArrays(g.TRIANGLE_STRIP,0,4);
   g.blendFuncSeparate(g.ONE,g.ONE_MINUS_SRC_COLOR,g.ONE,g.ONE_MINUS_SRC_ALPHA);use(bars,{fit,go:34*s+58*s*s*s,roll:.16*s*s,wide:1.2-.4*inEase(t/1000),lum:inEase(t/180)*(1-inEase((x-.25)/.75))});g.drawArrays(g.TRIANGLES,0,bars.n)}
  inRaf=requestAnimationFrame(frame)};
 inRaf=requestAnimationFrame(frame)}
$('again').onclick=()=>{$('set').open=false;film=!!sample;if(film)told('');scrollTo(0,0);opening()};
if(document.documentElement.classList.contains('inn')){if(document.hidden){const go=()=>{if(!document.hidden){document.removeEventListener('visibilitychange',go);opening()}};document.addEventListener('visibilitychange',go)}else opening()}else inDone();
