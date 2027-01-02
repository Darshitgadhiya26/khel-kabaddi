/* Athletes: one body sculpted from a signed-distance field, skinned to 17 bones,
   dressed by a per-player painted kit, and animated from direction-based poses. */
(function(){
const V=THREE.Vector3,Q=THREE.Quaternion,sm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const hyp=Math.hypot;
/* ---------- sculpt ---------- */
function cone(x,y,z,ax,ay,az,bx,by,bz,r1,r2){const vx=bx-ax,vy=by-ay,vz=bz-az,wx=x-ax,wy=y-ay,wz=z-az;let t=(wx*vx+wy*vy+wz*vz)/(vx*vx+vy*vy+vz*vz);t=t<0?0:t>1?1:t;
 return hyp(wx-vx*t,wy-vy*t,wz-vz*t)-(r1+(r2-r1)*t)}
function ell(x,y,z,cx,cy,cz,a,b,c){const X=x-cx,Y=y-cy,Z=z-cz,k0=hyp(X/a,Y/b,Z/c),k1=hyp(X/(a*a),Y/(b*b),Z/(c*c));return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1}
function body(x,y,z){
 const X=Math.abs(x);let d=9;
 // trunk
 if(y<1.62&&y>.72&&X<.36){
  d=ell(X,y,z,0,1.325,-.006,.188,.172,.116);
  d=sm(d,ell(X,y,z,0,1.12,.002,.157,.19,.107),.09);
  d=sm(d,ell(X,y,z,0,.945,-.006,.163,.125,.117),.08);
  d=sm(d,ell(X,y,z,.084,1.358,.07,.088,.062,.047),.032);
  d=sm(d,ell(X,y,z,.13,1.285,-.044,.074,.135,.06),.05);
  d=sm(d,ell(X,y,z,.078,.9,-.062,.082,.088,.07),.04);
  d=sm(d,cone(X,y,z,.028,1.505,-.022,.17,1.447,-.012,.05,.052),.05);
 }
 if(y>1.38&&X<.16){
  d=sm(d,cone(X,y,z,0,1.43,-.012,0,1.55,.0,.068,.056),.03);
 }
 // arm
 if(y>1.28&&y<1.58&&X>.08){
  let a=ell(X,y,z,.208,1.43,-.003,.07,.066,.066);
  a=sm(a,cone(X,y,z,.22,1.43,0,.46,1.43,0,.055,.041),.03);
  a=sm(a,ell(X,y,z,.345,1.432,.019,.08,.047,.047),.026);a=sm(a,ell(X,y,z,.33,1.426,-.022,.09,.044,.038),.026);
  a=sm(a,cone(X,y,z,.46,1.43,0,.71,1.43,.006,.042,.027),.03);
  a=sm(a,ell(X,y,z,.525,1.433,.005,.085,.048,.045),.03);
  a=sm(a,ell(X,y,z,.772,1.43,.008,.047,.021,.04),.025);
  // four fingers, slightly curled, and a thumb that stands off the palm
  for(let q=0;q<4;q++){const fz=.036-q*.0185,fl=[.052,.066,.062,.046][q];a=sm(a,cone(X,y,z,.805,1.4285,fz*.92,.805+fl,1.417,fz,.0112,.0088),.008)}
  a=sm(a,cone(X,y,z,.748,1.426,.034,.8,1.414,.077,.0145,.0105),.014);
  d=sm(d,a,.05);
  d=sm(d,Math.max(cone(X,y,z,.2,1.43,-.002,.4,1.431,.002,.067,.072),X-.335),.012);
 }
 // leg
 if(y<1.02&&X<.3){
  let l=cone(X,y,z,.108,.9,-.005,.125,.5,.004,.096,.058);
  l=sm(l,ell(X,y,z,.121,.7,.032,.071,.155,.06),.04);l=sm(l,ell(X,y,z,.116,.69,-.036,.056,.14,.046),.04);
  l=sm(l,cone(X,y,z,.125,.5,.002,.13,.1,-.008,.054,.036),.03);
  l=sm(l,ell(X,y,z,.143,.365,-.032,.036,.105,.045),.026);l=sm(l,ell(X,y,z,.114,.35,-.031,.034,.1,.043),.026);
  l=sm(l,ell(X,y,z,.126,.5,.028,.05,.056,.044),.02);
  let f=cone(X,y,z,.13,.05,-.05,.139,.04,.1,.048,.046);f=sm(f,ell(X,y,z,.14,.034,.135,.047,.036,.062),.03);f=sm(f,cone(X,y,z,.13,.13,-.012,.13,.055,-.004,.045,.05),.03);
  // a rubber sole that stands a little proud of the shoe
  f=Math.min(f,Math.max(sm(cone(X,.03,z,.13,.03,-.05,.139,.03,.1,.052,.05),ell(X,.03,z,.14,.03,.135,.051,.04,.066),.03),y-.02));
  l=Math.min(l,Math.max(f,.002-y));
  l=Math.min(l,Math.max(cone(X,y,z,.108,.88,-.004,.128,.6,.002,.104,.114),.645-y));
  d=y>.8?sm(d,l,.05):Math.min(d,l);if(y>.7)d=sm(d,ell(X,y,z,0,.85,-.005,.07,.07,.075),.04);
 }
 return d;
}
/* smooth cut: take b out of a */
const cut=(a,b,k)=>-sm(-a,b,k);
/* the head: skull, jaw, brows, lids, eyes, nose, lips and ears */
function head(x,y,z){
 const X=Math.abs(x);
 let d=ell(X,y,z,0,1.7,-.01,.0775,.088,.098);
 d=sm(d,ell(X,y,z,0,1.64,.018,.061,.08,.076),.035);
 d=sm(d,cone(X,y,z,.05,1.618,-.004,.017,1.566,.066,.02,.018),.03);
 d=sm(d,ell(X,y,z,.044,1.634,.022,.0245,.034,.036),.03);
 d=sm(d,ell(X,y,z,0,1.565,.077,.019,.015,.017),.016);
 d=sm(d,ell(X,y,z,.045,1.642,.06,.019,.013,.019),.02);
 d=sm(d,cone(X,y,z,.006,1.6925,.0915,.047,1.693,.071,.0095,.0075),.012);
 d=cut(d,ell(X,y,z,.031,1.6705,.1,.02,.0115,.017),.012);
 d=Math.min(d,ell(X,y,z,.0305,1.6705,.0805,.0135,.0125,.0125));
 d=sm(d,cone(X,y,z,.017,1.679,.0905,.031,1.6832,.0912,.003,.0032),.004);d=sm(d,cone(X,y,z,.031,1.6832,.0912,.0455,1.677,.081,.0032,.0028),.004);
 d=sm(d,cone(X,y,z,.019,1.6625,.0885,.043,1.6625,.0815,.0032,.003),.005);
 d=sm(d,cone(X,y,z,0,1.69,.0915,0,1.6435,.1135,.0065,.0105),.012);
 d=sm(d,ell(X,y,z,.0105,1.6365,.1025,.008,.0068,.009),.006);
 d=cut(d,ell(X,y,z,.006,1.629,.107,.0034,.003,.005),.003);
 d=sm(d,cone(X,y,z,0,1.6165,.0965,.02,1.6135,.0885,.0062,.0035),.006);
 d=sm(d,cone(X,y,z,0,1.6045,.0945,.0175,1.607,.0875,.0068,.004),.006);
 d=cut(d,cone(X,y,z,0,1.6108,.1035,.024,1.6108,.0925,.0014,.0012),.0025);
 // ears lean back and stand off the skull
 const ey=y-1.662,ez=z+.012,eyr=ey*.97+ez*.24,ezr=ez*.97-ey*.24;
 let e=ell(X,eyr,ezr,.0795,0,0,.008,.0275,.0165);e=cut(e,ell(X,eyr,ezr,.0885,.003,.002,.0065,.0175,.0095),.003);d=sm(d,e,.005);
 // neck
 let n=cone(x,y,z,0,1.47,-.016,0,1.6,-.006,.046,.053);n=sm(n,cone(X,y,z,.05,1.605,-.03,.016,1.475,.03,.0105,.0095),.014);
 return sm(d,n,.02);
}
const J=[[0,.95,0],[0,1.06,0],[0,1.24,0],[0,1.46,-.01],[0,1.56,.01],
 [.2,1.43,0],[.46,1.43,0],[.715,1.43,.005],[-.2,1.43,0],[-.46,1.43,0],[-.715,1.43,.005],
 [.108,.92,0],[.125,.5,.002],[.13,.09,-.008],[-.108,.92,0],[-.125,.5,.002],[-.13,.09,-.008]];
const PAR=[-1,0,1,2,3,2,5,6,2,8,9,0,11,12,0,14,15];
const SEG=[[0,.92,0,.15],[0,1.13,0,.12],[0,1.42,0,.14],[0,1.54,.01,.05],[0,1.72,.01,.09],[.46,1.43,0,.05],[.71,1.43,0,.04],[.88,1.43,0,.02],[-.46,1.43,0,.05],[-.71,1.43,0,.04],[-.88,1.43,0,.02],[.125,.5,0,.08],[.13,.09,0,.05],[.138,.03,.14,.04],[-.125,.5,0,.08],[-.13,.09,0,.05],[-.138,.03,.14,.04]];
function shell(body,h,[x0,y0,z0,wx,wy,wz],e,soft,hem){
 const nx=Math.ceil(wx/h)+1,ny=Math.ceil(wy/h)+1,nz=Math.ceil(wz/h)+1,F=new Float32Array(nx*ny*nz).fill(1),id=(i,j,k)=>i+nx*(j+ny*k),B=4;
 // coarse skip: only fill blocks that the surface can cross
 for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){
  const c=body(x0+(i+B/2)*h,y0+(j+B/2)*h,z0+(k+B/2)*h);if(Math.abs(c)>h*B*1.6+.03){if(c<0)for(let c3=k;c3<Math.min(nz,k+B);c3++)for(let b=j;b<Math.min(ny,j+B);b++)for(let a=i;a<Math.min(nx,i+B);a++)F[id(a,b,c3)]=-1;continue}
  for(let c3=k;c3<Math.min(nz,k+B);c3++)for(let b=j;b<Math.min(ny,j+B);b++)for(let a=i;a<Math.min(nx,i+B);a++)F[id(a,b,c3)]=body(x0+a*h,y0+b*h,z0+c3*h)}
 const vi=new Int32Array(nx*ny*nz).fill(-1),pos=[],idx=[];
 const E=[[0,0,0,1,0,0],[0,1,0,1,1,0],[0,0,1,1,0,1],[0,1,1,1,1,1],[0,0,0,0,1,0],[1,0,0,1,1,0],[0,0,1,0,1,1],[1,0,1,1,1,1],[0,0,0,0,0,1],[1,0,0,1,0,1],[0,1,0,0,1,1],[1,1,0,1,1,1]];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  let n=0,X=0,Y=0,Z=0;for(const e of E){const a=F[id(i+e[0],j+e[1],k+e[2])],b=F[id(i+e[3],j+e[4],k+e[5])];if((a<0)!==(b<0)){const t=a/(a-b);X+=e[0]+(e[3]-e[0])*t;Y+=e[1]+(e[4]-e[1])*t;Z+=e[2]+(e[5]-e[2])*t;n++}}
  if(n){vi[id(i,j,k)]=pos.length/3;pos.push(x0+(i+X/n)*h,y0+(j+Y/n)*h,z0+(k+Z/n)*h)}}
 const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[id(i,j,k)]<0;
  if(s!==(F[id(i+1,j,k)]<0))quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],s);
  if(s!==(F[id(i,j+1,k)]<0))quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],s);
  if(s!==(F[id(i,j,k+1)]<0))quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],s)}
 const n=pos.length/3,nor=new Float32Array(n*3),ao=new Float32Array(n),si=new Uint16Array(n*4),sw=new Float32Array(n*4);
 for(let v=0;v<n;v++){let x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2],gx,gy,gz,rim=0;
  for(let it=0;it<2;it++){gx=body(x+e,y,z)-body(x-e,y,z);gy=body(x,y+e,z)-body(x,y-e,z);gz=body(x,y,z+e)-body(x,y,z-e);const l=hyp(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;const d=body(x,y,z);if(Math.abs(d)<h){x-=gx*d*.9;y-=gy*d*.9;z-=gz*d*.9}}
  // hems are cut straight: vertices beside the edge of a sleeve or a trouser leg are pulled on to it
  if(hem){const s=Math.abs(x);const q=hyp(s-.127,z-.002),u=hyp(y-1.43,z);if(y>.63&&y<.661&&q>.07&&q<.16){y=.645;if(q>.092){gx=(s-.127)/q*Math.sign(x);gz=z/q;gy=.05;rim=1}}else if(y>1.3&&s>.322&&s<.349&&u>.054){x=Math.sign(x)*.335;if(u>.06){gx=0;gy=(y-1.43)/u;gz=z/u;rim=1}}}
  pos[v*3]=x;pos[v*3+1]=y;pos[v*3+2]=z;nor[v*3]=gx;nor[v*3+1]=gy;nor[v*3+2]=gz;
  let o=0;if(!rim)for(let s=1;s<4;s++){const r=.022*s;o+=Math.max(0,r-body(x+gx*r,y+gy*r,z+gz*r))/r/s}ao[v]=Math.max(.35,1-o*soft);
  const w=[];for(let b=0;b<17;b++){const a=J[b],c=SEG[b];if(b>=11&&(b<14?x<-.02:x>.02))continue;if(b>=5&&b<11&&(b<8?x<.05:x>-.05))continue;
   const dd=Math.max(.004,cone(x,y,z,a[0],a[1],a[2],c[0],c[1],c[2],c[3]*.55,c[3]*.55));w.push([b,Math.pow(1/(dd+.012),4)])}
  w.sort((a,b)=>b[1]-a[1]);w.length=Math.min(4,w.length);const t=w.reduce((a,b)=>a+b[1],0);w.forEach((q,i)=>{si[v*4+i]=q[0];sw[v*4+i]=q[1]/t})}
 return{pos,nor,ao,si,sw,idx,n};
}
/* body and head in one geometry. hd marks the head, which has its own face texture */
function sculpt(h){
 const L=[shell(body,h,[-.96,-.04,-.2,1.92,1.86,.46],.004,.55,true),shell(head,h<.02?.0068:h<.03?.0112:.0175,[-.104,1.452,-.128,.208,.352,.262],.0018,.34)],n=L[0].n+L[1].n;
 const at=(k,T,w)=>{const a=new T(n*w);a.set(L[0][k]);a.set(L[1][k],L[0].n*w);return new THREE.BufferAttribute(a,w)},hd=new Float32Array(n).fill(1,L[0].n);
 const g=new THREE.BufferGeometry();g.setAttribute('position',at('pos',Float32Array,3));g.setAttribute('normal',at('nor',Float32Array,3));g.setAttribute('ao',at('ao',Float32Array,1));g.setAttribute('hd',new THREE.BufferAttribute(hd,1));
 g.setAttribute('skinIndex',at('si',Uint16Array,4));g.setAttribute('skinWeight',at('sw',Float32Array,4));g.setIndex(L[0].idx.concat(L[1].idx.map(i=>i+L[0].n)));return g;
}
/* ---------- kit painting: left half = front view, right half = back view ---------- */
const SK=['#7d4a2b','#8f5a35','#6a3d25','#a56c43','#845031','#5f3722','#b07a50','#955f3a'];
const mix=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
THREE.ColorManagement.legacyMode=false;
const lum=c=>{const n=parseInt(c.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255};
function paint(tm,p,seed){
 const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),S=512/1.9,r=(n=>()=>(n=(n*16807)%2147483647)/2147483647)(seed*7919+17);
 const A=tm.a,B=tm.b,sk0=Math.floor(r()*SK.length),skin=SK[own(p,2)??sk0],hair='#17100d',ink=Math.abs(lum(A)-lum(B))>.18?B:lum(A)>.4?'#1a1212':'#ffffff';
 for(let f=0;f<2;f++){g.save();g.beginPath();g.rect(f*512,0,512,512);g.clip();
  const X=x=>f*512+256+x*S,Y=y=>512-y*S,R=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(X(x),Y(y+h),w*S,h*S)};
  R(-.95,0,1.9,1.9,skin);
  if(p.coach){// tracksuit, whistle and long trousers
   const T='#1f1720',W='#f3efe9';R(-.72,1.28,1.44,.32,A);R(-.34,.86,.68,.67,A);g.fillStyle=B;for(const s of[-1,1]){g.beginPath();g.moveTo(X(s*.36),Y(1.56));g.lineTo(X(s*.1),Y(1.56));g.lineTo(X(s*.2),Y(1.34));g.lineTo(X(s*.36),Y(1.3));g.fill()}
   for(const s of[-1,1])R(s*.5-.24,1.425,.48,.02,W);R(-.36,.86,.72,.03,B);R(-.73,1.28,.03,.32,B);R(.7,1.28,.03,.32,B);
   if(!f){R(-.004,.88,.008,.62,W);g.fillStyle=skin;g.beginPath();g.moveTo(X(-.045),Y(1.56));g.lineTo(X(0),Y(1.48));g.lineTo(X(.045),Y(1.56));g.fill();g.strokeStyle='#ffc53d';g.lineWidth=2.5;g.beginPath();g.moveTo(X(-.06),Y(1.54));g.lineTo(X(.02),Y(1.27));g.lineTo(X(.06),Y(1.54));g.stroke();g.fillStyle='#ffc53d';g.fillRect(X(.02)-6,Y(1.27)-2,12,9)}
   else{g.textAlign='center';g.fillStyle=ink;g.font='700 40px Teko,Impact,sans-serif';g.fillText('COACH',X(0),Y(1.2))}
   R(-.3,.07,.6,.86,T);for(const s of[-1,1])R(s*.205-.012,.1,.024,.83,A);R(-.3,0,.6,.09,W);R(-.3,0,.6,.022,'#c9c2b8');g.restore();continue}
  // subtle muscle paint
  if(!f){g.globalAlpha=.16;for(const s of[-1,1]){g.fillStyle='#000';g.beginPath();g.ellipse(X(s*.125),Y(.555),12,4,0,0,7);g.fill()}g.globalAlpha=1}
  // jersey
  R(-.34,.86,.68,.67,A);
  pattern(tm.pat,g,X,Y,R,A,B,S,f);
  if(!tm.pat)g.fillStyle=B;if(!tm.pat)for(const s of[-1,1]){g.beginPath();g.moveTo(X(s*.24),Y(1.53));g.lineTo(X(s*.12),Y(1.2));g.lineTo(X(s*.15),Y(.84));g.lineTo(X(s*.3),Y(.84));g.lineTo(X(s*.3),Y(1.53));g.fill()}
  g.fillStyle=mix(A,'#ffffff',.55);if(!tm.pat)for(const s of[-1,1]){g.beginPath();g.moveTo(X(s*.115),Y(1.2));g.lineTo(X(s*.125),Y(1.2));g.lineTo(X(s*.155),Y(.84));g.lineTo(X(s*.145),Y(.84));g.fill()}
  R(-.36,1.3,.045,.3,A);R(.315,1.3,.045,.3,A);
  g.fillStyle=skin;g.beginPath();if(f)g.ellipse(X(0),Y(1.53),.075*S,.03*S,0,0,7);else{g.moveTo(X(-.075),Y(1.56));g.lineTo(X(0),Y(1.43));g.lineTo(X(.075),Y(1.56))}g.fill();
  g.strokeStyle=B;g.lineWidth=3.5;g.beginPath();if(f)g.ellipse(X(0),Y(1.53),.075*S,.03*S,0,0,Math.PI);else{g.moveTo(X(-.08),Y(1.56));g.lineTo(X(0),Y(1.425));g.lineTo(X(.08),Y(1.56))}g.stroke();
  g.textAlign='center';g.fillStyle=ink;g.lineJoin='round';
  if(f){g.font='600 17px Teko,Impact,sans-serif';g.fillText(p.name.toUpperCase(),X(0),Y(1.4),66);g.font='700 74px Teko,Impact,sans-serif';g.fillText(p.num,X(0),Y(1.14))}
  else{g.font='700 40px Teko,Impact,sans-serif';g.fillText(p.num,X(0),Y(1.15));g.font='600 15px Teko,Impact,sans-serif';g.fillText(tm.tag,X(0),Y(1.31))}
  // shorts, knee pads, socks, shoes
  R(-.28,.63,.56,.305,B);R(-.28,.925,.56,.018,mix(B,'#ffffff',.5));R(.186,.63,.1,.3,A);R(-.286,.63,.1,.3,A);R(-.28,.63,.56,.028,A);
  const pad=r()<.75;if(pad){for(const s of[-1,1]){g.fillStyle='#191517';g.fillRect(X(s*.125)-20,Y(.575),40,.14*S)}}
  R(-.3,.07,.6,.13,'#f3efe9');R(-.3,.165,.6,.014,A);R(-.3,0,.6,.085,lum(A)>.75?B:A);R(-.3,.07,.6,.008,'#1a1216');R(-.3,0,.6,.021,'#f6f3ee');
  // the season's best raider and best tackler wear long sleeves, the captain an armband
  {const q=tm.slvR===p.i?'#ffb21e':tm.slvT===p.i?'#25b8ff':'';if(q)for(const s of[-1,1]){R(s>0?.36:-.66,1.3,.3,.3,q);R(s>0?.38:-.4,1.3,.02,.3,'#fff6ea');R(s>0?.62:-.64,1.3,.02,.3,'#fff6ea')}
   if(tm.cap===p.i){R(.415,1.3,.075,.3,'#fff6ea');R(.43,1.3,.045,.3,'#e2472f')}}
  // wrist bands
  const wb=r();if(wb<.55)R(.63,1.3,.045,.3,'#f3efe9');if(wb>.35)R(-.675,1.3,.045,.3,A);
  g.restore();
 }
 const t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.encoding=THREE.sRGBEncoding;t.skin=skin;return t;
}
/* shirt designs for clubs people make themselves. No design = the side panels every original club has */
function pattern(k,g,X,Y,R,A,B,S,f){if(!k)return;g.save();g.beginPath();g.rect(X(-.34),Y(1.53),.68*S,.67*S);g.clip();
 if(k==='stripes')for(let i=-3;i<=3;i+=2)R(i*.062-.031,.84,.062,.72,B);
 else if(k==='hoops')for(let i=0;i<4;i++)R(-.36,.9+i*.17,.72,.085,B);
 else if(k==='halves')R(f?-.36:0,.84,.36,.72,B);
 else if(k==='sash'){g.fillStyle=B;const s=f?-1:1;g.beginPath();g.moveTo(X(-.3*s),Y(1.56));g.lineTo(X(-.12*s),Y(1.56));g.lineTo(X(.32*s),Y(.94));g.lineTo(X(.32*s),Y(.78));g.lineTo(X(.2*s),Y(.84));g.fill()}
 else if(k==='chevron'){g.fillStyle=B;for(const d of[0,.17]){g.beginPath();g.moveTo(X(-.36),Y(1.4-d));g.lineTo(X(0),Y(1.2-d));g.lineTo(X(.36),Y(1.4-d));g.lineTo(X(.36),Y(1.31-d));g.lineTo(X(0),Y(1.11-d));g.lineTo(X(-.36),Y(1.31-d));g.fill()}}
 g.restore()}
