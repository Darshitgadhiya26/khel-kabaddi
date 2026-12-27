/* The scoreboard, raid clock, player name and point calls as lit 3D panels in front of the arena.
   The page still lays them out (so every screen size, screen readers and the plain look keep working); this file reads that layout,
   paints the words into textures and draws bevelled panels with their own floodlight reflections, shadows, glow and motion blur.
   Nothing is painted again unless a word or number changes. */
(function(){
const $=s=>document.querySelector(s),cl=(v,a,b)=>Math.min(b,Math.max(a,v)),hyp=Math.hypot;
let S,C,T3,NZ,EV,geo,board,on=false,W=1,H=1,dp=1,dirty=7,t=0,G={},seen={},sway={x:0,y:0,vx:0,vy:0,yaw:null,pit:null},boot=false;
/* ---------- maps made in code ---------- */
const rnd=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(4711);
function field(n,sx,sy){const g=[...Array(sx*sy)].map(rnd),o=new Float32Array(n*n),f=x=>x*x*(3-2*x);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*sx,v=y/n*sy,i=u|0,j=v|0,a=f(u-i),b=f(v-j),q=(p,r)=>g[(r%sy)*sx+p%sx];o[y*n+x]=(q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b}return o}
/* red: film grain. green: paper fibres, also the roughness map. blue and alpha: the small-scale normal map worked out from the fibres */
function maps(){const n=256,a=field(n,9,120),b=field(n,120,9),c=field(n,40,40),D=new Uint8Array(n*n*4),h=new Float32Array(n*n);for(let i=0;i<n*n;i++)h[i]=a[i]*.36+b[i]*.26+c[i]*.2+rnd()*.18;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,X=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],Y=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x];D[i*4]=rnd()*255;D[i*4+1]=cl((h[i]-.5)*1.7+.5,0,1)*255;D[i*4+2]=cl(.5+X*.9,0,1)*255;D[i*4+3]=cl(.5+Y*.9,0,1)*255}
 NZ=new THREE.DataTexture(D,n,n);NZ.wrapS=NZ.wrapT=THREE.RepeatWrapping;NZ.magFilter=THREE.LinearFilter;NZ.minFilter=THREE.LinearMipmapLinearFilter;NZ.generateMipmaps=true;NZ.needsUpdate=true;
 // the light all round the arena: warm floodlight banks over dark stands and the mat below
 const k=document.createElement('canvas');k.width=256;k.height=128;const g=k.getContext('2d'),q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#3a1d18');q.addColorStop(.42,'#5b2a2a');q.addColorStop(.56,'#3a1522');q.addColorStop(.66,'#1f6a68');q.addColorStop(1,'#134a4c');g.fillStyle=q;g.fillRect(0,0,256,128);
 for(let i=0;i<8;i++){const x=16+i*32,r=g.createRadialGradient(x,30,0,x,30,17);r.addColorStop(0,'#fff6df');r.addColorStop(.3,'#ffd792');r.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=r;g.fillRect(x-18,12,36,36)}for(let i=0;i<260;i++){g.fillStyle=['#e58a4a','#d8c3a4','#b8473a'][i%3];g.globalAlpha=.3;g.fillRect(rnd()*256,52+rnd()*22,1.6,1.6)}
 EV=new THREE.CanvasTexture(k);EV.wrapS=THREE.RepeatWrapping;EV.minFilter=THREE.LinearMipmapLinearFilter;EV.generateMipmaps=true;
 skin(h,n)}
/* the same grain, and a lit button face, for the parts of the UI that stay on the page */
function skin(h,n){const R=document.documentElement.style,mk=(w,f)=>{const k=document.createElement('canvas');k.width=k.height=w;const g=k.getContext('2d'),d=g.createImageData(w,w);for(let y=0;y<w;y++)for(let x=0;x<w;x++){const o=f(x,y);d.data.set(o,(y*w+x)*4)}g.putImageData(d,0,0);return`url(${k.toDataURL()})`};
 R.setProperty('--grain',mk(128,(x,y)=>{const v=(h[(y*2)*n+x*2]-.5)*1.5+(rnd()-.5)*.55;return v>0?[255,226,176,cl(v*46,0,30)]:[14,2,8,cl(-v*62,0,40)]}));
 const L=(a=>{const l=hyp(...a);return a.map(v=>v/l)})([-.42,-.72,.62]);
 R.setProperty('--disc',mk(176,(x,y)=>{const u=(x-87.5)/87.5,v=(y-87.5)/87.5,r=hyp(u,v);if(r>1)return[0,0,0,0];const e=cl((r-.8)/.2,0,1),b=e*e*1.15+r*.16,i=((y*3)%n)*n+(x*3)%n,mx=(h[i]-.5)*.14,nx=u/(r||1)*b+mx,ny=v/(r||1)*b+mx,l=hyp(nx,ny,1),d=(nx*L[0]+ny*L[1]+L[2])/l,z=2*d/l-L[2],s=Math.pow(Math.max(0,z),26)*.75,k=(d-L[2])*1.05+s*(.7+h[i]*.6);return k>0?[255,233,190,cl(k*205,0,190)]:[18,3,10,cl(-k*225,0,185)]}))}
