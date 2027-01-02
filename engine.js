/* Khel Kabaddi match engine: rules, moves, tackles and AI. No rendering in here.
   Court: x -5..5 (lobbies beyond 4), z -6.5..6.5, midline at z=0.
   Team 0 (the player) owns z>0, team 1 owns z<0. */
(function(root){
const C={HW:5,PLAY:4,END:6.5,BAULK:3.75,BONUS:4.75,LINE:.5};
const R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,lerp=(a,b,t)=>a+(b-a)*t;
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};

/* how much of the raider's strength still counts with 1, 2, 3 or 4 men on him: [breaking free, dragging them home] */
const PILE=[[1,1],[1,1],[.8,.62],[.46,.2],[.1,0]];
/* bench seats: beside the mat on the umpire's left */
const SEAT={x:-7.42,z:2.42,gap:.62};
const HR=p=>p.how==='ankle'?.98:p.how==='thigh'?.7:p.how==='chest'?.6:.64;
/* raider moves. a0..a1 = contact window, i0..i1 = evasion window, iv = what it beats */
const MOVE={
 hand :{d:.44,a0:.08,a1:.27,reach:1.35,cost:2,mv:2.4},
 toe  :{d:.62,a0:.16,a1:.38,reach:1.72,cost:4,mv:1.4},
 back :{d:.6, a0:.14,a1:.38,reach:1.6,cost:4,mv:.6,behind:1},
 jump :{d:.74,i0:.05,i1:.62,iv:{ankle:1},cost:6,spd:5.2},
 dubki:{d:.76,i0:.05,i1:.64,iv:{block:1,chain:1},cost:6,spd:4.3},
 dodge:{d:.36,i0:0,i1:.32,iv:{dash:1,wall:1},cost:4,spd:6.6},
 /* three advanced touches. Each one comes from a plain button when the moment is right: see pick()
    run  = Touch at a sprint: he keeps his speed and reaches out to either side, but only while he is really running
    tip  = Kick at a man just out of range: the longest reach there is, slow, off one leg. A man already backing off gets away
    frog = Jump at a crouched man: over his back, tagging him on the way. Anybody standing up into it takes him in the air */
 run  :{d:.5, a0:.1, a1:.38,reach:1.36,side:1.8,cost:3,keep:1,min:2.7},
 tip  :{d:.78,a0:.24,a1:.5, reach:2.12,wide:.5,cost:5,mv:1.5,flee:2.5},
 frog :{d:.88,i0:.08,i1:.66,iv:{ankle:1,snap:1},over:1,cost:9,spd:4.5}
};
const PLAIN={run:'hand',tip:'kick',frog:'jump'};
MOVE.jump.iv.snap=1;MOVE.dubki.iv.net=1;
/* star moves: one per team, ready when the star meter is full. as = the plain move it is built on */
const ALL={ankle:1,block:1,chain:1,dash:1,net:1,wall:1,snap:1};
const STAR={
 leap  :{raid:1,tip:'Flies over any hold'},
 sting :{raid:1,tip:'A huge kick that can tag three at once'},
 pounce:{raid:1,tip:'Springs forward and tags on the way'},
 blur  :{raid:1,tip:'A burst of speed nobody can hold'},
 drive :{raid:1,tip:'Runs through holds and tags whoever he hits'},
 net   :{tip:'Everyone close by strikes together'},
 wall  :{tip:'A wide block that nothing gets under'},
 snap  :{tip:'A lightning ankle hold'}
};
Object.assign(MOVE,{
 leap  :{as:'jump',d:.95,i0:.02,i1:.84,iv:ALL,cost:3,spd:6.3},
 sting :{as:'toe',d:.7,a0:.15,a1:.46,reach:2.35,wide:1.35,cost:3,mv:1.6},
 pounce:{as:'hand',d:.62,a0:.06,a1:.44,i0:0,i1:.5,iv:ALL,reach:1.45,wide:1.1,cost:3,mv:7.4},
 blur  :{as:'dodge',d:.62,i0:0,i1:.6,iv:ALL,cost:3,spd:8.8}
});
/* defender attacks: wind-up (readable), strike, recovery on the mat */
const HOLD={
 ankle:{w:.34,a:.26,rec:1.05,range:1.95,reach:.66,spd:6.2,beat:'jump'},
 block:{w:.28,a:.24,rec:.65,range:1.5,reach:.72,spd:4.8,beat:'dubki'},
 chain:{w:.34,a:.3,rec:.75,range:1.8,reach:.95,spd:4.8,beat:'dubki'},
 dash :{w:.38,a:.4,rec:.75,range:2.7,reach:.72,spd:6.8,beat:'dodge'},
 net  :{as:'chain',w:.3,a:.36,rec:.75,range:2.4,reach:.95,spd:5.6,beat:'dubki'},
 wall :{as:'block',w:.24,a:.36,rec:.6,range:1.9,reach:1.1,spd:5.6,beat:'dodge'},
 snap :{as:'ankle',w:.22,a:.32,rec:.95,range:2.7,reach:.84,spd:8,beat:'jump'}
};
/* how much a rival raider fights each of your holds. The chain has two men in it from the start, so he fights it hardest */
const SLIP={ankle:[6,.35],block:[8,.45],chain:[24,1.5],dash:[0,.1]};
/* shut in a corner by the far chain he has nowhere to twist to, so that chain holds much better */
const TRAP=[[6,.72],[6,.87],[6,.96],[6,.92]];
const as=n=>(HOLD[n]||MOVE[n]||{}).as||n;
/* wind = how long a defender shows his move, haz = how often they attack, grip = how hard their hold is to break,
   run = how fast they cover, duo = chance a second man strikes as you land, fake = chance of a feint,
   more = chance a raider stays for another tag, tech = how often raiders try an advanced touch,
   lead = how many seconds ahead defenders read a run, team = how closely they work together, read = how often they see a move coming,
   learn = how much they use what you did in earlier raids, best = how often they send their best raider, hint = when the call shows (0 at once, 1 or more never) */
/* what your team-mates do in defence. Balanced is null: the game as it always was.
   haz = how eager they are to hold, home/gap/lo = how deep they stand, off = how early they step back, run = how fast they close his way home,
   leg = how fast they step back, rest = the wait before the next man goes in, far = how soon the far corner joins hands, push = what each man adds in a hold, few = how many go after him once he has touched somebody,
   guard = how far a raider's hand or foot still counts on them: men who only think of staying safe are harder to tag */
const NOP={},PLAN={atk:{haz:1.9,home:-.3,gap:1.4,lo:3.8,off:1.6,run:4.9,rest:.6,far:13,leg:.95,push:2.8,guard:1},bal:null,safe:{haz:.6,home:.2,gap:1.95,lo:4.4,off:2.2,run:4.3,rest:1.1,far:7,leg:1.15,push:-1,few:2,guard:.8}};
const LEVEL=[
 {name:'Easy',        wind:1.4, haz:.42,react:.28,right:.6, taps:3.0,gap:1.6,lunge:[1.8,3.2],spd:.91,grip:.8, run:.94,duo:0,  fake:0,  more:0,  bonus:.3,best:.45,mates:.5, tech:.08,lead:0,team:.1, read:.05,learn:0,slip:1.25,pull:6,know:.25,line:.5,hint:0},
 {name:'Medium',      wind:1.02,haz:1.46,react:.64,right:.83,taps:6,gap:.82,lunge:[1.05,2.1],spd:1.05,grip:1.24,run:1.02,duo:.14,fake:0,  more:.06,bonus:.4,best:.55,mates:.4, tech:.25,lead:.1,team:.4, read:.22,learn:.3,slip:.95,pull:6.8,know:.6,line:.28,hint:0},
 {name:'Hard',        wind:.8,  haz:2.5,react:.84,right:.93,taps:8.4,gap:.46,lunge:[.62,1.36],spd:1.15,grip:1.58,run:1.12,duo:.52,fake:.1, more:.14,bonus:.6,best:.7,mates:.28,tech:.45,lead:.18,team:.7,read:.45,learn:.65,slip:.69,pull:7.75,know:.85,line:.14,hint:.45},
 {name:'Extreme hard',wind:.64, haz:3.9,react:.97,right:.98,taps:11,gap:.26, lunge:[.45,1],  spd:1.22,grip:2,   run:1.2,duo:.84,fake:.18,more:.2, bonus:.75,best:.82,mates:.2,tech:.65,lead:.26,team:1,read:.7,learn:1,slip:.51,pull:10.15,know:1,line:.07,hint:9}
];
/* your own team-mates defend the same way at every level */
const MATE={lead:.1,team:.45,read:.2,learn:.3};
/* Every player has four ratings: skill (skl when raiding, dfn when defending), speed (spd), agility (agi) and strength (pow).
   They run from about .4 to 1.2 in here and are shown as 1 to 99. */
const TOP=1.19,show=x=>cl(Math.round(30+x*58),1,99),craft=p=>p.role==='raider'?p.skl:p.role==='allround'?(p.skl+p.dfn)/2:p.dfn;
/* the seven places of a kabaddi defence, left to right as the men stand facing the raider, and which kinds are left when men are out */
const SPOT=['Left corner','Left in','Left cover','Centre','Right cover','Right in','Right corner'],KIND=[[],['centre'],['corner','corner'],['corner','centre','corner'],['corner','cover','cover','corner'],['corner','cover','centre','cover','corner'],['corner','in','cover','cover','in','corner'],['corner','in','cover','centre','cover','in','corner']];
/* what each place asks for: [skill, speed, agility, strength]. A man in the place he trained for is worth a little more there */
const PW={corner:[.42,.12,.34,.12],in:[.36,.32,.18,.14],cover:[.36,.12,.1,.42],centre:[.34,.22,.24,.2]},OWN={corner:/corner/,cover:/cover/,in:/raider|allround/,centre:/raider|allround/};
const placeR=(p,k)=>{const w=PW[k],b=p.base||p;return b.dfn*w[0]+b.spd*w[1]+b.agi*w[2]+b.pow*w[3]+(OWN[k].test(p.role)?.05:0)};
/* the coach's own order: the best corners at the ends, then covers, the centre and the ins */
const arrange=D=>{const K=KIND[D.length]||[],o=[],L=[...D];for(const k of['corner','cover','centre','in'])K.forEach((q,i)=>{if(q!==k)return;let b=0;L.forEach((p,j)=>{if(placeR(p,k)-(OWN[k].test(p.role)?0:.3)>placeR(L[b],k)-(OWN[k].test(L[b].role)?0:.3)+1e-6)b=j});o[i]=L.splice(b,1)[0]});return o};
const four=p=>[craft(p),p.spd,p.agi,p.pow],raidR=p=>p.skl*.4+p.spd*.2+p.agi*.2+p.pow*.2,defR=p=>p.dfn*.42+p.pow*.28+p.agi*.18+p.spd*.12;
/* 0 to 1: how good a man is at getting out of a hold: strength first, then skill and agility */
const esc=p=>cl((p.pow*.5+p.skl*.32+p.agi*.18-.58)/.34,0,1),grade=e=>e>=.7?0:e>=.45?1:e>=.22?2:3;

/* a man and his match record. He keeps these when he is swapped for someone on the bench */
const MAN=['lk','name','num','role','star','sn','sq','base','skl','dfn','spd','agi','pow','fit','cf','bad','pid','top','hurt','use','raidPts','tackPts','raids','tacks','tal'];
const man=b=>{const g={skl:b.skl,dfn:b.dfn??b.pow,spd:b.spd,agi:b.agi??b.spd,pow:b.pow};return{lk:b.lk||null,name:b.name,num:b.num,role:b.role,star:b.star||null,sn:b.sn||'',sq:b.i??0,base:g,...g,fit:b.fit0??1,top:b.fit0??1,hurt:0,cf:b.cf||0,bad:0,pid:b.pid??'',use:[0,0,0,0],raidPts:0,tackPts:0,raids:0,tacks:0,tal:{m:0,n:0,b:0,d:0,s:0,x:0,t:0}}};
/* tired legs: a man at zero energy plays at 84% of his ratings. Confidence (-1 to 1) is worth up to 4% either way */
const tire=p=>{const f=(.84+.16*p.fit)*(1+.04*p.cf);for(const k in p.base)p[k]=p.base[k]*f};
class Match{
 constructor(o){
  this.o=Object.assign({level:1,half:120,user:true,train:false},o);
  this.L=LEVEL[this.o.level];this.teams=o.teams;this.on=o.emit||(()=>{});
  this.score=[0,0];this.log=[];this.hs=[];this.empty=[0,0];this.outq=[[],[]];this.half=1;this.clock=this.o.half;this.golden=0;this.raids=0;
  /* the tie-breaker, video reviews, cards and what the television shows */
  this.mem=[0,1].map(()=>({m:{},n:0,side:0,told:{}}));this.hb={};this.lo=[];this.tog={};this.togN=0;this.so=null;this.rv=[1,1];this.badCalls=0;this.ctrl2={mx:0,mz:0,sprint:false};this.heat=[new Float32Array(70),new Float32Array(70)];this.spots=[];this.hT=0;this.cards=[];
  this.stat=[0,1].map(()=>({touch:0,bonus:0,tackle:0,allout:0,superRaid:0,superTackle:0,raids:0,ok:0,good:0}));
  this.P=[];
  this.bench=[0,1].map(t=>(o.teams[t].bench||o.teams[t].squad.slice(7)).map(b=>man(b)));this.subs=[5,5];this.to=[1,1];this.made=[0,0];
  for(let t=0;t<2;t++)for(let i=0;i<7;i++){
   this.P.push({...man(o.teams[t].squad[i]),slot:o.teams[t].squad[i].slot,id:t*7+i,team:t,i,drive:0,on:true,x:0,z:0,vx:0,vz:0,yaw:t?0:Math.PI,act:null,st:'idle',cd:0,touched:false})}
  this.P.concat(this.bench[0],this.bench[1]).forEach(p=>{p.miss=0;tire(p)});this.bondUp();
  this.ctrl={mx:0,mz:0,sprint:false};this.sel=null;this.t=0;this.lastLead=0;
  this.first=R()<.5?0:1;if(this.o.firstRaid!=null)this.first=this.o.firstRaid;
  this.turn=this.first;this.pw=this.o.train?[0,0]:[100,45];
  if(this.o.endless){this.turn=0;this.wave=1;this.lives=3;this.hot=0;this.scale()}
 }
 active(t){return this.P.filter(p=>p.team===t&&p.on)}
 side(t){return t?-1:1}
 isUserRaid(){return this.o.user&&this.turn===0}
 /* is a person playing for team t? With two players on one device both teams are */
 human(t){return this.o.user&&(t===0||!!this.o.two)}
 capt(t){const c=this.teams[t].cap;return this.P.find(p=>p.team===t&&p.sq===c)||null}
 led(t){const c=this.capt(t);return !!(c&&c.on)}
 raidersList(t){const v=p=>raidR(p)+(p.role==='raider'?.12:p.role==='allround'?.06:0);let A=this.active(t);if(this.so&&!this.golden){const L=A.filter(p=>!this.so.used[t].includes(p));if(L.length)A=L}return A.sort((a,b)=>v(b)-v(a))}
 toPre(){
  this.phase='pre';this.pt=0;this.go=false;this.gw=0;this.preLen=this.o.train?1.2:this.o.endless?1.5:this.human(this.turn)?2.6:2.2;
  this.back();if(this.so){this.outq=[[],[]];this.P.forEach(p=>{if(!p.on&&!p.red)this.offBench(p)})}
  const t=this.turn,l=this.raidersList(t);
  // stars raid more often, but not every time
  const bs=t&&this.o.user?this.L.best:.55;this.raider=l[Math.min(l.length-1,R()<bs?0:R()<.65?1:2)];
  const st=l.find(p=>p.star&&STAR[p.star].raid);if(st&&this.pw[t]>=100&&(this.o.user&&!t||R()<.7))this.raider=st;
  this.dod=!this.so&&this.empty[t]>=2;
  this.snap=null;this.P.forEach(p=>{p.act=null;p.touched=p.byGrab=false;p.mg=null;p.st='idle';if(!p.bk)p.vx=p.vz=0;p.push=null;p.drive=0;p.up=0;p.reach=0;p.bent=p.back=0});
  this.formation(true);if(this.L)this.rivalCoach();
  this.on('pre',{raider:this.raider,dod:this.dod,user:this.isUserRaid()});
 }
 pickRaider(p){if(this.phase==='pre'&&p.on&&p.team===this.turn&&this.raidersList(p.team).includes(p)){this.raider=p;this.on('picked',{raider:p})}}
 startNow(){if(this.phase==='pre')this.go=true}
 /* a raid starts when everyone is in place and the men who are out have left the mat */
 ready(){if(this.o.train)return true;for(const p of this.P){if(p.on){if(hyp(p.hx-p.x,p.hz-p.z)>(p===this.raider?.7:p.team===this.turn?2.6:1))return false}else if(p.away&&Math.abs(p.x)<5.1&&Math.abs(p.z)<6.6)return false}return true}
 slot(k,n,t){ // k-th of n defenders in the arc
  const u=n>1?k/(n-1)*2-1:0,x=u*3.35,d=n<3?4.9:5.75-Math.abs(u)*.85-(Math.abs(u)<.2?.35:0);
  return{x,z:this.side(t)*d}
 }
 formation(set){
  const dt=1-this.turn,D=this.active(dt),A=this.active(this.turn).filter(p=>p!==this.raider);
  // your own order if you set one, else the coach's. When men are out the others close up in the same order
  {const q=D.every(p=>p.slot!=null)?[...D].sort((a,b)=>a.slot-b.slot):arrange(D);D.splice(0,D.length,...q)}this.unlink();
  // the rivals stand facing us, so their left is on our right
  const Kd=KIND[D.length];D.forEach((p,k)=>{const s=this.slot(k,D.length,dt);p.hx=dt?-s.x:s.x;p.hz=s.z;p.k=k;p.pl=Kd[k];p.pq=cl(placeR(p,p.pl)-defR(p.base)-.05,-.1,.1)});
  A.forEach((p,k)=>{const n=A.length;p.hx=n>1?(k/(n-1)*2-1)*3.6:0;p.hz=this.side(this.turn)*(4.3+(k%2)*.9)});
  this.raider.hx=0;this.raider.hz=this.side(this.turn)*1.1;
 }
 /* ---- star moves ---- */
 starOf(t){return this.P.find(p=>p.team===t&&p.star)}
 /* the star defender who can strike now: the nearest one on the mat */
 dStar(t){const r=this.raider,L=this.P.filter(p=>p.team===t&&p.on&&p.star&&!STAR[p.star].raid);return L.sort((a,b)=>hyp(a.x-r.x,a.z-r.z)-hyp(b.x-r.x,b.z-r.z))[0]||null}
 /* ---- energy, substitutions and timeouts ---- */
 men(t){return[...this.P.filter(p=>p.team===t),...this.bench[t]]}
 rest(v,t){this.P.concat(this.bench[0],this.bench[1]).forEach(p=>{if(t==null||p.team===t||this.bench[t].includes(p))p.fit=Math.min(p.top,p.fit+v)})}
 /* success lifts a man, one bad raid hardly hurts him, a run of them does. It drifts back to normal by itself */
 heart(ev){const T=ev.tacklers,r=ev.raider,up=(p,v)=>{p.bad=0;this.mood(p,v)},dn=(p,v)=>{p.bad++;this.mood(p,-v*Math.min(3,p.bad))};
  for(const p of this.P)p.cf*=.985;for(const b of this.bench)for(const p of b)p.cf*=.96;
  if(ev.out){dn(r,.07);T.forEach((p,i)=>up(p,i?.09:.16))}else if(ev.pts)up(r,.08+Math.min(4,ev.pts)*.05);else this.mood(r,-.02);
  for(const p of this.P){if(p.miss&&p.team!==ev.team&&!T.includes(p)&&!ev.out)dn(p,.05);p.miss=0}}
 mood(p,v){const a=p.cf;p.cf=cl(a+v,-1,1);const k=p.cf>=.6&&a<.6?1:p.cf<=-.45&&a>-.45?-1:0;if(k)this.on('mood',{p,k})}
 /* two men who have played a lot together: 0 to 1 */
 pal(a,b){const Q=this.teams[a.team].pairs;return Q&&a.pid&&b.pid?Q[a.pid<b.pid?a.pid+'|'+b.pid:b.pid+'|'+a.pid]||0:0}
 /* how well the men on the mat know each other. Only your own club has a history */
 bondUp(){const D=this.P.filter(p=>p.team===0);let s=0;for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)s+=this.pal(D[i],D[j]);const c=this.chem=this.teams[0].pairs?s/21:0;
  this.mates={lead:MATE.lead+.12*c,team:MATE.team+.4*c,read:MATE.read+.25*c,learn:MATE.learn+.4*c}}
 side7(ev){if(this.fixing||!this.teams[0].pairs)return;const add=(a,b,v)=>{if(!a.pid||!b.pid)return;const k=a.pid<b.pid?a.pid+'|'+b.pid:b.pid+'|'+a.pid;this.tog[k]=(this.tog[k]||0)+v};
  const D=this.P.filter(p=>p.team===0);for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)add(D[i],D[j],1);const T=ev.tacklers;if(ev.out&&T.length>1&&T[0].team===0)for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++)add(T[i],T[j],3);this.togN++}
 effort(ev){this.heart(ev);this.side7(ev);const T=ev.tacklers;this.P.forEach(p=>{let c=p===ev.raider?.115+(T.length?.045:0):T.includes(p)?.065:p.on&&p.team!==ev.team?.02:p.on?.003:-.03;p.fit=cl(p.fit-c,0,p.top)});this.bench.forEach(b=>b.forEach(p=>p.fit=Math.min(p.top,p.fit+.03)));this.P.forEach(tire)}
 canSub(t){return this.subs[t]>0&&/^(pre|half|timeout|walk|toss)$/.test(this.phase)&&!this.o.train&&!this.o.endless}
 sub(t,slot,k){const p=this.P[t*7+slot],b=this.bench[t][k];if(!p||!b||p.susp||!this.canSub(t))return false;for(const f of MAN){const v=p[f];p[f]=b[f];b[f]=v}tire(p);this.bondUp();this.subs[t]--;this.made[t]++;
  let was=null;if(p.on&&this.phase!=='half'){was={x:p.x,z:p.z,yaw:p.yaw};p.bk=-1;p.x=-SEAT.x-.1;p.z=this.side(t)*(SEAT.z+k*SEAT.gap);p.vx=p.vz=0;p.yaw=-Math.PI/2}
  if(this.phase==='pre'){if(this.raider===p||this.turn===t){this.raider=this.raider.on?this.raider:this.raidersList(t)[0]}this.formation()}
  this.on('sub',{t,p,off:b,k,was});return true}
 canTime(t){return this.to[t]>0&&!this.o.train&&!this.o.endless&&this.phase==='pre'&&!this.golden&&!this.so}
 timeout(t){if(!this.canTime(t))return false;this.to[t]--;this.phase='timeout';this.pt=0;this.toT=t;this.P.forEach(p=>{p.act=null;p.st='idle'});this.on('timeout',{t});return true}
 endTime(){if(this.phase!=='timeout')return;this.rest(.22);this.P.forEach(tire);this.toPre()}
 do_timeout(dt){for(const p of this.P)if(p.on){const s=this.side(p.team),a=(p.i/6-.5)*2.5,x=-4.35+Math.cos(a)*1.35,z=s*3.1+Math.sin(a)*1.5;this.walk(p,x,z,dt,3.6);if(hyp(p.vx,p.vz)<.5)this.face(p,Math.atan2(-6.2-p.x,s*3.1-p.z),dt,7)}this.crowdOut(this.P,.62);if(this.pt>(this.o.toLen||20))this.endTime()}
 /* the other coach: fresh legs for tired men, and a timeout when it is slipping away */
 rivalCoach(){if(!this.o.user||this.o.two||this.so||this.o.train||this.o.endless||this.golden)return;const d=this.score[1]-this.score[0];
  if(this.subs[1]>0&&R()<.5){const T=this.P.filter(p=>p.team===1&&p.fit<.5).sort((a,b)=>a.fit-b.fit)[0];if(T){const v=p=>T.role==='raider'?raidR(p):Math.max(defR(p),raidR(p)-.06),k=this.bench[1].map((b,i)=>[v(b),i]).filter(b=>this.bench[1][b[1]].fit>.7).sort((a,b)=>b[0]-a[0])[0];if(k&&k[0]>v(T)-.03)this.sub(1,T.i,k[1])}}
  if(this.to[1]>0&&this.raids>5&&(d<=-4&&R()<.5||d<=-2&&this.last&&this.last.allout===1||this.clock<25&&d<0&&R()<.6))this.wantTo=1}
 canStar(p){return!!(p&&p.star&&p.on&&this.pw[p.team]>=100&&this.phase==='raid'&&(STAR[p.star].raid?p===this.raider:p.team!==this.turn))}
 charge(t,x){const a=this.pw[t];if(this.o.train||a>=100)return;this.pw[t]=Math.min(100,a+x);if(this.pw[t]>=100){const p=this.P.find(q=>q.team===t&&q.on&&q.star)||this.starOf(t);if(p)this.on('starready',{p,t})}}
 useStar(p){
  if(!this.canStar(p)||p.act||p.st!=='idle'||p.push)return false;
  const k=p.star;let ok=true;if(k==='drive'){p.drive=2.5;p.bumps=0}else ok=STAR[k].raid?this.raidMove(p,k):this.attack(p,k,this.o.user&&!p.team?.6:1.75);
  if(ok){this.pw[p.team]=0;this.on('star',{p,k})}return ok}
 /* ---- endless raid: one raider, three lives, tougher defenders every wave ---- */
 scale(){const w=this.wave,n=Math.min(7,3+(w>>1)),e=(a,b,t)=>a+(b-a)*(1-Math.exp(-w/t));
  this.L=Object.assign({},LEVEL[1],{wind:e(1.42,.78,10),haz:e(.4,1.75,10),grip:e(.88,2,11),gap:e(1.6,.46,9),taps:e(2.6,6.8,12),spd:e(.92,1.12,12),run:e(.95,1.14,12),duo:e(0,.5,14),hint:0});
  const was=this.P.filter(p=>p.team===1&&p.on).length;
  for(const p of this.P){const on=p.team?p.i<n:p===(this.solo||(this.solo=this.starOf(0)&&STAR[this.starOf(0).star].raid?this.starOf(0):this.raidersList(0)[0]));if(on&&!p.on&&was!==7)this.offBench(p);p.on=on}}
 endRun(ev){
  const r=ev.raider,n=this.touches.length;if(ev.out){ev.pts=0;this.lives--;this.hot=0}else{ev.pts=n+(this.bonus?1:0);if(ev.pts)this.hot++;else{this.lives--;this.hot=0}}
  ev.superRaid=ev.pts>=3;ev.mult=1+(this.wave-1)*.1;ev.gain=ev.pts?Math.round((ev.pts*100+(this.ev||0)*50+(ev.superRaid?150:0)+Math.round(this.breath)*(ev.pts>1?1:.5))*ev.mult/10)*10:0;
  this.score[0]+=ev.gain;r.raidPts+=ev.pts;this.stat[0].touch+=ev.out?0:n;ev.lives=this.lives;ev.wave=this.wave;this.charge(0,ev.pts?10:0)}
 /* ---- walk-out: both teams jog on from the sides and line up face to face ---- */
 toWalk(){this.phase='walk';this.pt=0;this.turn=this.first;this.raider=this.raidersList(this.first)[0];this.P.forEach(p=>{const s=this.side(p.team),k=p.star?0:p.i<(this.starOf(p.team)||{i:0}).i?p.i+1:p.i;p.k=k;p.x=-s*7.55;p.z=s*1.5;p.vx=p.vz=0;p.yaw=s*Math.PI/2;p.wx=s*(3.3-k*1.1);p.hide=true;p.go=k*.3+(p.team?.35:0);p.st='idle'});this.on('walk',{})}
 do_walk(dt){for(const p of this.P){if(this.pt<p.go)continue;p.hide=false;const s=this.side(p.team),d=Math.abs(p.wx-p.x);
   if(d>.1&&!p.there){const v=Math.min(4.3,d*3.6+.5);this.steer(p,Math.sign(p.wx-p.x)*v,(s*1.5-p.z)*2,dt,8);this.move(p,dt);this.face(p,Math.sign(p.wx-p.x)*Math.PI/2,dt,9)}
   else{p.there=true;this.steer(p,0,0,dt,9);this.move(p,dt);this.face(p,s>0?Math.PI:0,dt,7);if(this.pt>4.6)p.st='win'}}
  if(this.pt>6.1)this.skipWalk()}
 skipWalk(){if(this.phase!=='walk')return;this.P.forEach(p=>{if(p.hide){p.hide=false;p.x=p.wx;p.z=this.side(p.team)*1.5}p.there=false;p.st='idle'});this.toToss()}
 /* the captains meet at the middle. The match waits until the page says who raids first */
 toToss(){if(!this.o.toss||this.o.train||this.o.endless||this.tossed){this.toPre();return}this.phase='toss';this.pt=0;this.tossed=true;this.raider=this.raidersList(this.turn)[0];this.P.forEach(p=>{const s=this.side(p.team),c=p===(this.capt(p.team)||this.active(p.team)[0]);p.st='idle';p.act=null;p.hx=c?-.05*s:(p.i-3)*1.02;p.hz=c?s*.72:s*(2.5+(p.i%2)*.35);p.cp=c});this.on('toss',{})}
 do_toss(dt){for(const p of this.P)if(p.on){this.walk(p,p.hx,p.hz,dt,2.6);if(hyp(p.vx,p.vz)<.4)this.face(p,p.team?0:Math.PI,dt,8)}this.crowdOut(this.P,.62)}
 tossDone(first){if(this.phase!=='toss')return;this.first=first;this.turn=first;this.P.forEach(p=>p.cp=false);this.toPre()}
 /* does a rival raid against a person who is defending */
 facing(){return this.o.user&&!this.o.two&&this.turn===1}
 /* how much of a habit one of your holds has become, 0 to 1 */
 stale(n){let t=4;for(const k in this.hb)t+=this.hb[k];return cl(((this.hb[n]||0)/t-.22)*1.9,0,1)}
 startRaid(){
  this.lo=[];for(const k in this.hb)this.hb[k]*=.9;this.P.forEach(p=>p.inb=false);
  {const M=this.mem[this.turn];M.n=0;for(const k in M.m){M.m[k]*=.9;M.n+=M.m[k]}M.side*=.94}
  const t=this.turn;this.phase='raid';this.P.forEach(p=>p.bk=0);this.formation();this.raids++;this.raider.raids++;
  this.rt=30;this.breath=100;this.s=-this.side(t);// s: +1 when raid goes toward +z
  this.maxd=0;this.baulk=false;this.bonus=false;this.touches=[];this.G=null;this.gcd=1.2;this.duo=null;this.flags={};this.taps=0;this.ev=0;this.raider.cb=0;this.raider.ct=9;this.close=null;if(this.so)this.so.used[t].push(this.raider);
  this.nDef=this.active(1-t).length;this.stat[t].raids++;
  this.ai={t:0,ph:R()*6,mode:'probe',next:1+R(),bonusTry:this.nDef>=6&&R()<(this.o.user?this.L.bonus:.4),tc:0,more:false,seen:{}};
  if(this.human(1-t)){const D=this.active(1-t);this.sel=D.find(p=>p.k===D.length>>1)||D[0]}else this.sel=null;
  this.on('raid',{raider:this.raider,dod:this.dod,user:this.isUserRaid()});
 }
 depth(p){return p.z*this.s}
 /* ---- input ---- */
 act(name,who=0){ // called by the player's controls. who = the team the person plays for
  if(this.phase==='struggle'){this.tap(who);return true}
  if(this.phase!=='raid')return false;
  if(this.human(who)&&this.turn===who)return name==='star'?this.useStar(this.raider):this.raidMove(this.raider,name);
  if(!this.human(who)||!this.sel)return false;
  if(name==='star'){const p=this.dStar(who);if(!this.canStar(p)||p.st!=='idle'||p.act)return false;if(p!==this.sel){this.sel=p;this.on('switch',{p})}return hyp(p.x-this.raider.x,p.z-this.raider.z)<HOLD[p.star].range*1.35?this.useStar(p):false}
  if(name==='switch'){this.switchSel();return true}
  // a tap for a man who is on the mat goes to the nearest one who can strike
  if(this.sel.st==='down'||this.sel.cd>.5&&!this.sel.act){const r=this.raider,q=this.active(who).filter(p=>p!==this.sel&&p.st==='idle'&&!p.act&&p.cd<=0).sort((a,b)=>hyp(a.x-r.x,a.z-r.z)-hyp(b.x-r.x,b.z-r.z))[0];if(q&&hyp(q.x-r.x,q.z-r.z)<3.6){this.sel=q;this.on('switch',{p:q})}}
  if(name==='chain'&&this.callChain())return true;
  if(!this.attack(this.sel,name,.55))return false;if(this.facing()){const k=as(name);this.hb[k]=(this.hb[k]||0)+1}
  // a man who knows you well times his own strike off yours
  if(who===0&&!this.duo&&R()<.75*this.chem)this.duo={t:.42+R()*.25,beat:HOLD[this.sel.act.n].beat};return true;
 }
 switchSel(){
  const r=this.raider,D=this.active(1-this.turn).filter(p=>p!==this.sel&&p.st!=='down');if(!D.length)return;
  D.sort((a,b)=>hyp(a.x-r.x,a.z-r.z)-hyp(b.x-r.x,b.z-r.z));this.sel=D[0];this.on('switch',{p:this.sel});
 }
 tap(who=0){ // struggle mash
  const G=this.G;if(!G||!this.o.user)return;
  const r=this.raider;this.taps++;if(!this.human(who))return;
  if(this.turn===who){G.v-=(2.5+esc(r)*7.4)*PILE[G.T.length][0];this.breath-=.35}else G.v+=(1.3+G.T[0].dfn*1.7)/(1+(G.slip||0)*.6);
  this.on('tap',{});
 }
 /* a man who can be jumped: on his feet and crouched, not rising into a block */
 low(p){return p.st==='idle'&&!(p.act&&p.act.b!=='ankle')}
 /* the same button gives a different technique when the situation asks for it */
 pick(r,n){
  const ask=PLAIN[n],b=ask||n;if(!/hand|kick|jump/.test(b)||this.breath<MOVE.run.cost+1)return b;
  const c=r.c||{mx:0,mz:0},l=hyp(c.mx,c.mz),v=hyp(r.vx,r.vz),k=.87+r.skl*.15,D=this.active(1-r.team);
  if(b==='hand')return(c.sprint&&l>.5||ask)&&v>3.05?'run':b;
  const dir=l>.25?Math.atan2(c.mx,c.mz):r.yaw,ang=p=>Math.abs(wrap(Math.atan2(p.x-r.x,p.z-r.z)-dir)),ds=p=>hyp(p.x-r.x,p.z-r.z);
  if(b==='kick'){if(this.breath<MOVE.tip.cost+1)return b;const e=this.near(r);if(e&&Math.abs(wrap(Math.atan2(e.x-r.x,e.z-r.z)-r.yaw))>1.7&&ds(e)<1.75)return b;let far=false;for(const p of D){if(p.touched||ang(p)>.8)continue;const q=ds(p);if(q<MOVE.toe.reach*k-.06)return b;if(q<MOVE.tip.reach*k+.12)far=true}return far?'tip':b}
  if(l<.25&&!ask||this.breath<MOVE.frog.cost+1)return b;
  return D.some(p=>!p.touched&&this.low(p)&&ds(p)>.72&&ds(p)<1.72&&ang(p)<.5)?'frog':b;
 }
 /* what each side has seen the other raid with. Older raids fade, so a change of style works again */
 note(n,r){const M=this.mem[r.team],k=PLAIN[n]&&n!=='frog'?n:as(n);M.m[k]=(M.m[k]||0)+1;M.n++;M.side+=(cl(r.x*this.s/2.4,-1,1)-M.side)*.22;
  const L=this.o.user&&r.team===0&&!this.o.train&&!this.o.two&&this.L.learn>.2;if(L&&!M.told[k]&&M.m[k]>4.5&&this.seen(r.team,k)>.36){M.told[k]=1;this.on('read',{k})}}
 seen(t,...k){const M=this.mem[t];let s=0;for(const q of k)s+=M.m[q]||0;return s/(M.n+5)}
 /* how often he gets out of holds this way, out of all the ways out he has used */
 habit(t,b){const m=this.mem[t].m,j=(m.jump||0)+(m.frog||0),q=m.dubki||0,d=m.dodge||0;return(b==='jump'?j:b==='dubki'?q:d)/(j+q+d+3)}
 raidMove(r,n){
  n=this.pick(r,n);
  const q=r.act,cut=q&&as(q.n)!==as(n)&&!(n==='kick'&&/toe|back/.test(q.n))&&q.t>=(MOVE[q.n].reach?MOVE[q.n].a1+.02:q.d*.74);
  if(q&&!cut||r.st!=='idle'||r.push)return false;
  if(n==='kick'){const e=this.near(r);const a=e?wrap(Math.atan2(e.x-r.x,e.z-r.z)-r.yaw):0;n=Math.abs(a)>1.7?'back':'toe'}
  const m=MOVE[n];if(!m)return false;
  const chain=cut||r.ct<.42&&r.cl!==as(n);const cost=m.cost*(m.iv?1.26-r.agi*.3:1)*(chain?.75:1);if(this.breath<cost+1){this.on('nobreath',{});return false}
  this.breath-=cost;
  const c=r.c||{mx:0,mz:0};let dx=c.mx,dz=c.mz,l=hyp(dx,dz);
  if(l<.25){if(as(n)==='dodge'){dx=R()<.5?1:-1;dz=0}else{dx=Math.sin(r.yaw);dz=Math.cos(r.yaw)}l=1}
  if(m.reach&&!m.behind&&!m.keep){ // light aim assist toward the nearest reachable defender
   let best=null,bs=9;for(const p of this.active(1-r.team)){if(p.touched)continue;const d=hyp(p.x-r.x,p.z-r.z);
    const a=Math.abs(wrap(Math.atan2(p.x-r.x,p.z-r.z)-Math.atan2(dx,dz)));const q=d+a*.5;if(d<Math.max(2.6,m.reach+.5)&&a<1.5&&q<bs){bs=q;best=p}}
   if(best){dx=best.x-r.x;dz=best.z-r.z;l=hyp(dx,dz)||1}
   r.yaw=Math.atan2(dx,dz);
  }
  let tg=null;
  if(m.keep){dx=r.vx;dz=r.vz;l=hyp(dx,dz)||1;r.yaw=Math.atan2(dx,dz)}
  if(m.keep||m.over){let bs=9;const y=Math.atan2(dx,dz);for(const p of this.active(1-r.team)){if(p.touched)continue;const d=hyp(p.x-r.x,p.z-r.z),a=Math.abs(wrap(Math.atan2(p.x-r.x,p.z-r.z)-y));if(m.over&&!this.low(p))continue;if(d<(m.over?1.8:2.7)&&a<(m.over?.75:m.side)&&d+a*.4<bs){bs=d+a*.4;tg=p}}
   if(m.over&&tg){dx=tg.x-r.x;dz=tg.z-r.z;l=hyp(dx,dz)||1}}
  if(as(n)==='jump'||n==='dubki'||m.over)r.yaw=Math.atan2(dx,dz);
  r.act={n,b:as(n),t:0,d:m.d,dx:dx/l,dz:dz/l,flip:as(n)==='dodge'?Math.sign(wrap(Math.atan2(dx,dz)-r.yaw))||1:1,tg};
  if(m.over&&tg)this.under(tg,r);if(m.flee)this.warn(r);
  r.cb=chain?(r.cb||1)+1:1;r.cl=as(n);r.ct=0;this.note(n,r);this.on('move',{p:r,n});if(r.cb>1){this.charge(r.team,5);this.on('combo',{p:r,n:r.cb})}return true;
 }
 /* the man being jumped: he folds up under it, unless he read it and stands up into the raider */
 under(p,r){if(p===this.sel||p.act)return;const I=this.wit(p.team);if(!this.o.train&&p.cd<=0&&R()<I.read*(.18+I.learn*this.seen(r.team,'frog')*2.4)&&this.attack(p,'block',.5))return;p.bent=.62;p.cd=Math.max(p.cd,.5)}
 /* a toe touch takes a moment to stretch out: a sharp defender in front steps back out of it */
 warn(r){const I=this.wit(1-r.team),k=I.learn*this.seen(r.team,'tip');for(const p of this.active(1-r.team))if(p!==this.sel&&p.st==='idle'&&!p.act&&hyp(p.x-r.x,p.z-r.z)<2.5&&R()<.08+p.agi*.14+I.read*.2+k*.8)p.back=.5;
  if(!this.o.train&&!this.duo&&R()<I.team*.3)this.duo={t:.3,n:'ankle'}}
 /* how clever the defending side is: the level for rivals, a fixed standard for your own men */
 wit(t){return this.human(t)?t===0?this.mates:MATE:this.o.user?this.L:LEVEL[1]}
 attack(p,n,ws=1){
  const h=HOLD[n];if(!h||p.act||p.st!=='idle'||p.cd>0)return false;
  const r=this.raider,room=p.z*this.s-C.LINE,to=(p.z-r.z)*this.s/(hyp(p.x-r.x,p.z-r.z)||1);
  if(as(n)==='ankle'&&to>.25&&room<1.25*to)n=n==='snap'?'wall':'block';
  if(n==='chain'){let q=null,b=2.6;for(const o of this.active(p.team))if(o!==p&&!o.act&&o.st==='idle'&&(o!==this.sel||this.sw&&p===this.sw.a&&o===this.sw.b)){const d=hyp(o.x-p.x,o.z-p.z);if(d<b){b=d;q=o}}
   if(!q)n='block';else{q.act={n:'chain',b:'chain',t:0,w:HOLD.chain.w*ws,ph:'wind',mate:p}}}
  const sure=!!(HOLD[n].as&&this.human(p.team));
  if(n==='net')for(const o of this.active(p.team))if(o!==p&&!o.act&&o.st==='idle'&&hyp(o.x-r.x,o.z-r.z)<3.4)o.act={n:'net',b:'chain',t:0,w:HOLD.net.w*ws*1.1,ph:'wind',mate:p,grp:p,sure};
  const H=HOLD[n];if(this.human(p.team)&&p===this.sel)ws*=1.55-p.dfn*.65;
  p.act={n,b:as(n),t:0,w:H.w*ws,ph:'wind',grp:n==='net'?p:null,sure};p.yaw=Math.atan2(r.x-p.x,r.z-p.z);
  this.on('wind',{p,n,beat:H.beat,star:!!H.as});return true;
 }
 near(r){let b=null,bd=99;for(const p of this.active(1-r.team)){const d=hyp(p.x-r.x,p.z-r.z);if(d<bd){bd=d;b=p}}return b}
 /* ---- main step ---- */
 step(dt){
  if(!this.begun){this.begun=true;if(this.o.walkout)this.toWalk();else this.toToss()}
  this.t+=dt;this.pt+=dt;if(this.raider&&this.raider.reach>0)this.raider.reach-=dt;
  const f=this['do_'+this.phase];if(f)f.call(this,dt);
  if(this.phase==='raid'||this.phase==='struggle'||this.phase==='post')this.bound();
 }
 do_pre(dt){
  for(const p of this.P)if(p.on){const d=hyp(p.hx-p.x,p.hz-p.z);this.walk(p,p.hx,p.hz,dt,cl(d/Math.max(.4,this.preLen-.25-this.pt),p===this.raider&&d<3?2.2:3.4,this.go?6:5.2));
   this.face(p,d>1.5&&hyp(p.vx,p.vz)>1.2?Math.atan2(p.vx,p.vz):p.team===this.turn?(p.team?0:Math.PI):Math.atan2(this.raider.x-p.x,this.raider.z-p.z),dt)}
  if(this.wantTo!=null&&this.pt>.5){const t=this.wantTo;this.wantTo=null;if(this.timeout(t))return}
  if((this.go||this.pt>this.preLen)&&(this.ready()||(this.gw+=dt)>1.8))this.startRaid();
 }
 walk(p,x,z,dt,s){const dx=x-p.x,dz=z-p.z,d=hyp(dx,dz);const v=d>.08?Math.min(s,d*4):0;this.steer(p,d>1e-4?dx/d*v:0,d>1e-4?dz/d*v:0,dt,9);this.move(p,dt)}
 steer(p,vx,vz,dt,k){const a=1-Math.exp(-dt*k);p.vx+=(vx-p.vx)*a;p.vz+=(vz-p.vz)*a}
 move(p,dt){p.x+=p.vx*dt;p.z+=p.vz*dt}
 face(p,a,dt,k=10){p.yaw+=wrap(a-p.yaw)*(1-Math.exp(-dt*k))}
 do_raid(dt){
  const r=this.raider,L=this.L,s=this.s;
  if(!this.o.train||this.o.clock){this.rt-=dt;this.clock=Math.max(0,this.clock-dt)}
  // --- raider intent
  let c;const hu=this.human(r.team);if(hu)c=r.team?this.ctrl2:this.ctrl;else c=this.raidAI(r,dt);
  r.c=c;
  let ml=hyp(c.mx,c.mz),mx=c.mx,mz=c.mz;if(ml>1){mx/=ml;mz/=ml;ml=1}
  const sprint=c.sprint&&ml>.5&&this.breath>1;
  if(!this.o.train)this.breath-=dt*(1.75+(sprint?2.6:0))*(1.13-r.skl*.15)*(this.led(r.team)?.95:1);else this.breath=Math.min(100,this.breath+dt*6);
  const sp=(sprint?5.5:3.5)*(.68+r.spd*.475)*(r.drive>0?1.22:1)*(hu?1:L.spd)*(this.breath<20?.88:1);
  const a=r.act;
  if(r.drive>0){r.drive-=dt;for(const p of this.active(1-r.team)){if(p.st==='down'||r.bumps>2)continue;const x=p.x-r.x,z=p.z-r.z,l=hyp(x,z)||.1;if(l<1.02){r.bumps++;this.touch(p,'drive');p.act=null;p.st='down';p.how='hold';p.dn=1.5;p.cd=1.6;p.vx=x/l*3.4;p.vz=z/l*3.4;this.on('bump',{p,raider:r})}}if(r.bumps>2)r.drive=Math.min(r.drive,.5)}
  if(r.push){const q=r.push;q.t+=dt;const pv=11.4*this.mass(q.by)/(this.mass(q.by)+this.mass(r));r.vx=q.dx*pv;r.vz=q.dz*pv;q.by.x=r.x-q.dx*.62;q.by.z=r.z-q.dz*.62;q.by.vx=r.vx;q.by.vz=r.vz;
   if(Math.abs(r.x)>C.HW+.15||r.z*s>C.END+.15){this.end(true,'dashout',[q.by]);return}
   if(q.t>.42){r.push=null;this.grab(q.by,'dash');return}
  }else if(a){a.t+=dt;const m=MOVE[a.n];
   if(m.spd){const e=(a.t<m.d*.8?m.spd:m.spd*.35)*(.88+r.agi*.15);this.steer(r,a.dx*e,a.dz*e,dt,22)}
   else if(m.keep){const e=Math.max(sp,3.4);this.steer(r,a.dx*e*.75+mx*e*.3,a.dz*e*.75+mz*e*.3,dt,9);this.face(r,Math.atan2(r.vx,r.vz),dt,9)}
   else this.steer(r,mx*sp*.45+(a.t<m.a1?a.dx*m.mv*(m.behind?-1:1):0),mz*sp*.45+(a.t<m.a1?a.dz*m.mv*(m.behind?-1:1):0),dt,14);
   if(m.reach&&a.t>=m.a0&&a.t<=m.a1)this.tryTouch(r,m,a);
   if(m.over&&!a.hit&&a.t>.16&&a.t<.68){this.vault(r,a);if(this.phase!=='raid')return}
   if(a.t>=a.d&&r.act===a){r.act=null;r.ct=0}
  }else{r.ct=(r.ct||0)+dt;
   this.steer(r,mx*sp,mz*sp,dt,6.5+r.agi*5.5);
   const e=this.near(r);let want;
   if(sprint&&ml>.5)want=Math.atan2(mx,mz);
   else if(e&&hyp(e.x-r.x,e.z-r.z)<3.4)want=Math.atan2(e.x-r.x,e.z-r.z);
   else want=ml>.3&&mz*s>-.2?Math.atan2(mx,mz):(s>0?0:Math.PI);
   this.face(r,want,dt,11);
  }
  this.move(r,dt);
  if(!r.push){const X=this.open()?C.HW:C.PLAY,wall=this.o.train||!hu&&!r.slipO,lim=X-.05;
   // a rival who dodges hard beside the line sometimes puts a foot over it
   if(!hu&&!this.o.train&&a&&a.b==='dodge'&&!a.ln&&Math.abs(r.x)>lim-.12&&r.x*r.vx>0){a.ln=1;if(R()<L.line)r.slipO=true}
   if(wall){r.x=cl(r.x,-lim,lim);if(r.z*s>C.END-.15)r.z=s*(C.END-.15)}
   else if(Math.abs(r.x)>X+.12||r.z*s>C.END+.12){r.slipO=false;this.end(true,'lineout',[]);return}}
  const d=this.depth(r);this.maxd=Math.max(this.maxd,d);
  // --- lines
  if(!this.baulk&&d>C.BAULK){this.baulk=true;this.on('baulk',{});if(this.so&&!r.push){this.bonus=true;this.bonusT=this.t;this.on('bonus',{p:r})}}
  if((this.hT-=dt)<0){this.hT=.1;const u=-r.x*s,i=cl(Math.floor((u+5)),0,9),j=cl(Math.floor(d/6.5*7),0,6);this.heat[r.team][j*10+i]+=.1}
  if(!this.bonus&&!this.so&&this.nDef>=6&&d>C.BONUS&&!r.push){this.bonus=true;this.bonusT=this.t;this.on('bonus',{p:r})}
  // --- clocks
  if(this.rt<10&&!this.flags.t10){this.flags.t10=1;this.on('timelow',{})}
  if(this.breath<22&&!this.flags.lb){this.flags.lb=1;this.on('lowbreath',{})}
  if(this.breath<=0){this.breath=0;this.end(true,'breathout',[]);return}
  if(this.rt<=0){this.end(true,'timeout',[]);return}
  // --- home?
  if(d<0&&this.maxd>1.3&&!r.push){
   if(this.baulk||this.touches.length||this.o.train)this.end(false,'home',[]);else this.end(true,'nobaulk',[]);return}
  if(d<-1.6){r.z=-1.6*s}
  this.defenders(dt);
  if(this.phase==='raid')this.idlers(dt);
 }
 tryTouch(r,m,a){
  for(const p of this.active(1-r.team)){if(p.touched||(a.hit&&a.hit>2))continue;
   const dx=p.x-r.x,dz=p.z-r.z,d=hyp(dx,dz);const an=Math.abs(wrap(Math.atan2(dx,dz)-r.yaw));
   const rc=m.reach*(.87+r.skl*.15)*(p===this.sel?1:this.planOn().guard||1),ok=(m.behind?an>1.6:an<(m.side||m.wide||.85))&&!(m.min&&hyp(r.vx,r.vz)<m.min)&&!(m.flee&&(p.vx*dx+p.vz*dz)/(d||1)>m.flee);
   if(d<rc&&ok){if(m.keep)a.tg=p;a.hit=(a.hit||0)+1;p.mg=rc-d;this.touch(p,a.n)}else if(ok&&d<rc+.3){this.close=p;this.closeT=this.t}}
 }
 /* over the back: hands down on his shoulders and away. If he is standing up into it, he has him */
 vault(r,a){for(const p of this.active(1-r.team)){if(p.touched)continue;const d=hyp(p.x-r.x,p.z-r.z);if(d>.6)continue;
   if(!this.low(p)&&p.act){if(p.st==='idle'&&!this.o.train&&(p.act.ph==='go'||p.act.t>.12))this.grab(p,p.act.n);return}
   if(p.st!=='idle')continue;a.hit=1;p.mg=.3;if(p.act)p.act=null;p.bent=Math.max(p.bent||0,.3);p.cd=Math.max(p.cd,.6);this.touch(p,'frog');return}}
 touch(p,how){if(p.touched)return;p.touched=true;p.tt=this.t;p.th=how;this.touches.push(p);this.spot('touch',p.x,p.z);this.charge(this.turn,20);this.raider.use[how==='drive'?3:how==='run'?1:how==='frog'?2:0]+=1;this.on('touch',{p,how,n:this.touches.length,raider:this.raider})}
 unlink(){if(this.sw){this.sw.a.ln=this.sw.b.ln=null;this.sw=null}this.swc=.35}
 /* The far chain. When the raider goes into one corner, the corner from the other side and the man beside him join hands,
    come round behind him and shut the way home. Your men know it at every level, rivals learn it with the level */
 swing(dt,r,D,I,ai,d,PL){
  const X=r.x+r.vx*.3,run=r.vz*this.s<-1.6;let S=this.sw;
  if(S&&(X*S.side<(S.rdy?.2:.75)||d<.45||run&&!S.rdy&&!S.call&&S.a.z*this.s>r.z*this.s+.1&&hyp(S.a.x-r.x,S.a.z-r.z)>1.9||!S.a.on||!S.b.on||S.a.st==='down'||S.b.st==='down')){this.unlink();S=null;this.swc=.6}
  if(!S){this.swc-=dt;if(!this.o.train&&D.length>2&&this.swc<=0&&!run&&d>1.9&&Math.abs(X)>1.9&&R()<dt*(ai?I.team*2.6:PL.haz?PL.far:9)){const side=Math.sign(X),L=D.filter(p=>p.st==='idle').sort((a,b)=>(a.hx-b.hx)*side),u=L.indexOf(this.sel);if(u>0)L.splice(u,1);if(L.length>1){S=this.sw={side,a:L[0],b:L[1],t:0,rdy:false,call:0};this.on('swing',{p:L[0],q:L[1],side,mine:!ai})}}if(!S)return}
  S.t+=dt;S.call=Math.max(0,S.call-dt);const{a,b}=S,da=hyp(a.x-r.x,a.z-r.z),l=hyp(a.x-b.x,a.z-b.z),ok=a.st==='idle'&&b.st==='idle'&&!a.act&&!b.act&&l<1.75;a.ln=ok?b:null;b.ln=ok?a:null;S.rdy=ok&&da<HOLD.chain.range*1.12&&a.cd<=0}
 /* you press Chain while they are still on their way: they run, and strike as soon as they reach him */
 callChain(){const S=this.sw;if(!S||S.a===this.sel||S.a.act||hyp(this.sel.x-this.raider.x,this.sel.z-this.raider.z)<HOLD.chain.range*.8&&!S.rdy)return false;S.call=1.7;return true}
 /* ---- defenders ---- */
 planOn(){return!this.turn||this.o.two||this.o.train||!this.human(0)?NOP:PLAN[this.plan]||NOP}
 defenders(dt){
  const PL=this.planOn();
  const r=this.raider,t=1-this.turn,D=this.active(t),s=this.s,L=this.L,d=this.depth(r);
  const ai=!this.human(t),I=this.wit(t),tm=I.team,mem=this.mem[this.turn];this.gcd-=dt;
  // the second man times his strike for the moment the raider lands
  if(this.duo&&(this.duo.t-=dt)<=0){const u=this.duo;this.duo=null;const q=D.filter(p=>p!==this.sel&&p.st==='idle'&&!p.act&&!(p.bent>0)&&p.cd<=0&&hyp(p.x-r.x,p.z-r.z)<2.4).sort((a,b)=>hyp(a.x-r.x,a.z-r.z)-hyp(b.x-r.x,b.z-r.z))[0];if(q){const ds=hyp(q.x-r.x,q.z-r.z),air=r.act&&/jump|frog/.test(as(r.act.n)),C2=['ankle','block','dash'].filter(k=>HOLD[k].beat!==u.beat&&HOLD[k].range>ds&&!(air&&k==='dash'));
   // he strikes with the hold the raider is least likely to have an answer for
   const n=u.n&&HOLD[u.n].range>ds?u.n:R()<I.learn?C2.sort((a,b)=>this.habit(this.turn,HOLD[a].beat)-this.habit(this.turn,HOLD[b].beat))[0]||'ankle':C2[R()*C2.length|0]||'ankle';this.attack(q,n,ai&&this.o.user?L.wind:1)}}
  const chase=this.touches.length>0||(this.dod&&this.rt<8);
  const aiSkill=(ai?L.haz:(L.mates??.4)*(t===0?1+.75*this.chem:1)*(PL.haz?PL.haz:1))*(1.32-r.skl*.36),wind=(ai&&this.o.user?L.wind:1)*(.78+r.skl*.25); // a skilled raider reads them earlier and gives them fewer openings
  // rep: how much of a habit this very move has become. They time their strike for it
  const ra=r.act,rep=ra?I.learn*cl((this.seen(r.team,PLAIN[ra.n]&&ra.n!=='frog'?ra.n:as(ra.n))-.24)*2.6,0,1):0,exposed=ra&&MOVE[ra.n].reach&&ra.t>MOVE[ra.n].a1?2.6+rep*5:rep>0&&ra&&ra.t>.1?1+rep*3:1,away=Math.cos(r.yaw)*s<-.2?1.7:1;
  // where he will be in a moment, who is closest to him, and which side he likes
  const px=r.x+r.vx*I.lead,pz=r.z+r.vz*I.lead,pd=pz*s,lean=mem.side*s*I.learn*.5;let first=null,fd=9;for(const p of D){if(p.st==='down')continue;const q=hyp(p.x-px,p.z-pz);if(q<fd){fd=q;first=p}}
  this.swing(dt,r,D,I,ai,d,PL);const S=this.sw;
  // Safe: after a touch only the two nearest men go for him, the others keep out of his reach
  const far=chase&&PL.few?D.filter(p=>p!==this.sel).sort((a,b)=>hyp(a.x-r.x,a.z-r.z)-hyp(b.x-r.x,b.z-r.z)).slice(PL.few):null;
  for(const p of D){
   p.cd-=dt;const dx=r.x-p.x,dz=r.z-p.z,dist=hyp(dx,dz)||.01,user=p===this.sel;
   if(p.st==='down'){p.dn-=dt;this.steer(p,0,0,dt,7);this.move(p,dt);if(p.dn<=0)p.st='idle';this.fence(p);continue}
   if(p.act){this.strike(p,dt,dx/dist,dz/dist,dist);if(this.phase!=='raid')return;continue}
   if(p.bent>0){p.bent-=dt;this.steer(p,0,0,dt,9);this.move(p,dt);this.fence(p);continue}
   let vx=0,vz=0;
   if(user){const ct=t?this.ctrl2:this.ctrl;let mx=ct.mx,mz=ct.mz;const l=hyp(mx,mz);if(l>1){mx/=l;mz/=l}const v=(ct.sprint?5.2:3.7)*(.74+p.spd*.385);vx=mx*v;vz=mz*v}
   else{
    let tx,tz,sp;
    if(this.o.train){tx=p.hx;tz=p.hz;sp=2.4;if(this.o.still){sp=2.4}}
    else if(S&&(p===S.a||p===S.b)){ // hand in hand: the corner nearer the midline, his partner on the inside
     const go=S.call>0||exposed>1||away>1||S.t>1,g=go?.95:1.5,A=p===S.a;
     if(!A&&S.a===this.sel){const l=dist||1;tx=S.a.x-S.side*.55;tz=S.a.z+s*.85}
     else{const w=cl(dist/5.4-.22,.1,.7);tx=r.x+r.vx*w-S.side*g*(A?.8:.98);tz=r.z+r.vz*w+s*g*(A?-.6:.42)} // to where he will be
     tz=s*cl(tz*s,C.LINE+.25,6.1);sp=(ai?3.3+1.3*tm:5.2+.5*this.chem)+(S.call>0?1.1:0)}
    else if(chase&&!(far&&far.includes(p))){const u=D.length>1?p.k/(D.length-1)*2-1:0;const cut=I.lead*2.2;tx=r.x+r.vx*cut+u*1.25;tz=r.z+r.vz*cut-s*(1.15-Math.abs(u)*.5);sp=PL.haz?PL.run:4.3}
    else{
     const u=D.length>1?p.k/(D.length-1)*2-1:0;tx=p.hx+px*.16+lean;let dep=Math.abs(p.hz);
     if(d>3.7&&Math.abs(u)>.6){dep=Math.max(3.4,pd-.1)}           // corners close behind the raider
     else dep=cl(Math.max(dep+(PL.haz?PL.home:0),Math.min(d,pd)+(PL.haz?PL.gap:1.75)+I.learn*this.seen(this.turn,'tip')*.5),PL.haz?PL.lo:4.2,6.15);
     // the man next to the one in front of the raider closes up, so the two of them can strike as a pair
     if(first&&p!==first&&Math.abs(p.k-first.k)===1&&fd<3.2){const w=tm*.5;tx+=(first.x+Math.sign(p.k-first.k)*1.2-tx)*w;dep+=(Math.abs(first.z)+.15-dep)*w*.6}
     tx+=Math.sin(this.t*1.3+p.k*1.7)*.18;tz=s*dep;sp=3.1;
     if(dist<(PL.haz?PL.off:2.05)&&p.cd<.6){tx=p.x-dx/dist*1.2;tz=p.z-dz/dist*1.2;sp=(3+p.agi*.95)*(PL.haz?PL.leg:1)}
    }
    if(p.back>0){p.back-=dt;tx=p.x-dx/dist*1.6;tz=p.z-dz/dist*1.6;sp=4.4+p.agi}
    const ex=tx-p.x,ez=tz-p.z,e=hyp(ex,ez);const v=e>.06?Math.min(sp*(.74+p.spd*.385)*(ai?L.run||1:1),e*5):0;if(e>1e-3){vx=ex/e*v;vz=ez/e*v}
    // --- decide to attack
    if(S&&p===S.a&&!user&&(S.rdy||S.call>0||!chase)){ // the chain closes
     const h=S.call>0?60:(ai?L.haz*.24*(.4+.6*tm):2.6+.9*this.chem)*exposed*away*(chase?1.5:1);if(S.rdy&&(this.gcd<=0||S.call>0)&&R()<h*dt&&this.attack(p,'chain',S.call>0?.6:wind)){this.gcd=ai?L.gap:.8;if(S.call>0){S.call=0;this.sel=p;this.on('switch',{p})}}}
    else if(S&&p===S.b&&!user&&(S.rdy||S.call>0||!chase));
    else if(!this.o.train&&this.gcd<=0&&p.cd<=0&&d>.7){
     const H=p.pl==='corner'?[['ankle',.66],['block',.2],['dash',.14]]:p.pl==='cover'?[['chain',.42],['dash',.36],['ankle',.22]]:[['block',.4],['ankle',.35],['dash',.25]];
     if(p.star&&!user&&this.canStar(p)&&dist<HOLD[p.star].range*.85&&(chase||d>2.4)&&R()<dt*2.2&&this.useStar(p)){this.gcd=L.gap;continue}
     // holds he keeps getting out of are used less, and nobody shoulder-charges a man in the air
     const W=H.map(([k,w])=>w*Math.max(.08,1-I.learn*this.habit(this.turn,HOLD[k].beat)*1.25)*(k==='dash'&&ra&&/jump|frog/.test(as(ra.n))?0:1));let q=R()*W.reduce((a,b)=>a+b,0),n=H[0][0];for(let i=0;i<H.length;i++){if(q<W[i]){n=H[i][0];break}q-=W[i]}
     const rng=HOLD[n].range*.9;
     if(dist<rng){let mate=0;for(const o of D)if(o!==p&&o.st==='idle'&&hyp(o.x-r.x,o.z-r.z)<2.5)mate++;const back=D.some(o=>o!==p&&this.depth(o)<d-.1&&hyp(o.x-r.x,o.z-r.z)<2.6),co=1+tm*((mate?mate>1?.3:.12:-.42)+(back?.22:0)); // strike together, not alone
      const h=co*aiSkill*(.66+p.dfn*.42)*(1+(p.pq||0)*3)*exposed*away*(chase?3:1)*(d>4?1.4:1)*(dist<1.2?1.5:1);if(R()<h*dt*.95){if(this.attack(p,n,wind)){this.gcd=(ai?L.gap:PL.haz?PL.rest:1)*(chase?.4:1);if(ai&&this.o.user){const w=R();if(w<L.fake&&p.act.b!=='chain')p.act.fake=1;else if(w<L.fake+L.duo+I.learn*Math.max(0,this.habit(this.turn,HOLD[p.act.n].beat)-.4))this.duo={t:.42+R()*.35,beat:HOLD[p.act.n].beat}}else if(!ai&&R()<(t===0?.08+.4*this.chem:.08)*tm)this.duo={t:.5+R()*.3,beat:HOLD[p.act.n].beat}}}}
    }
   }
   this.steer(p,vx,vz,dt,5.5+p.agi*4.4);this.move(p,dt);this.face(p,Math.atan2(dx,dz),dt,9);
   if(dist<.62&&!(ra&&MOVE[ra.n].iv&&(MOVE[ra.n].iv===ALL||ra.tg===p||ra.t>.1&&ra.t<.62&&/jump|frog/.test(ra.b)))){const nx=dx/dist,nz=dz/dist,k=.62-dist,mp=this.mass(p),mr=this.mass(r),q=mr/(mp+mr);p.x-=nx*k*q;p.z-=nz*k*q;r.x+=nx*k*(1-q);r.z+=nz*k*(1-q);const c=(p.vx-r.vx)*nx+(p.vz-r.vz)*nz;if(c>0){const i=1.15*c*mp*mr/(mp+mr);p.vx-=nx*i/mp;p.vz-=nz*i/mp;r.vx+=nx*i/mr;r.vz+=nz*i/mr}}
   this.fence(p);
  }
  for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length;j++){const a=D[i],b=D[j],x=b.x-a.x,z=b.z-a.z,l=hyp(x,z)||.01;if(l<.82){const k=Math.max((.82-l)*.5*Math.min(1,dt*16),(.5-l)*.5);a.x-=x/l*k;a.z-=z/l*k;b.x+=x/l*k;b.z+=z/l*k}}
 }
 /* the midline is a hard limit. A man still outside the other lines, getting up from the last raid, walks back in */
 /* the lobby counts only after a touch or a hold */
 open(){return this.touches.length>0||this.phase==='struggle'||!!(this.raider&&this.raider.push)}
 /* a defender over the line is out by himself: he goes, and the raiders get a point for it */
 lineOut(p){p.on=false;p.act=null;p.st='idle';p.vx=p.vz=0;this.outq[p.team].push(p);this.lo.push(p);if(this.duo)this.duo=null;this.on('lineout',{p,raider:this.raider});
  if(p===this.sel){const r=this.raider,q=this.active(p.team).filter(o=>!o.touched).sort((a,b)=>hyp(a.x-r.x,a.z-r.z)-hyp(b.x-r.x,b.z-r.z))[0]||this.active(p.team)[0]||null;this.sel=q;if(q)this.on('switch',{p:q})}}
 fence(p){const s=this.s,rule=!this.o.train&&this.phase==='raid'&&!p.touched,X=(rule&&!this.open()?C.PLAY:C.HW)-.1,Z=C.END-.1;
  if(Math.abs(p.x)<X&&p.z*s<Z)p.inb=true;
  // the man you control is on his own: nothing holds him back. The others know where they are, but a rival who dives at nothing can slide over
  if(rule&&p.inb&&(p===this.sel||p.over)){if(Math.abs(p.x)>X+.24||p.z*s>Z+.24){p.over=false;this.lineOut(p);return}if(p.z*s<C.LINE)p.z=s*C.LINE;return}
  const ox=Math.abs(p.x)-X,oz=p.z*s-Z;if(ox>0)p.x-=Math.sign(p.x)*Math.min(ox,.065);if(oz>0)p.z-=s*Math.min(oz,.065);if(p.z*s<C.LINE)p.z=s*C.LINE}
 /* midline rule: no defender steps over it during a raid, and the raider's team-mates stay on their side */
 bound(){const s=this.s,d=1-this.turn;for(const p of this.P){if(!p.on||p===this.raider)continue;
  if(p.team===d){if(p.z*s<C.LINE){p.z=s*C.LINE;if(p.vz*s<0)p.vz=0}}else if(p.z*s>-C.LINE){p.z=-s*C.LINE;if(p.vz*s>0)p.vz=0}}}
 strike(p,dt,ux,uz,dist){
  const a=p.act,H=HOLD[a.n],r=this.raider;a.t+=dt;
  if(a.ph==='wind'){this.face(p,Math.atan2(ux,uz),dt,14);this.steer(p,ux*.8,uz*.8,dt,8);this.move(p,dt);if(!(r.act&&/jump|frog/.test(as(r.act.n))))this.apart(p,r,.54,1);
   if(a.fake&&a.t>=a.w*.86){p.act=null;p.cd=.35;this.gcd=.12+R()*.25;return}
   if(a.t>=a.w){a.ph='go';a.t=0;const ld=.1;const lx=r.x+r.vx*ld-p.x,lz=r.z+r.vz*ld-p.z,l=hyp(lx,lz)||1;a.dx=lx/l;a.dz=lz/l;p.yaw=Math.atan2(a.dx,a.dz);this.on('strike',{p,n:a.n})}
  }else{
   const stop=C.LINE+(a.b==='ankle'?1.05:.3)*Math.max(0,-a.dz*this.s);p.vx=a.dx*H.spd;p.vz=a.dz*H.spd;if(p.z*this.s<stop&&p.vz*this.s<0)p.vz=0;this.move(p,dt);
   // a strike that has been slipped goes past his side, not through him
   if(a.ev&&a.b!=='ankle'&&!(r.act&&/jump|frog/.test(as(r.act.n))))this.apart(p,r,.5,1);this.fence(p);
   const d=hyp(r.x-p.x,r.z-p.z);
   if(d<H.reach*(.74+p.dfn*.32)*(1+(p.pq||0)*1.7)&&!r.push){const m=r.act&&MOVE[r.act.n];
    if(r.drive>0&&!a.sure)a.ev=1;
    else if(m&&m.iv&&m.iv[a.n]&&!(a.sure&&!m.as)&&r.act.t>=m.i0&&r.act.t<=m.i1+Math.max(0,r.agi-.6)*.22){if(!a.ev){a.ev=1;this.ev++;this.stat[r.team].ok++;this.charge(r.team,20);r.use[2]+=1.2;this.on('evade',{p,raider:r,how:r.act.b,star:!!m.as})}}
    else if(!a.ev){
     if(this.o.train){this.on('trainhit',{n:a.n});a.ev=1}
     else if(a.n==='dash'&&!this.so&&this.rough(p,r,a)){this.foul(p);return}
     else if(a.n==='dash'){p.act=null;p.st='hold';r.act=null;r.push={t:0,dx:a.dx,dz:a.dz,by:p};this.on('dash',{p});return}
     else{this.grab(p,a.n);return}
    }}
   if(a.t>=H.a){const ev=a.ev;p.act=null;p.st='down';p.how=a.b;p.dn=H.rec*(ev?1.35:1)*(1.34-p.agi*.42);p.cd=1.2;p.vx*=.4;p.vz*=.4;p.miss=1;if(a.b==='dash'&&!this.human(p.team)&&!this.o.endless&&Math.abs(p.x)>(this.open()?C.HW:C.PLAY)-.3&&R()<this.L.line)p.over=true;if(!ev)this.on('miss',{p,n:a.n})}
  }
 }
 /* a dash is dangerous when the raider is in the air, or when it comes from behind his back */
 rough(p,r,a){if(this.o.cards===false)return false;const air=r.act&&/jump|frog/.test(as(r.act.n))&&r.act.t>.1&&r.act.t<r.act.d*.85,back=Math.cos(r.yaw-Math.atan2(a.dx,a.dz))>.72;return R()<(air?.65:back?.2:0)}
 foul(p){const n=(p.fouls||0)+1,k=n===1&&R()<.72?'green':n<3&&!p.yel?'yellow':'red';p.fouls=n;p.act=null;if(k==='yellow'){p.yel=1;p.susp=this.raids+3}if(k==='red'){p.red=1;p.susp=1e9}this.cards.push({p:p.name,num:p.num,t:p.team,k});this.card={p,k};this.on('foul',{p,k});this.end(false,'foul',[])}
 /* men back from two raids in the sin bin */
 back(){for(const p of this.P)if(p.susp&&!p.red&&this.raids>=p.susp){p.susp=0;if(!p.on&&!this.outq[p.team].includes(p))this.offBench(p)}}
 spot(k,x,z){const s=this.s;this.spots.push({t:this.turn,k,u:-x*s,d:z*s})}
 idlers(dt){for(const p of this.active(this.turn))if(p!==this.raider){this.walk(p,p.hx,p.hz,dt,2);this.face(p,Math.atan2(this.raider.x-p.x,this.raider.z-p.z),dt,5)}}
 /* ---- struggle ---- */
 mass(p){return 64+p.pow*26} // kg
 grab(p,n){
  const r=this.raider,big=!!HOLD[n].as,H0=HOLD[n],grp=p.act&&p.act.grp,mid=r.act&&r.act.n;n=as(n);
  // caught part way through an advanced touch: on one leg, at full stretch or in the air there is less to fight with
  const off=mid==='tip'?(n==='ankle'?9:5):mid==='frog'?8:mid==='run'?(n==='ankle'?5:-3):0;r.act=null;r.push=null;r.drive=0;r.st='held';p.act=null;p.st='hold';
  p.how=n==='ankle'?'ankle':n==='dash'?'chest':'waist';
  const nx=r.x-p.x,nz=r.z-p.z,l=hyp(nx,nz)||1,back=Math.cos(r.yaw-Math.atan2(-nx,-nz))<0;
  // impact: closing speed along the line of contact, times the pair's reduced mass (kg m/s)
  const mr=this.mass(r),mt=this.mass(p),H=H0,close=H.spd*.85-(r.vx*nx+r.vz*nz)/l,J=mr*mt/(mr+mt)*Math.max(0,close);
  // momentum is shared by the locked pair
  const tx=nx/l*H.spd*.55,tz=nz/l*H.spd*.55;r.vx=(mr*r.vx+mt*tx)/(mr+mt);r.vz=(mr*r.vz+mt*tz)/(mr+mt);
  this.G={v:46+(back?7:0)+(n==='chain'?7:0)+(big?12:0)+(p.pq||0)*220+9-esc(r)*25+(p.dfn*.5+p.pow*.5-.79)*26+cl((J-190)*.05,-7,9)+off,T:[p],t:0,lead:p,ai:0,J};p.ang=Math.atan2(-nx,-nz);
  // a rival raider fights your hold harder on the higher levels, and harder still if he has felt it all match
  if(this.facing()){const S=this.sw,trap=n==='chain'&&S&&(p===S.a||p===S.b)?TRAP[this.o.level]:null,q=trap||SLIP[n],L=this.L;if(trap)this.on('trap',{p});this.G.slip=q[1]*L.slip;this.G.v=Math.max(12,this.G.v-q[0]*L.slip-this.stale(n)*9*L.know)}
  if(!p.touched){p.touched=true;this.touches.push(p);p.byGrab=true}
  for(const o of this.active(p.team))if(o!==p&&o.act){if(o.act.mate===p||grp&&(o.act.grp===grp||o===grp)||o.act.ph==='go'&&hyp(o.x-r.x,o.z-r.z)<1.2)this.join(o,true);else o.act=null}
  this.phase='struggle';this.on('hold',{p,n,raider:r,J,star:big});
 }
 /* four places around the raider, a quarter turn apart, and high and low holds alternate */
 join(o,q){
  const T=this.G.T,r=this.raider;if(T.length>=4)return;const want=Math.atan2(o.x-r.x,o.z-r.z);let best=null,bd=9;
  for(let k=1;k<4;k++){const a=T[0].ang+k*Math.PI/2;if(T.some(t=>Math.abs(wrap(t.ang-a))<.4))continue;const d=Math.abs(wrap(a-want));if(d<bd){bd=d;best=a}}
  o.act=null;o.st='hold';o.ang=best;const low=t=>t.how==='ankle'||t.how==='thigh',nb=T.filter(t=>Math.abs(Math.abs(wrap(t.ang-best))-Math.PI/2)<.3);
  o.how=nb.some(low)?'waist':T.some(t=>t.how==='ankle')?'thigh':T.length>1?'ankle':'thigh';
  this.G.v+=6*this.pal(T[0],o);T.push(o);if(!o.touched){o.touched=true;this.touches.push(o)}if(!q)this.on('join',{p:o,n:T.length})}
 do_struggle(dt){
  const G=this.G,r=this.raider,s=this.s,L=this.L;G.t+=dt;this.rt-=dt;this.clock=Math.max(0,this.clock-dt);this.breath-=dt*3;
  let f=0,M=this.mass(r),res=0;G.T.forEach((p,i)=>{f+=(i?9.5:13)*(.182+p.pow*.58+p.dfn*.63);M+=this.mass(p)*(p.how==='ankle'?.55:.85);res+=48+p.pow*46});
  // everyone else close by leans in: seven on seven, the raider goes nowhere
  const [kf,kd]=PILE[G.T.length];let lean=0;for(const p of this.active(1-this.turn))if(p.st!=='hold'&&p.st!=='down'&&hyp(p.x-r.x,p.z-r.z)<2.3)lean++;G.lean=lean;f+=lean*(G.T.length>1?3.2:1.2);
  if(this.isUserRaid()&&!this.o.two)f*=L.grip||1;if(this.led(1-this.turn))f*=1.05;if(this.turn&&G.T.length>1)f*=1+.1*this.chem;{const P=this.planOn();if(P.push)G.v+=P.push*G.T.length*dt}
  if(G.slip)f/=1+G.slip;G.v+=f*dt;
  const userR=this.human(this.turn),aiR=(this.facing()?L.pull||L.taps:L.taps)*(.85+.3*Math.sin(G.t*3));
  if(!userR)G.v-=(this.o.user?aiR*(1+(G.slip||0)):5)*(2+esc(r)*4.9)*kf*dt;
  if(this.o.user&&this.turn===0&&!this.o.two)G.v+=L.taps*.8*dt;else if(!this.o.user)G.v+=3*dt;
  G.v=cl(G.v,0,100);
  // forces: the raider drives for home, the holders are dead weight and pull their own way
  let Fx=0,Fz=-s*(1-G.v/100)*(180+esc(r)*380)*kd;G.T.forEach((p,i)=>{const w=Math.max(0,Math.sin(G.t*(3.1+i*.7)+i*2))*(80+p.pow*130);Fx+=Math.sin(p.ang)*w;Fz+=Math.cos(p.ang)*w*.6});
  const v=hyp(r.vx,r.vz)||1;r.vx+=(Fx-r.vx/v*Math.min(res,v*M))/M*dt;r.vz+=(Fz-r.vz/v*Math.min(res,v*M))/M*dt;const dr=Math.exp(-2.6*dt);r.vx*=dr;r.vz*=dr;
  r.x=cl(r.x+r.vx*dt,-C.HW+.2,C.HW-.2);r.z+=r.vz*dt;if(r.z*s>C.END-.3)r.z=s*(C.END-.3);
  this.face(r,s>0?Math.PI:0,dt,3);
  this.places(G.T,r);G.T.forEach(p=>{const q=HR(p),tx=r.x+Math.sin(p.an)*q,tz=r.z+Math.cos(p.an)*q,ld=hyp(tx-p.x,tz-p.z)||1,k=Math.min(1-Math.exp(-dt*9),(4.6+hyp(r.vx,r.vz))*dt/ld),ox=p.x,oz=p.z;p.x+=(tx-p.x)*k;p.z+=(tz-p.z)*k; // a man changing his place in the hold steps round, he does not slide
   p.vx=(p.x-ox)/dt*.5+r.vx*.5;p.vz=(p.z-oz)/dt*.5+r.vz*.5;this.face(p,Math.atan2(r.x-p.x,r.z-p.z),dt,14)});
  for(const p of this.active(1-this.turn))if(p.st!=='hold'){
   if(p.st==='down'){p.dn-=dt;if(p.dn<=0)p.st='idle';this.apart(p,r,.95,1);continue}
   const dx=r.x-p.x,dz=r.z-p.z,d=hyp(dx,dz)||1,full=G.T.length>=4,go=!full&&G.t>.2+G.T.length*.6,sp=!go&&d<(full?1.6:1.9)?0:4*(1+.1*p.spd);this.steer(p,dx/d*sp,dz/d*sp,dt,8);this.move(p,dt);this.face(p,Math.atan2(dx,dz),dt);
   if(d<1.15&&!full&&G.t>.35+G.T.length*.6)this.join(p);else if(!go&&d<(full?1.4:1.7)){p.x-=dx/d*dt*1.6;p.z-=dz/d*dt*1.6}else if(d<1.1)this.apart(p,r,1.1,1)}
  const W=this.active(1-this.turn).filter(p=>p.st==='idle');W.forEach(p=>this.room(p,r,dt));this.crowdOut(W,.8);
  this.idlers(dt);
  const d=this.depth(r);
  if(d<=.42&&G.T.length<4){r.use[3]+=2;r.reach=.6;this.end(false,'drag',G.T);return}
  if(G.v>=100||G.t>7||this.breath<=0||this.rt<=0){this.end(true,'tackle',G.T);return}
  if(G.v<=0){ // break free: the holders are thrown off along their own line
   G.T.forEach(p=>{p.st='down';p.how='ankle';p.dn=1.5;p.cd=2;const k=r.pow*60/this.mass(p)*2+1.6;p.vx=Math.sin(p.ang)*k;p.vz=Math.cos(p.ang)*k});
   r.st='idle';r.vz=-s*3.2;this.G=null;r.use[3]+=2;this.duo=null;this.phase='raid';this.gcd=.9;this.ai.mode='home';this.on('escape',{raider:r,n:this.touches.length});}
 }
 places(T,r){const s=this.s,d=r.z*s,b0=s>0?0:Math.PI;// angle 0 points away from the midline
  const L=T.map(p=>{const q=HR(p),lim=Math.acos(cl((C.LINE+.06+(p.how==='ankle'?.35:0)-d)/q,-1,.9));p.lim=lim;return{p,a:wrap(p.ang-b0),lim}}).sort((x,y)=>x.a-y.a);
  L.forEach(o=>o.a=cl(o.a,-o.lim,o.lim));
  for(let k=0;k<4;k++)for(let i=0;i+1<L.length;i++){const g=1.12-(L[i+1].a-L[i].a);if(g>0){L[i].a=cl(L[i].a-g/2,-L[i].lim,L[i].lim);L[i+1].a=cl(L[i+1].a+g/2,-L[i+1].lim,L[i+1].lim)}}
  L.forEach(o=>o.p.an=o.a+b0)}
 apart(a,b,min,only){const x=a.x-b.x||.01,z=a.z-b.z||.01,l=hyp(x,z);if(l>=min)return false;const k=(min-l)*(only?1:.5);a.x+=x/l*k;a.z+=z/l*k;if(!only){b.x-=x/l*k;b.z-=z/l*k}return true}
 /* standing players step aside so the hold can be seen from the camera's side */
 room(p,r,dt){if(this.view==null)return;const x=p.x-r.x,z=p.z-r.z,l=hyp(x,z);if(l>4.6||l<.3)return;const d=wrap(Math.atan2(x,z)-this.view);if(Math.abs(d)<.85){const k=(d<0?-1:1)*dt*2.8;p.x+=z/l*k;p.z-=x/l*k}}
 crowdOut(D,min){for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length;j++)this.apart(D[i],D[j],min)}
 /* ---- results ---- */
 end(out,why,T){
  const t=this.turn,o=1-t,r=this.raider,ev={out,why,raider:r,team:t,pts:0,dpts:0,bonus:this.bonus,touches:[...this.touches],tacklers:[...T],lo:[...this.lo],superRaid:false,superTackle:false,allout:-1,user:this.isUserRaid()};
  if(this.o.train){this.phase='post';this.pt=0;this.last=ev;r.push=null;this.P.forEach(p=>{p.act=null;if(p.st!=='down')p.st='idle'});this.on('trainend',ev);return}
  if(this.o.endless){this.endRun(ev);this.settle(ev,T,ev.out);return}
  const call=this.fixing?null:this.referee(ev);if(call||ev.may)this.snap=this.freeze(ev);if(call){ev.call=call;if(call.kind==='touch'&&call.wrong){if(call.give){this.touches.push(call.p)}else this.touches=this.touches.filter(p=>p!==call.p)}if(call.kind==='bonus'&&call.wrong)this.bonus=!!call.give;ev.bonus=this.bonus;ev.touches=[...this.touches]}
  if(why==='foul'){ev.card=this.card;if(this.card.k!=='green')ev.tech=1}
  const S=this.stat;
  if(!out){
   ev.pts=this.touches.length+(this.bonus?1:0)+this.lo.length;ev.superRaid=ev.pts>=3;if(ev.tech)ev.pts++;
   this.touches.forEach(p=>{p.on=false;this.outq[o].push(p)});this.revive(t,this.touches.length+this.lo.length);
   S[t].touch+=this.touches.length;if(ev.card&&ev.card.k!=='green'){const q=ev.card.p;q.on=false;const i=this.outq[o].indexOf(q);if(i>=0)this.outq[o].splice(i,1)}
   if(!ev.pts&&this.dod&&why!=='foul'){ev.out=out=true;ev.why='dodfail';ev.dpts=1;r.on=false;this.outq[t].push(r);this.revive(o,1)}
  }else{
   ev.pts=(this.bonus?1:0)+this.lo.length;ev.superTackle=!!T.length&&this.nDef<=3;ev.dpts=1+(ev.superTackle?1:0);
   this.revive(t,this.lo.length);r.on=false;this.outq[t].push(r);this.revive(o,1);
   if(T.length){T[0].tackPts+=ev.dpts;T.forEach((p,i)=>{p.tacks++;p.use[i||p.how==='waist'?3:p.how==='chest'?1:p.how==='ankle'?(p.i%2?0:2):0]+=i?.6:1.4});S[o].tackle+=ev.dpts}
  }
  if(ev.pts)S[t].good++;if(out&&T.length)this.spot('tackle',r.x,r.z);if(this.bonus)S[t].bonus++;if(ev.superRaid)S[t].superRaid++;if(ev.superTackle)S[o].superTackle++;
  if(!out&&ev.pts)r.use[1]+=.8;const b4=r.raidPts;r.raidPts+=ev.pts;ev.super10=b4<10&&r.raidPts>=10;ev.high5=T[0]&&T[0].tackPts>=5&&T[0].tackPts-ev.dpts<5;
  // for the team performance page: m = he was on the mat, b = bonus points, d = times out while defending (touched or over the line),
  // s = super raids, x = times out as the raider, t = super tackles
  this.P.forEach(p=>{p.tal.m=1;p.tal.n++});if(this.bonus)r.tal.b++;if(ev.superRaid)r.tal.s++;if(ev.out)r.tal.x++;if(ev.superTackle)T[0].tal.t++;(ev.out?[]:this.touches).concat(this.lo).forEach(p=>{if(p.team===o)p.tal.d++});
  const Q=this.so?this.so.s:this.score;Q[t]+=ev.pts;Q[o]+=ev.dpts;if(this.so&&!this.golden)this.so.log[t].push(ev.pts?ev.pts:-ev.dpts);
  this.empty[t]=ev.pts||ev.dpts?0:this.empty[t]+(why==='foul'?0:1);
  if(!this.so)for(const q of[0,1])if(!this.active(q).length){ev.allout=q;this.score[1-q]+=2;S[1-q].allout++;this.outq[q]=[];this.P.forEach(p=>{if(p.team===q&&!p.on&&!p.susp){if(ev.touches.includes(p)||p===r)p.on=true;else this.offBench(p)}});ev.back=true}
  const dl=this.so?this.lastLead:Math.sign(this.score[0]-this.score[1]);ev.level=!this.so&&dl===0&&this.score[0]>0;ev.lead=dl!==0&&this.lastLead!==0&&dl!==this.lastLead;if(dl)this.lastLead=dl;
  this.log.push({t,pts:ev.pts,dpts:ev.dpts,ao:ev.allout,half:this.half,s:[this.score[0],this.score[1]]});
  this.effort(ev);this.charge(t,ev.pts?12:6);this.charge(o,ev.dpts?38:8);
  this.settle(ev,T,out);
 }
 /* ---- referee and video review. A close call can be wrong, and the side it hurts may ask for the pictures ---- */
 referee(ev){if(!this.o.user||this.o.two||this.o.review===false||this.so||ev.why!=='home')return null;const t=ev.team,o=1-t,own=this.touches.filter(p=>!p.byGrab),lim=[2,3,4,4][this.o.level]??3,L=[];
  const can=q=>this.rv[q]>0&&this.badCalls<lim,miss=this.close&&!this.close.touched&&this.close.on?this.close:null;
  // the longer the match goes without a close call, the likelier the next one is
  const f=this.rq=(this.rq??2)+.9,hit=x=>R()<Math.min(.85,x*f);
  if(own.length&&can(t)&&hit(.045))L.push({t,kind:'touch',p:own[own.length-1],wrong:true,give:false});
  if(miss&&can(o)&&hit(.09))L.push({t:o,kind:'touch',p:miss,wrong:true,give:true});
  if(this.bonus&&!own.length&&can(t)&&hit(.06))L.push({t,kind:'bonus',wrong:true,give:false});
  if(!L.length&&hit(.055)){if(miss)L.push({t,kind:'touch',p:miss,wrong:false,give:false});else{const p=own.find(p=>p.mg<.15);if(p)L.push({t:o,kind:'touch',p,wrong:false,give:true})}}
  const c=L[0];if(c&&this.rv[c.t]>0){if(c.wrong)this.badCalls++;this.rq=0;return c}
  // no close call, but the player can still ask
  if(this.rv[0]>0){if(t===0){if(miss)ev.may={t:0,kind:'touch',p:miss,wrong:false,give:false}}else if(own.length)ev.may={t:0,kind:'touch',p:[...own].sort((a,b)=>(a.mg??9)-(b.mg??9))[0],wrong:false,give:true};else if(this.bonus)ev.may={t:0,kind:'bonus',wrong:false,give:true}}
  return null}
 freeze(ev){const cp=o=>JSON.parse(JSON.stringify(o));return{ev,out:ev.out,why:ev.why,touches:[...this.touches],bonus:this.bonus,score:[...this.score],stat:cp(this.stat),empty:[...this.empty],pw:[...this.pw],outq:this.outq.map(q=>[...q]),lastLead:this.lastLead,log:this.log.length,spots:this.spots.length,P:this.P.map(p=>({p,on:p.on,x:p.x,z:p.z,st:p.st,raidPts:p.raidPts,tackPts:p.tackPts,tacks:p.tacks,tal:{...p.tal},use:[...p.use],fit:p.fit,cf:p.cf,bad:p.bad,miss:p.miss,susp:p.susp})),B:this.bench.map(b=>b.map(p=>p.fit))}}
 /* the player may question any decision that went against him, not only the close ones */
 askReview(){const s=this.snap;if(this.phase!=='post'||!s||s.ev.call||!s.ev.may||this.rv[0]<1)return null;s.ev.call=s.ev.may;return s.ev}
 /* the review is over: true if the decision was changed. A right review is kept for later */
 review(){const s=this.snap,c=s&&s.ev.call;if(!c)return null;this.snap=null;if(!c.wrong){this.rv[c.t]--;return false}
  this.score=s.score;this.stat=s.stat;this.empty=s.empty;this.pw=s.pw;this.outq=s.outq;this.lastLead=s.lastLead;this.log.length=s.log;this.spots.length=s.spots;s.P.forEach(o=>{const p=o.p;for(const k in o)if(k!=='p')p[k]=o[k]});this.bench.forEach((b,t)=>b.forEach((p,i)=>p.fit=s.B[t][i]));
  this.touches=s.touches;this.bonus=s.bonus;this.fixing=true;this.end(s.out,s.why,s.ev.tacklers);this.fixing=false;return true}
 settle(ev,T,out){
  const r=ev.raider;this.last=ev;this.phase='post';this.pt=0;this.G2=T;r.act=null;r.push=null;r.drive=0;
  this.P.forEach(p=>{p.act=null;if(p.st!=='down'&&p.st!=='hold')p.st='idle'});
  if(out&&T.length){r.st='tackled';T.forEach(p=>p.st='pin')}else{r.st=ev.out?'sad':ev.pts?'win':'idle';T.forEach(p=>{p.st='down';p.dn=1.5})}
  this.on(this.fixing?'fixed':'end',ev);
 }
 /* the bench is beside the mat, along each team's own half */
 seat(p){return{x:SEAT.x,z:this.side(p.team)*(SEAT.z+p.i*SEAT.gap)}}
 offBench(p,k=0){p.on=true;p.vx=p.vz=0;p.bk=.3+k*.35;if(!p.seen){const q=this.seat(p);p.x=q.x+.45;p.z=q.z;p.yaw=Math.PI/2}}
 revive(t,n){let k=0;while(n-->0&&this.outq[t].length)this.offBench(this.outq[t].shift(),k++)}
 /* he gets up, steps over his own side line and waits there for the next raid */
 comeIn(p,dt){if(p.bk>0){p.bk-=dt;if(p.bk<=0)p.bk=-1;this.steer(p,0,0,dt,8);return}const s=this.side(p.team);this.walk(p,-4.15+(p.i%3)*.5,s*cl(SEAT.z+.3+p.i*.48,2.7,5.6),dt,3.5);this.face(p,hyp(p.vx,p.vz)>.5?Math.atan2(p.vx,p.vz):Math.atan2(this.raider.x-p.x,this.raider.z-p.z),dt,9)}
 /* a tap moves things along: straight to the next raid, or start a rival's raid */
 skip(){if(this.phase==='post'&&this.pt>.7&&!this.wait){this.next();return true}if(this.phase==='pre'&&this.pt>.9&&!this.human(this.turn)&&!this.go){this.go=true;return true}return false}
 do_post(dt){
  const ev=this.last;
  for(const p of this.P){
   if(p.away)continue;if(p.bk&&p.on){this.comeIn(p,dt);continue}
   if(p.st==='down'){p.dn-=dt;if(p.dn<=0)p.st=p.touched?'sad':'idle';this.steer(p,0,0,dt,8);this.move(p,dt);continue}
   if(p===ev.raider){if(p.st==='win'||(!ev.out)){this.steer(p,0,-this.s*(this.pt<.75?2.2:0),dt,6);this.move(p,dt)}else this.steer(p,0,0,dt,9);continue}
   this.steer(p,0,0,dt,7);this.move(p,dt);
   if(p.st==='pin'&&this.pt>1.75+(p.i%3)*.16){p.st='win';p.up=1.25}if(p.up>0)p.up-=dt;
   if(p.st==='idle'&&this.pt>.35&&ev.dpts&&p.team!==ev.team)p.st='win';
   if(p.st==='idle'&&this.pt>.35&&(ev.pts>1&&p.team===ev.team||ev.allout>=0&&p.team!==ev.allout))p.st='win';
  }
  const U=this.P.filter(p=>p.on&&!(p.bk>0)&&!(p.up>.25)&&p.st!=='pin'&&p.st!=='tackled'&&p.st!=='down');if(ev.out)U.forEach(p=>this.room(p,ev.raider,dt));for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++){const a=U[i],b=U[j],x=b.x-a.x||.01,z=b.z-a.z||.01,l=hyp(x,z);if(l<1.05){const k=(1.05-l)*Math.min(.5,dt*3);a.x-=x/l*k;a.z-=z/l*k;b.x+=x/l*k;b.z+=z/l*k}}
  if(ev.out&&ev.raider.st==='tackled')for(const p of U){const x=p.x-ev.raider.x,z=p.z-ev.raider.z,l=hyp(x,z)||.1;if(l<1.95){const k=(1.95-l)*Math.min(1,dt*2.6);p.x+=x/l*k;p.z+=z/l*k}}
  if(this.pt>(this.o.train?1.1:this.o.endless&&!ev.out?1.9:ev.out&&ev.tacklers.length?3.7:ev.may?3.4:2.7)&&!this.wait)this.next();
 }
 next(){
  if(this.o.train){this.turn=this.o.firstRaid||0;this.P.forEach(p=>{p.on=p.team===0?p.i===0||!this.o.solo:p.i<(this.o.nd||7)});this.toPre();return}
  if(this.o.endless){if(this.lives<=0){this.phase='full';this.pt=0;this.on('full',{win:0,endless:true});return}if(this.last.pts){this.wave++;this.on('wave',{n:this.wave})}this.turn=0;this.scale();this.toPre();return}
  this.turn=1-this.turn;
  if(this.golden){this.golden++;if(this.golden%2===1&&this.so.s[0]!==this.so.s[1]||this.golden>13){this.finish();return}}
  else if(this.so){this.so.n++;if(this.so.n>=10){if(this.so.s[0]!==this.so.s[1]){this.finish();return}this.golden=1;this.on('golden',{})}}
  else if(this.clock<=0){
   if(this.half===1){this.hs.push([...this.score]);this.half=2;this.rest(.4);this.P.forEach(tire);this.to=[1,1];this.rv=[1,1];this.clock=this.o.half;this.turn=1-this.first;this.phase='half';this.pt=0;this.empty=[0,0];this.on('half',{});return}
   if(this.score[0]===this.score[1]){this.so={n:0,s:[0,0],used:[[],[]],log:[[],[]]};this.turn=this.first;this.on('shootout',{});this.toPre();return}
   this.finish();return
  }
  this.toPre();
 }
 resume(){if(this.phase==='half'){this.toPre();this.on('second',{})}}
 finish(){
  this.phase='full';this.pt=0;const w=Math.sign(this.score[0]-this.score[1])||(this.so?Math.sign(this.so.s[0]-this.so.s[1]):0)||(R()<.5?1:-1);this.won=w;
  this.P.forEach(p=>{p.on=true;p.st=w===0?'idle':(w>0)===(p.team===0)?'win':'sad'});
  const mvp=[...this.P].sort((a,b)=>b.raidPts+b.tackPts*1.4-a.raidPts-a.tackPts*1.4)[0];
  // winners gather round the middle of their half, the others line up
  const a=w<0?1:0;let k=0;this.P.forEach(p=>{const s=this.side(p.team);if(w!==0&&p.team===a){if(p===mvp){p.hx=0;p.hz=s*3.2}else{const o=k++-(mvp.team===a?2.5:3);p.hx=o*.84;p.hz=s*(1.75+o*o*.1)}}else{p.hx=(p.i-3)*1;p.hz=s*3.8}});
  this.on('full',{win:w,mvp});
 }
 do_full(dt){if(this.o.endless)return;for(const p of this.P)if(p.on){this.walk(p,p.hx||0,p.hz||0,dt,2.6);if(hyp(p.vx,p.vz)<.3)this.face(p,this.o.view!=null?this.o.view:0,dt,4)}this.crowdOut(this.P,.85)}
 /* ---- AI raider ---- */
 /* a planned advanced touch, tried when the gap is right for it */
 tech(r,A,u,ed,lv,mx,mz){const n=A.tq,k=.87+r.skl*.15,v=hyp(r.vx,r.vz);if(u.touched)return false;
  if(n==='run'?ed>1.3||v<3.05:n==='tip'?ed>2.08*k||ed<1.72*k-.05:ed>1.55||ed<.8||!this.low(u))return false;
  r.c={mx,mz,sprint:n==='run'};if(!this.raidMove(r,n))return false;A.tq=null;A.mode='back';A.till=A.t+.55+R()*.5;A.next=lv.lunge[0]+R()*(lv.lunge[1]-lv.lunge[0]);return true}
 raidAI(r,dt){
  const A=this.ai,L=this.L,s=this.s,d=this.depth(r);A.t+=dt;A.next-=dt;
  const D=this.active(1-r.team),e=this.near(r),ed=e?hyp(e.x-r.x,e.z-r.z):9;
  const lv=this.o.user?L:LEVEL[1];
  if(!r.act&&!r.push)for(const p of D){const a=p.act;if(!a||a.ph!=='wind')continue;const k=a;if(A.seen[p.id]===k)continue;
   if(a.t<(this.o.user?.09:.12))continue;A.seen[p.id]=k;if(hyp(p.x-r.x,p.z-r.z)>2.9)continue;
   const hb=this.facing()&&p===this.sel?this.stale(as(a.n))*lv.know:0;
   if(R()<Math.max(lv.react*(this.o.user?.82+r.agi*.22:1),hb)){if(MOVE[r.star]&&MOVE[r.star].iv&&this.canStar(r)&&R()<.6){A.dly={n:'star',t:.04};continue}const good=HOLD[a.n].beat,all=['jump','dubki','dodge'];const n=R()<Math.max(lv.right,hb)?good:all[Math.floor(R()*3)];
    A.dly={n,t:Math.max(.02,a.w-a.t-.05+R()*.05)}}}
  let mx=0,mz=0,sp=false;const valid=this.baulk||this.touches.length;
  if(this.touches.length!==A.tc){A.tc=this.touches.length;A.more=this.o.user&&A.tc>0&&R()<(L.more||0)/A.tc;if(A.more){A.mode='probe';A.next=.25+R()*.4}}
  const stay=A.more&&this.rt>8&&this.breath>40&&A.mode!=='home'&&D.length>A.tc&&!D.some(p=>p.act&&hyp(p.x-r.x,p.z-r.z)<2.4);if(!stay)A.more=false;
  const home=this.touches.length>0&&!stay||A.mode==='home'||((this.rt<6||this.breath<16||A.t>17+A.ph)&&valid&&!this.dod);
  if(r.star==='drive'&&home&&d>2&&this.canStar(r)&&ed<1.9)this.useStar(r);
  if(home){mz=-s;const side=e&&this.depth(e)<d+.3?Math.sign(r.x-e.x)||1:0;mx=side*.6;sp=true;if(!r.act&&this.breath>20&&R()<(lv.tech||0)*dt*3){const q=D.find(p=>!p.touched&&p.st==='idle'&&!p.act&&hyp(p.x-r.x,p.z-r.z)<1.25);if(q){r.c={mx,mz,sprint:true};if(this.pick(r,'hand')==='run')this.raidMove(r,'run')}}}
  else if(A.mode==='back'){mz=-s*.9;mx=Math.sin(A.t*2+A.ph)*.6;if(A.t>A.till)A.mode='probe'}
  else if(A.mode==='go'&&e){const u=A.more&&D.filter(p=>!p.touched).sort((a,b)=>hyp(a.x-r.x,a.z-r.z)-hyp(b.x-r.x,b.z-r.z))[0]||e,ed=hyp(u.x-r.x,u.z-r.z),tx=u.x-r.x,tz=u.z-r.z,l=ed||1;mx=tx/l;mz=tz/l;sp=ed>1.9&&this.breath>35;if(A.tq==='run'&&!r.act){const q=Math.sign(r.x)||1;mx+=-tz/l*.42*q;mz+=tx/l*.42*q;sp=true}
   if(ed<2&&!r.act&&(r.star==='sting'||r.star==='pounce')&&this.canStar(r)){r.c={mx,mz};if(this.useStar(r)){A.mode='back';A.till=A.t+.9;A.next=lv.lunge[1]}}
   else if(!r.act&&A.tq&&ed<2.2&&this.tech(r,A,u,ed,lv,mx,mz)){}
   else if(ed<1.42&&!r.act){r.c={mx,mz};if(this.raidMove(r,R()<.62?'hand':'kick')){A.mode='back';A.till=A.t+.55+R()*.5;A.next=lv.lunge[0]+R()*(lv.lunge[1]-lv.lunge[0])}}
   if(A.t>A.till){A.mode='back';A.till=A.t+.5}}
  else{
   const wantD=A.bonusTry&&A.t>3.5&&!this.bonus?5.05:(A.t>4||this.baulk?3.7+Math.sin(A.t*.9+A.ph)*.6:2.7);
   const wx=A.bonusTry&&A.t>3.5?Math.sign(Math.sin(A.ph))*2.2:Math.sin(A.t*.95+A.ph)*2.7;
   if(this.bonus)A.bonusTry=false;
   mx=cl((wx-r.x)*1.2,-1,1);mz=cl((wantD-d)*1.4,-1,1)*s;
   if(A.next<=0&&A.t>1.6){A.mode='go';A.till=A.t+1.3;A.tq=R()<(lv.tech||0)&&this.breath>26?['run','tip','frog'][R()*3|0]:null}
   if(this.bonus&&!this.dod&&R()<dt*.5)A.mode='home';
  }
  if(A.dly){A.dly.t-=dt;if(A.dly.t<=0){r.c={mx:A.dly.n==='dodge'?(Math.abs(r.x)>(this.open()?C.HW:C.PLAY)-1.5&&R()>lv.line*.8?-Math.sign(r.x):R()<.5?-1:1):mx,mz:A.dly.n==='dodge'?0:home?-s:mz};A.dly.n==='star'?this.useStar(r):this.raidMove(r,A.dly.n);A.dly=null}}
  if(!valid&&d<.9&&mz*s<0){mz=0;if(d<.5)mz=s*.4}
  {const X=(this.open()?C.HW:C.PLAY)-.35,f=r.x+r.vx*.2,q=Math.sign(f);if(Math.abs(f)>X&&mx*q>0)mx=-.35*q;if((r.z+r.vz*.2)*s>C.END-.4&&mz*s>0)mz=0}
  return{mx,mz,sprint:sp};
 }
}
root.KE={PLAN,TRAP,SPOT,KIND,PW,OWN,placeR,arrange,PLAIN,esc,grade,show,craft,four,raidR,defR,TOP,SEAT,Match,C,MOVE,HOLD,LEVEL,STAR,as,wrap};
})(typeof window!=='undefined'?window:globalThis);