/* how each head looks: hair style, beard, skin, headband. The star always stands out */
const HAIR=[[.0035,.011,.003,.0022,0,0],[.005,.017,.016,.002,0,0],[.011,.02,.004,.0085,0,0],[.0006,.0006,0,0,0,0],[.0015,.013,.004,.001,0,.034],[.0012,.006,.004,.0015,.024,0],[.012,.017,.002,.003,0,0]];
/* the look a player was given in the editor goes before the one he was born with. part: 0 hair, 1 beard, 2 skin, 3 height, 4 headband */
const own=(p,k)=>p.lk&&p.lk[k]>=0?p.lk[k]:null,TALL=[.945,.975,1.003,1.035,1.065];
function looks(tm,p){const o=born(tm,p);if(p.lk){const q=own(p,4);o.hair=own(p,0)??o.hair;o.beard=own(p,1)??o.beard;if(q!=null){o.band=q>0;o.bq=q}}return o}
function born(tm,p){if(p.coach)return{hair:[0,5,0,1,3,0,5,0,1,0,5,0][tm.id%12],beard:[2,0,4,2,1,2,0,4,2,0,1,2][tm.id%12],band:false,star:false,tilak:tm.id%3===0};const s=tm.id*7+p.i+1,h=(s*2654435761>>>0)%997,st=!!p.star;return{hair:st?[1,5,4,2,1,5,4,1,2,5,4,1][tm.id%12]:[0,1,0,2,3,0,6,1,0,5][h%10],beard:st?[2,0,4,2,1,0,1,2,0,4,1,2][tm.id%12]:[0,1,3,2,1,4,0,1,3,1,2][(h>>3)%11],band:st||h%7===2,star:st,tilak:h%5===1}}
function face(tm,p,skin){
 const c=document.createElement('canvas');c.width=768;c.height=576;const g=c.getContext('2d'),K=384/.22,X=x=>192+x*K,Y=y=>576-(y-1.47)*K,L=looks(tm,p),hair=p.coach?'#4a4340':'#140d0a',dk=mix(skin,'#2a100a',.5),lt=mix(skin,'#ffe0c0',.22);
 g.fillStyle=skin;g.fillRect(0,0,768,576);
 const soft=(x,y,rx,ry,col,a)=>{g.save();g.translate(X(x),Y(y));g.scale(1,ry/rx);const q=g.createRadialGradient(0,0,0,0,0,rx*K);q.addColorStop(0,col);q.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a;g.fillStyle=q;g.beginPath();g.arc(0,0,rx*K,0,7);g.fill();g.restore()};
 // blotches keep the skin from looking like plastic
 let n=p.i*97+tm.id*31+5;const rnd=()=>(n=(n*16807)%2147483647)/2147483647;for(let i=0;i<70;i++)soft(rnd()*.44-.11,1.47+rnd()*.33,.012+rnd()*.03,.012+rnd()*.03,rnd()<.5?dk:lt,.1);
 soft(0,1.72,.06,.035,lt,.3);soft(0,1.655,.014,.03,lt,.32);soft(0,1.57,.022,.015,lt,.22);
 for(const q of[-1,1]){soft(q*.031,1.668,.027,.017,mix(skin,'#1d0705',.5),.45);soft(q*.052,1.64,.024,.018,mix(skin,'#a03a24',.4),.4);soft(q*.05,1.607,.026,.026,dk,.12)}
 for(const q of[-1,1]){const x=X(q*.0305),y=Y(1.6705);
  g.fillStyle='#efe6dc';g.beginPath();g.ellipse(x,y,24,15.5,0,0,7);g.fill();soft(q*.0305+q*.012,1.6705,.006,.005,'#b0533f',.5);
  g.fillStyle='#2b150b';g.beginPath();g.arc(x,y,11.5,0,7);g.fill();g.fillStyle='#5a3017';g.beginPath();g.arc(x,y+2.5,8,0,7);g.fill();g.fillStyle='#050303';g.beginPath();g.arc(x,y,5.4,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+4,y-5,2.7,0,7);g.fill();
  // upper lid with lashes, crease, lower lid
  g.fillStyle=mix(skin,'#1d0705',.38);g.beginPath();g.moveTo(x-29,y+2);g.quadraticCurveTo(x-6,y-27,x+29,y);g.quadraticCurveTo(x+4,y-42,x-30,y-14);g.fill();
  g.strokeStyle='#0c0705';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x-26,y+1);g.quadraticCurveTo(x-2,y-26,x+26,y);g.stroke();g.lineWidth=1.6;g.globalAlpha=.5;g.beginPath();g.moveTo(x-22,y+6);g.quadraticCurveTo(x,y+18,x+23,y+5);g.stroke();g.globalAlpha=1;
  // brow: many short hairs along an arch
  for(let i=0;i<90;i++){const u=i/89,bx=q*(.0125+u*.043),by=1.6915+Math.sin(u*2.5)*.0055-u*u*.004+(rnd()-.5)*.0062*(1-u*.55),l=7+rnd()*7;g.strokeStyle=hair;g.globalAlpha=.75;g.lineWidth=2.1;g.beginPath();g.moveTo(X(bx),Y(by));g.lineTo(X(bx)+q*l*.8,Y(by)-l*(.75-u*.8));g.stroke()}g.globalAlpha=1}
 // nostrils and lips
 for(const q of[-1,1])soft(q*.0062,1.6298,.006,.0042,'#1a0604',.95);
 const lip=mix(skin,'#8e3a35',.5);g.fillStyle=lip;g.beginPath();g.moveTo(X(-.0245),Y(1.611));g.quadraticCurveTo(X(-.011),Y(1.6205),X(-.004),Y(1.6212));g.lineTo(X(0),Y(1.6195));g.lineTo(X(.004),Y(1.6212));g.quadraticCurveTo(X(.011),Y(1.6205),X(.0245),Y(1.611));g.quadraticCurveTo(X(0),Y(1.5915),X(-.0245),Y(1.611));g.fill();soft(0,1.6035,.013,.004,mix(lip,'#ffd0c0',.5),.5);
 g.strokeStyle='#2c0b0a';g.lineWidth=3;g.beginPath();g.moveTo(X(-.0245),Y(1.6112));g.quadraticCurveTo(X(0),Y(1.6085),X(.0245),Y(1.6112));g.stroke();
 if(L.beard===2){// a full moustache, curled at the ends
  g.fillStyle=hair;for(const q of[-1,1]){g.beginPath();g.moveTo(X(0),Y(1.6288));g.quadraticCurveTo(X(q*.014),Y(1.6325),X(q*.029),Y(1.6215));g.quadraticCurveTo(X(q*.036),Y(1.6165),X(q*.0415),Y(1.6255));g.quadraticCurveTo(X(q*.04),Y(1.611),X(q*.029),Y(1.6135));g.quadraticCurveTo(X(q*.012),Y(1.6195),X(0),Y(1.6195));g.fill()}}
 if(L.tilak){g.fillStyle='#d8261c';g.beginPath();g.ellipse(X(0),Y(1.7135),4.4,15,0,0,7);g.fill()}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t}