/* ---------- shaders ---------- */
const VS='uniform vec2 S;uniform float M;varying vec2 q;varying vec3 P,X,Y,N;void main(){vec2 p=position.xy*(S+2.*M);q=vec2(p.x+S.x*.5,S.y*.5-p.y);vec4 v=modelViewMatrix*vec4(p,0.,1.);P=v.xyz;X=normalize((modelViewMatrix*vec4(1.,0.,0.,0.)).xyz);Y=normalize((modelViewMatrix*vec4(0.,1.,0.,0.)).xyz);N=cross(X,Y);gl_Position=projectionMatrix*v;}';
const SD=`precision highp float;uniform vec2 S,K;uniform float ptr,op,time;varying vec2 q;
float lt(float a,float w){return 1.-smoothstep(-w,w,a);}
float smx(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float sd(vec2 p){float l=(K.x*p.y/S.y-p.x)*inversesqrt(1.+K.x*K.x/(S.y*S.y)),r=(p.x-S.x+K.y*p.y/S.y)*inversesqrt(1.+K.y*K.y/(S.y*S.y)),d=smx(smx(-p.y,p.y-S.y,3.),smx(l,r,3.),6.);
 if(ptr>0.){vec2 a=p-vec2(S.x*.5,S.y);d=min(d,max((abs(a.x)+a.y-ptr)*.707,-a.y-3.));}return d;}`;
