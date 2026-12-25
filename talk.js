/* The commentary director. It watches the match and decides who says what: the caller names players and follows the raid,
   the expert explains it afterwards, and the stadium speaker calls the points. All lines are recordings (voice.js). */
(function(){
const R=Math.random,D=window.TALK={},P=k=>SND.line(k);let m=null,st=null,Z=null;
const TOE=/toe|back|sting|tip/,KIND={ankle:'ankle',snap:'ankle',block:'block',wall:'block',chain:'chain',net:'chain',dash:'dash'};
/* how the hold was made, in words that fit the man's job. No names, so it works with any squad */
const holdLine=(n,p)=>{const k=KIND[n]||'block',L=[[3,'h_'+k]];if(k==='ankle'&&p.role==='corner')L.push([2.6,'h_ankle_c']);if(k==='block'&&p.role==='cover')L.push([2.6,'h_block_v']);L.push([.8,'hold']);return pick(L)};
/* choose between ways to say it: [weight, key, make]. What was heard lately is unlikely to come again */
let turn=0;const seen={};
function pick(L){let b=null,bs=-1;for(const[w,k,f]of L){if(w<=0)continue;const s=w*(.35+R())*Math.min(1,.12+(turn-(seen[k]??-99))/9);if(s>bs){bs=s;b=[k,f]}}if(!b)return null;const v=b[1]?b[1]():P(b[0]),a=v&&(Array.isArray(v)?v:[v]);if(!a){const q=L.filter(x=>x[1]!==b[0]);return q.length?pick(q):null}seen[b[0]]=++turn;return a}
/* how loud and fast the box is: calm at the start of a raid, shouting as the breath runs out */
const heat=()=>{if(!m)return 0;const l=m.half===2&&m.clock<60&&Math.abs(m.score[0]-m.score[1])<4?.22:0;if(m.phase==='struggle')return .72+l;if(m.phase!=='raid')return l;return Math.min(1,(1-m.breath/100)*.8+(m.touches.length?.28:0)+(m.dod?.12:0)+l)};
D.heat=heat;
const cue=(parts,pr,o={})=>parts&&SND.cue({parts,pr,rate:o.cold?1:1+heat()*.1,vol:1+heat()*.18,...o});
const X=(k,pr,o)=>{const l=P(k);return l&&cue([l],pr,{who:'x',cold:1,after:1,...o})},A=(L,pr,o)=>cue(L.filter(Boolean),pr,{who:'a',cold:1,gap:-.5,...o});
const gapNow=()=>Math.abs(m.score[0]-m.score[1]),diffLine=()=>{const d=gapNow();return d===1?'even':d>1&&d<11?'l'+d:''};

D.start=(M,wk,lesson)=>{m=M;st={k:{},pair:{},men:[7,7],gapAt:0,tired:{},worst:[0,0],raid:0,sub:0};Z=null;
 if(lesson)return;if(m.o.endless){SND.say('raid',4);return}
 if(m.phase==='toss'){SND.say('intro',5);return}SND.say(wk?'walk':'intro',5);if(!wk)return;st.open=[()=>({x:P('x_start')})]};

D.replay=()=>{if(!st)return;SND.say('replay',4);if(st.x)X(st.x,3,{ttl:6,after:0});st.x='';X('x_replay',2,{ttl:3,after:0})};

D.ev=(n,e)=>{if(!m||!st)return;const t=m.turn,r=m.raider;
 switch(n){
 case'pre':st.open=null;st.raid++;st.h=null;st.ev='';st.esc=0;st.combo=0;if(m.so&&!m.golden&&m.so.n===8)cue([P('tie_last')],4,{ttl:2});st.kick=0;st.touchd=null;Z={t:0,z:'',at:.9,did:{},said:0};
  if(e.dod){SND.drop(3);SND.say('dod',4);if(!m.o.train)A([P('a_dod')],3,{wait:1.6,ttl:2});if(R()<.6)X('x_dod',2,{ttl:2.4});break}
  if(!m.o.endless)story();break;
 case'lastmin':SND.say('lastmin',4);A([P('a_one')],3,{wait:2.4,ttl:3});break;
 case'raid':{SND.drop(4);if(e&&e.dod&&SND.busy())break;const u=m.isUserRaid(),en=!!m.o.endless,L=[[3,u||en?'raid':'oppraid']];if(r.star&&KE.STAR[r.star].raid&&!en&&!st.k['s'+t+m.half]){st.k['s'+t+m.half]=1;L.push([9,'star_in'])}
  cue(pick(L),3,{ttl:1.4});break}
 case'touch':{st.touchd=e.p;SND.untag('soon');const k=TOE.test(e.how);if(k)st.kick=1;cue([P(e.n>1?'multi':k?'kick':'touch')],4,{ttl:.8,wait:.16,tag:'soon'});break}
 case'combo':if(e.n===3&&!(Z&&Z.did.combo)){if(Z)Z.did.combo=1;st.combo=1;cue([P('combo')],3,{ttl:.8,wait:.3,tag:'soon'})}break;
 case'toss':cue([P('toss')],4,{ttl:4});break;
 case'tossed':cue([P(e.first?'toss_raid':'toss_court')],5,{ttl:3});break;
 case'shootout':SND.drop(9);SND.say('tie_in',6);A([P('a_shoot')],6,{wait:2.6,ttl:4});X('x_tie',4,{ttl:9});break;
 case'close':SND.drop(9);cue([P('close')],8,{ttl:2,wait:.9});break;
 case'review':SND.drop(9);cue([P('rev_go')],8,{});A([P('a_review')],7,{wait:.4,ttl:3});break;
 case'verdict':cue([P(e.over?'rev_yes':'rev_no')],9,{});break;
 case'foul':SND.untag('soon');SND.drop(9);cue([P('foul')],8,{});A([P('a_'+e.k)],7,{wait:1.2,ttl:3});cue([P({green:'card_g',yellow:'card_y',red:'card_r'}[e.k])],7,{wait:2.3,ttl:4});X('x_card',5,{wait:2.5,ttl:6});st.card=1;break;
 case'bonus':cue([P('bonus')],3,{wait:.4,ttl:.8,tag:'soon'});break;
 case'evade':st.ev=e.how==='frog'?'jump':e.how;SND.say(st.ev,4);break;
 case'miss':if(R()<.7)cue([P('miss')],3,{ttl:.4});break;
 case'star':SND.say('star',5);break;
 case'hold':st.h={n:e.n,p:e.p};SND.untag('soon');SND.drop(5);cue(holdLine(e.n,e.p),5);Z&&(Z.g=1.6);break;
 case'join':if(e.n===2)cue([P('support')],4,{ttl:1.3});else if(e.n===3)cue([P('join')],3,{ttl:.9});else if(e.n===4)cue([P('pile')],3,{ttl:.9});break;
 case'escape':st.esc=1;st.h=null;SND.drop(9);SND.say('escape',6);break;
 case'lowbreath':SND.say('lowbreath',3);break;
 case'timelow':SND.say('timelow',3);break;
 case'end':ended(e);break;
 case'sub':if(m.phase==='walk')break;SND.untag('sub');cue([P('sub')],2,{ttl:9,tag:'sub',cold:1});if(st.sub++%2)X('x_sub',1,{ttl:6,tag:'sub'});break;
 case'timeout':{const T=e.t;A([P('a_time')],4,{wait:.5,ttl:3});const q=o=>({ttl:22,cold:1,...o});cue([P('time')],5);X('x_time',3,q());const d=diffLine();if(d)cue([P(d)],2,q({after:1}));
  const lead=m.score[T]-m.score[1-T];if(lead)X(lead>0?'x_lead':'x_trail',1,q());break}
 case'half':SND.say('half',5);A([P('a_half')],4,{wait:2.2,ttl:4});{const d=diffLine();if(d)cue([P(d)],3,{ttl:9,after:1,cold:1})}X('x_half',2,{ttl:14});break;
 case'second':SND.say('second',4);break;
 case'golden':SND.say('golden',5);break;
 case'full':{const w=e.win,us=!m.o.two;SND.say('full',7);A([P('a_full')],6,{wait:1.9,ttl:4});if(e.gold)cue([P('champ')],6,{wait:3.2,ttl:5});else if(w){cue([P(w>0||!us?'win':'lose')],6,{wait:3,ttl:5});A([P('a_play')],4,{wait:5.6,ttl:4})}else cue([P('tie')],5,{wait:3,ttl:5});X('x_end',4,{wait:3.4,ttl:13});break}
 case'wave':if(e.n%3===1||e.n===5)SND.say('wave',3);break;
 }};

/* between raids: one thought about the match */
function story(){if(m.half===2&&!st.h2){st.h2=1;return}const t=m.turn,d=1-t,n=m.active(d).length,r=m.raider,g=gapNow(),L=[];st.worst=[0,1].map(q=>Math.max(st.worst[q],m.score[1-q]-m.score[q]));
 if(n<4&&n<st.men[d])L.push([6,'man'+n]);st.men[d]=n;
 if(r.fit<.46&&!st.tired[r.name+m.half]){L.push([4,'x_tired',()=>{st.tired[r.name+m.half]=1;return P('x_tired')}])}
 if(st.raid-st.gapAt>3&&m.raids>3){const k=g>11?'rout':diffLine();for(const q of[0,1])if(st.worst[q]>5&&g<3){L.push([5,'back',()=>{st.worst[q]=0;return P('back')}])}if(k)L.push([2.4,'gap',()=>{st.gapAt=st.raid;return P(k)}])}
 if(L.length&&R()<.85&&cue(pick(L),2,{ttl:1.6,cold:1,after:1})){if(n===3&&R()<.5)X('x_few',1,{ttl:2.4});return}
 if(R()<.42){const late=m.half===2&&m.clock<90&&g<3;const k=late?'x_close':g>5&&m.raids>6?(m.score[t]>m.score[d]?'x_lead':'x_trail'):r.star&&r.pow>.86?'x_strong':r.pow<.6?'x_weak':'';if(k&&turn-(seen[k]??-99)>12){seen[k]=++turn;X(k,1,{ttl:1.6})}}}

/* the raid is over: the call, the stadium speaker, the story, then the expert, as far as there is time */
function ended(e){const r=e.raider,T=e.tacklers,d=T[0],en=!!m.o.endless,big=e.superRaid||e.superTackle||e.allout>=0,tk=e.out&&e.why==='tackle';SND.drop(9);Z=null;let L;st.x='';SND.untag('soon');
 if(st.card&&e.why==='foul'){st.card=0;return}
 if(e.why==='lineout'&&e.allout<0)return; // nothing is recorded for this one: the banner and the whistle say it
 if(!e.out)L=[P(e.superRaid?'super':e.pts>1?'safe2':e.pts?'safe1':!en&&m.empty[e.team]===2&&R()<.65?'emp2':'empty')];
 else if(tk)L=[P(e.superTackle?'supertackle':'tackle')];
 else L=[P(e.why==='dodfail'?'empty':e.why)];
 if(!L[0])L=[P(e.out?'tackle':'safe1')];cue(L,8,{rate:big?1.05:1,vol:1.1});
 let left=(tk?6:5)+(e.allout>=0?1.6:0)-L.reduce((a,p)=>a+(p?p.s:0),0);const use=(l,w=1)=>{left-=(l||[]).reduce((a,p)=>a+(p?p.s:0),0)*w};
 // key by result for the expert
 st.x=e.superTackle?'x_stackle':tk?(st.h&&R()<.68?'x_'+(KIND[st.h.n]||'tackle'):'x_tackle'):e.superRaid?'x_sraid':e.why==='breathout'?'x_breath':!e.pts?'x_empty':st.combo&&R()<.6?'x_combo':st.esc&&R()<.6?'x_escape':st.ev&&R()<.5?'x_'+st.ev:e.touches.length>1?'x_multi':e.touches.length?(st.kick?'x_kick':'x_touch'):'x_bonus';
 if(en){if(R()<.6&&left>2)X(st.x,3,{ttl:4});return}
 if((e.out?tk:e.pts)&&(big||e.pts>1||R()<.42)){const q=[P(e.superRaid?'a_sraid':e.superTackle?'a_stackle':tk?'a_tackle':e.pts>1?'a_raid2':e.bonus&&!e.touches.length?'a_bonus':'a_raid')];if(q[0]&&big)q[0].crowd=1;A(q,6,{wait:L.reduce((a,p)=>a+(p?p.s:0),0)*.9,ttl:3});use(q,.5)}
 if(e.allout>=0){cue([P('allout')],7,{wait:1.3,ttl:4,rate:1.04});A([P('a_allout')],5,{wait:2.6,ttl:4});use([{s:3}]);if(!m.f_)X('x_allout',2,{ttl:6})}
 // one thing about the match itself
 let q=null;const o=1-e.team;if(tk){const a=e.team+r.name,b=a+d.name;st.k[a]=(st.k[a]||0)+1;st.pair[b]=(st.pair[b]||0)+1}
 if(e.super10)q=[P('super10')];else if(e.high5)q=[P('high5')];
 else if(e.lead)q=[P('lead')];
 else if(e.level)q=[P('level')];
 else if(tk&&st.pair[e.team+r.name+d.name]>1&&R()<.8)q=[P('twice')];
 else if(tk&&st.k[e.team+r.name]>1&&R()<.55)q=[P('again')];
 else if(!e.out&&e.pts&&r.raidPts>2&&r.raidPts<16&&R()<.5)q=[P('p'+r.raidPts)];
 else if(tk&&d.tackPts>1&&d.tackPts<6&&R()<.6)q=[P('k'+d.tackPts)];
 else if(big&&R()<.45)q=[P('noise')];
 if(q&&(left>1||e.super10||e.high5||e.lead)){cue(q,4,{ttl:5,cold:1,after:1});use(q)}
 // when a replay follows, the expert waits and talks over the pictures
 if(!(m.wait&&e.allout<0)&&left>1.3&&(big||R()<.72)){X(st.x,3,{ttl:4.5});st.x=''}}

/* during a raid: where he is, who is near him, what he is trying */
function live(){const r=m.raider,s=m.s,z=Z,u=-r.x*s,d=r.z*s,h=heat(),near=m.P.filter(p=>p.team!==r.team&&p.on&&!p.touched&&p.st!=='down').map(p=>[Math.hypot(p.x-r.x,p.z-r.z),p]).sort((a,b)=>a[0]-b[0]),V=near[0],v=Math.hypot(r.vx,r.vz),L=[];
 const at=u>1.7?'right':u<-1.7?'left':d>2.6&&Math.abs(u)<1?'mid':'',home=r.vz*s<-1.2,did=k=>z.did[k];
 if(m.touches.length||did('go')){if(home&&!did('run')&&d>1)L.push([9,'run'])}
 else{
  if(at&&at!==z.z&&d>1){L.push([5,at,()=>{z.z=at;return P(at)}])}
  if(Math.abs(u)>2.3&&d>3&&!did('corner'))L.push([4,'corner',()=>{z.did.corner=1;return P('corner')}]);
  if(V&&V[0]<2.9&&!did('spot'))L.push([2,'spot',()=>{z.did.spot=1;return P('spot')}]);
  if(!m.bonus&&m.nDef>=6&&d>2.9&&d<4.7&&!did('bline'))L.push([3,'bline',()=>{z.did.bline=1;return P('bline')}]);
  if(d>4&&!did('deep'))L.push([4,'deep',()=>{z.did.deep=1;return P('deep')}]);
  if(z.t>4&&v<1.7)L.push([1.6,'wait'])}
 if(near[2]&&near[2][0]<2.5&&d>1.5&&z.t-(z.circ||-9)>7)L.push([5,'circle',()=>{z.circ=z.t;return P('circle')}]);
 const a=pick(L);if(a){const p=a[0].k;if(p==='run')z.did.run=1;cue(a,p==='run'?3:2)}
 z.at=z.t+(a?a.reduce((q,c)=>q+c.s,0):.25)+(a?1.7-h*1.3+R()*.8:0)}
D.tick=dt=>{if(!m||!st)return;
 if(st.open){if(m.phase!=='walk')st.open=null;else if(!SND.busy()){const f=st.open.shift();if(!f)st.open=null;else{const v=f();if(v&&v.x)cue([v.x],3,{who:'x',cold:1});else if(v)cue([v],3,{cold:1})}}}
 if(!Z)return;Z.t+=m.phase==='raid'||m.phase==='struggle'?dt:0;
 if(m.phase==='raid'&&Z.t>Z.at&&SND.idle()>1.1-heat()*1)live();
 else if(m.phase==='struggle'){Z.g-=dt;if(Z.g<0&&!SND.busy()){cue([P('grip')],3);Z.g=1.9+R()*.8}}};
D.stop=()=>{m=st=Z=null};
})();