/* ---------- material ---------- */
let FIG_FOLDS=true;
function mat(env){
 const m=new THREE.MeshStandardMaterial({roughness:.62,metalness:0,envMap:env||null,envMapIntensity:.4});
 m.userData.u={kit:{value:null},face:{value:null},hv:{value:new THREE.Vector4()},hw:{value:new THREE.Vector4()},band:{value:new THREE.Vector4()},bandB:{value:new THREE.Color()},grey:{value:0},suit:{value:0},fd:{value:1},wet:{value:0},ex:{value:new THREE.Vector4()},glow:{value:new THREE.Color(0,0,0)},rim:{value:new THREE.Color('#ffd9c0')}};
 // hair and beard are shaped by where a point sits on the skull, so they line up from every side
 const HS=`uniform vec4 hv,hw,band;
 float hn(vec3 p){return sin(p.x*173.+sin(p.y*91.)*2.)*sin(p.y*157.+sin(p.z*83.)*2.)*sin(p.z*149.+p.x*47.);}
 float hairM(vec3 p){float ax=abs(p.x);float l=mix(1.614,1.7405,smoothstep(-.052,.07,p.z));l+=.011*smoothstep(.028,.06,ax)*smoothstep(.02,.065,p.z);
  float side=(1.-smoothstep(.006,.011,abs(p.z-.021)))*smoothstep(.055,.064,ax);l=mix(l,min(l,1.652),side);return smoothstep(-.003,.005,p.y-l+hn(p*1.7)*.004)*(1.-smoothstep(.0815,.0835,ax));}
 float beardM(vec3 p){if(hw.z<.5||hw.z>3.5&&hw.z<4.5&&abs(p.x)>.03)return 0.;float ax=abs(p.x);float c=mix(1.617,1.657,smoothstep(.028,.07,ax));
  float b=(1.-smoothstep(c-.003,c+.004,p.y+hn(p*1.9)*.003))*smoothstep(-.004,.012,p.z)*smoothstep(1.53,1.548,p.y);
  float mo=smoothstep(.0285,.0225,ax)*smoothstep(1.5965,1.6,p.y)*(1.-smoothstep(1.6195,1.6215,p.y));b*=1.-mo;
  b=max(b,smoothstep(.034,.029,ax)*smoothstep(1.6195,1.6215,p.y)*(1.-smoothstep(1.6295,1.6325,p.y))*step(.07,p.z)*step(.004,ax+hn(p)*.003));return b;}
 float bandM(vec3 p){return band.w*smoothstep(.0125,.0105,abs(p.y-1.7265-p.z*.09))*(1.-smoothstep(.0835,.085,abs(p.x)));}`;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.u);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float ao,hd;uniform float suit;uniform vec4 ex;varying vec3 vRP;varying float vNZ;varying float vAo;varying float vHd;\n'+HS).replace('#include <begin_vertex>',`#include <begin_vertex>
   vRP=position;vNZ=normal.z;vAo=ao;vHd=hd;
   if(hd<.5&&suit>.5){float y=position.y,ax=abs(position.x);transformed+=normal*(mix(.016,.036,smoothstep(.1,.6,y))*smoothstep(.655,.63,y)*smoothstep(.09,.14,y)+.019*smoothstep(.325,.345,ax)*smoothstep(.71,.68,ax)*step(1.25,y));}
   // the jaw drops and the corners of the mouth lift
   if(hd>.5){float fr=smoothstep(.02,.07,position.z)*smoothstep(1.612,1.604,position.y)*smoothstep(.075,.04,abs(position.x));transformed.y-=ex.y*.0135*fr;transformed.z-=ex.y*.004*fr;
    float ck=exp(-pow((abs(position.x)-.034)/.016,2.)-pow((position.y-1.615)/.014,2.))*step(.02,position.z);transformed+=normal*(max(ex.w,0.)*.0035*ck);transformed.y+=ex.w*.0045*ck;}
   if(hd>.5){float tp=smoothstep(1.728,1.772,position.y),H=hairM(position);float t=mix(hv.x,hv.y,tp)+hv.z*tp*smoothstep(.0,.085,position.z)+hn(position*(hv.w>.005?1.15:2.4))*hv.w;
    t+=hw.x*tp*exp(-position.x*position.x/.0006);vec3 b=position-vec3(0.,1.775,-.072);t+=hw.y*exp(-dot(b,b)/.0011);
    t=mix(t,min(t,.0045)+.0015,bandM(position));transformed+=normal*(t*max(H,bandM(position))+beardM(position)*hw.w);}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D kit,face;uniform float grey,fd,wet;uniform vec4 ex;float skinK,clothK;float by2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}uniform vec3 glow,rim,bandB;varying vec3 vRP;varying float vNZ;varying float vAo;varying float vHd;float hairK;\n'+HS)
  .replace('#include <map_fragment>',`
#ifdef FADE
   if(by2(gl_FragCoord.xy*.5)*.25+by2(gl_FragCoord.xy)+.03>fd)discard;
#endif
   float bk=vNZ<0.?1.:0.;float sx=bk>.5?-vRP.x:vRP.x;hairK=0.;vec4 kc;
   if(vHd>.5){vec2 fq=vec2(sx,vRP.y);float ax=abs(sx),on=bk<.5?1.:0.;
    // brows: down and together when he strains, up at the inside when he is hurt
    fq.y+=on*ex.z*(.0052*exp(-pow((ax-.017)/.013,2.))+.0016)*smoothstep(1.681,1.688,vRP.y)*smoothstep(1.712,1.702,vRP.y);
    fq.y-=on*ex.w*.0048*smoothstep(.007,.024,ax)*smoothstep(1.598,1.606,vRP.y)*smoothstep(1.625,1.617,vRP.y);
    kc=texture2D(face,vec2(bk*.5+clamp(fq.x/.22+.5,.01,.99)*.5,(fq.y-1.47)/.33));
    if(on>.5){float g=.0012+ex.y*.0058,mx=ax/(.0205+max(ex.w,0.)*.003),my=(vRP.y-1.6108-ex.w*.0045*mx*mx)/g;float in1=ex.y>.02?1.-smoothstep(.82,1.,mx*mx+my*my):0.;
     vec3 mo=mix(vec3(.05,.008,.008),vec3(.78,.74,.68),smoothstep(-.05,.2,my+.35-ex.y*.55)*smoothstep(1.,.75,mx));mo=mix(mo,vec3(.78,.74,.68),smoothstep(.35,.1,ex.y)*.8);kc.rgb=mix(kc.rgb,mo,in1);
     vec2 e=vec2((ax-.0305)/.0165,(vRP.y-1.6705)/.0118);float el=1.-smoothstep(.85,1.05,dot(e,e)),ld=1.02-ex.x*2.05,lo=-1.05+max(0.,ex.x-.12)*.5*step(ex.x,.8);
     vec3 lid=texture2D(face,vec2(clamp(sx/.22+.5,.01,.99)*.5,(1.6865-1.47)/.33)).rgb*.86;float up=smoothstep(ld-.12,ld,e.y+e.x*e.x*.18*(1.-ex.x)),dn=smoothstep(lo+.12,lo,e.y);
     kc.rgb=mix(kc.rgb,lid,el*max(up,dn)*step(.02,ex.x));kc.rgb=mix(kc.rgb,vec3(.02,.01,.01),el*(1.-smoothstep(.04,.13,abs(e.y+e.x*e.x*.18*(1.-ex.x)-ld)))*step(.02,ex.x)*.8);}
    float st=.72+.5*fract(sin(floor(atan(vRP.x,vRP.z)*42.+vRP.y*30.)*12.9)*43758.5)*.6+hn(vRP*3.)*.22;vec3 hc=vec3(.0105,.0068,.005)*st*(hv.w>.005?.8:1.);hc=mix(hc,vec3(.16,.15,.145)*st,grey);
    float hm=hairM(vRP),bm=beardM(vRP);float thin=hv.y<.001?.5:.97;hairK=max(hm*thin,bm*(hw.z>.5&&hw.z<1.5||hw.z>4.5?.5:.95));kc.rgb=mix(kc.rgb,hc,hairK);
    float bd=bandM(vRP);vec3 bc=abs(abs(vRP.y-1.7265-vRP.z*.09)-.0085)<.0016?bandB:band.rgb;kc.rgb=mix(kc.rgb,bc,bd);hairK*=1.-bd;}
   else kc=texture2D(kit,vec2((clamp(sx/1.9+.5,.002,.998)+bk)*.5,vRP.y/1.9));
   // what each part is made of: shirt and shorts are cloth, the rest is skin, pads, socks and shoes
   {float bx=abs(vRP.x),by=vRP.y;clothK=vHd>.5?0.:smoothstep(.644,.646,by)*(1.-smoothstep(.334,.336,bx))*step(by,1.56);if(by>1.42&&vHd<.5)clothK*=smoothstep(.0,.35,distance(kc.rgb,vec3(.18,.08,.04)));
    skinK=vHd>.5?1.-hairK:(1.-clothK)*smoothstep(.2,.215,by);}
   diffuseColor.rgb*=kc.rgb*(vAo*.85+.15);`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=vHd>.5?mix(.6,.84,hairK):mix(.6,.9,clothK);roughnessFactor-=skinK*(wet*.2+hn(vRP*.9)*.05);`)
  // folds in the cloth: deeper at the waist, under the arms and above the hems. Muscle and tendon lines on the skin
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
#ifdef FOLDS
   {float bx=abs(vRP.x),by=vRP.y,ang=atan(vRP.x,vRP.z);
    float w=clothK*(.35+.9*exp(-pow((by-.98)/.075,2.))+.8*exp(-pow((by-1.3)/.07,2.))*smoothstep(.08,.17,bx)+.7*smoothstep(.76,.66,by));
    float hgt=w*.0036*(sin(by*78.+sin(ang*3.+by*21.)*1.9+sin(vRP.x*31.)*1.3)+.6*sin(ang*11.+sin(by*43.)*1.6)*(.4+smoothstep(.84,.7,by)));
    hgt+=clothK*.00016*sin(vRP.x*820.)*sin(by*820.)*smoothstep(2.4,1.1,length(vViewPosition));
    vec3 sX=dFdx(-vViewPosition),sY=dFdy(-vViewPosition),r1=cross(sY,normal),r2=cross(normal,sX);float dt=dot(sX,r1);vec3 gd=sign(dt)*(dFdx(hgt)*r1+dFdy(hgt)*r2);normal=normalize(abs(dt)*normal-gd);}
#endif`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat fr=pow(1.-max(0.,dot(normalize(vNormal),normalize(vViewPosition))),3.);totalEmissiveRadiance+=rim*fr*(.42-.14*clothK)*vAo*(1.-hairK*.92)+glow*(.12+fr*1.3)+skinK*diffuseColor.rgb*vec3(.13,.045,.02)*vAo+clothK*diffuseColor.rgb*fr*.18;');};
 m.defines=Object.assign({},m.defines);if(FIG_FOLDS)m.defines.FOLDS='';m.extensions={derivatives:true};
 m.customProgramCacheKey=()=>('FADE'in m.defines?'kitF':'kit')+('FOLDS'in m.defines?'f':'');return m;
}
/* ---------- poses ---------- */
// layout: hip(3) spine(3) head(3) | aL fL aR fR tL sL tR sR (8x3 directions in the character's frame) | footL footR lift
const N=36,O={hip:0,sp:3,hd:6,aL:9,fL:12,aR:15,fR:18,tL:21,sL:24,tR:27,sR:30,ft:33,up:35};
function P(o,base){const a=base?new Float32Array(base):new Float32Array(N);for(const k in o)a.set([].concat(o[k]),O[k]);return a}
const mir=p=>{const a=new Float32Array(p),sw=(i,j)=>{for(let k=0;k<3;k++){a[i+k]=p[j+k];a[j+k]=p[i+k]}a[i]*=-1;a[j]*=-1};sw(9,15);sw(12,18);sw(21,27);sw(24,30);a[33]=p[34];a[34]=p[33];a[1]*=-1;a[2]*=-1;a[4]*=-1;a[5]*=-1;a[7]*=-1;a[8]*=-1;return a};
const stand=P({hip:[0,0,0],sp:[.02,0,0],hd:[0,0,0],aL:[.22,-.97,.03],fL:[.16,-.95,.25],aR:[-.22,-.97,.03],fR:[-.16,-.95,.25],tL:[.1,-.99,.03],sL:[.02,-1,-.03],tR:[-.1,-.99,.03],sR:[-.02,-1,-.03]});
const POSE={stand,
 raid:P({hip:[.22,0,0],sp:[.18,0,0],hd:[-.28,0,0],aL:[.6,-.5,.55],fL:[.35,.12,.93],aR:[-.6,-.55,.45],fR:[-.35,.02,.93],tL:[.3,-.8,.5],sL:[.06,-.9,-.42],tR:[-.32,-.84,.18],sR:[-.08,-.82,-.55]}),
 def:P({hip:[.42,0,0],sp:[.22,0,0],hd:[-.5,0,0],aL:[.72,-.55,.42],fL:[.4,-.18,.9],aR:[-.72,-.55,.42],fR:[-.4,-.18,.9],tL:[.5,-.62,.6],sL:[.1,-.88,-.46],tR:[-.5,-.62,.6],sR:[-.1,-.88,-.46]}),
 chain:P({hip:[.4,0,0],sp:[.18,0,0],hd:[-.45,0,0],aL:[.95,-.28,.15],fL:[.93,-.3,.2],aR:[-.95,-.28,.15],fR:[-.93,-.3,.2],tL:[.5,-.62,.6],sL:[.1,-.88,-.46],tR:[-.5,-.62,.6],sR:[-.1,-.88,-.46]}),
 hand0:P({hip:[.2,-.5,0],sp:[.1,-.5,0],hd:[-.2,.6,0],aL:[.5,-.4,.75],fL:[.2,.3,.95],aR:[-.75,-.2,-.6],fR:[-.4,.1,.7],tL:[.2,-.7,.68],sL:[0,-.95,-.3],tR:[-.25,-.85,-.2],sR:[-.05,-.75,-.65]}),
 hand1:P({hip:[.55,.55,0],sp:[.25,.45,0],hd:[-.5,-.6,0],aL:[.7,-.5,-.45],fL:[.5,-.2,-.8],aR:[-.12,.02,1],fR:[-.02,.05,1],tL:[.12,-.42,.9],sL:[.02,-1,.02],tR:[-.15,-.55,-.82],sR:[-.05,-.45,-.9],ft:[0,.7]}),
 toe0:P({hip:[-.05,0,0],sp:[.2,0,0],hd:[-.1,0,0],aL:[.8,-.3,.3],fL:[.6,.2,.7],aR:[-.8,-.3,.1],fR:[-.6,.2,.6],tL:[.12,-.85,.35],sL:[.02,-.9,-.42],tR:[-.1,-.45,.88],sR:[-.05,-.9,-.35]}),
 toe1:P({hip:[-.42,0,0],sp:[.1,0,0],hd:[.3,0,0],aL:[.85,-.3,.3],fL:[.75,.2,.5],aR:[-.8,-.25,-.5],fR:[-.6,-.1,-.7],tL:[.12,-.72,.55],sL:[.03,-.82,-.58],tR:[-.04,-.38,.92],sR:[0,-.32,.95],ft:[0,-.5]}),
 back1:P({hip:[1.05,0,0],sp:[.05,.35,0],hd:[-.5,.7,0],aL:[.6,-.6,.5],fL:[.3,-.6,.7],aR:[-.7,-.4,.55],fR:[-.4,-.2,.85],tL:[.1,-.88,.35],sL:[.02,-.9,-.42],tR:[-.06,-.1,-.99],sR:[-.02,-.06,-1],ft:[0,.5]}),
 jump1:P({hip:[.45,0,0],sp:[.1,0,0],hd:[-.4,0,0],aL:[.55,.25,.8],fL:[.25,.35,.9],aR:[-.55,.25,.8],fR:[-.25,.35,.9],tL:[.12,-.25,.95],sL:[.02,-.75,-.6],tR:[-.12,-.5,-.85],sR:[-.02,.15,-.98],ft:[.3,1],up:.78}),
 dubki1:P({hip:[1.12,0,0],sp:[.22,0,0],hd:[-.85,0,0],aL:[.5,-.55,.65],fL:[.15,-.35,.92],aR:[-.45,-.75,.3],fR:[-.12,-.7,.7],tL:[.38,-.18,.9],sL:[.05,-.86,-.5],tR:[-.4,-.5,-.35],sR:[-.08,-.3,-.95],ft:[.1,1]}),
 /* running touch: only the body above the hips; the legs keep running. The reaching arm is aimed live */
 run1:P({hip:[.26,0,0],sp:[.14,0,0],hd:[-.3,0,0],aL:[.42,-.72,-.55],fL:[.12,.2,.97],aR:[-.42,-.72,-.55],fR:[-.12,.2,.97],tL:[.2,-.8,.55],sL:[.04,-.9,-.42],tR:[-.22,-.86,-.2],sR:[-.06,-.7,-.7]}),
 /* toe touch: sink on the back leg, lean away, slide the other foot out along the mat with the toe pointed */
 tip0:P({hip:[.1,-.3,0],sp:[.3,-.1,0],hd:[-.3,.3,0],aL:[.7,-.4,.55],fL:[.4,.1,.9],aR:[-.75,-.35,-.4],fR:[-.5,-.5,.2],tL:[.42,-.55,.72],sL:[.06,-.86,-.5],tR:[-.12,-.55,.75],sR:[-.05,-.92,-.3]}),
 tip1:P({hip:[-.5,-.22,.05],sp:[.42,-.1,0],hd:[.12,.2,0],aL:[.72,-.1,.68],fL:[.35,.15,.93],aR:[-.55,-.62,-.55],fR:[-.2,-.9,-.35],tL:[.52,-.36,.78],sL:[.08,-.86,-.5],tR:[-.06,-.52,.85],sR:[-.01,-.46,.89],ft:[0,.62]}),
 /* frog jump: gather, then over the man's back with the legs wide and both hands pushing down */
 frog0:P({hip:[.7,0,0],sp:[.25,0,0],hd:[-.7,0,0],aL:[.4,-.55,-.72],fL:[.2,-.8,-.3],aR:[-.4,-.55,-.72],fR:[-.2,-.8,-.3],tL:[.36,-.45,.82],sL:[.08,-.82,-.56],tR:[-.36,-.45,.82],sR:[-.08,-.82,-.56]}),
 frog1:P({hip:[.72,0,0],sp:[.16,0,0],hd:[-.55,0,0],aL:[.26,-.72,.66],fL:[.02,-.98,.2],aR:[-.26,-.72,.66],fR:[-.02,-.98,.2],tL:[.93,-.2,.32],sL:[.62,-.72,-.3],tR:[-.93,-.2,.32],sR:[-.62,-.72,-.3],ft:[.7,.7],up:1}),
 frog2:P({hip:[.3,0,0],sp:[.12,0,0],hd:[-.3,0,0],aL:[.85,-.1,-.3],fL:[.6,.3,-.3],aR:[-.85,-.1,-.3],fR:[-.6,.3,-.3],tL:[.45,-.72,.5],sL:[.1,-.98,.05],tR:[-.45,-.72,.5],sR:[-.1,-.98,.05],ft:[.3,.3],up:.6}),
 /* the man underneath */
 bent:P({hip:[1.12,0,0],sp:[.3,0,0],hd:[.35,0,0],aL:[.6,-.72,.02],fL:[-.3,-.8,-.48],aR:[-.6,-.72,.02],fR:[.3,-.8,-.48],tL:[.32,-.74,.55],sL:[.05,-.9,-.42],tR:[-.32,-.74,.55],sR:[-.05,-.9,-.42]}),
 dodge1:P({hip:[.3,0,.45],sp:[.2,0,-.35],hd:[-.3,0,-.1],aL:[.9,-.1,.3],fL:[.6,.4,.6],aR:[-.6,-.7,.3],fR:[-.4,-.2,.8],tL:[.62,-.72,.2],sL:[.35,-.93,-.1],tR:[-.05,-.75,.55],sR:[.2,-.85,-.45]}),
 dive0:P({hip:[.85,0,0],sp:[.3,0,0],hd:[-.95,0,0],aL:[.5,-.65,-.45],fL:[.3,-.6,.5],aR:[-.5,-.65,-.45],fR:[-.3,-.6,.5],tL:[.42,-.4,.8],sL:[.1,-.82,-.56],tR:[-.42,-.4,.8],sR:[-.1,-.82,-.56]}),
 dive1:P({hip:[1.42,0,0],sp:[-.12,0,0],hd:[-.8,0,0],aL:[.28,-.12,.95],fL:[-.02,-.18,.98],aR:[-.28,-.12,.95],fR:[.02,-.18,.98],tL:[.18,-.12,-.98],sL:[.06,.05,-1],tR:[-.2,-.3,-.92],sR:[-.06,.25,-.95],ft:[1.2,1.2],up:.1}),
 block0:P({hip:[.3,0,0],sp:[.1,0,0],hd:[-.3,0,0],aL:[.95,.05,.3],fL:[.75,.1,.65],aR:[-.95,.05,.3],fR:[-.75,.1,.65],tL:[.3,-.6,.72],sL:[.05,-.85,-.5],tR:[-.35,-.8,-.1],sR:[-.05,-.75,-.65]}),
 block1:P({hip:[.75,0,0],sp:[.25,0,0],hd:[-.6,0,0],aL:[.45,-.1,.88],fL:[-.45,-.12,.88],aR:[-.45,-.1,.88],fR:[.45,-.12,.88],tL:[.2,-.5,.84],sL:[.03,-.95,-.3],tR:[-.22,-.6,-.76],sR:[-.05,-.5,-.86],ft:[0,.7]}),
 dash1:P({hip:[.85,0,0],sp:[.1,.2,0],hd:[-.7,0,0],aL:[.4,-.15,.9],fL:[.05,.45,.9],aR:[-.4,-.15,.9],fR:[-.05,.45,.9],tL:[.12,-.5,.86],sL:[.02,-.85,-.5],tR:[-.15,-.65,-.74],sR:[-.03,-.55,-.83],ft:[0,.8]}),
 /* the dash: load low with the shoulder turned in, then drive through it */
 dash0:P({hip:[.78,.5,0],sp:[.22,.3,0],hd:[-.78,-.55,0],aL:[.42,-.5,.75],fL:[-.72,.1,.68],aR:[-.45,-.55,-.7],fR:[-.3,-.35,.88],tL:[.28,-.48,.83],sL:[.06,-.86,-.5],tR:[-.32,-.74,-.55],sR:[-.06,-.58,-.81],ft:[0,.8]}),
 dash2:P({hip:[.98,.42,.06],sp:[.12,.32,0],hd:[-.78,-.5,0],aL:[.5,-.3,.81],fL:[-.8,.12,.58],aR:[-.5,-.3,.81],fR:[.25,.15,.95],tL:[.14,-.45,.88],sL:[.03,-.82,-.57],tR:[-.16,-.62,-.77],sR:[-.03,-.5,-.86],ft:[0,.85]}),
 /* the chain: hands joined with the man beside him, the free arm sweeps round. Built for a partner on the left (+x) */
 chn0:P({hip:[.4,-.18,0],sp:[.14,-.1,0],hd:[-.42,.2,0],aL:[.97,-.2,.12],fL:[.95,-.22,.22],aR:[-.85,.05,.5],fR:[-.6,.15,.78],tL:[.48,-.62,.6],sL:[.1,-.88,-.46],tR:[-.5,-.66,.5],sR:[-.1,-.86,-.5]}),
 chn1:P({hip:[.62,.28,.05],sp:[.22,.3,0],hd:[-.55,-.2,0],aL:[.82,-.18,.54],fL:[.74,-.15,.66],aR:[-.55,-.12,.83],fR:[.5,-.1,.86],tL:[.24,-.5,.83],sL:[.04,-.94,-.34],tR:[-.3,-.62,-.72],sR:[-.06,-.52,-.85],ft:[0,.7]}),
 /* a strike that found nothing: he staggers on, arms out, before he can turn */
 trip:P({hip:[.95,.12,.1],sp:[.25,.1,.05],hd:[-.5,0,0],aL:[.75,-.5,.42],fL:[.5,-.62,.6],aR:[-.8,-.1,-.58],fR:[-.7,-.4,-.3],tL:[.22,-.4,.89],sL:[.05,-.93,-.36],tR:[-.24,-.7,-.67],sR:[-.05,-.6,-.8],ft:[0,.7]}),
 /* blown: hands on the knees between raids */
 rest:P({hip:[.78,0,0],sp:[.3,0,0],hd:[-.35,0,0],aL:[.42,-.88,.12],fL:[-.22,-.97,.05],aR:[-.42,-.88,.12],fR:[.22,-.97,.05],tL:[.3,-.84,.42],sL:[.05,-.95,-.3],tR:[-.3,-.84,.42],sR:[-.05,-.95,-.3]}),
 gripW:P({hip:[.92,0,0],sp:[.2,0,0],hd:[-.3,.5,0],aL:[.78,-.15,.6],fL:[-.8,.02,.55],aR:[-.78,-.2,.6],fR:[.8,-.02,.55],tL:[.35,-.65,-.4],sL:[.1,-.6,-.78],tR:[-.3,-.6,.4],sR:[-.08,-.75,-.65],ft:[.8,0]}),
 gripA:P({hip:[1.38,0,0],sp:[-.05,.1,0],hd:[-.5,.2,0],aL:[.6,-.25,.75],fL:[-.75,-.1,.6],aR:[-.6,-.25,.75],fR:[.75,-.1,.6],tL:[.35,-.35,-.86],sL:[.05,-.05,-1],tR:[-.3,-.5,-.5],sR:[-.05,-.1,-.99],ft:[1.1,1.1]}),
 gripT:P({hip:[1.12,0,0],sp:[.12,0,0],hd:[-.45,.5,0],aL:[.7,-.35,.65],fL:[-.6,-.1,.8],aR:[-.7,-.35,.65],fR:[.6,-.1,.8],tL:[.4,-.35,.85],sL:[.05,-.8,-.6],tR:[-.35,-.85,-.35],sR:[-.05,-.12,-.99],ft:[0,1.2]}),
 held:P({hip:[.75,0,0],sp:[.2,0,0],hd:[-.65,0,0],aL:[.35,-.1,.93],fL:[.1,.2,.97],aR:[-.5,-.35,.8],fR:[-.25,0,.97],tL:[.2,-.55,.8],sL:[.03,-.92,-.38],tR:[-.2,-.65,-.74],sR:[-.04,-.55,-.83],ft:[0,.8]}),
 prone:P({hip:[1.5,.15,0],sp:[-.1,0,.1],hd:[-.35,.5,0],aL:[.6,-.05,.78],fL:[-.3,-.05,.95],aR:[-.75,-.05,.6],fR:[-.1,-.05,.99],tL:[.22,-.02,-.97],sL:[.1,.05,-.99],tR:[-.3,-.08,-.92],sR:[-.05,.3,-.92],ft:[1.3,1.3]}),
 pin:P({hip:[1.28,0,.1],sp:[.1,.15,0],hd:[-.4,.3,0],aL:[.4,-.5,.75],fL:[-.45,-.35,.82],aR:[-.4,-.5,.75],fR:[.45,-.35,.82],tL:[.35,-.75,-.5],sL:[.1,-.1,-.99],tR:[-.35,-.7,-.55],sR:[-.1,-.1,-.99],ft:[1.2,1.2],up:.06}),
 win0:P({hip:[-.05,0,0],sp:[-.12,0,0],hd:[-.2,0,0],aL:[.4,.88,.15],fL:[-.05,.99,.05],aR:[-.4,.88,.15],fR:[.05,.99,.05]},stand),
 slap0:P({hip:[.05,.1,0],sp:[.05,0,0],hd:[0,0,0],aL:[.35,.85,.3],fL:[.02,.97,.2],aR:[-.65,-.2,.55],fR:[-.3,.4,.8],tL:[.12,-.97,.05],sL:[.02,-1,-.04],tR:[-.25,-.35,.9],sR:[-.02,-.98,-.18]},stand),
 slap1:P({hip:[.1,.1,0],sp:[.12,0,0],hd:[0,0,0],aL:[.35,.85,.3],fL:[.02,.97,.2],aR:[-.45,-.8,.3],fR:[-.02,-.45,.85],tL:[.12,-.97,.05],sL:[.02,-1,-.04],tR:[-.25,-.45,.85],sR:[-.02,-.98,-.18]},stand),
 twirl:P({hip:[-.03,.12,0],sp:[-.06,.05,0],hd:[-.1,.1,.06],aL:[.62,-.72,-.25],fL:[-.6,-.5,.55],aR:[-.5,.2,.84],fR:[.62,.7,-.3]},stand),
 flex:P({hip:[-.02,0,0],sp:[-.1,0,0],hd:[-.08,.25,0],aL:[.96,.12,.12],fL:[-.28,.94,.12],aR:[-.96,.12,.12],fR:[.28,.94,.12],tL:[.22,-.97,.05],sL:[.04,-1,-.04],tR:[-.22,-.97,.05],sR:[-.04,-1,-.04]},stand),
 point:P({hip:[-.04,-.2,0],sp:[-.08,-.1,0],hd:[-.22,-.2,0],aL:[.62,-.72,-.25],fL:[-.6,-.5,.55],aR:[-.4,.8,.42],fR:[-.3,.86,.4]},stand),
 roar:P({hip:[.28,0,0],sp:[-.22,0,0],hd:[-.32,0,0],aL:[.72,-.6,.2],fL:[.1,.1,.98],aR:[-.72,-.6,.2],fR:[-.1,.1,.98],tL:[.36,-.86,.36],sL:[.06,-.95,-.3],tR:[-.36,-.86,.36],sR:[-.06,-.95,-.3]},stand),
 lift:P({hip:[-.04,0,0],sp:[-.14,0,0],hd:[-.3,0,0],aL:[.42,.88,.2],fL:[-.3,.95,.08],aR:[-.42,.88,.2],fR:[.3,.95,.08],tL:[.2,-.97,.05],sL:[.04,-1,-.04],tR:[-.2,-.97,.05],sR:[-.04,-1,-.04]},stand),
 sad:P({hip:[.08,0,0],sp:[.22,0,0],hd:[.4,0,0],aL:[.6,-.75,-.25],fL:[-.62,-.55,.5],aR:[-.6,-.75,-.25],fR:[.62,-.55,.5]},stand),
 sit:P({hip:[-.05,0,0],sp:[.3,0,0],hd:[-.15,0,0],aL:[.3,-.8,.45],fL:[-.15,-.4,.9],aR:[-.3,-.8,.45],fR:[.15,-.4,.9],tL:[.2,-.08,.97],sL:[.02,-1,.04],tR:[-.2,-.08,.97],sR:[-.02,-1,.04]}),
 shout:P({hip:[.1,0,0],sp:[.06,0,0],hd:[-.12,0,0],aL:[.62,.02,.78],fL:[-.72,.69,-.06],aR:[-.62,.02,.78],fR:[.72,.69,-.06]},stand),
 clap0:P({sp:[.04,0,0],aL:[.42,-.8,.42],fL:[-.3,.42,.86],aR:[-.42,-.8,.42],fR:[.3,.42,.86]},stand),
 clap1:P({sp:[.04,0,0],aL:[.36,-.8,.48],fL:[-.8,.36,.48],aR:[-.36,-.8,.48],fR:[.8,.36,.48]},stand),
 fold:P({sp:[-.03,0,0],aL:[.42,-.85,.3],fL:[-.85,.05,.5],aR:[-.42,-.85,.3],fR:[.85,.18,.48]},stand),
 talk:P({sp:[.02,.1,0],aL:[.3,-.8,.4],fL:[.25,.35,.88],aR:[-.22,-.97,.03],fR:[-.1,-.95,.25]},stand)
};
const CH0=mir(POSE.chn0),CH1=mir(POSE.chn1);
const tmp=new Float32Array(N),tm2=new Float32Array(N);
const ease=t=>{t=t<0?0:t>1?1:t;return t*t*t*(t*(t*6-15)+10)};
const mixp=(a,b,t,o)=>{t=ease(t);for(let i=0;i<N;i++)o[i]=a[i]+(b[i]-a[i])*t;return o};
/* a move is a short film strip: [time, pose] keys, eased from whatever the body was doing */
function strip(o,t,keys,flip){let i=0;while(i<keys.length-2&&t>=keys[i+1][0])i++;const a=keys[i],b=keys[i+1];mixp(a[1],b[1],(t-a[0])/(b[0]-a[0]),o)}
const clipAt=(P,n,u,o)=>{const t=Math.max(0,Math.min(n-1.001,u*(n-1))),i=Math.floor(t),f=t-i;for(let k=0;k<N;k++)o[k]=P[i*N+k]*(1-f)+P[(i+1)*N+k]*f;return o};
/* choose the target pose for an engine player. Returns how tightly the body follows it */
function target(p,m,time,fig){
 const sp=hyp(p.vx,p.vz),a=p.act,M=KE.MOVE,isR=m&&p===m.raider&&(m.phase==='raid'||m.phase==='struggle'||m.phase==='post'),live=m&&(m.phase==='raid'||m.phase==='struggle');
 const o=tmp;let k=live?10.5:8;const wob=Math.sin(time*2.4+p.id*1.7);fig.ikT=0;fig.runK=1;fig.lookOn=false;fig.upT=0;
 // a new move starts from the pose the body is in right now
 const key=a?a.n+(a.ph||''):p.st;if(a!==fig.aRef||key!==fig.aKey){fig.aRef=a;fig.aKey=key;fig.k0.set(fig.cur);fig.flip=a&&/hand|toe|back|tip/.test(a.b||a.n)?Math.random()<.5:false}
 if(fig.gu>0){const u=1-fig.gu/fig.guT;clipAt(CLIPS.up.P,CLIPS.up.n,fig.gu0+(1-fig.gu0)*u,o);fig.ikT=u>.82?1:0;return 30}
 const K=fig.k0,F=x=>fig.flip?mir(x):x;
 if(p.st==='tackled'){o.set(POSE.prone);k=9}
 else if(p.st==='pin'){o.set(p.how==='ankle'?POSE.gripA:POSE.pin);k=7}
 else if(p.st==='held'){o.set(POSE.held);const w=time*9;o[O.aL]+=Math.sin(w)*.32;o[O.aL+1]+=Math.cos(w*.8)*.32;o[O.aR+1]+=Math.sin(w*.9)*.36;o[O.sp+1]=Math.sin(w*.55)*.26;o[O.hip+2]=Math.sin(w*.45)*.1;fig.ikT=1}
 else if(p.st==='hold'){o.set(p.how==='ankle'?POSE.gripA:p.how==='thigh'?POSE.gripT:POSE.gripW);o[O.hip+1]=Math.sin(time*7+p.id)*.08;k=14;fig.ikT=p.how==='waist'||p.how==='chest'?1:0}
 else if(p.st==='down'){const G=p.how==='ankle'?.86:.5;if(p.dn>G){o.set(p.how==='ankle'?POSE.dive1:POSE.trip);o[O.up]=0;k=14;if(p.how!=='ankle')fig.ikT=1}else{if(p.how==='ankle')clipAt(CLIPS.up.P,CLIPS.up.n,.12+.88*(1-p.dn/G),o);else mixp(POSE.dive0,POSE.def,1-p.dn/G,o);k=p.how==='ankle'?24:16;if(p.dn<.12)fig.ikT=1}}
 else if(p.st==='win'&&p.cel==='clap'&&sp<.6){mixp(POSE.clap0,POSE.clap1,.5+.5*Math.sin(time*13+p.id),o);fig.ikT=1;k=26}
 else if(p.st==='win'&&p.cel&&sp<.6){const c=p.cel,h=time*3.4+p.id;o.set(POSE[c]);fig.ikT=1;if(c==='twirl'){o[O.fR]+=Math.sin(h*3.2)*.1;o[O.fR+1]+=Math.cos(h*3.2)*.1;o[O.hd+2]+=Math.sin(h*.8)*.08}else if(c==='flex'){const b=.5+.5*Math.sin(h*1.6);o[O.fL]-=b*.25;o[O.fR]+=b*.25;o[O.hd+1]=Math.sin(h*.6)*.6}else if(c==='roar'){const b=Math.sin(h*2.4);o[O.fL+1]+=b*.25;o[O.fR+1]+=b*.25;o[O.hip]+=b*.05}else if(c==='lift'){const b=Math.abs(Math.sin(h));fig.ikT=0;o[O.up]=b*b*.09}else o[O.hd+1]+=Math.sin(h*.5)*.4;k=9}
 else if(p.st==='win'&&sp<.6){const q=(p.id*7)%3,h=time*(q?4.6:3)+p.id;if(q===0){mixp(POSE.slap0,POSE.slap1,.5+.5*Math.sin(h*2),o)}else{o.set(POSE.win0);const b=Math.abs(Math.sin(h));o[O.up]=b*b*.2*(q===2?1:.3);o[O.fL]+=Math.sin(h)*.2;o[O.fR]+=Math.sin(h)*.2;if(q===1)o.set([-.3,-.75,.6],O.aR),o.set([.1,.6,.8],O.fR)}k=11}
 else if(p.bent>0){o.set(POSE.bent);o[O.up]=0;fig.ikT=1;k=20}
 else if(p.reach>0){o.set(POSE.hand1);k=20}
 else if(p.st==='sad'&&sp<.6){o.set(POSE.sad);fig.ikT=1}
 else if(p.st==='sit')o.set(POSE.sit);
 else if(p.st==='fold'||p.st==='talk'){o.set(POSE[p.st]);fig.ikT=1}
 else if(a&&M[a.n]){const n=a.b||a.n,big=n!==a.n,t=big?a.t*(M[n].d/a.d):a.t,d=big?M[n].d:a.d;k=42;const R0=POSE.raid;
  if(n==='hand')strip(o,t,[[0,K],[.085,F(POSE.hand0)],[.19,F(POSE.hand1)],[.27,F(POSE.hand1)],[d,R0]]);
  else if(n==='toe')strip(o,t,[[0,K],[.14,F(POSE.toe0)],[.27,F(POSE.toe1)],[.38,F(POSE.toe1)],[d,R0]]);
  else if(n==='back')strip(o,t,[[0,K],[.24,F(POSE.back1)],[.38,F(POSE.back1)],[d,R0]]);
  else if(n==='jump'){strip(o,t,[[0,K],[.09,POSE.dive0],[.3,POSE.jump1],[.52,POSE.jump1],[d,POSE.def]]);const u=(t-.08)/(d-.12);o[O.up]=u>0&&u<1?4*u*(1-u)*(big?1.5:.95):0}
  else if(n==='run'){ // legs stay with the running loop; one arm goes out to the man, whichever side he is on
   const q=POSE.run1,g=a.tg,y=g?KE.wrap(Math.atan2(g.x-p.x,g.z-p.z)-p.yaw):fig.ra||0;if(!a.hit&&g)fig.ra=y;const yy=fig.ra||0,L=yy>=0,u=t<.1?ease(t/.1)*.35:t<.24?.35+.65*ease((t-.1)/.14):t<.38?1:1-ease((t-.38)/(d-.38));
   if(t<.02)fig.rL=L;const l=fig.rL?0:6,m1=fig.rL?1:-1;o.set(q);const s0=Math.sin(yy),c0=Math.cos(yy);o[O.hip+1]=yy*.12*u;o[O.sp+1]=yy*.34*u;o[O.sp]+=.12*u;o[O.hd+1]=yy*.45*u;
   for(const[b,ln]of[[O.aL+l,.06],[O.fL+l,-.04]]){o[b]+=(s0*.96+m1*.1-o[b])*u;o[b+1]+=(ln-.1*u-o[b+1])*u;o[b+2]+=(c0*.96-o[b+2])*u}
   fig.ikT=1;fig.upT=1}
  else if(n==='tip')strip(o,t,[[0,K],[.18,F(POSE.tip0)],[.34,F(POSE.tip1)],[.5,F(POSE.tip1)],[d,R0]]);
  else if(n==='frog'){strip(o,t,[[0,K],[.1,POSE.frog0],[.25,POSE.frog1],[.5,POSE.frog1],[.7,POSE.frog2],[d,POSE.def]]);const u=(t-.08)/(d-.18);o[O.up]=u>0&&u<1?1*Math.pow(4*u*(1-u),.72):0}
  else if(n==='dubki')strip(o,t,[[0,K],[.15,POSE.dubki1],[.56,POSE.dubki1],[d,R0]]);
  else if(n==='dodge'){const q=a.flip<0?mir(POSE.dodge1):POSE.dodge1;strip(o,t,[[0,K],[.13,q],[.22,q],[d,R0]])}
 }
 else if(a){const g=a.ph==='go',t=a.t,n=a.b||a.n;k=36;
  let q0=n==='ankle'?POSE.dive0:n==='dash'?POSE.dash0:POSE.block0,q1=n==='ankle'?POSE.dive1:n==='dash'?POSE.dash2:POSE.block1;
  if(n==='chain'){let o2=a.mate;if(!o2&&m&&m.P)o2=m.P.find(e=>e.act&&e.act.mate===p);if(a.sd==null&&o2)a.sd=Math.sin(KE.wrap(Math.atan2(o2.x-p.x,o2.z-p.z)-p.yaw))>=0?1:-1;if(a.sd){q0=a.sd>0?POSE.chn0:CH0;q1=a.sd>0?POSE.chn1:CH1}}
  if(!g){const q=q0;strip(o,t,[[0,K],[Math.max(.12,a.w*.8),q],[9,q]]);fig.ikT=1}
  else{const q=q1;strip(o,t,[[0,K],[n==='ankle'?.17:.13,q],[9,q]]);if(n==='dash')fig.ikT=1}}
 else{
  const guard=live&&(isR||p.team!==m.turn);fig.ikT=1;fig.runK=guard?1:.0;
  if(guard){o.set(isR?POSE.raid:(p.k%2&&m.o&&!m.o.train?POSE.chain:POSE.def));o[O.hip]+=wob*.03;o[O.aL+1]+=wob*.07;o[O.aR+1]-=wob*.07;o[O.up]=.012+.012*Math.sin(time*5.2+p.id);if(isR){o[O.fR]+=Math.sin(time*3.1)*.3;o[O.fL+1]+=Math.cos(time*2.7)*.26}
   const q=isR?m.near(p):m.raider;if(q){fig.lookOn=true;fig.lkx=q.x;fig.lkz=q.z}}
  else{o.set(stand);o[O.sp]+=wob*.02;if(p.fit<.4&&sp<.3&&p.on&&!(p.hx-p.x>.5))o.set(POSE.rest);else if(p.team!=null&&(p.id*3)%4===1&&sp<.3)o.set(POSE.fold)}
  // hand in hand with the man beside him
  if(guard&&p.ln&&!a){const y=KE.wrap(Math.atan2(p.ln.x-p.x,p.ln.z-p.z)-p.yaw),s0=Math.sin(y),c0=Math.cos(y),l=s0>=0?0:6;for(const b of[O.aL+l,O.fL+l]){o[b]=s0*.92;o[b+1]=b===O.aL+l?-.34:-.12;o[b+2]=c0*.92}fig.upT=1;k=13}
  // chest and shoulders work harder as he tires, and he carries himself the way he feels
  const tr=p.fit==null?0:1-p.fit,br=Math.sin(time*(1.7+2.6*tr)+p.id*2.1);o[O.sp]+=br*(.014+.045*tr);o[O.hd]-=br*(.008+.03*tr);o[O.aL+1]+=br*(.01+.03*tr);o[O.aR+1]+=br*(.01+.03*tr);if(p.cf){o[O.sp]-=p.cf*.06;o[O.hd]-=p.cf*(guard?.04:.12)}
 }
 if(fig.lookOn&&!a){const y=Math.max(-1,Math.min(1,KE.wrap(Math.atan2(fig.lkx-p.x,fig.lkz-p.z)-p.yaw)));o[O.hd+1]+=y*.7}
 return k;
}
/* ---------- locomotion: captured loops, mixed by direction, played so the feet match the ground ---------- */
const CL={};for(const k of['run','jog','walk','side','back']){const c=CLIPS[k],n=c.n,mean=(A,w,i)=>{let s=0;for(let j=0;j<n;j++)s+=A[j*w+i];return s/n};
 const B=new Float32Array(22);for(let i=0;i<22;i++)B[i]=mean(c.B,22,i);CL[k]={...c,f:1/c.T,mL:[mean(c.L,5,0),mean(c.L,5,1)],mR:[mean(c.R,5,0),mean(c.R,5,1)],mB:B}}