const FS=SD+`uniform sampler2D map,map2,nz,ev;uniform vec3 A,A2,B,ink,gc,rg,rc;uniform vec2 gr;uniform float split,strip,bg,rough,glow,roll,vel,sweep,yaw,px,ringP,lay,lay2;varying vec3 P,X,Y,N;
vec4 tx(sampler2D s,vec2 p,float b){vec2 u=p/S;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec4(0.);return texture2D(s,vec2(u.x,1.-u.y),b);}
vec4 one(vec2 p,float b){return roll<1.?tx(map2,p+vec2(0.,roll*S.y),b)+tx(map,p-vec2(0.,(1.-roll)*S.y),b):tx(map,p,b);}
/* motion blur: the number is smeared along the way it moves */
vec4 ct(vec2 p,float b){if(vel<.5)return one(p,b);vec4 c=vec4(0.);for(int i=0;i<7;i++)c+=one(p+vec2(0.,(float(i)/6.-.5)*vel),b);return c/7.;}
vec3 sky(vec3 r,float b){float a=atan(r.x,r.z)*.15915+yaw;vec3 c=texture2D(ev,vec2(a,asin(clamp(r.y,-1.,1.))*.31831+.5),b).rgb;return c*c*(1.+7.*c.r*c.r*c.r*c.g);}
void main(){float d=sd(q),cov=bg>.5?lt(d,px):1.;if(cov<=.003)discard;
 vec4 c=ct(q,-1.);vec4 f=texture2D(nz,q/210.);float film=texture2D(nz,q/150.+gr).r-.5;vec2 e=vec2(1.,0.);
 vec2 n=(f.ba-.5)*.17;float ao=1.,h=ct(q,3.).a;
 // raised letters
 n-=vec2(ct(q+e.xy,.4).a-ct(q-e.xy,.4).a,ct(q+e.yx,.4).a-ct(q-e.yx,.4).a)*.5;float lum=dot(c.rgb,vec3(.3,.6,.1))/max(c.a,.001),li=smoothstep(.35,.7,lum);
 vec3 base=vec3(0.);float ro=clamp(rough+(f.g-.5)*.5,.12,.95);
 if(bg>.5){base=mix(A,A2,split>0.?smoothstep(-px,px,(q.x-S.x*split)+(q.y-S.y*.5)*.3):split<0.?lt((q.x+S.x*split)-(q.y-S.y*.5)*.3,px):0.);
  float st=q.y-(S.y-strip);if(strip>0.){base=mix(base,B,smoothstep(-px,px,st));ao*=1.-.4*exp(-st*st*.35);n.y-=.5*exp(-st*st*.5);}
  // bevelled edge
  vec2 g=vec2(sd(q+vec2(.5,0.))-sd(q-vec2(.5,0.)),sd(q+vec2(0.,.5))-sd(q-vec2(0.,.5)));float w=clamp(1.+d/5.5,0.,1.);n+=g*w*w*1.5;ao*=mix(1.,.86,smoothstep(-13.,-5.,d)*(1.-w));
  if(rg.z>0.){vec2 a=q-rg.xy;float r=length(a),k=abs(r-rg.z)-2.6,m=lt(k,px),z=atan(a.x,-a.y)*.15915;z=z<0.?z+1.:z;float o=step(z,ringP);base=mix(base,mix(base*.72,rc,o),m);n+=a/max(r,1.)*clamp((r-rg.z)/2.6,-1.,1.)*m*.8*(o*2.-1.);h+=o*exp(-max(k,0.)*max(k,0.)*.05)*.35;ao*=1.-.18*exp(-max(k,0.)*.6)*(1.-m);}
  ao*=1.-.24*h*(1.-c.a);base=pow(base,vec3(2.2));base=base*(1.-c.a)+pow(c.rgb/max(c.a,.001),vec3(2.2))*c.a;}
 else base=pow(c.rgb/max(c.a,.001),vec3(2.2));
 base*=(bg>.5?1.:1.16)*(.93+.14*f.g+film*.09);
 vec3 nn=normalize(X*n.x-Y*n.y+N),V=normalize(-P),R=reflect(-V,nn);
 // two banks of floodlights and the arena round them
 vec3 l1=normalize(vec3(-.42+sin(yaw*6.283)*.25,.78,.6)),l2=normalize(vec3(.62+sin(yaw*6.283)*.25,.5,.62)),col=vec3(0.);float a2=ro*ro*ro*ro+.0004;
 col+=base*(vec3(.6,.53,.47)+vec3(.62,.545,.42)*max(dot(nn,l1),0.)+vec3(.3,.25,.19)*max(dot(nn,l2),0.));
 for(int i=0;i<2;i++){vec3 L=i==0?l1:l2;float nh=max(dot(nn,normalize(L+V)),0.),z=nh*nh*(a2-1.)+1.;col+=vec3(1.,.82,.55)*min(a2/(3.1416*z*z),9.)*.055*(1.3-f.g)*max(dot(nn,L),0.)*(i==0?1.:.6);}
 float fr=.05+.6*pow(1.-max(dot(nn,V),0.),4.);col+=sky(R,ro*5.)*fr*(1.-ro*.6)*(bg>.5?1.25:.6);
 {float s=(q.x*.32+q.y)/(S.x*.32+S.y)-.34-sin(yaw*6.283)*.35;col+=(base*.6+vec3(.022,.018,.012))*exp(-s*s*22.)*(1.15-ro)*step(.5,bg);}
 col*=ao;
 // light soaks through the letters and spills round them
 col+=gc*(h*(1.-c.a)*.5*lay2+c.a*h*.3*li)*glow;if(c.a>.0)col=mix(col,min(col,pow(c.rgb/max(c.a,.001),vec3(2.2))*1.25+.02),c.a*(1.-li)*.8);
 if(sweep>=0.){float z=(q.x-q.y*.4)-sweep*(S.x+160.)+80.;col+=vec3(1.,.78,.45)*exp(-z*z/900.)*.2;}
 // warm grade
 col=max(col,0.);col=col/(1.+col*.16);col=pow(col,vec3(1./2.2));col=mix(col,col*col*(3.-2.*col),.22)*vec3(1.04,.995,.925)+vec3(.008,.003,0.);
 float al=bg>.5?cov:c.a*smoothstep(0.,S.y*.12*lay+.001,q.y)*smoothstep(0.,S.y*.12*lay+.001,S.y-q.y);gl_FragColor=vec4(col,al*op);}`;
