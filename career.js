/* Everything that carries over between matches: clubs, line-ups, seasons, coins and player growth,
   signed stars, daily gifts and missions, manager level, trophies, and the endless raid record. Rules only */
(function(){
const NR=11,NP=12,cl=(v,a,b)=>v<a?a:v>b?b:v,R=Math.random;
const fresh=()=>({v:1,coins:0,fund:0,team:null,clubs:{},seas:{},season:null,no:0,titles:0,best:0,wave:0,runs:0,streak:0,last:'',longest:0,stars:[],sg:{},xp:0,gift:{n:0,k:''},mis:null,tro:{},mat:0,played:0});
/* growth: a player trains by himself once he has the points and the training fund has the coins. STEP is one rise, 2 on the 99 scale */
const STEP=.0345,NEED=l=>Math.min(70,10+l*4),COST=l=>Math.min(160,40+l*8),KEY=['skl','spd','agi','pow'],NM=['Skill','Speed','Agility','Strength'];
const PRI={raider:[1,.6,.8,.3],allround:[.7,.4,.5,.6],corner:[.8,.2,.6,.6],cover:[.6,.3,.3,1]};
const rec=()=>({l:[0,0,0,0],x:0,u:[0,0,0,0]}),XI=[0,1,2,3,4,5,6],ALL=[...Array(NP).keys()],blank=()=>({g:ALL.map(rec),xi:[...XI],sign:{}});
const okXi=a=>Array.isArray(a)&&a.length===7&&new Set(a).size===7&&a.every(i=>ALL.includes(i));
/* daily missions: one easy, one middling and one hard every day. [event, how many, text] */
const MIS=[[['touch',8,'Tag 8 defenders'],['tackle',3,'Win 3 tackle points'],['jump',2,'Jump over 2 ankle holds'],['dubki',2,'Duck under 2 holds'],['match',1,'Finish a match'],['kick',3,'Tag 3 defenders with a kick']],
 [['bonus',3,'Take 3 bonus points'],['star',3,'Use a star move 3 times'],['wave',6,'Reach wave 6 in Endless raid'],['win',1,'Win a match on Medium or harder'],['tackle',7,'Win 7 tackle points'],['dodge',2,'Sidestep 2 dashes'],['timeout',1,'Take a timeout and finish the match']],
 [['super',2,'Score 2 super raids'],['allout',2,'Wipe out the other team twice'],['season',2,'Win 2 season matches'],['win',3,'Win 3 matches on Medium or harder'],['wave',9,'Reach wave 9 in Endless raid'],['touch',30,'Tag 30 defenders'],['sub',2,'Win a match after making 2 substitutions']]];
const PAY=[60,90,150],FULL=150,GIFT=[50,75,100,125,150,200,400];
const TITLE=['Village trainer','Street captain','Town coach','District coach','Zone coach','State coach','State champion','National coach','National champion','Asian coach','World coach','Kabaddi legend'],LNEED=n=>100+(n-1)*60;
/* mats to play on, each opened at a manager level */
const MATS=[['Classic teal',1],['Night blue',2],['Clay court',4],['Royal purple',6],['Golden final',9]];
const TRO=[['win','First win','Win a match',50],['super','Super raider','Score 3 or more in one raid',50],['allout','Clean sweep','Wipe out the other team',75],['high5','Rock solid','5 tackle points by one player in a match',100],['super10','Perfect ten','10 raid points by one player in a match',100],['hard','Hard to beat','Win a match on Hard',200],['extreme','Fearless','Win a match on Extreme hard',400],['cup','Cup winner','Win the Khel Cup',200],['season','Champions','Win a season',400],['wave10','Last man running','Reach wave 10 in Endless raid',150],['sign','Big signing','Sign a star player',100],['streak7','Every day','Keep a 7 day streak',300],['topr','Golden sleeves','Finish a season with the best raider',300],['topt','Blue wall','Finish a season with the best defender',300]];
/* the coach sets one goal for every season match: [what is counted, how many, text, coins]. 'end' goals are settled at full time */
const GOAL=[['super',1,'Make a super raid, 3 points or more',90],['bonus',4,'Take 4 bonus points',80],['tackle',6,'Win 6 tackle points',90],['allout',1,'Wipe out the other team once',100],['by',8,'Win by 8 points or more',110,1],['half',1,'Lead at half time',70],['subs',2,'Win after bringing on 2 bench players',90,1],['raider',8,'One raider scores 8 points',90],['def',4,'One player wins 4 tackle points',100],['keep',1,'Do not get wiped out',80,1],['touch',12,'Tag 12 defenders',80]];
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const num=d=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),back=(d,n)=>{const y=new Date(d);y.setDate(y.getDate()-n);return key(y)};
const K=window.CAREER={d:fresh(),now:()=>new Date(),COST,NEED,NM,TRO,MATS,GIFT,PAY,FULL,lvl:1,MUL:[1,1.25,1.6,2.1],
 parse(x){try{const s=JSON.parse(x);return s&&typeof s==='object'&&s.v===1?s:null}catch(e){return null}},
 /* every part is checked on its own, so one damaged part never takes the rest with it. fix tells the player what was repaired */
 load(raw=SAVE.get('career')){let s=K.parse(raw);const good=!!s,b=K.parse(SAVE.get('career.bak'));K.fix='';if(!s&&raw&&raw!=='null'){s=b;K.fix=b?'copy':'lost'}
  K.d=Object.assign(fresh(),s||{});const d=K.d,int=(v,a,z,o)=>Number.isInteger(v)&&v>=a&&v<=z?v:o;
  for(const k of['coins','fund','no','titles','best','wave','runs','streak','longest','xp','mat','played'])d[k]=Number.isFinite(d[k])?Math.max(0,d[k]):0;d.mat=int(d.mat,0,MATS.length-1,0);d.team=int(d.team,0,11,null);if(typeof d.last!=='string')d.last='';
  for(const k of['clubs','seas','sg','tro'])if(!d[k]||typeof d[k]!=='object'||Array.isArray(d[k]))d[k]={};if(!Array.isArray(d.stars))d.stars=[];if(!d.gift||typeof d.gift!=='object'||!Number.isFinite(d.gift.n))d.gift={n:0,k:''};d.stars=d.stars.filter(i=>Number.isInteger(i)&&MARKET[i]);if(d.mis&&(typeof d.mis!=='object'||!Array.isArray(d.mis.n)||!Array.isArray(d.mis.done)))d.mis=null;if(d.wk&&(typeof d.wk!=='object'||!Array.isArray(d.wk.e)))delete d.wk;for(const i in d.clubs)if(!TEAMS[i])delete d.clubs[i];for(const k in d.sg)if(!K.okRec(d.sg[k]))d.sg[k]=rec();
  // older saves: shop upgrades (speed, breath, grip) become growth of the club they were bought for
  const o=d.lv;delete d.lv;delete d.day;if(Array.isArray(o)&&o.length===7&&o.some(l=>l.some(x=>x>0))){const c=K.club(d.team??0);o.forEach((l,i)=>[1,2,3].forEach(k=>c.g[i].l[k]=Math.max(c.g[i].l[k],l[k-1]|0)))}
  for(const i in d.clubs){const c=d.clubs[i],b=blank();if(c&&Array.isArray(c.lv)&&Array.isArray(c.xp)&&c.lv.length===7){c.lv.forEach((l,j)=>b.g[j]={l:l.map(x=>x|0),x:c.xp[j]||0,u:c.use&&c.use[j]||[0,0,0,0]});d.clubs[i]=b}
   else if(!c||!Array.isArray(c.g)||c.g.length!==NP||c.g.some(r=>!r||!Array.isArray(r.l)||r.l.length!==4))d.clubs[i]=b;else{if(!okXi(c.xi))c.xi=[...XI];if(!c.sign||typeof c.sign!=='object'||Array.isArray(c.sign))c.sign={};for(const k in c.sign)if(!ALL.includes(+k)||!MARKET[c.sign[k]])delete c.sign[k];c.g=c.g.map(r=>K.okRec(r)?r:rec());c.ch=K.num2(c.ch);c.cf=K.num2(c.cf);if(c.pos&&!K.okPos(c.pos,c.xi))delete c.pos;if(c.con&&(typeof c.con!=='object'||Object.entries(c.con).some(([k,x])=>!ALL.includes(+k)||!x||!x.p||typeof x.p.name!=='string'||!PRI[x.p.role]||['skl','dfn','spd','agi','pow'].some(a=>!Number.isFinite(x.p[a])))))c.con={};if(!Number.isInteger(c.no))c.no=0;c.tir=K.nums(c.tir,0,100);c.inj=K.nums(c.inj,1,3);if(c.all&&!K.okAll(c.all))delete c.all}}
  if(d.no&&d.team!=null&&!K.club(d.team).no)K.club(d.team).no=d.no;d.no=0;
  if(d.season&&!K.okSea(d.season)){const z=b&&b.season;d.season=null;if(z&&b.team===d.team&&K.okSea(z)){d.season=z;K.fix=K.fix||'season copy'}else K.fix=K.fix||'season'}
  for(const i in d.seas)if(+i===d.team||!TEAMS[i]||!K.okSea(d.seas[i],+i))delete d.seas[i];
  if(d.live&&(!d.season||typeof d.live!=='object'||typeof d.live.k!=='string'))delete d.live;
  if(good&&!K.fix)SAVE.set('career.bak',raw);else if(K.fix)K.save();K.cut();return K},
 nums(o,a,b){const r={};o=K.num2(o);for(const k in o)if(Number.isFinite(o[k])&&o[k]>=a&&o[k]<=b)r[k]=o[k];return r},
 okRec(r){return !!r&&[r.l,r.u].every(a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite))&&Number.isFinite(r.x)},
 /* a season is sound when its shape is right and the game can really read its table and its next match */
 okSea(s,team=K.d.team){const id=v=>Number.isInteger(v)&&v>=0&&v<12,pr=m=>Array.isArray(m)&&id(m[0])&&id(m[1])&&m[0]!==m[1];
  if(!s||typeof s!=='object'||!id(team)||!Number.isInteger(s.round)||s.round<0||!Number.isInteger(s.n)||!Array.isArray(s.fix)||s.fix.length<NR||s.round>s.fix.length||!s.fix.every(r=>Array.isArray(r)&&r.length===6&&r.every(pr))||!Array.isArray(s.tab)||s.tab.length!==12||!s.tab.every(r=>Array.isArray(r)&&r.length===6&&r.every(Number.isFinite)))return false;
  if(!Array.isArray(s.res)||!s.res.every(r=>pr(r)&&Number.isFinite(r[2])&&Number.isFinite(r[3]))||!Array.isArray(s.form)||s.round===s.fix.length&&!s.po)return false;
  if(s.v===2&&(!s.pl||!s.pl.r||!s.pl.t||Object.values(s.pl.r).concat(Object.values(s.pl.t)).some(v=>!Number.isFinite(v))||Object.keys(s.pl.r).concat(Object.keys(s.pl.t)).some(k=>!/^([0-9]|1[01]):([0-9]|1[01])$/.test(k))))return false;
  if(s.up&&(typeof s.up!=='object'||Object.values(s.up).some(v=>!Number.isFinite(v)))||s.over&&(typeof s.over!=='object'||!id(s.over.champ)||!Number.isFinite(s.over.coins)||typeof s.over.reached!=='string'))return false;
  if(s.auc&&(typeof s.auc!=='object'||!Array.isArray(s.auc.lots)))return false;
  if(s.po&&(s.v===2?!Array.isArray(s.seed)||s.seed.length!==8||!s.seed.every(id)||!s.po.r||Object.values(s.po.r).some(r=>!pr(r)||!Number.isFinite(r[2])||!Number.isFinite(r[3])):!Array.isArray(s.po.sf)||!s.po.sf.every(pr)||s.po.stage==='final'&&!pr(s.po.final)))return false;
  const was=[K.d.season,K.d.team];try{K.d.season=JSON.parse(JSON.stringify(s));K.d.team=team;K.table();K.leaders('r');K.leaders('t');const x=K.next();return !!s.over||!!x&&id(x.opp)}catch(e){return false}finally{[K.d.season,K.d.team]=was}},
 /* ---- a season match that has begun has to be finished: leaving it is a loss ---- */
 mkey(){const s=K.d.season,x=K.next();return x?s.n+':'+(!s.po?s.round:s.v===2?K.tie().k:s.po.stage):null},
 begin(){const k=K.mkey(),l=K.d.live;K.d.live={k,on:0,cut:l&&l.k===k?l.cut|0:0,s:[0,0]};if(K.d.season)delete K.d.season.note;K.save()},
 under(s){const l=K.d.live;if(l){l.on=1;if(s)l.s=[s[0],s[1]];K.save()}},
 /* lost by at least seven, no match coins */
 forfeit(s=[0,0],why='left'){if(!K.next()){delete K.d.live;return null}const q=[s[0]|0,Math.max(s[1]|0,(s[0]|0)+7)];let o;K.ff=true;try{o=K.record(q,-1,null)}finally{K.ff=false}delete K.d.live;K.d.season.note={w:why,s:q};K.save();return o},
 /* the page was closed or the phone died in the middle. Once is bad luck and the match is played again; the second time it is lost */
 cut(){const l=K.d.live;if(!l)return;if(l.k!==K.mkey()){delete K.d.live;K.save();return}if(!l.on)return;l.on=0;l.cut=(l.cut|0)+1;if(l.cut>1)K.forfeit(l.s,'cut2');else{K.d.season.note={w:'cut',s:l.s};K.save()}},
 save(){return SAVE.set('career',JSON.stringify(K.d))},
 /* half of what you win goes into the training fund, the rest is yours to spend */
 earn(n){n=Math.max(0,Math.round(n));K.d.coins+=n;K.d.fund=Math.min(K.d.coins,(K.d.fund||0)+n/2);K.save();return n},
 pay(n){if(K.d.coins<n)return false;K.d.coins-=n;K.d.fund=Math.min(K.d.fund,K.d.coins);K.save();return true},
 /* ---- clubs. Every club keeps its own growth, line-up and season ---- */
 club(id){return K.d.clubs[id]||(K.d.clubs[id]=blank())},
 pick(id){const d=K.d;if(d.team===id)return;if(d.team!=null&&d.season)d.seas[d.team]=d.season;d.team=id;d.season=d.seas[id]||null;delete d.seas[id];K.save()},
 seasonOf(id){return K.d.team===id?K.d.season:K.d.seas[id]||null},
 /* the growth record of whoever wears shirt i: a signed star brings his own */
 rec(id,i){const c=K.d.clubs[id];if(!c)return null;const s=c.sign[i];return s!=null&&K.d.sg[s]?K.d.sg[s]:c.con&&c.con[i]?c.con[i].g:c.g[i]},
 lev(id,i){const r=K.rec(id,i);return r?r.l.reduce((a,b)=>a+b,0):0},
 raw(p,k){return k?p[KEY[k]]:KE.craft(p)},
 /* a club's twelve players with signings and growth added */
 squad(T){const c=K.d.clubs[T.id];if(!c)return T;const up=(v,l)=>Math.min(Math.max(v,KE.TOP),v+l*STEP),used=new Set(T.squad.filter((p,i)=>c.sign[i]==null).map(p=>p.num));
  return{...T,squad:T.squad.map((q,i)=>{let p=q;const s=c.sign[i];if(s!=null&&MARKET[s]&&K.d.stars.includes(s)){const m=MARKET[s];let n=m.num;while(used.has(n))n=(n+1)%100;used.add(n);p={...m,i,num:n,sid:s}}else if(c.con&&c.con[i]){const m=c.con[i].p;let n=m.num;while(T.squad.some((o,j)=>j!==i&&o.num===n)||used.has(n)&&n!==q.num)n=(n+1)%100;used.add(n);p={...m,i,num:n,con:true}}const l=(K.rec(T.id,i)||c.g[i]).l;return{...p,skl:up(p.skl,l[0]),dfn:up(p.dfn,l[0]),spd:up(p.spd,l[1]),agi:up(p.agi,l[2]),pow:up(p.pow,l[3])}})}},
 xi(id){const c=K.d.clubs[id];return c?c.xi:XI},
 /* who stands where in defence, left to right: your own order, or the coach's until you change something */
 okPos(p,x){return Array.isArray(p)&&p.length===7&&new Set(p).size===7&&p.every(i=>x.includes(i))},
 ownPos(id){const c=K.d.clubs[id];return !!(c&&K.okPos(c.pos,c.xi))},
 pos(T){const x=K.xi(T.id),S=K.squad(T).squad;return K.ownPos(T.id)?[...K.d.clubs[T.id].pos]:KE.arrange(x.map(i=>S[i])).map(p=>p.i)},
 seat(T,a,b){const p=K.pos(T),i=p.indexOf(a),j=p.indexOf(b);if(i<0||j<0)return;p[i]=b;p[j]=a;K.club(T.id).pos=p;K.save()},
 autoPos(id){delete K.club(id).pos;K.save()},
 /* the captain: whoever you choose, else the club's star */
 cap(T){const c=K.d.clubs[T.id];return c&&c.cap!=null&&c.cap<NP?c.cap:T.star?T.star.i:0},
 setCap(id,i){K.club(id).cap=i;K.save()},
 swap(id,a,b){if(K.xi(id).includes(a)!==K.xi(id).includes(b)&&(K.hurt(id,a)||K.hurt(id,b)))return false;const x=K.club(id).xi,i=x.indexOf(a),j=x.indexOf(b),q=K.ownPos(id)?K.club(id).pos:null;if(q&&i<0!==j<0){const o=i<0?b:a,n=i<0?a:b;q[q.indexOf(o)]=n}if(i<0===j<0){if(i>=0){x[i]=b;x[j]=a}}else if(i>=0)x[i]=b;else x[j]=a;K.save()},
 /* the strongest seven: two raiders at least, then whoever is best at his job */
 best(T){const S=K.squad(T).squad,f=p=>1-Math.max(0,K.wear(T.id,p.i)-30)*.0016,v=p=>f(p)*Math.max(KE.raidR(p)*(p.role==='raider'||p.role==='allround'?1:.9),KE.defR(p)*(p.role==='raider'?.9:1)),so=S.filter(p=>!K.hurt(T.id,p.i)).sort((a,b)=>v(b)-v(a)),ra=so.filter(p=>p.role==='raider').sort((a,b)=>KE.raidR(b)*f(b)-KE.raidR(a)*f(a)).slice(0,2),out=[...ra];for(const p of so)if(out.length<7&&!out.includes(p))out.push(p);K.club(T.id).xi=out.map(p=>p.i).sort((a,b)=>a-b);delete K.club(T.id).pos;K.save()},
 field(T,xi=XI){return{...T,squad:xi.map(i=>T.squad[i]),bench:ALL.filter(i=>!xi.includes(i)).map(i=>T.squad[i])}},
 mine(T,sea){K.heal(T);const F=K.field(K.squad(T),K.xi(T.id)),W=K.ownPos(T.id)?K.pos(T):null,me=p=>({...p,...(W&&W.includes(p.i)?{slot:W.indexOf(p.i)}:{}),pid:K.pid(T.id,p.i),cf:K.mood(T.id,p.i),...(sea?{fit0:K.fit(T.id,p.i)}:{})}),ok=p=>!K.hurt(T.id,p.i);return{...F,squad:F.squad.map(me),bench:F.bench.filter(ok).map(me),out:F.bench.filter(p=>!ok(p)).map(me),cap:K.cap(T),...K.sleeves(T.id),pairs:K.pairs(T.id)}},
 /* ---- tiredness and injuries, only from season matches. tir: 0 fresh to 100 worn out. inj: season matches he still misses. Both belong to the man */
 wear(id,i){const c=K.d.clubs[id];return c&&c.tir?c.tir[K.pid(id,i)]||0:0},
 hurt(id,i){const c=K.d.clubs[id];return c&&c.inj?c.inj[K.pid(id,i)]||0:0},
 /* the energy he starts a season match with, and can come back to at most */
 fit(id,i){return 1-Math.max(0,K.wear(id,i)-30)*.0064},
 /* an injured man never stands in the seven: the best fit man of his kind takes his place */
 heal(T){const id=T.id,c=K.d.clubs[id];if(!c||!c.inj)return[];const out=[];for(const i of[...c.xi]){if(!K.hurt(id,i))continue;const S=K.squad(T).squad,L=S.filter(p=>!c.xi.includes(p.i)&&!K.hurt(id,p.i));if(!L.length)break;const r=S[i].role,w=p=>(r==='raider'?KE.raidR(p):Math.max(KE.defR(p),r==='allround'?KE.raidR(p):0))+(p.role===r?.06:0)-K.wear(id,p.i)*.001,n=L.sort((a,b)=>w(b)-w(a))[0];c.xi[c.xi.indexOf(i)]=n.i;if(c.pos&&c.pos.includes(i))c.pos[c.pos.indexOf(i)]=n.i;out.push([i,n.i])}return out},
 /* after a season match. men: who played and for how many of the raids, and who got hurt. Resting gives back twice what a match costs */
 tire(T,men,raids){const c=K.club(T.id),S=K.squad(T).squad,by={};c.tir=K.num2(c.tir);c.inj=K.num2(c.inj);men.forEach(m=>{if(m.id)by[m.id]=m});const back=[],was=ALL.map(i=>K.wear(T.id,i));
  for(const k in c.inj)if(--c.inj[k]<=0){delete c.inj[k];const p=ALL.find(i=>K.pid(T.id,i)===k);if(p!=null)back.push(S[p].name)}
  ALL.forEach(i=>{const k=K.pid(T.id,i),m=by[k],f=m&&m.c&&raids?cl((m.c.n||0)/raids,0,1):0,v=Math.round(cl((c.tir[k]||0)+f*(10+Math.min(8,(m?m.rd:0)*.9)+Math.min(4,(m?m.tk:0)*.7))-(1-f)*32,0,100));if(v)c.tir[k]=v;else delete c.tir[k]});
  const hurt=men.filter(m=>m.id&&m.hurt).map(m=>{c.inj[m.id]=m.hurt;const i=ALL.find(i=>K.pid(T.id,i)===m.id);return{i,name:m.n,n:m.hurt}}),sw=K.heal(T);hurt.forEach(h=>{const s=sw.find(x=>x[0]===h.i);if(s)h.by=S[s[1]].name});
  const live=new Set(ALL.map(i=>K.pid(T.id,i)));for(const o of[c.tir,c.inj])for(const k in o)if(k[0]==='c'&&!live.has(k))delete o[k];
  return{hurt,back,tired:ALL.filter(i=>K.wear(T.id,i)>=65&&was[i]<65&&!K.hurt(T.id,i)).map(i=>S[i].name)}},
 /* ---- the coach's goal for the next season match ---- */
 goal(){const k=K.mkey();if(!k)return null;let h=7+K.d.team*31;for(const x of k)h=(h*33+x.charCodeAt(0))>>>0;const g=GOAL[h%GOAL.length];return{k:g[0],need:g[1],text:g[2],pay:Math.round(g[3]*K.MUL[K.lvl]/5)*5,end:!!g[4]}},
 /* ---- chemistry and confidence. ch counts the matches two men have shared, cf is how sure of himself a man is.
    Both belong to the man, not the shirt, so a new signing starts fresh. Old saves simply have neither */
 pid(id,i){const c=K.d.clubs[id],s=c&&c.sign[i];return s!=null&&K.d.stars.includes(s)?'s'+s:c&&c.con&&c.con[i]?'c'+c.con[i].p.name:'p'+i},
 bondOf(n){return 1-Math.exp(-(n||0)/7)},BOND:[['New',0],['Fair',2],['Good',5],['Strong',10],['Perfect',18]],
 bondLv(n){let k=0;K.BOND.forEach((b,i)=>{if((n||0)>=b[1])k=i});return k},
 num2(o){return o&&typeof o==='object'&&!Array.isArray(o)?o:{}},
 pairs(id){const c=K.d.clubs[id],o={};if(c)for(const k in K.num2(c.ch))o[k]=K.bondOf(+c.ch[k]);return o},
 shared(id,i,j){const c=K.d.clubs[id],a=K.pid(id,i),b=K.pid(id,j);return c&&+K.num2(c.ch)[a<b?a+'|'+b:b+'|'+a]||0},
 chem(id){const x=K.xi(id);let s=0;for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)s+=K.bondOf(K.shared(id,x[i],x[j]));return s/21},
 mood(id,i){const c=K.d.clubs[id];return c?cl(+K.num2(c.cf)[K.pid(id,i)]||0,-1,1):0},
 /* after a match: tog = how many raids each pair was on the mat together, plus what they won together */
 bond(T,tog,raids,men){const c=K.club(T.id),name={},up=[];c.ch=K.num2(c.ch);c.cf=K.num2(c.cf);const live=new Set(ALL.map(i=>K.pid(T.id,i)));men.forEach(p=>{if(p.pid){name[p.pid]=p.name;const v=Math.round(p.cf*60)/100;if(v)c.cf[p.pid]=v;else delete c.cf[p.pid]}});
  if(raids>5)for(const k in tog){const [a,b]=k.split('|');if(!live.has(a)||!live.has(b))continue;const was=c.ch[k]||0,now=Math.min(24,Math.round((was+Math.min(1.6,tog[k]/raids))*100)/100);c.ch[k]=now;const x=K.bondLv(was),y=K.bondLv(now);if(y>x)up.push({a:name[a],b:name[b],to:K.BOND[y][0],lv:y})}
  // men who have left the club for good are forgotten
  for(const k in c.ch)if(k.split('|').some(p=>p[0]==='c'&&!live.has(p)))delete c.ch[k];for(const k in c.cf)if(k[0]==='c'&&!live.has(k))delete c.cf[k];
  K.save();return up.sort((a,b)=>b.lv-a.lv)},
 /* ---- stars you can sign ---- */
 owns(s){return K.d.stars.includes(s)},
 sign(s,T,i){const c=K.club(T.id),own=K.owns(s);if(!own&&!K.pay(MARKET[s].cost))return false;if(!own){K.d.stars.push(s);K.d.sg[s]=rec()}for(const k in c.sign)if(c.sign[k]===s)delete c.sign[k];c.sign[i]=s;K.save();return true},
 unsign(T,i){delete K.club(T.id).sign[i];K.save()},
 /* add what each man did in a match, then train */
 grow(T,men){K.club(T.id);men.forEach(p=>{const r=K.rec(T.id,p.sq),n=K.lev(T.id,p.sq),x=p.raidPts+p.tackPts*2+Math.max(0,p.tacks-(p.tackPts?1:0));r.x=Math.min(r.x+x,NEED(n)*3);p.use.forEach((u,k)=>r.u[k]+=u)});return K.train(T)},
 train(T){K.club(T.id);const out=[],d=K.d;let spent=0,go=true;
  while(go){go=false;// whoever has the most points to spare goes first
   const S=K.squad(T).squad,l=ALL.map(i=>[i,K.rec(T.id,i).x-NEED(K.lev(T.id,i))]).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]);
   for(const [i] of l){const r=K.rec(T.id,i),n=K.lev(T.id,i),cost=COST(n);if(d.fund<cost||d.coins<cost)continue;
    const p=S[i],w=PRI[p.role]||PRI.allround;let k=-1,bs=-1e9;for(let j=0;j<4;j++){if(KE.show(K.raw(p,j))>=99)continue;const v=r.u[j]+w[j]*2.4-r.l[j]*.9;if(v>bs){bs=v;k=j}}if(k<0)continue;
    const a=KE.show(K.raw(p,k));r.l[k]++;r.u[k]*=.35;r.x-=NEED(n);d.coins-=cost;d.fund-=cost;spent+=cost;const b=KE.show(K.raw(K.squad(T).squad[i],k)),q=out.find(o=>o.i===i&&o.k===k);
    if(q)q.to=b;else out.push({i,k,name:p.name,num:p.num,what:NM[k],from:a,to:b});go=true;break}}
  // someone has the points but the fund is short. Half of every win goes there, hence the 2
  const S=K.squad(T).squad,wait=ALL.filter(i=>K.rec(T.id,i).x>=NEED(K.lev(T.id,i))).map(i=>({i,name:S[i].name,need:Math.ceil((COST(K.lev(T.id,i))-d.fund)*2)})).filter(w=>w.need>0).sort((a,b)=>a.need-b.need);
  K.save();return{up:out,spent,wait}},
 /* how much a club has trained: its three best raiders and its whole defence, each against his own first ratings.
    Signing a star does not count, so rivals never get better because of a signing */
 form(id){const T=TEAMS.find(t=>t.id===id),c=K.d.clubs[id];if(!T||!c)return 0;const G=c.xi.map(i=>K.squad(T).squad[i]).map(p=>{const b=p.sid!=null?MARKET[p.sid]:p.con?c.con[p.i].p:T.squad[p.i];return[KE.raidR(p),KE.raidR(p)-KE.raidR(b),KE.defR(p)-KE.defR(b)]}),r=[...G].sort((x,y)=>y[0]-x[0]);return Math.max(0,(r[0][1]*.5+r[1][1]*.3+r[2][1]*.2)*.65+G.reduce((q,x)=>q+x[2],0)/7*.35)},
 /* rivals train too: the harder the level, the closer they keep up with you. From season three they also improve every season */
 rival(T,me,lvl=1){const s=K.d.season,g=cl(K.form(me)*[0,.6,1,1.2][lvl]+(s&&K.d.team===me?cl((s.n-2)*.02,0,.1)+(s.up&&s.up[T.id]||0):0),0,.3),up=v=>Math.max(v,Math.min(KE.TOP,v+g));
  const S=T.squad.map(p=>g?{...p,skl:up(p.skl),dfn:up(p.dfn),pow:up(p.pow),spd:up(p.spd),agi:up(p.agi)}:p);
  // on the two hardest levels a rival brings a guest star of his own when you field a signed one
  const c=K.d.clubs[me],my=c?c.xi.map(i=>c.sign[i]).filter(x=>x!=null&&K.owns(x)):[],n=Math.min(my.length,[0,0,1,2][lvl]||0);
  if(n){const top=Math.max(...my.map(x=>MARKET[x].cost)),L=MARKET.filter(m=>!K.owns(m.id)).sort((x,y)=>Math.abs(x.cost-top)-Math.abs(y.cost-top)).slice(0,n+1);if(T.id%2)L.reverse();
   L.slice(0,n).forEach(m=>{const o=S.slice(0,7).filter(p=>!p.star).sort((x,y)=>(x.role===m.role?0:1)-(y.role===m.role?0:1)||KE.raidR(x)+KE.defR(x)-KE.raidR(y)-KE.defR(y))[0];if(!o)return;let q=m.num;while(S.some(p=>p!==o&&p.num===q))q=(q+1)%100;S[o.i]={...m,i:o.i,num:q,guest:true}})}
  return{...K.field({...T,squad:S}),cap:T.star?T.star.i:0,...K.sleeves(T.id)}},
 /* ---- season ---- */
 start(team,long){K.pick(team);{const c=K.club(team),o=K.seasonOf(team);K.tot(team);if(o&&o.over)K.archive(o,team);c.con={};c.tir={};c.inj={}}const ids=TEAMS.map(t=>t.id).filter(i=>i!==team).sort(()=>R()-.5),L=[team,...ids],n=L.length,fix=[];
  for(let r=0;r<n-1;r++){const a=[];for(let i=0;i<n/2;i++)a.push([L[i],L[n-1-i]]);fix.push(a);L.splice(1,0,L.pop())}
  if(long)for(let r=0;r<7;r++)fix.push(fix[r].map(([a,b])=>[b,a]));
  const cb=K.club(team);cb.no=(cb.no||0)+1;K.d.season={n:cb.no,round:0,fix,tab:TEAMS.map(()=>[0,0,0,0,0,0]),res:[],form:[],po:null,over:null,v:2,pl:{r:{},t:{}},up:{},auc:null};K.save();return K.d.season},
 str(id){const t=TEAMS[id],s=K.d.season;return t.raid*.4+t.def*.35+t.pace*.25+(id===K.d.team?0:cl((s.n-2)*.02,0,.1)+(s.up&&s.up[id]||0))},
 sim(a,b,ko){const d=(K.str(a)-K.str(b))*42,g=()=>(R()+R()+R()-1.5)*11;let x=Math.max(9,Math.round(31+d/2+g())),y=Math.max(9,Math.round(31-d/2+g()));if(ko&&x===y)R()<.5?x++:y++;return[x,y]},
 /* win 5, tie 3, and 1 for losing by 7 or fewer. columns: won, tied, lost, for, against, points */
 put(a,b,s){const t=K.d.season.tab,D=s[0]-s[1],add=(id,f,g)=>{const r=t[id],d=f-g;r[d>0?0:d?2:1]++;r[3]+=f;r[4]+=g;r[5]+=K.d.season.v===2?(d>0?2:0):d>0?5:d===0?3:d>=-7?1:0};add(a,s[0],s[1]);add(b,s[1],s[0])},
 table(){const t=K.d.season.tab;return t.map((r,id)=>({id,p:r[0]+r[1]+r[2],w:r[0],t:r[1],l:r[2],d:r[3]-r[4],pts:r[5],f:r[3]})).sort((a,b)=>b.pts-a.pts||b.d-a.d||b.f-a.f||a.id-b.id)},
 place(id=K.d.team){return K.table().findIndex(r=>r.id===id)+1},
 /* the next match to play, or null when the season is over */
 next(){const s=K.d.season;if(!s||s.over)return null;const me=K.d.team;
  if(s.po&&s.v===2){const t=K.tie();return t?{opp:t.m[0]===me?t.m[1]:t.m[0],title:t.n,level:K.lvl,ko:true}:null}
  if(s.po){const m=s.po.stage==='final'?s.po.final:s.po.sf.find(x=>x.includes(me));return{opp:m[0]===me?m[1]:m[0],title:s.po.stage==='final'?'Season final':'Semi-final',level:K.lvl,ko:true}}
  const m=s.fix[s.round].find(x=>x.includes(me));return{opp:m[0]===me?m[1]:m[0],title:`Round ${s.round+1} of ${s.fix.length}`,level:K.lvl,ko:false}},
 /* put in the player's result, play out the rest of the round, and pay out */
 record(sc,won,men){delete K.d.live;K.fitR=null;{const me=K.d.team;K.tot(me);if(men){K.book(K.perf(),men);K.bookAll(me,men)}K.fitR=K.tire(TEAMS[me],men||[],men?Math.max(1,...men.map(m=>m.c&&m.id?m.c.n||0:0)):0)}
  const s=K.d.season,x=K.next(),me=K.d.team,w=won||Math.sign(sc[0]-sc[1]),out={coins:K.ff?0:Math.round(((w>0?120:w?40:70)+sc[0]*2)*K.MUL[K.lvl]),w,news:[]};
  out.fit=K.fitR;if(s.v===2)return K.record2(sc,w,x,out,men);
  if(!s.po){const res=s.fix[s.round].map(([a,b])=>{const q=a===me?[...sc]:b===me?[sc[1],sc[0]]:K.sim(a,b);K.put(a,b,q);return[a,b,...q]});s.res=res;s.form.push(w>0?'W':w?'L':'T');s.round++;
   if(s.round>=NR){const t=K.table().slice(0,4).map(r=>r.id);s.po={stage:'sf',sf:[[t[0],t[3]],[t[1],t[2]]],final:null};s.seed=t;if(!t.includes(me)){out.coins+=K.close(null).coins}}}
  else if(s.po.stage==='sf'){const o=s.po.sf.find(m=>!m.includes(me)),q=K.sim(o[0],o[1],true),ow=q[0]>q[1]?o[0]:o[1];s.res=[[me,x.opp,...sc],[...o,...q]];s.form.push(w>0?'W':'L');
   if(w>0){s.po.stage='final';s.po.final=[me,ow]}else out.coins+=K.close([x.opp,ow]).coins}
  else{s.res=[[me,x.opp,...sc]];s.form.push(w>0?'W':'L');out.coins+=K.close(null,w>0?me:x.opp).coins}
  out.over=s.over;if(s.over)K.seaEnd(s,me);K.earn(out.coins);return out},
 /* the title race of the longer season: the top eight go on. Clubs placed 5 to 8 start in the play-ins, 3 and 4 get a second
    chance, and the top two need one win for the final. s = place in the table, W and L = winner and loser of an earlier tie */
 PO:[['pi1','Play-in 1','s5','s8'],['pi2','Play-in 2','s6','s7'],['mq','Mini-qualifier','s3','s4'],['e1','Eliminator 1','Wpi1','Wpi2'],['q1','Qualifier 1','s1','s2'],['e2','Eliminator 2','Lmq','We1'],['e3','Eliminator 3','Wmq','We2'],['q2','Qualifier 2','Lq1','We3'],['f','Season final','Wq1','Wq2']],
 who(k){const s=K.d.season;if(k[0]==='s')return s.seed[+k[1]-1];const r=s.po.r[k.slice(1)];return r?(r[2]>r[3]===(k[0]==='W')?r[0]:r[1]):null},
 /* play the ties of the others up to the next one with the player in it */
 tie(){const s=K.d.season,me=K.d.team;for(const[k,n,a,b]of K.PO){if(s.po.r[k])continue;const m=[K.who(a),K.who(b)];if(m[0]==null||m[1]==null)return null;if(m.includes(me)&&!s.po.out)return{k,n,m};s.po.r[k]=[...m,...K.sim(...m,true)];K.share(m[0],s.po.r[k][2]);K.share(m[1],s.po.r[k][3])}return null},
 /* share a simulated club's points among its players, for the season awards */
 share(id,pts){const s=K.d.season;if(!s.pl||id===K.d.team)return;const S=TEAMS[id].squad.slice(0,7),add=(o,i,v)=>{const k=id+':'+i;s.pl[o][k]=(s.pl[o][k]||0)+v},pull=(o,n,f)=>{const w=S.map(p=>Math.pow(f(p),7)),t=w.reduce((a,b)=>a+b,0);while(n-->0){let q=R()*t,i=0;while(i<6&&(q-=w[i])>0)i++;add(o,i,1)}};
  pull('r',Math.round(pts*(.56+R()*.08)),p=>KE.raidR(p)*(p.role==='raider'?1.2:1));pull('t',Math.round(pts*(.24+R()*.06)),p=>KE.defR(p)*(p.role==='raider'?.85:1))},
 /* ---- what every man of your team has done in a tournament: {m: matches counted, from: first match counted, p: {man: {n name, u number, c counts, h points match by match}}}
    c = matches, raids, raid points, bonus points, defence points, tackles, times out in defence, super raids, times out as raider, super tackles */
 book(ps,men){if(!men.some(p=>p.id&&p.c&&p.c.m))return;ps.m++;for(const p of men){if(!p.id||!p.c||!p.c.m)continue;const q=ps.p[p.id]||(ps.p[p.id]={n:'',u:0,c:Array(10).fill(0),h:[]});q.n=p.n;q.u=p.u;[1,p.rd,p.r,p.c.b,p.k,p.tk,p.c.d,p.c.s,p.c.x,p.c.t].forEach((v,i)=>q.c[i]+=v||0);q.h.push([p.r||0,p.k||0]);if(q.h.length>30)q.h.shift()}},
 /* ---- club records: every season and Khel Cup match of a club together. p: {man: {n, u, c the same ten counts, b best raid, defence and total points in one match}}, h: finished seasons */
 tot(id){const c=K.club(id);if(!c.all){const a=c.all={m:0,p:{},h:[]},s=K.seasonOf(id);if(s){const q=id===K.d.team?K.perf(s):K.okPs(s.ps)?s.ps:null;if(q){a.m=q.m;for(const k in q.p){const o=q.p[k],mx=f=>Math.max(0,...o.h.map(f));a.p[k]={n:o.n,u:o.u,c:[...o.c],b:[mx(h=>h[0]),mx(h=>h[1]),mx(h=>h[0]+h[1])]}}}if(s.over)K.archive(s,id)}}return c.all},
 bookAll(id,men){const a=K.tot(id);if(!men.some(p=>p.id&&p.c&&p.c.m))return;a.m++;for(const p of men){if(!p.id||!p.c||!p.c.m)continue;const q=a.p[p.id]||(a.p[p.id]={n:'',u:0,c:Array(10).fill(0),b:[0,0,0]}),r=p.r||0,t=p.k||0;q.n=p.n;q.u=p.u;[1,p.rd,r,p.c.b,t,p.tk,p.c.d,p.c.s,p.c.x,p.c.t].forEach((v,i)=>q.c[i]+=v||0);q.b=[Math.max(q.b[0],r),Math.max(q.b[1],t),Math.max(q.b[2],r+t)]}
  // men bought for one season add up over the years: the least important ones who have left are dropped first
  const L=Object.keys(a.p);if(L.length>90){const live=new Set(ALL.map(i=>K.pid(id,i)));L.filter(k=>!live.has(k)).sort((x,y)=>a.p[x].c[2]+a.p[x].c[4]-a.p[y].c[2]-a.p[y].c[4]).slice(0,L.length-90).forEach(k=>delete a.p[k])}},
 archive(s,id){const a=K.club(id).all;if(!a||!s.over||a.h.some(x=>x.n===s.n))return;const q=K.okPs(s.ps)?Object.values(s.ps.p):[],top=i=>{const o=[...q].sort((x,y)=>y.c[i]-x.c[i])[0];return o&&o.c[i]?[o.n,o.c[i]]:null};a.h.push({n:s.n,r:s.over.reached,p:s.over.place|0,w:s.form.filter(x=>x==='W').length,l:s.form.filter(x=>x==='L').length,br:top(2),bd:top(4)});if(a.h.length>30)a.h.shift()},
 /* everybody is fit again when a season is over */
 seaEnd(s,id){K.archive(s,id);const c=K.club(id);c.tir={};c.inj={}},
 okAll(a){const f=Number.isFinite,t=x=>x===null||Array.isArray(x)&&typeof x[0]==='string'&&f(x[1]);return !!a&&typeof a==='object'&&f(a.m)&&!!a.p&&typeof a.p==='object'&&!Array.isArray(a.p)&&Object.values(a.p).every(q=>q&&typeof q.n==='string'&&f(q.u)&&Array.isArray(q.c)&&q.c.length===10&&q.c.every(f)&&Array.isArray(q.b)&&q.b.length===3&&q.b.every(f))&&Array.isArray(a.h)&&a.h.every(h=>h&&f(h.n)&&typeof h.r==='string'&&f(h.p)&&f(h.w)&&f(h.l)&&t(h.br)&&t(h.bd))},
 /* the numbers of this season. One that began before they were counted keeps the raid and defence points it already knew */
 perf(s=K.d.season){if(!s)return null;if(!K.okPs(s.ps)){const P=s.ps={m:0,from:s.form.length+1,p:{}};if(s.pl&&s.form.length)for(const[k,i]of[['r',2],['t',4]])for(const key in s.pl[k]){const[t,j]=key.split(':').map(Number);if(t!==K.d.team)continue;const o=K.squad(TEAMS[t]).squad[j],id=K.pid(t,j);if(!o)continue;(P.p[id]||(P.p[id]={n:o.name,u:o.num,c:Array(10).fill(0),h:[]})).c[i]+=s.pl[k][key]}}return s.ps},
 okPs(s){return !!s&&typeof s==='object'&&Number.isInteger(s.m)&&s.m>=0&&Number.isInteger(s.from)&&!!s.p&&typeof s.p==='object'&&!Array.isArray(s.p)&&Object.values(s.p).every(q=>q&&typeof q.n==='string'&&Number.isFinite(q.u)&&Array.isArray(q.c)&&q.c.length===10&&q.c.every(v=>Number.isFinite(v)&&v>=0)&&Array.isArray(q.h)&&q.h.every(h=>Array.isArray(h)&&h.length===2&&h.every(Number.isFinite)))},
 count(men){const s=K.d.season;if(!s.pl||!men)return;for(const p of men){const k=p.t+':'+p.sq;if(p.r)s.pl.r[k]=(s.pl.r[k]||0)+p.r;if(p.k)s.pl.t[k]=(s.pl.t[k]||0)+p.k}},
 /* the best raiders or tacklers of the season so far: o = 'r' or 't' */
 leaders(o,n=5){const s=K.d.season;if(!s||!s.pl)return[];return Object.entries(s.pl[o]).map(([k,v])=>{const[t,i]=k.split(':').map(Number),T=TEAMS[t],p=(t===K.d.team?K.squad(T):T).squad[i];return{t,i,v,name:p?p.name:'',num:p?p.num:0}}).filter(x=>x.name).sort((a,b)=>b.v-a.v||a.t-b.t).slice(0,n)},
 /* the leading raider and tackler wear a coloured sleeve */
 sleeves(id){const s=K.d.season;if(!s||!s.pl||s.round<1||s.over)return{};const r=K.leaders('r',1)[0],t=K.leaders('t',1)[0];return{slvR:r&&r.t===id?r.i:-1,slvT:t&&t.t===id?t.i:-1}},
 record2(sc,w,x,out,men){const s=K.d.season,me=K.d.team;K.count(men);s.form.push(w>0?'W':'L');
  // a match settled in the tie-breaker still counts as a win by one
  const q=[...sc];if(q[0]===q[1])w>0?q[0]++:q[1]++;
  if(!s.po){s.res=s.fix[s.round].map(([a,b])=>{const z=a===me?[...q]:b===me?[q[1],q[0]]:K.sim(a,b,true);K.put(a,b,z);if(a!==me&&b!==me){K.share(a,z[0]);K.share(b,z[1])}return[a,b,...z]});s.round++;
   if(s.round>=s.fix.length){s.seed=K.table().slice(0,8).map(r=>r.id);s.po={r:{},out:!s.seed.includes(me)};if(s.po.out)out.coins+=K.close2().coins}}
  else{const t=K.tie();s.po.r[t.k]=t.m[0]===me?[...t.m,...q]:[...t.m,q[1],q[0]];s.res=[[me,x.opp,...q]];s.po.last=t.k;
   const alive=w>0?t.k!=='f':t.k==='mq'||t.k==='q1';if(!alive){s.po.out=true;out.coins+=K.close2().coins}else K.tie()}
  out.over=s.over;if(s.over)K.seaEnd(s,me);K.earn(out.coins);return out},
 close2(){const s=K.d.season,me=K.d.team,pl=K.place(me);s.po.out=true;K.tie();const f=s.po.r.f,champ=f[2]>f[3]?f[0]:f[1],inF=f[0]===me||f[1]===me,l=s.po.last;
  const reached=champ===me?'champion':inF?'final':l==='q2'||l==='e3'?'semi':s.seed.includes(me)?'playoff':'league',coins={champion:1000,final:600,semi:400,playoff:280,league:150+(12-pl)*15}[reached];
  s.over={champ,reached,place:pl,coins,at:l,aw:[]};const win=(o,n)=>{const L=K.leaders(o,1)[0];if(L){const mine=L.t===me;s.over.aw.push({o,n,name:L.name,t:L.t,v:L.v,mine});if(mine)s.over.coins+=250}};win('r','Best raider');win('t','Best defender');
  if(champ===me)K.d.titles++;return s.over},
 /* ---- the player auction, before the first match of a season. Every club has the same 1,000 points to spend ---- */
 auction(){const s=K.d.season;if(!s||s.v!==2||s.round>0||s.po)return null;if(s.auc)return s.auc;
  const A=[['Ajay','Vikram','Rohan','Sahil','Kiran','Manoj','Deepak','Naveen','Tejas','Harsh','Yash','Ramesh','Gagan','Suresh','Nitin','Amol','Parth','Jatin','Lokesh','Sachin'],['Rao','Joshi','Pal','Nagar','Saroha','Kharb','Lal','Tyagi','Rawal','Barman','Gaikwad','Oraon','Kasana','Ghosh','Mor','Bhosale','Lohar','Nandal','Gopal','Dalal']],used=new Set(),nm=()=>{let n;do n=A[0][R()*20|0]+' '+A[1][R()*20|0];while(used.has(n)||[...used].some(u=>u.split(' ')[1]===n.split(' ')[1]));used.add(n);return n};
  const RO=['raider','corner','raider','cover','allround','corner','raider','cover'],g=v=>cl(v,.4,1.12),lots=RO.map((role,i)=>{const q=.75+R()*.15+(i===2||i===5?.06:0),n=()=>(R()-.5)*.12,rd=role==='raider',al=role==='allround';const p={name:nm(),num:20+i*9+(R()*8|0),role,star:null,sn:'',skl:g(q+(rd?.1:al?.02:-.18)+n()),dfn:g(q+(rd?-.17:al?.02:.09)+n()),spd:g(q+(rd?.05:-.03)+n()),agi:g(q+(rd?.06:0)+n()),pow:g(q+(rd?-.05:.05)+n())};
   const ov=KE.four(p).map(KE.show).reduce((a,b)=>a+b,0)/4;return{p,ov:Math.round(ov),base:Math.max(40,Math.round((ov-66)*.6)*10+30),val:Math.max(80,Math.round((ov-62)*(ov-58)*.95))}});
  const riv=TEAMS.map(t=>t.id).filter(i=>i!==K.d.team).sort(()=>R()-.5).slice(0,4);
  s.auc={purse:1000,lots,at:0,riv:riv.map(id=>({id,purse:1000})),won:[],log:[],done:false};K.save();return s.auc},
 /* what each rival would pay for this lot */
 limits(){const a=K.d.season.auc,l=a.lots[a.at];return a.riv.map(r=>Math.min(r.purse,Math.round(l.val*(.62+R()*.62)/10)*10))},
 /* the hammer falls. by = a rival's place in the list, -1 for the player, null for unsold */
 sold(by,price){const s=K.d.season,a=s.auc,l=a.lots[a.at],me=K.d.team;let out=null;if(by===-1){a.purse-=price;a.won.push(a.at);out=K.contract(TEAMS[me],l.p)}else if(by!=null){const r=a.riv[by];r.purse-=price;s.up[r.id]=Math.min(.06,(s.up[r.id]||0)+cl((l.ov-76)*.0022,.008,.03))}
  a.log.push({name:l.p.name,ov:l.ov,t:by===-1?me:by==null?-1:a.riv[by].id,price});a.at++;if(a.at>=a.lots.length)a.done=true;K.save();return out},
 /* a bought player takes the shirt of the weakest man in his job for this season */
 contract(T,p){const c=K.club(T.id);c.con=c.con||{};const S=K.squad(T).squad,v=q=>Math.max(KE.raidR(q),KE.defR(q)),F=S.filter(q=>q.sid==null&&!q.con&&!q.star),L=F.filter(q=>q.role===p.role),o=(L.length?L:F).sort((a,b)=>v(a)-v(b))[0];if(!o)return null;c.con[o.i]={p:{...p},g:rec()};K.save();return o},
 /* finish the season: play whatever is left without the player, then hand out prizes */
 close(fin,champ){const s=K.d.season,me=K.d.team,pl=K.place(me);
  if(champ==null){if(!fin){const w=s.po.sf.map(([a,b])=>{const q=K.sim(a,b,true);return q[0]>q[1]?a:b});fin=w}const q=K.sim(fin[0],fin[1],true);champ=q[0]>q[1]?fin[0]:fin[1]}
  const reached=s.po&&s.po.stage==='final'?(champ===me?'champion':'final'):s.seed.includes(me)?'semi':'league',coins={champion:1000,final:600,semi:400,league:150+(12-pl)*15}[reached];
  s.over={champ,reached,place:pl,coins};if(champ===me)K.d.titles++;return s.over},
 /* ---- every day: a gift to collect, three missions, and a streak that forgives one missed day ---- */
 gift(){const g=K.d.gift;return{ready:g.k!==key(K.now()),n:g.n%7,coins:GIFT[g.n%7]}},
 takeGift(){const g=K.gift();if(!g.ready)return null;K.d.gift={n:g.n+1,k:key(K.now())};K.earn(g.coins);return g},
 today(){const n=K.now(),k=key(n),d=K.d;if(!d.mis||d.mis.k!==k||!Array.isArray(d.mis.n))d.mis={k,n:[0,0,0],done:[false,false,false],all:false};
  if(d.last&&d.last!==k&&d.last!==back(n,1)&&d.last!==back(n,2))d.streak=0;
  const q=num(n),l=MIS.map((P,t)=>{const m=P[((q*[5,3,4][t]+t)%P.length+P.length)%P.length];return{ev:m[0],need:m[1],text:m[2],n:Math.min(d.mis.n[t],m[1]),done:d.mis.done[t],pay:PAY[t]}});
  return{l,left:l.filter(m=>!m.done).length,all:d.mis.all,streak:d.streak,bonus:K.sb(d.last===k?d.streak:d.streak+1),counted:d.last===k}},
 sb:r=>10*Math.min(r,10),
 /* returns what was just finished: [{coins, text}] */
 event(ev,n=1,set){const t=K.today(),d=K.d,out=[];t.l.forEach((m,i)=>{if(m.done||m.ev!==ev)return;d.mis.n[i]=set?Math.max(d.mis.n[i],n):d.mis.n[i]+n;d.dirty=1;if(d.mis.n[i]<m.need)return;d.mis.done[i]=true;let c=m.pay;
   if(d.last!==t.k&&d.last!==d.mis.k){d.streak++;d.last=d.mis.k;d.longest=Math.max(d.longest,d.streak);c+=K.sb(d.streak)}K.earn(c);out.push({coins:c,text:m.text})});
  if(out.length&&d.mis.done.every(Boolean)&&!d.mis.all){d.mis.all=true;K.earn(FULL);out.push({coins:FULL,text:'All three missions'})}return out},
 flush(){if(K.d.dirty){delete K.d.dirty;K.save()}},
 /* ---- manager level ---- */
 level(xp=K.d.xp){let n=1,x=xp;while(x>=LNEED(n)&&n<99){x-=LNEED(n);n++}return{n,x,need:LNEED(n),title:TITLE[Math.min(n,TITLE.length)-1]}},
 addXp(v){const a=K.level(),out=[];K.d.xp+=Math.round(v);const b=K.level();for(let n=a.n+1;n<=b.n;n++){const c=50+n*25,m=MATS.find(x=>x[1]===n);K.earn(c);out.push({n,coins:c,title:TITLE[Math.min(n,TITLE.length)-1],mat:m&&m[0]})}K.save();return{from:a,to:b,up:out,gain:Math.round(v)}},
 /* ---- trophies: returns the trophy the first time it is won ---- */
 trophy(id){if(K.d.tro[id])return null;const t=TRO.find(x=>x[0]===id);if(!t)return null;K.d.tro[id]=key(K.now());K.earn(t[3]);return{name:t[1],coins:t[3]}},
 /* ---- endless raid ---- */
 run(score,wave){const d=K.d,top=score>d.best;d.runs++;d.wave=Math.max(d.wave,wave);if(top)d.best=score;const c=K.earn(score/40);return{top:top&&score>0,coins:c,best:d.best}}
};
})();