const smp=(A,w,n,ph,i)=>{let t=(ph-Math.floor(ph))*n,a=Math.floor(t),f=t-a;a%=n;return A[a*w+i]*(1-f)+A[(a+1)%n*w+i]*f};
/* one captured loop for one foot; m mirrors it (a slide to the right is a slide to the left in the mirror) */
function foot(c,s,ph,m,o){const q=m?ph+.5:ph,left=m?s===1:s===0,A=left?c.L:c.R,M=left?c.mL:c.mR,g=m?-1:1;o[0]=(smp(A,5,c.n,q,0)-M[0])*g;o[1]=smp(A,5,c.n,q,1)-M[1];o[2]=smp(A,5,c.n,q,2);o[3]=smp(A,5,c.n,q,3);o[4]=smp(A,5,c.n,q,4);o[5]=M[1];return o}
const f1=new Float32Array(6);
/* ---------- figure ---------- */
const X=new V(1,0,0),NX=new V(-1,0,0),DN=new V(0,-1,0),e=new THREE.Euler(),q1=new Q(),q2=new Q(),q3=new Q(),qh=new Q(),qc=new Q(),v1=new V(),v2=new V(),v3=new V(),bx=new V(),by=new V(),bz=new V(),m4=new THREE.Matrix4(),qa=new Q(),qb=new Q();
class Figure{
 constructor(geo,env,shadow){
  this.bones=J.map((j,i)=>{const b=new THREE.Bone();const p=PAR[i];b.position.set(j[0]-(p<0?0:J[p][0]),j[1]-(p<0?0:J[p][1]),j[2]-(p<0?0:J[p][2]));return b});
  PAR.forEach((p,i)=>{if(p>=0)this.bones[p].add(this.bones[i])});
  this.mesh=new THREE.SkinnedMesh(geo,mat(env));this.mesh.add(this.bones[0]);this.mesh.updateMatrixWorld(true);this.mesh.bind(new THREE.Skeleton(this.bones));this.mesh.frustumCulled=false;this.mesh.castShadow=shadow;this.mesh.receiveShadow=false;
  this.root=new THREE.Group();this.root.add(this.mesh);this.cur=new Float32Array(stand);this.ph=Math.random()*6;this.gy=.95;this.sc=1;this.qh=new Q();this.qc=new Q();this.qn=new Q();this.D=new Float32Array(24);this.J=new Float32Array(39);
  this.im=[0,0,0,0,0,0];this.air=0;this.vel=new Float32Array(N);this.k0=new Float32Array(stand);this.gu=0;this.guT=1;this.gu0=0;this.ik=1;this.ikT=1;this.ua=0;this.upT=0;this.mv=0;this.lx=this.lz=0;this.ax=this.az=0;this.run=0;this.phs=Math.random();this.foot=[0,1].map(()=>({x:0,y:0,z:0,lock:false,ox:0,oz:0,st:-1,sx:0,sz:0,p:0}));this.fin={h:new Q(),c:new Q(),n:new Q(),D:new Float32Array(24),g:.95,x:0,z:0};this.xf=null;
 }
 dress(tm,p,small){const u=this.mesh.material.userData.u;if(u.kit.value)u.kit.value.dispose();if(u.face.value)u.face.value.dispose();const kt=u.kit.value=paint(tm,p,tm.id*7+p.i+1),L=looks(tm,p),H=HAIR[L.hair];u.face.value=face(tm,p,kt.skin);u.suit.value=p.coach?1:0;u.grey.value=p.coach?.45+(tm.id*5%4)*.17:0;u.hv.value.set(H[0],H[1],H[2],H[3]);u.hw.value.set(H[4],H[5],[1,5,0,0,4][L.beard]?(L.beard===0?2:L.beard===1?1:4):0,[.0065,.0006,0,0,.006][L.beard]);if(small)for(const k of['kit','face']){const t=u[k].value,o=t.image,c=document.createElement('canvas');c.width=o.width/2;c.height=o.height/2;c.getContext('2d').drawImage(o,0,0,c.width,c.height);t.image=c;t.needsUpdate=true}const bc=new THREE.Color(L.bq?[tm.a,tm.a,tm.b,'#f6f1ea','#f7c431','#17131a'][L.bq]:L.star?'#f7c431':tm.a);u.band.value.set(bc.r,bc.g,bc.b,L.band?1:0);u.bandB.value.set(L.bq?[0,tm.b,tm.a,tm.a,tm.a,'#f6f1ea'][L.bq]:L.star?tm.a:tm.b);this.bones[4].scale.setScalar(1.1);this.sc=own(p,3)!=null?TALL[own(p,3)]:.965+((tm.id*3+p.i*5)%7)*.012;const w=.97+p.pow*.09;this.root.scale.set(this.sc*w,this.sc,this.sc*w)}
 /* remember the pose on screen and ease out of it over T seconds */
 fade(T){const f=this.fin;this.xf={h:f.h.clone(),c:f.c.clone(),n:f.n.clone(),D:new Float32Array(f.D),g:f.g,t:0,T}}
 update(p,m,time,dt,snap){
  // getting up: lying on the mat a moment ago, free to move now
  const ly=p.st==='tackled'||p.st==='pin';if(this.wasLy&&!ly&&!snap){this.guT=this.gu=this.wasLy==='tackled'?1.5:1.25;this.gu0=this.wasLy==='tackled'?.05:.22;this.fade(.38)}this.wasLy=ly?p.st:'';
  if(this.gu>0){this.gu-=dt;if(p.st==='held'||p.st==='hold'||p.act)this.gu=0}
  if(snap){this.gu=0;this.xf=null}
  const k=target(p,m,time,this),c=this.cur,v=this.vel;
  // every joint is a critically damped spring: no jumps in position or in speed
  if(snap){c.set(tmp);v.fill(0)}else if(dt>0){const w=k*1.75,ex=Math.exp(-w*dt);for(let i=0;i<N;i++){const x=c[i]-tmp[i],q=(v[i]+w*x)*dt;v[i]=(v[i]-w*q)*ex;c[i]=tmp[i]+(x+q)*ex}}
  // coming down from a jump the knees and the back take the weight
  {const u=c[O.up];if(this.air>.3&&u<.1){this.im[5]+=Math.min(3.4,1.3+this.air*2);this.im[3]+=1.1;this.air=0}else if(u>.1)this.air=Math.max(this.air,u);else this.air=0}
  if(snap)this.im.fill(0);else if(dt>0)this.spring(dt);
  const e1=1-Math.exp(-dt*11),cy=Math.cos(p.yaw),sy=Math.sin(p.yaw),nx=p.vx*cy-p.vz*sy,nz=p.vx*sy+p.vz*cy,ox=this.lx,oz=this.lz;
  this.lx+=(nx-ox)*e1;this.lz+=(nz-oz)*e1;if(dt>0){const e2=1-Math.exp(-dt*9);this.ax+=((this.lx-ox)/dt-this.ax)*e2;this.az+=((this.lz-oz)/dt-this.az)*e2}
  if(snap){this.lx=nx;this.lz=nz;this.ax=this.az=0;this.foot.forEach(f=>{f.lock=false;f.st=-1;f.new=true})}
  const S=hyp(this.lx,this.lz);this.mv+=(ease((S-.18)/.55)-this.mv)*(1-Math.exp(-dt*12));this.ik+=(this.ikT-this.ik)*(1-Math.exp(-dt*(this.ikT<this.ik?18:9)));if(this.ik<.01)this.ik=0;this.ua+=(this.upT-this.ua)*(1-Math.exp(-dt*16));if(snap)this.ik=this.ikT;
  this.look(p,m,time,dt,snap);this.root.position.set(p.x,0,p.z);
  // when the match takes over where the body really lies, the hips must not be smoothed across that step
  if(this.sh){const h=this.sh,y=this.root.rotation.y,c1=Math.cos(-y),s1=Math.sin(-y),w=this.root.scale.x,f=this.fin;f.x-=(h[0]*c1+h[1]*s1)/w;f.z-=(-h[0]*s1+h[1]*c1)/w;h[0]=h[1]=0}
  this.root.rotation.y=p.yaw;this.fk(dt,snap);
 }
 /* a blow: the body gives way in the direction it was hit and swings back. Direction in the world, power about 1 to 3 */
 knock(wx,wz,pw){const l=hyp(wx,wz)||1,y=this.root.rotation.y,c=Math.cos(y),s=Math.sin(y),I=this.im;I[2]+=(wx*c-wz*s)/l*pw;I[3]+=(wx*s+wz*c)/l*pw}
 spring(dt){const I=this.im,n=Math.min(4,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++){I[2]+=(-150*I[0]-13*I[2])*h;I[3]+=(-150*I[1]-13*I[3])*h;I[0]+=I[2]*h;I[1]+=I[3]*h;I[5]+=(-190*I[4]-20*I[5])*h;I[4]+=I[5]*h}}
 /* what his face is doing: x eyes shut, y mouth open, z brows down (or up when negative), w smile */
 look(p,m,time,dt,snap){
  const s=p.st,a=p.act,isR=m&&p===m.raider,live=m&&(m.phase==='raid'||m.phase==='struggle'),T=this.exT||(this.exT=[0,0,0,0]),u=this.mesh.material.userData.u,E=u.ex.value,w=time+p.id*1.37;let x=0,y=0,z=0,q=0;
  if(s==='held'||s==='hold'){x=.3;y=.42+.25*Math.sin(w*9);z=1;q=.35}                       // straining, teeth showing
  else if(s==='tackled'){x=.55+.4*Math.sin(w*2);y=.5;z=-.7;q=-.2}
  else if(s==='pin'){x=.2;y=.45;z=.6;q=.4}
  else if(s==='down'||this.gu>0){x=.35;y=.3;z=.5;q=-.2}
  else if(s==='win'){y=p.cel==='roar'||p.cel==='flex'?.95:.35+.4*Math.abs(Math.sin(w*4));z=p.cel==='roar'?.6:-.4;q=1;x=.15}
  else if(s==='sad'){z=-1;q=-.8;x=.25}
  else if(a){const g=KE.MOVE[a.n]?a.t>.06:a.ph==='go';x=g?.12:0;y=g?.6:.15;z=.95;q=.2}
  else if(live&&isR&&m.phase==='raid'){y=.12+.3*Math.max(0,Math.sin(w*13))*(1-.4*Math.sin(w*3.1));z=.45}   // kabaddi, kabaddi
  else if(live&&m.turn!=null&&p.team===1-m.turn&&p.on){z=.6;y=p.fit<.5?.25:.04}
  else if(p.fit<.4){y=.28+.12*Math.sin(w*3);z=-.2}
  else if(s==='talk'){y=.2+.3*Math.max(0,Math.sin(w*8))*(Math.sin(w*1.3)>-.4?1:0);q=.2}
  if(p.cf&&!a&&/idle|undefined/.test(s+''))q+=p.cf*.35;
  if((this.bl=(this.bl??Math.random()*4)-dt)<0)this.bl=1.6+Math.random()*3.4;const bk=this.bl<.13?1:0;
  const N4=[Math.max(x,bk),y,z,q],K=[34,22,12,10];for(let i=0;i<4;i++)T[i]+=(N4[i]-T[i])*(snap?1:1-Math.exp(-dt*K[i]));E.set(T[0],T[1],T[2],T[3]);u.wet.value=p.fit==null?0:Math.max(0,1-p.fit*1.1);
 }
 /* mix the loops: forward, back and sideways each supply their own share of the velocity */
 gait(dt){
  const lx=this.lx,lz=this.lz,S=hyp(lx,lz),G=this.G||(this.G={f:[new Float32Array(5),new Float32Array(5)],b:new Float32Array(22),run:0,bob:0,w:[]});
  const r=this.runK,q=ease((lz-1.5)/2.1),W=[];const add=(n,ax,v,m,w)=>{if(w>.001&&v>.01)W.push({c:CL[n],ax,v,m,w})};
  if(lz>0){add('walk',1,lz,0,1-q);add('run',1,lz,0,q*r);add('jog',1,lz,0,q*(1-r))}else add('back',1,-lz,0,1);
  add('side',0,Math.abs(lx),lx<0?1:0,1);
  let f=0,tw=0;for(const e of W){const sp=e.ax?Math.abs(e.c.vf):e.c.vl,u=e.w*e.v*e.v;e.sp=sp;f+=u*e.c.f*Math.pow(Math.max(.15,e.v/sp),.45);tw+=u}f=tw?f/tw:1;f=Math.min(f,3);this.phs+=f*dt;
  for(const s of[0,1]){const o=G.f[s];o.fill(0);let cz=0,ct=0;for(const e of W){foot(e.c,s,this.phs,e.m,f1);const k=e.w*(e.v/e.sp)*(e.c.f/f),sh=e.w*e.v/(S||1);if(e.ax)o[1]+=f1[1]*k;else o[0]+=f1[0]*k;const y=sh*Math.min(1.1,.35+.65*e.v/e.sp);o[2]=Math.max(o[2],f1[2]*y);o[3]+=f1[3]*sh*Math.min(1,e.v/e.sp);ct+=f1[4]*sh;cz+=sh;if(e.ax)o[1]+=f1[5]*e.w*Math.min(1,e.v/3)*.55}o[4]=cz?ct/cz:1}
  G.b.fill(0);G.bob=0;G.run=q*(S?Math.max(0,lz)/S:0);for(const e of W){const sh=e.w*e.v/(S||1);for(let i=0;i<22;i++){let j=i,g=1;if(e.m){if(i>=10){j=i<16?i+6:i-6;g=(i-10)%3===0?-1:1}else if(i>0&&(i-1)%3)g=-1}const x=smp(e.c.B,22,e.c.n,e.m?this.phs+.5:this.phs,j)*g,mn=e.c.mB[j]*g;if(i===0)G.bob+=x*sh;else G.b[i]+=(x-mn)*sh;}}
  // whole captured upper body for the sprint
  G.abs=G.abs||new Float32Array(22);const rc=r>.5?CL.run:CL.jog;for(let i=1;i<22;i++)G.abs[i]=smp(rc.B,22,rc.n,this.phs,i);G.h=rc.h;return G}
 /* forward pose: rotations and the 13 joint positions in the world */
 fk(dt,snap){
  this.dt=dt;if(snap)this.was2=false;const c=tm2;c.set(this.cur);const mv=this.mv*(this.ik),G=mv>.01?this.gait(dt):null;let run=0;
  if(G){run=G.run*mv;for(let i=1;i<22;i++){const j=i-1,b=c[j]+G.b[i]*mv*(i>=10?.55:.8);const hd=j>=6&&j<9,ua=1-this.ua*(j>=9?1:.55);c[j]=hd?b:c[j]+(b-c[j])*(j>=9?ua:1);if(!hd)c[j]+=(G.abs[i]-c[j])*run*.88*ua}}
  {const I=this.im;c[0]+=I[1]*1.1;c[2]-=I[0]*.9;c[3]+=I[1]*1.7;c[5]-=I[0]*1.5;c[6]+=I[1]*2.2;c[8]-=I[0]*2;c[10]-=Math.abs(I[4])*.8;c[16]-=Math.abs(I[4])*.8}
  // lean into starts, stops and turns
  c[0]+=Math.max(-.16,Math.min(.2,this.az*.016))*this.ik;c[2]+=Math.max(-.16,Math.min(.16,-this.ax*.014))*this.ik;
  qh.setFromEuler(e.set(c[0],c[1],c[2],'YXZ'));q1.setFromEuler(e.set(c[3]*.5,c[4]*.5,c[5]*.5,'YXZ'));qc.copy(qh).multiply(q1).multiply(q1);q2.setFromEuler(e.set(c[6]*.5,c[7]*.5,c[8]*.5,'YXZ'));
  const D=this.D,L=(i,k)=>{const l=hyp(c[i],c[i+1],c[i+2])||1;D[k]=c[i]/l;D[k+1]=c[i+1]/l;D[k+2]=c[i+2]/l};for(let k=0;k<8;k++)L(9+k*3,k*3);
  let xg=0,xu=0;const X0=this.xf;if(X0){X0.t+=dt;xu=1-ease(X0.t/X0.T);if(X0.t>=X0.T)this.xf=null;else{qh.slerp(X0.h,xu);qc.slerp(X0.c,xu);q2.slerp(X0.n,xu);for(let i=0;i<24;i++)D[i]+=(X0.D[i]-D[i])*xu;for(let k=0;k<24;k+=3){const l=hyp(D[k],D[k+1],D[k+2])||1;D[k]/=l;D[k+1]/=l;D[k+2]/=l}}}
  this.qh.copy(qh);this.qc.copy(qc);this.qn.copy(q2);q1.identity().slerp(q3.copy(qh).invert().multiply(qc),.5);
  let low=9;low=Math.min(low,v3.set(0,-.1,0).applyQuaternion(qh).y-.04);
  v1.set(0,.11,0).applyQuaternion(qh);v2.set(0,.18,0).applyQuaternion(q3.copy(qh).multiply(q1));v1.add(v2);const cx=v1.x,cy=v1.y,cz=v1.z;low=Math.min(low,cy-.13);
  v3.set(0,.4,0).applyQuaternion(qc);low=Math.min(low,cy+v3.y-.1);
  const j=this.J,set=(n,x,y,z)=>{j[n*3]=x;j[n*3+1]=y;j[n*3+2]=z},H=[],A=[];this.ftp=this.ftp||[0,0];
  for(const s of[0,1]){v3.set(s?-.108:.108,-.03,0).applyQuaternion(qh);const t=12+s*6;H.push([v3.x,v3.y,v3.z]);const ky=v3.y+D[t+1]*.42,ay=ky+D[t+4]*.41;A.push([v3.x+D[t]*.42+D[t+3]*.41,ay,v3.z+D[t+2]*.42+D[t+5]*.41]);this.ftp[s]=c[O.ft+s];low=Math.min(low,ky-.06,ay-.088-Math.max(0,Math.sin(c[O.ft+s]))*.12)}
  const sx=this.root.scale.x,sy=this.root.scale.y,ya=this.root.rotation.y,cs=Math.cos(ya),sn=Math.sin(ya),px=this.root.position.x,pz=this.root.position.z,ik=this.ik;
  let want=-low+c[O.up]-Math.max(0,this.im[4])*ik;if(G){want+=(G.h+.055-want)*run;want+=G.bob*mv}
  // feet: where each should be, planted while it carries weight
  if(ik>0){for(const s of[0,1]){const F=this.foot[s],a=A[s],g=G&&G.f[s],wx=G?(a[0]*(1-run*.72)+g[0]):a[0],wz=G?(a[2]*(1-run)+g[1]):a[2],tx=a[0]+(wx-a[0])*mv,tz=a[2]+(wz-a[2])*mv;
    const X=px+(tx*cs+tz*sn)*sx,Z=pz+(-tx*sn+tz*cs)*sx;let y=0,p=0;
    if(F.new){F.x=X;F.z=Z;F.y=0;F.lock=true;F.st=-1;F.ox=F.oz=0;F.new=false}
    if(mv>.45){F.st=-1;p=g[3]*mv;if(g[4]>.5){if(!F.lock){F.lock=true}const d=hyp(F.x-X,F.z-Z);if(d>.34){const q=(d-.34)/d;F.x+=(X-F.x)*q;F.z+=(Z-F.z)*q}y=0;p*=.6}
     else{if(F.lock){F.lock=false;F.ox=F.x-X;F.oz=F.z-Z}const q=Math.exp(-dt*13);F.ox*=q;F.oz*=q;F.x=X+F.ox;F.z=Z+F.oz;y=g[2]*mv}}
    else{const O2=this.foot[1-s],d=hyp(F.x-X,F.z-Z);if(F.st<0&&!F.lock){F.st=0;F.sx=F.x;F.sz=F.z}
     if(F.st<0&&d>.12&&(O2.st<0||d>.34)){F.st=0;F.sx=F.x;F.sz=F.z}
     if(F.st>=0){F.st+=dt/.23;const u=ease(F.st);F.x=F.sx+(X-F.sx)*u;F.z=F.sz+(Z-F.sz)*u;y=Math.sin(Math.PI*Math.min(1,F.st))*(.035+Math.min(.09,hyp(X-F.sx,Z-F.sz)*.3));p=Math.sin(Math.PI*2*Math.min(1,F.st))*.22;if(F.st>=1){F.st=-1;F.lock=true}}}
    F.y+=(y-F.y)*(1-Math.exp(-dt*34));F.p+=(p-F.p)*(1-Math.exp(-dt*26))}
   // the hips sink when a planted foot is far away
   for(const s of[0,1]){const F=this.foot[s],dx=(F.x-px)/sx,dz=(F.z-pz)/sx,fx=dx*cs-dz*sn-H[s][0],fz=dx*sn+dz*cs-H[s][2],d2=Math.min(.6,fx*fx+fz*fz),mx=Math.sqrt(.672-d2)+.088+F.y-H[s][1];if(F.y<.12)want+=(Math.min(want,mx)-want)*ik}}
  this.gy+=(want-this.gy)*(snap?1:1-Math.exp(-dt*(c[O.up]>.1?40:22)));if(this.minY)this.gy=Math.max(this.gy,this.minY);if(xu>0){this.gy+=(X0.g-this.gy)*xu}
  for(const s of[0,1]){const F=this.foot[s],t=12+s*6;
   if(ik>0){const dx=(F.x-px)/sx,dz=(F.z-pz)/sx;let ax=dx*cs-dz*sn,az=dx*sn+dz*cs,ay=.088+F.y+Math.max(0,Math.sin(F.p))*.1-this.gy;ax=A[s][0]+(ax-A[s][0])*ik;ay=A[s][1]+(ay-A[s][1])*ik;az=A[s][2]+(az-A[s][2])*ik;
    // two-bone leg: knee bends forward and slightly out
    let ux=ax-H[s][0],uy=ay-H[s][1],uz=az-H[s][2],d=hyp(ux,uy,uz)||1;ux/=d;uy/=d;uz/=d;d=Math.max(.24,Math.min(.8285,d));const co=(d*d+.42*.42-.41*.41)/(2*d),h=Math.sqrt(Math.max(0,.1764-co*co));
    let kx=(s?-1:1)*(.34-.2*run)+D[t]*.5,ky=.15,kz=1;const dt2=kx*ux+ky*uy+kz*uz;kx-=dt2*ux;ky-=dt2*uy;kz-=dt2*uz;const kl=hyp(kx,ky,kz)||1;kx/=kl;ky/=kl;kz/=kl;
    const bx0=ux*co+kx*h,by0=uy*co+ky*h,bz0=uz*co+kz*h;let T=[bx0/.42,by0/.42,bz0/.42,(ux*d-bx0)/.41,(uy*d-by0)/.41,(uz*d-bz0)/.41];for(let i=0;i<6;i++)D[t+i]+=(T[i]-D[t+i])*ik;for(const q of[0,3]){const l=hyp(D[t+q],D[t+q+1],D[t+q+2])||1;D[t+q]/=l;D[t+q+1]/=l;D[t+q+2]/=l}
    this.ftp[s]+=(F.p-this.ftp[s])*ik}
   v3.set(H[s][0],H[s][1],H[s][2]);set(s,v3.x,v3.y,v3.z);const kx=v3.x+D[t]*.42,ky=v3.y+D[t+1]*.42,kz=v3.z+D[t+2]*.42;set(9+s,kx,ky,kz);const fx=kx+D[t+3]*.41,fy=ky+D[t+4]*.41,fz=kz+D[t+5]*.41;set(11+s,fx,fy,fz);
   if(ik<.02){F.x=px+(fx*cs+fz*sn)*sx;F.z=pz+(-fx*sn+fz*cs)*sx;F.y=Math.max(0,fy+this.gy-.088);F.lock=false;F.st=-1;F.p=this.ftp[s]}
   v3.set(s?-.2:.2,.19,0).applyQuaternion(qc);const a=s*6,X=cx+v3.x,Y=cy+v3.y,Z=cz+v3.z;set(2+s,X,Y,Z);const ex=X+D[a]*.26,ey=Y+D[a+1]*.26,ez=Z+D[a+2]*.26;set(5+s,ex,ey,ez);set(7+s,ex+D[a+3]*.32,ey+D[a+4]*.32,ez+D[a+5]*.32)}
  v3.set(0,.22,-.01).applyQuaternion(qc);v2.set(0,.2,.025).applyQuaternion(q3.copy(qc).multiply(this.qn));set(4,cx+v3.x+v2.x,cy+v3.y+v2.y,cz+v3.z+v2.z);
  for(let n=0;n<39;n+=3){const x=j[n]*sx,y=(j[n+1]+this.gy)*sy,z=j[n+2]*sx;j[n]=px+x*cs+z*sn;j[n+1]=y;j[n+2]=pz-x*sn+z*cs}
 }
 /* write the bones, mixing in the physics body by its weight */
 write(){
  const b=this.bones,c=this.cur,D=this.D,B=this.body,w=B&&B.on?B.w:0;qh.copy(this.qh);qc.copy(this.qc);let hx=0,hy=this.gy,hz=0,hd=null;
  if(w>0){
   const X=B.x,J=this.J,ya=this.root.rotation.y,cs=Math.cos(-ya),sn=Math.sin(-ya),sx=this.root.scale.x,sy=this.root.scale.y,loc=(P,i,k,o)=>o.set((P[i*3]-P[k*3])*cs+(P[i*3+2]-P[k*3+2])*sn,P[i*3+1]-P[k*3+1],-(P[i*3]-P[k*3])*sn+(P[i*3+2]-P[k*3+2])*cs);
   const base=(P,i,k,q)=>{loc(P,i,k,bx).normalize();loc(P,2,0,by);loc(P,3,1,v1);by.add(v1);by.addScaledVector(bx,-by.dot(bx)).normalize();bz.crossVectors(bx,by);return q.setFromRotationMatrix(m4.makeBasis(bx,by,bz))};
   const turn=(i,k,q)=>{base(J,i,k,qa).invert();base(X,i,k,qb).multiply(qa).multiply(q);q.slerp(qb,w)};
   turn(0,1,qh);turn(2,3,qc);
   const dir=(i,k,n)=>{loc(X,k,i,v1).normalize();D[n]+=(v1.x-D[n])*w;D[n+1]+=(v1.y-D[n+1])*w;D[n+2]+=(v1.z-D[n+2])*w;const l=hyp(D[n],D[n+1],D[n+2])||1;D[n]/=l;D[n+1]/=l;D[n+2]/=l};
   dir(2,5,0);dir(5,7,3);dir(3,6,6);dir(6,8,9);dir(0,9,12);dir(9,11,15);dir(1,10,18);dir(10,12,21);
   // hips
   const mx=(X[0]+X[3])*.5-this.root.position.x,mz=(X[2]+X[5])*.5-this.root.position.z;v1.set((mx*cs+mz*sn)/sx,(X[1]+X[4])*.5/sy,(-mx*sn+mz*cs)/sx).sub(v3.set(0,-.03,0).applyQuaternion(qh));hx=v1.x*w;hy+=(v1.y-hy)*w;hz=v1.z*w;
   // head leans the way its point was pushed
   hd=v3.set(((X[12]-(X[6]+X[9])*.5)*cs+(X[14]-(X[8]+X[11])*.5)*sn),X[13]-(X[7]+X[10])*.5,(-(X[12]-(X[6]+X[9])*.5)*sn+(X[14]-(X[8]+X[11])*.5)*cs)).normalize();
  }
  const fn=this.fin;
  // in contact the solver nudges limbs every frame: follow it through a short low-pass so nothing buzzes
  if(w>0&&this.dt>0&&this.was2){const al=1+((1-Math.exp(-this.dt*46))-1)*w;qh.copy(qa.copy(fn.h).slerp(qh,al));qc.copy(qa.copy(fn.c).slerp(qc,al));hy=fn.g+(hy-fn.g)*al;hx=fn.x+(hx-fn.x)*al;hz=fn.z+(hz-fn.z)*al;for(let i=0;i<24;i++)D[i]=fn.D[i]+(D[i]-fn.D[i])*al;for(let i=0;i<24;i+=3){const l=hyp(D[i],D[i+1],D[i+2])||1;D[i]/=l;D[i+1]/=l;D[i+2]/=l}}
  this.was2=true;fn.x=hx;fn.z=hz;fn.h.copy(qh);fn.c.copy(qc);fn.n.copy(this.qn);fn.D.set(D);fn.g=hy;
  b[0].quaternion.copy(qh);b[0].position.set(hx,hy,hz);
  q1.identity().slerp(q3.copy(qh).invert().multiply(qc),.5);b[1].quaternion.copy(q1);b[2].quaternion.copy(q1);
  b[4].quaternion.copy(this.qn);b[3].quaternion.copy(this.qn);
  if(hd){v1.set(0,1,0).applyQuaternion(q2.copy(qc).multiply(this.qn));q3.setFromUnitVectors(v1,hd);qa.identity().slerp(q3,w*.7);b[3].quaternion.copy(qa.multiply(q2)).premultiply(q3.copy(qc).invert())}
  const limb=(up,fo,i,rest,ps)=>{v1.set(D[i],D[i+1],D[i+2]);v2.set(D[i+3],D[i+4],D[i+5]);q2.setFromUnitVectors(rest,v1);b[up].quaternion.copy(ps).invert().multiply(q2);q3.setFromUnitVectors(v1,v2);b[fo].quaternion.copy(q2).invert().multiply(q3).multiply(q2);q3.multiply(q2)};
  limb(5,6,0,X,qc);limb(8,9,6,NX,qc);
  for(const s of[0,1]){const h=s?14:11;limb(h,h+1,12+s*6,DN,qh);const a=this.ftp[s];
   // the foot lies back when the shin is flat on the mat
   const lie=w*Math.max(0,1-Math.abs(D[12+s*6+4])*1.6);q2.setFromEuler(e.set(a,0,0));if(lie>0){qa.copy(q3).multiply(qb.setFromEuler(e.set(.9,0,0)));q2.slerp(qa,lie)}
   b[h+2].quaternion.copy(q3).invert().multiply(q2)}
 }
 apply(dt,snap){this.fk(dt,snap);this.write()}
 save(){const f=new Float32Array(75);let k=0;for(const b of this.bones){const q=b.quaternion;f[k++]=q.x;f[k++]=q.y;f[k++]=q.z;f[k++]=q.w}const p=this.bones[0].position,r=this.root;f[68]=p.x;f[69]=p.y;f[70]=p.z;f[71]=r.position.x;f[72]=r.position.z;f[73]=r.rotation.y;f[74]=r.visible?1:0;return f}
 load(a,b,t){let k=0;for(const n of this.bones){q1.set(a[k],a[k+1],a[k+2],a[k+3]);q2.set(b[k],b[k+1],b[k+2],b[k+3]);n.quaternion.copy(q1).slerp(q2,t);k+=4}const L=i=>a[i]+(b[i]-a[i])*t;this.bones[0].position.set(L(68),L(69),L(70));this.root.position.set(L(71),0,L(72));this.root.rotation.y=a[73]+KE.wrap(b[73]-a[73])*t;this.root.visible=!!a[74]}
 /* the further away he is, the simpler his mesh. px = how tall he stands on the screen. The gap between the two limits stops it flickering */
 lod(px,L){let i=this.lv??0;const up=[330,150];if(L.length<3)up.shift();while(i<L.length-1&&px<up[i]*.92)i++;while(i>0&&px>up[i-1]*1.08)i--;if(i!==this.lv){this.lv=i;this.mesh.geometry=L[i]}}
 /* people never blink in or out: they fade over a few frames, unless the camera has just cut */
 seen(v,dt,cut){const b=v?1:0,a=this.fd??b;this.fd=cut?b:a<b?Math.min(b,a+dt*5):Math.max(b,a-dt*6);const on=this.fd>0,F=on&&this.fd<1,M=this.mesh.material;this.root.visible=on;M.userData.u.fd.value=this.fd;if(F!==!!this.fq){this.fq=F;if(F)M.defines.FADE='';else delete M.defines.FADE;M.needsUpdate=true}}
 glow(r,g,b){this.mesh.material.userData.u.glow.value.setRGB(r,g,b)}
}
const skinOf=(tm,p)=>own(p,2)??Math.floor((((tm.id*7+p.i+1)*7919+17)*16807%2147483647)/2147483647*SK.length),tallOf=(tm,p)=>{const s=.965+((tm.id*3+p.i*5)%7)*.012;return own(p,3)??TALL.reduce((b,v,i)=>Math.abs(v-s)<Math.abs(TALL[b]-s)?i:b,0)};
window.FIG={SK,born,skinOf,tallOf,folds:v=>{FIG_FOLDS=v},sculpt,Figure,POSE,lum,mix};
})();