/* one soft shape does the shadows, the contact shading and the light haze */
const FG=SD+`uniform vec3 col;uniform float soft,haze;uniform sampler2D nz;void main(){float a=1.-smoothstep(-soft*.35,soft,sd(q));a*=a;if(haze>0.){float f=texture2D(nz,q/420.+vec2(time*.011,-time*.017)).g*.6+texture2D(nz,q/190.-vec2(time*.016,time*.008)).g*.4;a*=.55+.9*f;}gl_FragColor=vec4(col,a*op);}`;
const U=o=>{const u={};for(const k in o)u[k]={value:o[k]};return u},V2=(x,y)=>new THREE.Vector2(x,y),V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),hex=c=>{const m=(c||'').match(/[\d.]+/g);if(/^\s*#/.test(c)){let k=c.trim().slice(1);if(k.length<6)k=[...k].map(v=>v+v).join('');const n=parseInt(k.slice(0,6),16);return V3((n>>16)/255,(n>>8&255)/255,(n&255)/255)}return m?V3(m[0]/255,m[1]/255,m[2]/255):V3(.1,.04,.07)};
const time={value:0},gr={value:V2(0,0)},yaw={value:0},px={value:.7};
function mat(o={}){const m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:true,depthTest:false,depthWrite:false,uniforms:{...U({S:V2(1,1),M:12,K:V2(0,0),ptr:0,op:1,map:null,map2:null,nz:NZ,ev:EV,A:V3(),A2:V3(),B:V3(),ink:V3(),gc:V3(1,.62,.24),rg:V3(),rc:V3(),split:0,strip:0,bg:1,rough:.42,glow:.5,roll:1,vel:0,sweep:-1,ringP:0,lay:0,lay2:1}),time,gr,yaw,px}});for(const k in o)m.uniforms[k].value=o[k];return m}
function soft(add,c,b,haze){return new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FG,transparent:true,depthTest:false,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{...U({S:V2(1,1),M:b,K:V2(0,0),ptr:0,op:1,col:c,soft:b,haze:haze?1:0,nz:NZ}),time}})}
const mesh=(m,o)=>{const q=new THREE.Mesh(geo,m);q.renderOrder=o;q.frustumCulled=false;return q};
/* a texture the page's words are painted into */
class Ink{constructor(){this.k=document.createElement('canvas');this.g=this.k.getContext('2d');this.t=null}
 start(w,h){const s=Math.min(2.5,Math.max(1.5,dp)),a=Math.max(2,Math.ceil(w*s)),b=Math.max(2,Math.ceil(h*s));if(!this.t||this.k.width!==a||this.k.height!==b){if(this.t)this.t.dispose();this.k.width=a;this.k.height=b;const x=this.t=new THREE.CanvasTexture(this.k);x.premultiplyAlpha=true;x.minFilter=THREE.LinearMipmapLinearFilter;x.generateMipmaps=true}const g=this.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,a,b);g.setTransform(a/w,0,0,b/h,0,0);return g}
 end(){this.t.needsUpdate=true;return this.t}}
