/* Body physics. Every athlete near another becomes a 13-point body: fixed bone lengths,
   muscles that pull toward the animated pose, gravity, mat friction, solid limbs that
   cannot pass through each other, and hands that really grip what they hold.
   Position-based dynamics: predict, solve constraints, read the velocity back. */
(function(){
const hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
// points: 0 hipL 1 hipR 2 shoulderL 3 shoulderR 4 head 5 elbowL 6 elbowR 7 handL 8 handR 9 kneeL 10 kneeR 11 ankleL 12 ankleR
const N=13,BONES=[[0,1],[2,3],[0,2],[1,3],[0,3],[1,2],[4,2],[4,3],[4,0],[4,1],[2,5],[3,6],[5,7],[6,8],[0,9],[1,10],[9,11],[10,12]];
// solid parts: end points (each the mean of two points) and radius
const PART=[[0,1,2,3,.135],[2,2,3,3,.078],[0,0,1,1,.092],[4,4,4,4,.108],[0,0,9,9,.08],[1,1,10,10,.08],[9,9,11,11,.05],[10,10,12,12,.05],[2,2,5,5,.052],[3,3,6,6,.052],[5,5,7,7,.04],[6,6,8,8,.04]];
const FLOOR=[.1,.1,.1,.1,.115,.05,.05,.035,.035,.065,.065,.085,.085];
// highest each point of a stopped raider may be once he is down (chest and hips flat on the mat)
const REST=[.15,.15,.17,.17,.2,.15,.15,.12,.12,.12,.12,.13,.13];
const LIGHT=[.55,.55,.6,.6,1,1.3,1.3,1.5,1.5,1.1,1.1,1.2,1.2]; // inverse mass share of each point
// [muscle rate, gravity, follow own body] by state
const MODE={held:[12,.5,0],hold:[13,.5,0],pin:[4.5,1,1],tackled:[2.4,1,1],down:[11,.6,0]};
class Body{constructor(f){this.f=f;this.x=new Float32Array(39);this.o=new Float32Array(39);this.v=new Float32Array(39);this.len=new Float32Array(BONES.length);this.w=0;this.on=false;this.rate=30;this.grip=null;this.im=1;this.ax=0;this.az=0;this.live=false}}
const c1=new Float32Array(3),c2=new Float32Array(3);let S=0,T=0;
function closest(p,a,q,b,A,B){ // closest points of two segments; returns the distance and sets S,T
 const g=(x,i,j,k)=>(x[i*3+k]+x[j*3+k])*.5;let d1=[0,0,0],d2=[0,0,0],r=[0,0,0];
 for(let k=0;k<3;k++){const p1=g(p,A[0],A[1],k),q1=g(p,A[2],A[3],k),p2=g(q,B[0],B[1],k),q2=g(q,B[2],B[3],k);d1[k]=q1-p1;d2[k]=q2-p2;r[k]=p1-p2;c1[k]=p1;c2[k]=p2}
 const a1=d1[0]*d1[0]+d1[1]*d1[1]+d1[2]*d1[2],e=d2[0]*d2[0]+d2[1]*d2[1]+d2[2]*d2[2],f=d2[0]*r[0]+d2[1]*r[1]+d2[2]*r[2];
 if(a1<1e-6&&e<1e-6){S=T=0}else if(a1<1e-6){S=0;T=cl(f/e,0,1)}else{const c=d1[0]*r[0]+d1[1]*r[1]+d1[2]*r[2];if(e<1e-6){T=0;S=cl(-c/a1,0,1)}else{const h=d1[0]*d2[0]+d1[1]*d2[1]+d1[2]*d2[2],den=a1*e-h*h;S=den>1e-6?cl((h*f-c*e)/den,0,1):0;T=(h*S+f)/e;if(T<0){T=0;S=cl(-c/a1,0,1)}else if(T>1){T=1;S=cl((h-c)/a1,0,1)}}}
 for(let k=0;k<3;k++){c1[k]+=d1[k]*S;c2[k]+=d2[k]*T}
 return hyp(c1[0]-c2[0],c1[1]-c2[1],c1[2]-c2[2])}
function push(x,A,t,dx,dy,dz){const u=[(1-t)*.5,(1-t)*.5,t*.5,t*.5];let q=0;for(let i=0;i<4;i++)q+=u[i]*u[i];q=q||1;
 // points shared by both slots add up on their own
 const s=A[0]===A[1]&&A[2]===A[3]?((1-t)*(1-t)+t*t):0;const k=s?1/s:1/q;
 if(s){const a=A[0]*3,b=A[2]*3,ka=(1-t)*k,kb=t*k;x[a]+=dx*ka;x[a+1]+=dy*ka;x[a+2]+=dz*ka;if(a!==b||t>0){x[b]+=dx*kb;x[b+1]+=dy*kb;x[b+2]+=dz*kb}}
 else for(let i=0;i<4;i++){const j=A[i]*3,w=u[i]*k;x[j]+=dx*w;x[j+1]+=dy*w;x[j+2]+=dz*w}}
function collide(A,B){
 const ax=A.x,bx=B.x;if(hyp(ax[0]-bx[0],ax[2]-bx[2])>2.3)return;
 // someone getting up slides out from the pile instead of lifting whoever is on him
 const rise=A.rise>0||B.rise>0,ia=A.im*(A.rise>0&&!(B.rise>0)?9:1),ib=B.im*(B.rise>0&&!(A.rise>0)?9:1),tot=ia+ib,wa=ia/tot,wb=ib/tot;
 for(let i=0;i<PART.length;i++){const P=PART[i],pa=P[0]*3,pb=P[2]*3,mx=(ax[pa]+ax[pb])*.5,my=(ax[pa+1]+ax[pb+1])*.5,mz=(ax[pa+2]+ax[pb+2])*.5;
  const under=A.flat>0&&B.pin?1:B.flat>0&&A.pin?-1:0;
  for(let j=0;j<PART.length;j++){const Q=PART[j],qa=Q[0]*3,qb=Q[2]*3,dx=mx-(bx[qa]+bx[qb])*.5,dy=my-(bx[qa+1]+bx[qb+1])*.5,dz=mz-(bx[qa+2]+bx[qb+2])*.5;if(dx*dx+dy*dy+dz*dz>.52)continue;
   const R=P[4]+Q[4],d=closest(ax,0,bx,0,P,Q);if(d>=R)continue;
   let nx,ny,nz;if(d>1e-4){nx=(c1[0]-c2[0])/d;ny=(c1[1]-c2[1])/d;nz=(c1[2]-c2[2])/d}else{nx=ax[0]-bx[0]||.01;nz=ax[2]-bx[2];ny=0;const l=hyp(nx,nz)||1;nx/=l;nz/=l}
   if(rise){ny=0;const l=hyp(nx,nz);if(l<.35){nx=ax[0]+ax[3]-bx[0]-bx[3];nz=ax[2]+ax[5]-bx[2]-bx[5];const q=hyp(nx,nz)||1;nx/=q;nz/=q}else{nx/=l;nz/=l}}
   // a tackler caught underneath is pushed out to the side, so the raider can come all the way down
   if(under&&ny*under>.15){const sx=(bx[0]+bx[3]+bx[6]+bx[9]-ax[0]-ax[3]-ax[6]-ax[9])*under,sz=(bx[2]+bx[5]+bx[8]+bx[11]-ax[2]-ax[5]-ax[8]-ax[11])*under,q=hyp(sx,sz)||1,w=(R-d)*.5;if(under>0)push(bx,Q,T,sx/q*w,0,sz/q*w);else push(ax,P,S,sx/q*w,0,sz/q*w);continue}
   const e=(R-d)*(rise?.5:.85),s=S,t=T;// the tackled man stays under his tacklers: they ride up or slide off, he is not squeezed off the mat
   let ya=ny*e*wa,yb=-ny*e*wb;if(A.down&&B.pin&&ya>0){yb-=ya*.92;ya*=.08}else if(B.down&&A.pin&&yb>0){ya-=yb*.92;yb*=.08}
   push(ax,P,s,nx*e*wa,ya,nz*e*wa);push(bx,Q,t,-nx*e*wb,yb,-nz*e*wb)}}}
/* hands to a point on the surface of the held part, one on each side */
const HOLDON={ankle:[[6,7],.55],thigh:[[4,5],.6],waist:[[0,0],.12],chest:[[0,0],.62]};
function grip(b){const g=b.grip,h=g.to.x,x=b.x;const [ps,t]=HOLDON[g.how];const P=PART[ps[g.leg]],m=k=>(h[P[0]*3+k]+h[P[1]*3+k])*.5*(1-t)+(h[P[2]*3+k]+h[P[3]*3+k])*.5*t;
 const cx=m(0),cy=m(1),cz=m(2);let dx=(x[6]+x[9])*.5-cx,dz=(x[8]+x[11])*.5-cz;const l=hyp(dx,dz)||1;dx/=l;dz/=l;const r=P[4]+.045;
 for(const s of[0,1]){const q=s?-1:1,i=(7+s)*3;// left hand goes to the side the left shoulder is on
  const lx=x[6+0]-x[9],lz=x[8]-x[11];const sx=-dz,sz=dx,dt0=lx*sx+lz*sz;if(!b.sg||Math.abs(dt0)>.14)b.sg=dt0>0?1:-1;const sg=q*b.sg;
  const ex=cx+(-dx*.45+sx*sg*.9)*r-x[i],ey=cy-x[i+1],ez=cz+(-dz*.45+sz*sg*.9)*r-x[i+2],d=hyp(ex,ey,ez),k=(d>.6?.1:.1+.3*(1-d/.6))*g.f;x[i]+=ex*k;x[i+1]+=ey*k;x[i+2]+=ez*k;
  push(h,P,t,-ex*k*.22,g.to.down?0:-ey*k*.1,-ez*k*.22)}}
const PHYS={N,PART,closest,hit:[],
 body(f){return f.body||(f.body=new Body(f))},
 /* L: list of {f:figure, p:player} on court this frame */
 step(L,m,dt){
  if(dt<=0)return;const ph=m.phase,sd=m.s,line=p=>(ph==='raid'||ph==='struggle'||ph==='post')&&(p.team!==m.turn||p.st==='tackled');
  const n=Math.max(1,Math.ceil(dt/.0125)),h=dt/n,act=[];
  for(const e of L){const b=PHYS.body(e.f),p=e.p,md=MODE[p.st],ab=p.act&&(p.act.b||p.act.n),jump=p.act&&(ab==='jump'||ab==='dubki'||p.act.ph==='go'&&ab==='ankle');let near=false;
   if(!jump&&line(p)&&p.z*m.s<1.3)near=true;
   if(!md&&!jump&&!near)for(const o of L)if(o!==e&&hyp(o.p.x-p.x,o.p.z-p.z)<1.2){near=true;break}
   const want=!!md||near;b.p=p;b.want=want;
   if(!want&&b.w<=0){b.on=false;b.live=false;continue}
   if(!b.on){b.on=true;b.x.set(e.f.J);b.o.set(e.f.J);const V=b.v;for(let i=0;i<N;i++){V[i*3]=p.vx;V[i*3+1]=0;V[i*3+2]=p.vz}b.rate=md?md[0]*1.6:30;b.ax=b.az=0}
   b.w=cl(b.w+(want?dt*14:-dt*6),0,1);
   if(b.was==='pin'&&p.st!=='pin')b.rise=1.3;b.was=p.st;b.down=p.st==='tackled';b.held=p.st==='held';b.pin=p.st==='pin'||b.rise>0;b.rise=Math.max(0,(b.rise||0)-dt);
   const M=md||[28,.3,0];b.rate+=(M[0]-b.rate)*(1-Math.exp(-dt*(M[0]<b.rate?14:b.rise>0?2:3)));b.gr=M[1];b.own=M[2];b.live=true;
   b.im=p.st==='held'?.75:p.st==='tackled'?1:p.st==='win'||p.st==='idle'?.8:1;
   for(let i=0;i<BONES.length;i++){const q=BONES[i],J=e.f.J,a=q[0]*3,c=q[1]*3;b.len[i]=hyp(J[a]-J[c],J[a+1]-J[c+1],J[a+2]-J[c+2])}
   act.push(b)}
  // who holds whom
  const R=m.raider,rb=L.find(e=>e.p===R);for(const b of act){b.grip=null;if((b.p.st==='hold'||b.p.st==='pin')&&rb&&rb.f.body&&rb.f.body.on){const hw=HOLDON[b.p.how]?b.p.how:'waist',x=rb.f.body.x,d=i=>hyp(x[i*3]-b.x[6],x[i*3+2]-b.x[8]);if(b.leg==null||!b.wasG)b.leg=d(9)<d(10)?0:1;b.wasG=true;b.gt=(b.gt||0)+dt;b.grip={to:rb.f.body,how:hw,leg:b.leg,f:Math.min(1,b.gt*5)*(b.p.st==='pin'?.28:1)}}else{b.wasG=false;b.gt=0;b.sg=0}}
  for(let s=0;s<n;s++){
   for(const b of act){const x=b.x,o=b.o,v=b.v,J=b.f.J,k=1-Math.exp(-h*b.rate);
    // a falling body carries its own pose along: the pose follows the hips
    let ox=0,oz=0;if(b.own){ox=(x[0]+x[3]-J[0]-J[3])*.5;oz=(x[2]+x[5]-J[2]-J[5])*.5}
    if(b.down){ // body weight on the mat: he slides a little as he lands, then stays put
     const px=(x[0]+x[3])*.5,pz=(x[2]+x[5])*.5;if(b.lie==null){b.lie=0;b.hx=px;b.hz=pz}b.lie+=h;b.flat=cl((b.lie-.12)/.42,0,1);if(b.lie<.3){b.hx=px;b.hz=pz}else{const gx=(b.hx-px)*.16,gz=(b.hz-pz)*.16;for(let i=0;i<39;i+=3){x[i]+=gx;x[i+2]+=gz}}}else{b.lie=null;b.flat=0}b.ox=ox;b.oz=oz;
    for(let i=0;i<39;i+=3){v[i+1]-=9.81*b.gr*h;const sp=hyp(v[i],v[i+1],v[i+2]);if(sp>8){const c=8/sp;v[i]*=c;v[i+1]*=c;v[i+2]*=c}
     o[i]=x[i];o[i+1]=x[i+1];o[i+2]=x[i+2];x[i]+=v[i]*h;x[i+1]+=v[i+1]*h;x[i+2]+=v[i+2]*h;
     x[i]+=(J[i]+ox-x[i])*k;x[i+1]+=(J[i+1]-x[i+1])*k;x[i+2]+=(J[i+2]+oz-x[i+2])*k}}
   for(let it=0;it<5;it++){
    for(const b of act)if(b.grip)grip(b);
    for(let i=0;i<act.length;i++)for(let j=i+1;j<act.length;j++)collide(act[i],act[j]);
    for(const b of act){const x=b.x;for(let i=0;i<BONES.length;i++){const q=BONES[i],a=q[0]*3,c=q[1]*3,dx=x[c]-x[a],dy=x[c+1]-x[a+1],dz=x[c+2]-x[a+2],d=hyp(dx,dy,dz)||1e-5,wa=LIGHT[q[0]],wc=LIGHT[q[1]],e=(d-b.len[i])/d/(wa+wc);x[a]+=dx*e*wa;x[a+1]+=dy*e*wa;x[a+2]+=dz*e*wa;x[c]-=dx*e*wc;x[c+1]-=dy*e*wc;x[c+2]-=dz*e*wc}
     // a man who is held but still up keeps a foot on the mat, whatever is pulling at him
     if(b.held){const lo=Math.min(x[34],x[37])-.092;if(lo>0)for(let i=1;i<39;i+=3)x[i]-=lo*.3}
     if(b.flat>0){const u=b.flat*b.flat*(3-2*b.flat);for(let i=0;i<N;i++){const top=1.25+(REST[i]-1.25)*u;if(x[i*3+1]>top)x[i*3+1]=top}}
     for(let i=0;i<N;i++){const y=FLOOR[i];if(x[i*3+1]<y)x[i*3+1]=y}
     // nobody on the defending side, nor a raider who has been stopped, gets any part of himself over the midline
     if(line(b.p))for(let i=2;i<39;i+=3)if(x[i]*sd<.06)x[i]=.06*sd;}}
   for(const b of act){const x=b.x,o=b.o,v=b.v;for(let i=0;i<N;i++){const j=i*3;if(x[j+1]<=FLOOR[i]+.004){const f=b.own?.42:.1;x[j]+=(o[j]-x[j])*f;x[j+2]+=(o[j+2]-x[j+2])*f}
     const q=(b.own?.965:.985)/h;v[j]=(x[j]-o[j])*q;v[j+1]=(x[j+1]-o[j+1])*q;v[j+2]=(x[j+2]-o[j+2])*q}}
  }
  // landing speed of the raider's body, for the thud and dust
  PHYS.land=0;if(rb&&rb.f.body&&rb.f.body.on&&R.st==='tackled'){const b=rb.f.body,y=(b.x[1]+b.x[4]+b.x[7]+b.x[10])/4;if(!b.dn&&y<.3){b.dn=1;PHYS.land=1}}else if(rb&&rb.f.body)rb.f.body.dn=0;
 },
 /* give the lying bodies' real resting place back to the match */
 sync(L){for(const e of L){const b=e.f.body;if(b&&b.on&&b.own){const x=(b.x[0]+b.x[3])*.5,z=(b.x[2]+b.x[5])*.5,s=e.f.sh||(e.f.sh=[0,0]);s[0]+=x-e.p.x;s[1]+=z-e.p.z;e.p.x=x;e.p.z=z}}},
 shove(f,dx,dy,dz,top){const b=f.body;if(!b||!b.on)return;for(let i=0;i<N;i++){const u=top&&(i<2||i>8)?.25:1;b.v[i*3]+=dx*u;b.v[i*3+1]+=dy*u;b.v[i*3+2]+=dz*u}}
};
window.PHYS=PHYS;
})();
