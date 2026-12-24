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
const TRO=[['win','First win','Win a match',50],['super','Super raider','Score 3 or more in one raid',50],['allout','Clean sweep','Wipe out the other team',75],['high5','Rock solid','5 tackle points by one player in a match',100],['super10','Perfect ten','10 raid points by one player in a match',100],['hard','Hard to beat','Win a match on Hard',200],['extreme','Fearless','Win a match on Extreme hard',400],['cup','Cup winner','Win the Dum Cup',200],['season','Champions','Win a season',400],['wave10','Last man running','Reach wave 10 in Endless raid',150],['sign','Big signing','Sign a star player',100],['streak7','Every day','Keep a 7 day streak',300]];
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const num=d=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),back=(d,n)=>{const y=new Date(d);y.setDate(y.getDate()-n);return key(y)};
const K=window.CAREER={d:fresh(),now:()=>new Date(),COST,NEED,NM,TRO,MATS,GIFT,PAY,FULL,lvl:1,MUL:[1,1.25,1.6,2.1],
 load(){let s=null;try{s=JSON.parse(SAVE.get('career'))}catch(e){}K.d=Object.assign(fresh(),s&&s.v===1?s:{});const d=K.d;
  for(const k of['clubs','seas','sg','tro'])if(!d[k]||typeof d[k]!=='object'||Array.isArray(d[k]))d[k]={};if(!Array.isArray(d.stars))d.stars=[];if(!d.gift||typeof d.gift!=='object')d.gift={n:0,k:''};
  // older saves: shop upgrades (speed, breath, grip) become growth of the club they were bought for
  const o=d.lv;delete d.lv;delete d.day;if(Array.isArray(o)&&o.length===7&&o.some(l=>l.some(x=>x>0))){const c=K.club(d.team??0);o.forEach((l,i)=>[1,2,3].forEach(k=>c.g[i].l[k]=Math.max(c.g[i].l[k],l[k-1]|0)))}
  for(const i in d.clubs){const c=d.clubs[i],b=blank();if(c&&Array.isArray(c.lv)&&Array.isArray(c.xp)&&c.lv.length===7){c.lv.forEach((l,j)=>b.g[j]={l:l.map(x=>x|0),x:c.xp[j]||0,u:c.use&&c.use[j]||[0,0,0,0]});d.clubs[i]=b}
   else if(!c||!Array.isArray(c.g)||c.g.length!==NP||c.g.some(r=>!r||!Array.isArray(r.l)||r.l.length!==4))d.clubs[i]=b;else{if(!okXi(c.xi))c.xi=[...XI];if(!c.sign)c.sign={}}}
  if(d.no&&d.team!=null&&!K.club(d.team).no)K.club(d.team).no=d.no;d.no=0;return K},
 save(){return SAVE.set('career',JSON.stringify(K.d))},
 /* half of what you win goes into the training fund, the rest is yours to spend */
 earn(n){n=Math.max(0,Math.round(n));K.d.coins+=n;K.d.fund=Math.min(K.d.coins,(K.d.fund||0)+n/2);K.save();return n},
 pay(n){if(K.d.coins<n)return false;K.d.coins-=n;K.d.fund=Math.min(K.d.fund,K.d.coins);K.save();return true},
 /* ---- clubs. Every club keeps its own growth, line-up and season ---- */
 club(id){return K.d.clubs[id]||(K.d.clubs[id]=blank())},
 pick(id){const d=K.d;if(d.team===id)return;if(d.team!=null&&d.season)d.seas[d.team]=d.season;d.team=id;d.season=d.seas[id]||null;delete d.seas[id];K.save()},
 seasonOf(id){return K.d.team===id?K.d.season:K.d.seas[id]||null},
 /* the growth record of whoever wears shirt i: a signed star brings his own */
 rec(id,i){const c=K.d.clubs[id];if(!c)return null;const s=c.sign[i];return s!=null&&K.d.sg[s]?K.d.sg[s]:c.g[i]},
 lev(id,i){const r=K.rec(id,i);return r?r.l.reduce((a,b)=>a+b,0):0},
 raw(p,k){return k?p[KEY[k]]:KE.craft(p)},
 /* a club's twelve players with signings and growth added */
 squad(T){const c=K.d.clubs[T.id];if(!c)return T;const up=(v,l)=>Math.min(Math.max(v,KE.TOP),v+l*STEP),used=new Set(T.squad.filter((p,i)=>c.sign[i]==null).map(p=>p.num));
  return{...T,squad:T.squad.map((q,i)=>{let p=q;const s=c.sign[i];if(s!=null&&MARKET[s]&&K.d.stars.includes(s)){const m=MARKET[s];let n=m.num;while(used.has(n))n=(n+1)%100;used.add(n);p={...m,i,num:n,sid:s}}const l=(K.rec(T.id,i)||c.g[i]).l;return{...p,skl:up(p.skl,l[0]),dfn:up(p.dfn,l[0]),spd:up(p.spd,l[1]),agi:up(p.agi,l[2]),pow:up(p.pow,l[3])}})}},
 xi(id){const c=K.d.clubs[id];return c?c.xi:XI},
 swap(id,a,b){const x=K.club(id).xi,i=x.indexOf(a),j=x.indexOf(b);if(i<0===j<0){if(i>=0){x[i]=b;x[j]=a}}else if(i>=0)x[i]=b;else x[j]=a;K.save()},
 /* the strongest seven: two raiders at least, then whoever is best at his job */
 best(T){const S=K.squad(T).squad,v=p=>Math.max(KE.raidR(p)*(p.role==='raider'||p.role==='allround'?1:.9),KE.defR(p)*(p.role==='raider'?.9:1)),so=[...S].sort((a,b)=>v(b)-v(a)),ra=S.filter(p=>p.role==='raider').sort((a,b)=>KE.raidR(b)-KE.raidR(a)).slice(0,2),out=[...ra];for(const p of so)if(out.length<7&&!out.includes(p))out.push(p);K.club(T.id).xi=out.map(p=>p.i).sort((a,b)=>a-b);K.save()},
 field(T,xi=XI){return{...T,squad:xi.map(i=>T.squad[i]),bench:ALL.filter(i=>!xi.includes(i)).map(i=>T.squad[i])}},
 mine(T){return K.field(K.squad(T),K.xi(T.id))},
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
 form(id){const T=TEAMS.find(t=>t.id===id),c=K.d.clubs[id];if(!T||!c)return 0;const G=c.xi.map(i=>K.squad(T).squad[i]).map(p=>{const b=p.sid!=null?MARKET[p.sid]:T.squad[p.i];return[KE.raidR(p),KE.raidR(p)-KE.raidR(b),KE.defR(p)-KE.defR(b)]}),r=[...G].sort((x,y)=>y[0]-x[0]);return Math.max(0,(r[0][1]*.5+r[1][1]*.3+r[2][1]*.2)*.65+G.reduce((q,x)=>q+x[2],0)/7*.35)},
 /* rivals train too: the harder the level, the closer they keep up with you. From season three they also improve every season */
 rival(T,me,lvl=1){const s=K.d.season,g=cl(K.form(me)*[0,.6,1,1.2][lvl]+(s&&K.d.team===me?cl((s.n-2)*.02,0,.1):0),0,.27),up=v=>Math.max(v,Math.min(KE.TOP,v+g));
  const S=T.squad.map(p=>g?{...p,skl:up(p.skl),dfn:up(p.dfn),pow:up(p.pow),spd:up(p.spd),agi:up(p.agi)}:p);
  // on the two hardest levels a rival brings a guest star of his own when you field a signed one
  const c=K.d.clubs[me],my=c?c.xi.map(i=>c.sign[i]).filter(x=>x!=null&&K.owns(x)):[],n=Math.min(my.length,[0,0,1,2][lvl]||0);
  if(n){const top=Math.max(...my.map(x=>MARKET[x].cost)),L=MARKET.filter(m=>!K.owns(m.id)).sort((x,y)=>Math.abs(x.cost-top)-Math.abs(y.cost-top)).slice(0,n+1);if(T.id%2)L.reverse();
   L.slice(0,n).forEach(m=>{const o=S.slice(0,7).filter(p=>!p.star).sort((x,y)=>(x.role===m.role?0:1)-(y.role===m.role?0:1)||KE.raidR(x)+KE.defR(x)-KE.raidR(y)-KE.defR(y))[0];if(!o)return;let q=m.num;while(S.some(p=>p!==o&&p.num===q))q=(q+1)%100;S[o.i]={...m,i:o.i,num:q,guest:true}})}
  return K.field({...T,squad:S})},
 /* ---- season ---- */
 start(team){K.pick(team);const ids=TEAMS.map(t=>t.id).filter(i=>i!==team).sort(()=>R()-.5),L=[team,...ids],n=L.length,fix=[];
  for(let r=0;r<n-1;r++){const a=[];for(let i=0;i<n/2;i++)a.push([L[i],L[n-1-i]]);fix.push(a);L.splice(1,0,L.pop())}
  const cb=K.club(team);cb.no=(cb.no||0)+1;K.d.season={n:cb.no,round:0,fix,tab:TEAMS.map(()=>[0,0,0,0,0,0]),res:[],form:[],po:null,over:null};K.save();return K.d.season},
 str(id){const t=TEAMS[id],s=K.d.season;return t.raid*.4+t.def*.35+t.pace*.25+(id===K.d.team?0:cl((s.n-2)*.02,0,.1))},
 sim(a,b,ko){const d=(K.str(a)-K.str(b))*42,g=()=>(R()+R()+R()-1.5)*11;let x=Math.max(9,Math.round(31+d/2+g())),y=Math.max(9,Math.round(31-d/2+g()));if(ko&&x===y)R()<.5?x++:y++;return[x,y]},
 /* win 5, tie 3, and 1 for losing by 7 or fewer. columns: won, tied, lost, for, against, points */
 put(a,b,s){const t=K.d.season.tab,D=s[0]-s[1],add=(id,f,g)=>{const r=t[id],d=f-g;r[d>0?0:d?2:1]++;r[3]+=f;r[4]+=g;r[5]+=d>0?5:d===0?3:d>=-7?1:0};add(a,s[0],s[1]);add(b,s[1],s[0])},
 table(){const t=K.d.season.tab;return t.map((r,id)=>({id,p:r[0]+r[1]+r[2],w:r[0],t:r[1],l:r[2],d:r[3]-r[4],pts:r[5],f:r[3]})).sort((a,b)=>b.pts-a.pts||b.d-a.d||b.f-a.f||a.id-b.id)},
 place(id=K.d.team){return K.table().findIndex(r=>r.id===id)+1},
 /* the next match to play, or null when the season is over */
 next(){const s=K.d.season;if(!s||s.over)return null;const me=K.d.team;
  if(s.po){const m=s.po.stage==='final'?s.po.final:s.po.sf.find(x=>x.includes(me));return{opp:m[0]===me?m[1]:m[0],title:s.po.stage==='final'?'Season final':'Semi-final',level:K.lvl,ko:true}}
  const m=s.fix[s.round].find(x=>x.includes(me));return{opp:m[0]===me?m[1]:m[0],title:`Round ${s.round+1} of ${NR}`,level:K.lvl,ko:false}},
 /* put in the player's result, play out the rest of the round, and pay out */
 record(sc){
  const s=K.d.season,x=K.next(),me=K.d.team,w=Math.sign(sc[0]-sc[1]),out={coins:Math.round(((w>0?120:w?40:70)+sc[0]*2)*K.MUL[K.lvl]),w,news:[]};
  if(!s.po){const res=s.fix[s.round].map(([a,b])=>{const q=a===me?[...sc]:b===me?[sc[1],sc[0]]:K.sim(a,b);K.put(a,b,q);return[a,b,...q]});s.res=res;s.form.push(w>0?'W':w?'L':'T');s.round++;
   if(s.round>=NR){const t=K.table().slice(0,4).map(r=>r.id);s.po={stage:'sf',sf:[[t[0],t[3]],[t[1],t[2]]],final:null};s.seed=t;if(!t.includes(me)){out.coins+=K.close(null).coins}}}
  else if(s.po.stage==='sf'){const o=s.po.sf.find(m=>!m.includes(me)),q=K.sim(o[0],o[1],true),ow=q[0]>q[1]?o[0]:o[1];s.res=[[me,x.opp,...sc],[...o,...q]];s.form.push(w>0?'W':'L');
   if(w>0){s.po.stage='final';s.po.final=[me,ow]}else out.coins+=K.close([x.opp,ow]).coins}
  else{s.res=[[me,x.opp,...sc]];s.form.push(w>0?'W':'L');out.coins+=K.close(null,w>0?me:x.opp).coins}
  out.over=s.over;K.earn(out.coins);return out},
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