/* pictures: crests and stars */
const pics=new Map();function pic(svg,w,h,color){const s=svg.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" color="${color}" width="${Math.ceil(w*3)}" height="${Math.ceil(h*3)}" `),k=s;let p=pics.get(k);if(!p){if(pics.size>40)pics.clear();const i=new Image();p={i,ok:false};i.onload=()=>{p.ok=true;dirty=7;seen.tag=null};i.src='data:image/svg+xml,'+encodeURIComponent(s);pics.set(k,p)}return p.ok?p.i:null}
const font=c=>`${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
/* paint what the page shows inside el, except skip */
function paint(g,el,O,skip){for(const n of el.childNodes){
  if(n.nodeType===3){const s=n.data;if(!s.trim())continue;const r=document.createRange();r.selectNodeContents(n);const b=r.getClientRects()[0];if(!b||!b.width)continue;const c=getComputedStyle(el);g.font=font(c);g.fillStyle=c.color;g.textBaseline='alphabetic';const m=g.measureText(s),w=m.width;g.save();g.translate(b.left-O.left,b.top-O.top+(m.fontBoundingBoxAscent||b.height*.75));if(w>0)g.scale(cl(b.width/w,.8,1.25),1);g.fillText(s.trim(),0,0);g.restore();continue}
  if(n.nodeType!==1||n===skip)continue;const b=n.getBoundingClientRect();if(!b.width||!b.height)continue;
  if(n.tagName.toLowerCase()==='svg'){if(n.parentNode.id==='mid')continue;const i=pic(n.outerHTML,b.width,b.height,getComputedStyle(n).color);if(i)g.drawImage(i,b.left-O.left,b.top-O.top,b.width,b.height);continue}
  const c=getComputedStyle(n);if(n.tagName==='U'&&!/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor)){g.globalAlpha=+c.opacity;g.fillStyle=c.backgroundColor;g.beginPath();const x=b.left-O.left,y=b.top-O.top;if(parseFloat(c.borderRadius)>0)g.arc(x+b.width/2,y+b.height/2,b.width/2,0,7);else g.rect(x,y,b.width,b.height);g.fill();g.globalAlpha=1}
  if(n.className==='rt'){g.fillStyle='rgba(255,246,234,.35)';g.fillRect(b.left-O.left,b.top-O.top+1,2,b.height-4)}
  paint(g,n,O,skip)}}
/* ---------- the board ---------- */
class Panel{constructor(z){const g=this.g=new THREE.Group();this.sh=mesh(soft(false,V3(.05,.01,.03),26),1);this.ao=mesh(soft(false,V3(.05,.01,.03),7),2);this.hz=mesh(soft(true,V3(1,.62,.25),58,true),0);this.bk=mesh(mat({rough:.7,glow:0}),3);this.fc=mesh(mat(),5);this.ink=new Ink();this.sh.position.set(5,-13,-16);this.ao.position.set(1,-6,-8);this.bk.position.z=-13;this.hz.position.z=-18;this.hz.material.uniforms.op.value=0;g.add(this.hz,this.sh,this.ao,this.bk,this.fc);this.sh.material.uniforms.op.value=.5;this.ao.material.uniforms.op.value=.6;this.z=z}
 fit(r,kl,kr,p=0){this.r=r;const f=1-this.z/C.position.z;this.g.position.set((r.left+r.width/2-W/2)*f,(H/2-r.top-r.height/2-(this.top||0))*f,this.z);if(this.top)this.g.scale.setScalar(.965);for(const m of[this.sh,this.ao,this.hz,this.bk,this.fc]){const u=m.material.uniforms;u.S.value.set(r.width,r.height);u.K.value.set(kl,kr);u.ptr.value=p}}
 colors(a,a2,b){const u=this.fc.material.uniforms,k=this.bk.material.uniforms;u.A.value=a;u.A2.value=a2;u.B.value=b;for(const n of['A','A2','B'])k[n].value=a.clone().multiplyScalar(.42)}}
/* a number that rolls to its next value */
class Roll{constructor(o){this.a=new Ink();this.b=new Ink();this.m=mesh(mat({bg:0,rough:.3,M:0,lay:1,...o}),7);this.s=null;this.p=1;this.sp=2.6}
 set(el,O,par){const r=el.getBoundingClientRect(),s=el.textContent,c=getComputedStyle(el),k=s+c.color+c.fontSize+(r.width|0),u=this.m.material.uniforms;this.m.position.set(r.left+r.width/2-O.left-O.width/2,O.height/2-(r.top+r.height/2-O.top),1.5);if(par&&this.m.parent!==par)par.add(this.m);u.S.value.set(r.width,r.height);if(k===this.k)return;const old=this.s!==null&&this.s!==s;[this.a,this.b]=[this.b,this.a];const g=this.a.start(r.width,r.height);paint(g,el,r);u.map.value=this.a.end();u.map2.value=this.b.t||this.a.t;if(old)this.p=0;this.s=s;this.k=k}
 step(dt){const u=this.m.material.uniforms;if(this.p<1){const a=this.p;this.p=Math.min(1,a+dt*this.sp);const e=x=>1-Math.pow(1-x,3),v=(e(this.p)-e(a))/Math.max(dt,.004);u.roll.value=e(this.p);u.vel.value=Math.min(1.1,v*.055)*u.S.value.y;u.glow.value=(this.gl||.5)+(1-this.p)*2.2;this.m.scale.setScalar(1+Math.sin(this.p*Math.PI)*(this.big||.12))}else{u.roll.value=1;u.vel.value=0;u.glow.value=this.gl||.5;this.m.scale.setScalar(1)}}}
let pA,pB,pM,sA,sB,sM,tag,motes,pops=[],flo,flS;
function build(){geo=new THREE.PlaneGeometry(1,1);S=new THREE.Scene();C=new THREE.PerspectiveCamera(50,1,10,6000);board=new THREE.Group();S.add(board);pA=new Panel(0);pB=new Panel(0);pM=new Panel(16);pA.top=pB.top=pM.top=2.5;board.add(pA.g,pB.g,pM.g);
 for(const m of[pM.sh,pM.ao])m.renderOrder=8;pM.hz.renderOrder=0;pM.bk.renderOrder=9;pM.fc.renderOrder=10;sA=new Roll();sB=new Roll();sM=new Roll({rough:.45,lay2:0});sM.sp=6;sM.big=.05;sM.gl=.3;sM.m.renderOrder=11;pM.fc.material.uniforms.rough.value=.5;
 tag=new Panel(0);tag.g.visible=false;tag.sh.material.uniforms.op.value=.42;S.add(tag.g);for(const m of tag.g.children)m.renderOrder+=20;
 for(let i=0;i<5;i++){const g=new THREE.Group(),b=mesh(soft(false,V3(.09,.02,.05),24),40),z=mesh(soft(true,V3(1,.55,.18),34,true),41),f=mesh(mat({bg:0,rough:.34,M:0,glow:1.1}),42);g.add(b,z,f);g.visible=false;S.add(g);pops.push({g,b,z,f,ink:new Ink(),o:null})}
 // dust in the floodlight, behind the panels
 const n=54,p=new Float32Array(n*3),a=new Float32Array(n*3);for(let i=0;i<n*3;i++){p[i]=rnd();a[i]=rnd()}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(p,3));q.setAttribute('a',new THREE.BufferAttribute(a,3));
 motes=new THREE.Points(q,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time,op:{value:0},Z:{value:V2(1,1)},dp:{value:1}},vertexShader:'uniform float time,dp;uniform vec2 Z;attribute vec3 a;varying float o;void main(){vec3 p=position;float t=time*(.012+.02*a.x);p.x=fract(p.x+t+sin(time*.3+a.y*6.3)*.012);p.y=fract(p.y+time*(.006+.014*a.y));o=(.35+.65*a.z)*smoothstep(0.,.16,p.y)*smoothstep(0.,.1,p.x)*(1.-smoothstep(.9,1.,p.x))*(.6+.4*sin(time*(1.+a.x*2.)+a.z*6.3));gl_Position=projectionMatrix*modelViewMatrix*vec4((p.x-.5)*Z.x,Z.y*.5-(1.-p.y)*Z.y*.42,-40.-120.*p.z,1.);gl_PointSize=(2.+7.*a.x*a.x*a.x+2.*p.z)*dp;}',fragmentShader:'precision mediump float;uniform float op;varying float o;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,.8,.5,(1.-smoothstep(.1,1.,d))*o*op);}'}));motes.frustumCulled=false;motes.renderOrder=-1;S.add(motes)}
/* on the mat under the name: its soft shadow, and its faint mirror image in the shiny floor */
function floor(scene){const g=()=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(12),3));q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,1,1,1,0,0,1,0]),2));q.setIndex([0,2,1,2,3,1]);return q},V='varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',o={transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:V};
 flo=new THREE.Mesh(g(),new THREE.ShaderMaterial({...o,uniforms:{map:{value:null},nz:{value:NZ},A:{value:V3()},op:{value:.34}},fragmentShader:'precision highp float;varying vec2 u;uniform sampler2D map,nz;uniform vec3 A;uniform float op;void main(){vec2 n=(texture2D(nz,u*1.7).ba-.5)*.05;vec4 c=texture2D(map,u+n,1.6);vec2 e=smoothstep(vec2(0.),vec2(.07,.22),u)*smoothstep(vec2(0.),vec2(.07,.22),1.-u);gl_FragColor=vec4((A*(1.-c.a)+c.rgb*1.15)*vec3(1.05,.98,.86),op*e.x*e.y*(.45+.55*u.y));}'}));
 flS=new THREE.Mesh(g(),new THREE.ShaderMaterial({...o,uniforms:{op:{value:.3}},fragmentShader:'precision mediump float;varying vec2 u;uniform float op;void main(){vec2 e=smoothstep(vec2(0.),vec2(.32,.5),u)*smoothstep(vec2(0.),vec2(.32,.5),1.-u);gl_FragColor=vec4(.05,.01,.03,op*e.x*e.y);}'}));
 for(const m of[flS,flo]){m.frustumCulled=false;m.visible=false;m.renderOrder=3;scene.add(m)}}
const vv=()=>V3();let c0,c1,c2;
function under(cam,p,w,h){c0=c0||vv();c1=c1||vv();c2=c2||vv();const E=cam.position,y0=.02,R=c0.setFromMatrixColumn(cam.matrixWorld,0),Q=flo.geometry.attributes.position,Z=flS.geometry.attributes.position;let ok=E.y>.6;
 for(let i=0;i<4&&ok;i++){const sx=i&1?.5:-.5,sy=i<2?.5:-.5,x=p.x+R.x*w*sx,z=p.z+R.z*w*sx,y=-(.42+h*(.5+sy)*1.7),k=(E.y-y0)/(E.y-y),X=E.x+(x-E.x)*k,ZZ=E.z+(z-E.z)*k;if(Math.abs(X)>7||Math.abs(ZZ)>9)ok=false;Q.setXYZ(i,X,y0,ZZ);Z.setXYZ(i,p.x+R.x*w*1.25*sx+.18,.019,p.z+R.z*w*1.25*sx+.12-sy*.95)}
 flo.visible=flS.visible=ok;if(ok)Q.needsUpdate=Z.needsUpdate=true}
/* ---------- reading the page ---------- */
const vr=(c,n)=>hex(c.getPropertyValue(n));
function read(){const a=$('#tA'),b=$('#tB'),m=$('#mid'),R=e=>e.getBoundingClientRect();
 if(dirty&3)for(const[p,e,s,bit]of[[pA,a,sA,1],[pB,b,sB,2]]){if(!(dirty&bit))continue;const r=R(e),c=getComputedStyle(e),i=e.querySelector('i'),u=p.fc.material.uniforms;if(!r.width)continue;p.fit(r,bit===2?14:0,bit===1?14:0);p.colors(vr(c,'--a'),vr(c,'--a2'),vr(c,'--b'));u.split.value=bit===1?.62:-.379;u.strip.value=6;const g=p.ink.start(r.width,r.height);paint(g,e,r,i);u.map.value=p.ink.end();s.set(i,r,p.g)}
 if(dirty&4){const r=R(m),c=getComputedStyle(m),u=pM.fc.material.uniforms;if(r.width){pM.fit(r,14,14);const k=hex(c.backgroundColor);pM.colors(k,k,k);const low=m.classList.contains('low');u.rg.value.set(r.width/2,28,21);u.rc.value.copy(low?V3(1,.95,.86):V3(.886,.278,.184));const g=pM.ink.start(r.width,r.height);paint(g,m,r,m.querySelector('b'));u.map.value=pM.ink.end();sM.set(m.querySelector('b'),r,pM.g);G.low=low}}
 dirty=0}
function watch(){const sb=$('#sb'),o=new MutationObserver(L=>{for(const m of L){const e=m.target.nodeType===1?m.target:m.target.parentNode;if(!e)continue;if(e.id==='mid'&&m.attributeName==='style'){G.ring=1-(+e.style.getPropertyValue('--o')||0)/132;continue}dirty|=e===sb?7:e.closest&&e.closest('#tA')?1:e.closest&&e.closest('#tB')?2:4}});o.observe(sb,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style']})}
const UI3=window.UI3={get on(){return on},boot(ren,scene){try{maps();build();floor(scene);watch();boot=true}catch(e){console.error(e);boot=false}},
 warm(ren){if(!boot)return;const v=[];S.traverse(o=>{v.push([o,o.visible]);o.visible=true});size();ren.compile(S,C);v.forEach(([o,x])=>o.visible=x)},
 use(v){v=!!v&&boot;if(v===on)return;on=v;document.documentElement.classList.toggle('u3',v);dirty=7;seen={};if(!v){flo.visible=flS.visible=false}},
 dirty(){dirty=7;seen={}},info(){return{on,dirty,A:pA.g.position.toArray(),roll:sA.p,tag:tag.g.visible,pops:pops.filter(p=>p.o).length,S}},
 /* o: m the match, cam, show, calm, dt, tag {d,p}, pops, dp */
 frame(o){if(!boot||!on)return;const show=this.show=o.show,dt=Math.min(.05,o.dt);if(o.W!==W||o.H!==H||o.dp!==dp){dp=o.dp;size();dirty=7;seen={}}
  if(!show){flo.visible=flS.visible=false;for(const p of pops){p.o=null;p.g.visible=false}return}
  t+=dt;time.value=t;if((G.f=(G.f||0)-dt)<0&&!o.calm){G.f=.07;gr.value.set(rnd(),rnd())}if(dirty)read();const m=o.m,live=m.phase==='raid'||m.phase==='struggle',D=o.cam.matrixWorld.elements,yw=Math.atan2(D[8],D[10]),pt=Math.asin(cl(D[9],-1,1));yaw.value=yw/6.2832;
  // the panels hang loose: they lag a little behind the camera
  if(sway.yaw===null){sway.yaw=yw;sway.pit=pt}let wy=yw-sway.yaw,wp=pt-sway.pit;wy=Math.atan2(Math.sin(wy),Math.cos(wy));sway.yaw=yw;sway.pit=pt;if(Math.abs(wy)>.2||Math.abs(wp)>.2)wy=wp=0;const k=Math.max(dt,.004);
  if(!o.calm){sway.vx+=((cl(-wy/k*.13,-.13,.13)-sway.x)*70-sway.vx*11)*dt;sway.vy+=((cl(wp/k*.12,-.08,.08)-sway.y)*70-sway.vy*11)*dt;sway.x+=sway.vx*dt;sway.y+=sway.vy*dt}
  const idle=o.calm?0:Math.sin(t*.7)*.012;pA.g.rotation.set(.05+sway.y,.14+sway.x+idle,0);pB.g.rotation.set(.05+sway.y,-.14+sway.x+idle,0);pM.g.rotation.set(.04+sway.y,sway.x*1.2+idle,0);pM.g.position.z=16+(o.calm?0:Math.sin(t*1.1)*1.5);
  for(const s of[sA,sB,sM])s.step(o.calm?1:dt);pM.fc.material.uniforms.ringP.value=G.ring??1;
  // the side whose raid it is stands in the light
  const ease=(u,v,q=5)=>u.value+=(v-u.value)*(1-Math.exp(-dt*q));[[pA,0],[pB,1]].forEach(([p,i])=>{const h=(live||m.phase==='pre')&&m.turn===i,u=p.fc.material.uniforms,z=p.hz.material.uniforms;ease(z.op,h?1.25+(o.calm?0:.2*Math.sin(t*3)):0);z.col.value.set(1,.64,.27);ease(u.glow,h?.95:.4);u.sweep.value=h&&!o.calm?(t/2.1)%1.6:-1});
  {const z=pM.hz.material.uniforms;ease(z.op,G.low&&live?1.2+(o.calm?0:.35*Math.sin(t*9)):live?.4:0,8);z.col.value.set(1,G.low?.3:.66,G.low?.12:.3)}ease(motes.material.uniforms.op,o.calm?0:live?.85:.18,2.5);
  // the name over the man you control
  const d=o.tag&&o.tag.d,q=d&&d.at;if(q&&q[2]&&d.style.display!=='none'){if(seen.tag!==d.k){const r=d.getBoundingClientRect();if(r.width){seen.tag=d.k;tag.w=r.width;tag.h=r.height;tag.fit({left:0,top:0,width:r.width,height:r.height},3,3,7);const c=V3(.125,.043,.075);tag.colors(c,c,c);tag.fc.material.uniforms.rough.value=.36;const g=tag.ink.start(r.width,r.height);paint(g,d,r);tag.fc.material.uniforms.map.value=flo.material.uniforms.map.value=tag.ink.end();flo.material.uniforms.A.value.copy(c).multiplyScalar(1.5)}}
   const P=o.tag.p,ds=hyp(P.x-o.cam.position.x,P.y-o.cam.position.y,P.z-o.cam.position.z),s=cl(6.4/ds,.86,1.22);tag.g.visible=!!tag.w;if(tag.w){tag.g.position.set(q[0]-W/2,H/2-q[1]+tag.h*s/2+4,0);tag.g.scale.setScalar(s);tag.g.rotation.set(cl(pt*-.5,-.3,.3)+sway.y,sway.x*1.6,0);const mp=2*ds*Math.tan(o.cam.fov*Math.PI/360)/H*s;if(o.eyes)flo.visible=flS.visible=false;else under(o.cam,P,tag.w*mp,tag.h*mp)}}else{tag.g.visible=false;flo.visible=flS.visible=false}
  // point calls
  for(const p of pops)if(p.o&&!o.pops.includes(p.o)){p.o=null;p.g.visible=false}
  for(const c of o.pops){let p=pops.find(p=>p.o===c);if(!p){p=pops.find(p=>!p.o);if(!p)continue;p.o=c;const g0=p.ink.g;g0.font='700 44px Teko,Impact,sans-serif';const w=Math.ceil(g0.measureText(c.d.textContent).width)+26,h=60,g=p.ink.start(w,h);g.font=g0.font;g.font='700 44px Teko,Impact,sans-serif';g.textBaseline='alphabetic';g.lineJoin='round';g.lineWidth=9;g.strokeStyle='#2a0c14';g.strokeText(c.d.textContent,13,45);const z=g.createLinearGradient(0,10,0,48);z.addColorStop(0,'#fffaf0');z.addColorStop(.55,'#ffe7b0');z.addColorStop(1,'#ffbe55');g.fillStyle=z;g.fillText(c.d.textContent,13,45);p.f.material.uniforms.map.value=p.ink.end();for(const x of[p.b,p.z,p.f])x.material.uniforms.S.value.set(w,h);p.b.material.uniforms.S.value.set(w*.8,h*.3);p.z.material.uniforms.S.value.set(w*.75,h*.3);c.d.style.visibility='hidden'}
   const a=c.d.at;p.g.visible=!!(a&&a[2]);if(!p.g.visible)continue;const fade=c.t>.8?(1.1-c.t)/.3:1,i=cl(c.t/.16,0,1),s=1.55-.55*(1-(1-i)*(1-i));const hw=p.f.material.uniforms.S.value.x/2;p.g.position.set(cl(a[0],hw+4,W-hw-4)-W/2,H/2-a[1]+22,30);p.g.scale.setScalar(s);p.g.rotation.set(o.calm?0:(1-i)*-.9,sway.x*1.5,0);const u=p.f.material.uniforms;u.op.value=cl(fade,0,1);u.vel.value=(1-i)*46;u.glow.value=1+(1-i)*2;p.b.material.uniforms.op.value=.5*u.op.value;p.z.material.uniforms.op.value=.55*u.op.value*(1+(1-i))}},
 draw(ren){if(!on||!this.show)return;const a=ren.autoClear;ren.autoClear=false;ren.render(S,C);ren.autoClear=a}};
function size(){W=innerWidth;H=innerHeight;const d=Math.max(560,H*.86);C.aspect=W/H;C.fov=2*Math.atan(H/2/d)*180/Math.PI;C.position.set(0,0,d);C.updateProjectionMatrix();px.value=.75/Math.max(1,dp);motes.material.uniforms.Z.value.set(W*1.1,H);motes.material.uniforms.dp.value=dp}
})();
