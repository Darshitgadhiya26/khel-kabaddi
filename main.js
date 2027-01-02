/* Game shell: scene loop, cameras, controls, HUD, menus, training, cup, replays */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot,R=Math.random;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),ink=c=>FIG.lum(c)>.45?'#1d0913':'#fff6ea';
const store={get(k,d){try{return JSON.parse(SAVE.get(k))??d}catch(e){return d}},set(k,v){SAVE.set(k,JSON.stringify(v))}};
const DEF={voice:'en',sfx:true,hints:true,gfx:'auto',left:false,vib:true,cam:'classic',music:true,cin:true},cfg=Object.assign({},DEF,store.get('cfg',{}));
const pickd=Object.assign({a:0,b:1,level:1,half:90},store.get('pick',{}));const idOk=v=>Number.isInteger(v)&&v>=0&&v<12,cupIn=()=>{const c=store.get('cup',null);return c&&typeof c==='object'&&idOk(c.team)&&Array.isArray(c.opp)&&c.opp.length===3&&c.opp.every(idOk)&&Number.isInteger(c.round)&&c.round>=0&&c.round<4&&Array.isArray(c.log)&&c.log.every(s=>Array.isArray(s)&&s.length===2&&s.every(Number.isFinite))&&(!c.out||Array.isArray(c.out))?cupCut(c):null},cupLose=(c,s,w)=>{const q=[s[0]|0,Math.max(s[1]|0,(s[0]|0)+7)];c.out=q;delete c.live;c.note={w,s:q};store.set('cup',c)},cupCut=c=>{const l=c.live;if(c.note&&(typeof c.note!=='object'||!Array.isArray(c.note.s)))delete c.note;if(!l)return c;if(c.out||c.round>2||typeof l!=='object'||!Array.isArray(l.s)){delete c.live;return c}if(!l.on)return c;l.on=0;l.cut=(l.cut|0)+1;if(l.cut>1)cupLose(c,l.s,'cut2');else{c.note={w:'cut',s:l.s};store.set('cup',c)}return c},pickIn=()=>{if(!idOk(pickd.a))pickd.a=0;if(!idOk(pickd.b)||pickd.b===pickd.a)pickd.b=(pickd.a+1)%12;if(![90,180,300].includes(pickd.half))pickd.half=90;if(pickd.v!=null&&!(Number.isInteger(pickd.v)&&pickd.v>=-1&&pickd.v<=12))delete pickd.v};pickIn();
for(const k in DEF)if(typeof cfg[k]!==typeof DEF[k])cfg[k]=DEF[k];
let cup=cupIn();const CR=CAREER.load();pickd.level=cl(pickd.level|0,0,3);CR.lvl=pickd.level;
const setLevel=v=>{pickd.level=CR.lvl=cl(+v,0,3);store.set('pick',pickd)},LV=()=>KE.LEVEL[pickd.level].name;
/* how easily a raider gets out of a hold, in words */
const GR=['Easy','Medium','Hard','Very hard'],gr=p=>KE.grade(KE.esc(p)),AT=CR.NM,num4=p=>KE.four(p).map(KE.show),RT=p=>KE.show(KE.raidR(p)),DT=p=>KE.show(KE.defR(p)),rate=(p,raid)=>`<i class="rt">${raid?RT(p):DT(p)}</i>`;
const STAR_I='<svg class="si" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 .8l2.8 6 6.500.8-4.800 4.500 1.300 6.500-5.800-3.300-5.800 3.300 1.300-6.500L.7 7.600l6.500-.8z"/></svg>',COIN='<svg class="ci" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#f7b52c"/><circle cx="10" cy="10" r="6.300" fill="none" stroke="#8a4b06" stroke-width="1.800"/><path d="M7 13.500l6-7M7.500 7h5.500v5" stroke="#8a4b06" stroke-width="1.800" fill="none"/></svg>',num=n=>Number(n).toLocaleString('en-IN');
const kind=k=>{G.cup=k==='cup';G.sea=k==='season';G.run=k==='endless'};
const touchy=CG.device?CG.device!=='desktop':matchMedia('(pointer:coarse)').matches;
const weak=(navigator.deviceMemory||8)<=4;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const buzz=n=>{if(cfg.vib)try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const subF=[];let vcam;const cos=[],CX=-6.52;/* the two coaches walk their own half of the touchline */
const G=window.GAME={mode:'load',m:null,ts:1,eye:0,time:0};
let ren,scene,cam,arena,figs=[],refs=[],env,hi=cfg.gfx==='high'||(cfg.gfx==='auto'&&!touchy&&!weak),W=1,H=1,port=false,prMax=1;

/* ---------- boot ---------- */
let LODS=[];const lite=()=>cfg.gfx==='smooth';
const wait=()=>new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(()=>setTimeout(f,0));setTimeout(f,120)});
const prog=async(t,v)=>{LD(44+v*.56,t);await wait()};
async function boot(){
 if(!window.THREE){$('#lt').textContent='The 3D engine did not load. Check your connection and reload the page.';return}
 try{ren=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true,powerPreference:'high-performance'})}catch(e){$('#lt').textContent='This browser cannot show 3D graphics (WebGL is off). Try another browser.';return}guard();
 ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.98;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.setClearColor('#16060f');
 scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(50,1,.1,90);prMax=hi?Math.min(devicePixelRatio||1,2):Math.min(devicePixelRatio||1,1.6);
 await prog('Rolling out the mat',14);try{await Promise.race([Promise.all([document.fonts.load('700 40px Teko'),document.fonts.load('600 40px Teko')]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
 // soft studio reflections for skin and mat
 {const s=new THREE.Scene(),b=(c,x,y,z,w,h,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};s.background=new THREE.Color('#2b1020');b('#fff0dd',0,9,-5,14,2,5);b('#fff0dd',0,9,5,14,2,5);b('#ff8d66',-10,4,0,8,4,1.4);b('#58c7c9',0,-6,0,20,20,.5);const p=new THREE.PMREMGenerator(ren);env=p.fromScene(s,.04).texture;scene.environment=env}
 await prog('Filling the stands',34);arena=new Arena(scene,hi);arena.calm=still;if(CR.d.mat)arena.setMat(CR.d.mat);arena.onRocket=b=>{if(G.mode==='play'||G.mode==='res')SND.fx(b?'boom':'rocket')};
 await prog('Warming up the athletes',62);FIG.folds(!lite()&&!(weak&&cfg.gfx!=='high'));const geo=FIG.sculpt(hi?.017:lite()?.027:.0225),far=FIG.sculpt(.038);LODS=hi?[geo,FIG.sculpt(.025),far]:[geo,far];for(let i=0;i<14;i++){const f=new FIG.Figure(geo,env,true);figs.push(f);scene.add(f.root)}
 const rt={id:9,tag:'REF',a:'#f4eee6',b:'#241420'};for(let i=0;i<3;i++){const f=new FIG.Figure(geo,env,true);f.dress(rt,{i,name:'Referee',num:'',pow:.5});scene.add(f.root);refs.push({f,p:{id:20+i,x:i===2?0:i?6.2:-6.2,z:i===2?-7.3:0,vx:0,vz:0,yaw:i===2?0:i?-Math.PI/2:Math.PI/2,st:i===1?'talk':'fold',act:null}})}refs[0].p.x=-5.64;
 for(let t=0;t<2;t++){const f=new FIG.Figure(geo,env,true),s=t?-1:1;scene.add(f.root);cos.push({f,t,s,p:{id:23+t,x:CX,z:s*2.6,vx:0,vz:0,yaw:Math.PI/2,st:'fold',cel:null,act:null},u:0})}
 {const g2=hi?LODS[1]:far;for(let t=0;t<2;t++)subF.push([...Array(hi?5:3)].map((_,k)=>{const f=new FIG.Figure(g2,env,false),s=t?-1:1;scene.add(f.root);return{f,p:{id:40+t*5+k,team:null,x:-KE.SEAT.x,z:s*(KE.SEAT.z+k*KE.SEAT.gap),vx:0,vz:0,yaw:-Math.PI/2,st:'sit',act:null}}}))}
 vcam=new THREE.PerspectiveCamera(24,2.48,.1,90);benches();markers();UI3.boot(ren,scene);
 await prog('Switching on the floodlights',88);bind();size();addEventListener('resize',size);demo();if(lite())arena.key.castShadow=false;ren.compile(scene,cam);{const f=figs[0];f.fd=.5;f.seen(true,.001);ren.compile(scene,cam);f.seen(true,1,true)}UI3.warm(ren);try{vcam.position.set(10,4.6,0);vcam.lookAt(0,.5,0);arena.shoot(ren,vcam)}catch(e){G.noVid=true}
 SND.set({voice:cfg.voice,sfx:cfg.sfx,music:cfg.music});SND.onLine=caption;applyCfg();
 SND.mute('site',CG.muted);CG.onMute=v=>SND.mute('site',v);CG.late=v=>{SND.mute('ad',v);if(v)pause(true)};for(const n of['touchend','click','keydown'])addEventListener(n,()=>SND.wake(),{passive:true});
 try{const k=navigator.keyboard&&await navigator.keyboard.getLayoutMap();if(k)k.forEach((v,c)=>{if(/^[a-z]$/i.test(v))KL[c]=v.toUpperCase()})}catch(e){}LES=lessons();
 await prog('Ready',100);{const L=$('#load');if(still)L.remove();else{L.classList.add('go');setTimeout(()=>L.remove(),850)}}CG.loaded();try{window.focus()}catch(e){}
 // new players land straight in play; everyone else gets the menu
 if(P2.boot()){store.set('seen',1);go('menu');go('join')}else if(store.get('seen',0))go('menu');else first();B.greet();requestAnimationFrame(loop);
}
/* one bench for each team beside the mat, with a back panel in the club's colour */
const bnch=[],bnch2=[];
function benches(){const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.6}),S=KE.SEAT,l=S.gap*6+.72,box=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;scene.add(o);return o},seat=M('#f1e6d8'),leg=M('#34122a');
 for(const s of[1,-1]){const l2=S.gap*4+.72,z2=s*(S.z+S.gap*2),m2=M('#e2472f');bnch2.push(m2);box(.46,.08,l2,seat,-S.x,.4,z2);box(.3,.36,l2-.4,leg,-S.x,.18,z2);box(.07,.5,l2,m2,.27-S.x,.68,z2);box(.075,.07,l2,seat,.27-S.x,.96,z2);
  const z=s*(S.z+S.gap*3),m=M('#e2472f');bnch.push(m);box(.46,.08,l,seat,S.x,.4,z);box(.3,.36,l-.4,leg,S.x,.18,z);box(.07,.5,l,m,S.x-.27,.68,z);box(.075,.07,l,seat,S.x-.27,.96,z);
  // water box at the end of each bench
  box(.42,.34,.5,M('#2f7fb0'),S.x+.02,.17,s*(S.z+S.gap*6+.78));box(.44,.06,.52,seat,S.x+.02,.36,s*(S.z+S.gap*6+.78))}}
let szK='';function size(){const k=[innerWidth,innerHeight,G.pr||prMax].join();if(k===szK)return;szK=k;W=innerWidth;H=innerHeight;port=H>W;if(arena)arena.nar=port;ren.setPixelRatio(G.pr||prMax);ren.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}

/* ---------- floor markers and particles ---------- */
let ringS,ringR,arcs=[],dust,reach,ringB,rbT=0;
function markers(){
 const M=(g,c,o)=>{const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,toneMapped:false,fog:false}));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);return m};
 ringS=M(new THREE.RingGeometry(.44,.54,40),'#fff6ea',.95);ringR=M(new THREE.RingGeometry(.5,.56,40),'#ff5a3c',.8);
 reach=M(new THREE.RingGeometry(1.3,1.35,48,1,Math.PI/2-.8,1.6),'#fff6ea',.4);
 ringB=M(new THREE.RingGeometry(.86,1,48),'#ffc53d',.9);
 for(let i=0;i<4;i++){const a=M(new THREE.CircleGeometry(1,20,Math.PI/2-.42,.84),'#ff3d22',.5);arcs.push(a)}
 const n=60,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3).fill(-9),3));g.setAttribute('a',new THREE.BufferAttribute(new Float32Array(n),1));
 dust=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new THREE.Vector4(1,.93,.86,.34)}},vertexShader:'attribute float a;varying float v;void main(){v=a;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=(1.3-a)*260./-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:'varying float v;uniform vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c.rgb,v*c.a*smoothstep(.5,.1,d));}'}));dust.frustumCulled=false;dust.d=[...Array(n)].map(()=>({l:0}));dust.i=0;scene.add(dust);
}
function puff(x,z,n=14,s=1){while(n--){const d=dust.d[dust.i=(dust.i+1)%60],a=R()*6.3,v=(.5+R()*1.8)*s;d.l=1;d.x=x;d.y=.08+R()*.15;d.z=z;d.vx=Math.cos(a)*v;d.vz=Math.sin(a)*v;d.vy=.3+R()*.7}}
function burst(x,z){ringB.position.set(x,.03,z);ringB.visible=true;rbT=.001;puff(x,z,18,1.4)}
function dustStep(dt){if(rbT>0){rbT+=dt*1.9;const u=Math.min(1,rbT),e=1-(1-u)*(1-u);ringB.scale.setScalar(.3+e*2.6);ringB.material.opacity=.9*(1-u);if(rbT>=1){rbT=0;ringB.visible=false}}const p=dust.geometry.attributes.position,a=dust.geometry.attributes.a;dust.d.forEach((d,i)=>{if(d.l>0){d.l-=dt*1.5;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.vx*=.95;d.vz*=.95;d.vy*=.95;p.setXYZ(i,d.x,d.y,d.z);a.setX(i,Math.max(0,d.l))}else a.setX(i,0)});p.needsUpdate=a.needsUpdate=true}

/* ---------- match wiring ---------- */
let dressed='';const later=[];/* substitutes are dressed one a frame, so a match starts without a hitch */
const who=(T,p)=>[T.id,T.a,T.b,T.tag,T.pat||'',p.i,p.name,p.num,p.star||'',T.cap===p.i,T.slvR===p.i,T.slvT===p.i,p.lk||''].join('|');
function wear(f,T,p,small){const k=who(T,p);if(f.wk!==k){f.wk=k;f.dress(T,p,small)}}
const man=p=>({...p,i:p.sq,pow:p.base?p.base.pow:p.pow});
function dress(A,B){[A,B].forEach((T,t)=>{T.squad.slice(0,7).forEach((p,i)=>wear(figs[t*7+i],T,p));const k=[T.id,T.a,T.b,T.tag,T.coach].join('|');if(cos[t].k!==k){cos[t].k=k;cos[t].f.dress(T,{i:13,name:T.coach,num:'',pow:1.35,coach:true});bnch[t].color.set(T.a);bnch2[t].color.set(T.a)}seats(t,T,(T.bench||T.squad.slice(7)).concat(T.out||[]))});
 const k=[A.id,B.id,A.a,B.a,A.b,B.b,A.tag,B.tag,A.name,B.name].join('|');if(k!==dressed){dressed=k;arena.fans(A,B)}}
function seats(t,T,L){subF[t].forEach((o,k)=>{const p=L[k];if(p&&o.f.wk!==who(T,p)&&!o.go)later.push([o,T,p])})}
function newMatch(o){
 const A=o.teams[0],B=o.teams[1];dress(A,B);buf.length=0;if(G.rep){G.rep=null;$('#rep').classList.add('hide');$('#tags').classList.remove('hide')}G.repAt=0;G.cap=0;G.soft3=false;G.eye=G.slow=G.hit=G.shake=0;
 G.m=new KE.Match(Object.assign({emit:(n,e)=>G.on&&G.on(n,e)},o));
 G.m.step(0);if(G.m.phase!=='walk')G.m.P.forEach(p=>{if(p.on){p.x=p.hx||0;p.z=p.hz||0}});if(arena.trophy)arena.trophy.visible=false;G.snap=true;board();return G.m}
function demo(){G.on=(n,e)=>{if(n==='end'&&(e.pts||e.dpts)){excite(.8);if(e.dpts)puff(e.raider.x,e.raider.z,10)}if(n==='half')G.m.resume();if(n==='full')demo()};const nT=TEAMS.length,a=Math.floor(R()*nT);newMatch({teams:[TEAMS[pickd.a],TEAMS[pickd.a===a?(a+3)%nT:a]],user:false,level:1,half:200});G.mode='menu'}
const sco=m=>m.so?m.so.s:m.score;
function board(){const m=G.m;if(!m)return;if(m.so){arena.show(m.teams[0],m.teams[1],m.so.s,m.golden?'GOLDEN RAID':'TIE-BREAKER');return}if(m.o.endless){arena.show(m.teams[0],{a:'#34122a',tag:'BEST'},[num(m.score[0]),num(Math.max(CR.d.best,m.score[0]))],'WAVE '+m.wave);return}arena.show(m.teams[0],m.teams[1],m.score,m.golden?'SUDDEN DEATH':m.half===1?'FIRST HALF':'SECOND HALF')}
function startMatch(o){SND.start();SND.hush();SND.music(false);G.last=o;G.toQ=G.subQ=false;$('#tob').classList.add('hide');G.train=null;$('#coach').classList.add('hide');G.prize=[];G.grew=null;G.tipAt=-99;G.tipL='';tipOff();
 G.bond=[];const plainT=t=>({...t,cap:t.star.i}),T=o.two||o.fair?o.teams.map(plainT):[CR.mine(o.teams[0],!!o.sea),CR.rival(o.teams[1],o.teams[0].id,o.level)],wk=!!o.walkout&&!still;TALK.stop();P2.off();toGround(o.venue??o.teams[0].id);
 G.on=onEvent;G.mode='play';newMatch({toss:!o.endless,...o,teams:T,walkout:wk});P2.two(!!o.two);G.m.tk={caught:{},breath:0,last:null};show('play');hudTeams();G.paused=false;excite(.7);SND.fx('dhol',12,.8);TALK.start(G.m,wk);arena.wave();
 G.m.plan=B.plan();B.begin(o);G.hello=()=>{const h=B.hello(o);h?toast(h[0],h[1],'#fff6ea'):toast(o.title||'First half',o.sub||`${o.teams[0].name} v ${o.teams[1].name}, ${KE.LEVEL[o.level].name.toLowerCase()}`,'#fff6ea')};if(!wk)G.hello()}
/* where the match is played: a club's own hall, or 12 for the village ground */
const toGround=v=>{arena.setVenue(v,v===12?'':TEAMS[v].city);dust.material.uniforms.c.value.set(...(v===12?[.86,.6,.38,.62]:[1,.93,.86,.34]))},vName=v=>v===12?'Village ground, mud court':TEAMS[v].city||TEAMS[v].name;
/* a quick match opens with the walk-out once per visit; season and cup matches always do */
function quick(o){kind('');startMatch({...o,walkout:!G.walked});G.walked=true}
let exT=.3;const excite=x=>{exT=Math.max(exT,x)};

function onEvent(n,e){
 const m=G.m,mine=m.isUserRaid(),X=(x,l)=>{excite(x);SND.cheer(x,l)};
 track(n,e,mine);
 /* blows are felt: bodies jolt the way they were hit */
 if(e){const F=p=>p&&figs[p.id],kn=(p,q,w)=>{const f=F(p);if(f&&q)f.knock(p.x-q.x,p.z-q.z,w)};
  if(n==='touch'){kn(e.p,e.raider,e.how==='frog'?0:e.how==='hand'||e.how==='run'?1.5:2);if(e.how==='frog')F(e.p).im[5]+=2.2}else if(n==='hold'){const w=cl(e.J/110,1,3);kn(e.raider,e.p,w);kn(e.p,e.raider,w*.45)}else if(n==='join')kn(m.raider,e.p,1.5);else if(n==='dash')kn(m.raider,e.p,3);else if(n==='bump')kn(e.p,e.raider,3);else if(n==='escape')m.active(1-m.turn).forEach(p=>{if(hyp(p.x-m.raider.x,p.z-m.raider.z)<1.3)kn(p,m.raider,2.2)});else if(n==='miss'&&F(e.p))F(e.p).knock(Math.sin(e.p.yaw),Math.cos(e.p.yaw),1.3)}
 switch(n){
  case'walk':arena.jets(3.8,[[-7.25,1.5],[7.25,-1.5]]);arena.led('HERE THEY COME','#b3261c');G.wkS=0;G.cut=true;break;
  case'sub':{const T=m.teams[e.t];const w=e.was,o=subF[e.t][e.k]||subF[e.t][subF[e.t].length-1];wear(figs[e.p.id],T,man(e.p));if(w){e.p.jmp=true;e.p.seen=true;if(o&&o.f.wk){wear(o.f,T,man(m.bench[e.t][e.k]),true);Object.assign(o.p,{x:w.x,z:w.z,yaw:w.yaw,vx:0,vz:0,st:'idle',way:null,v:0});o.go=o.jm=true}}seats(e.t,T,m.bench[e.t].map(man).concat(T.out||[]));if(e.t||G.mode==='play'&&m.phase!=='timeout')chip(`${e.p.name} on for ${e.off.name}`,e.t?'':'ok');if(e.t===0&&m.tk)m.tk.sub=(m.tk.sub||0)+1;break}
  case'timeout':timeOn(e.t);break;
  case'toss':$('#wk').classList.add('hide');P2.toss(m);G.cut=true;break;
  case'combo':if(mine||m.o.two){pop(e.p,'Combo x'+e.n);SND.fx('ready');if(e.n>2){excite(.7);SND.cheer(.5,1)}}break;
  case'shootout':toast('Tie-breaker','Five raids each, a new raider every time','#ffc53d');SND.fx('dhol',10,.8);X(1,3);hudTeams();arena.led('TIE-BREAKER','#b3261c');break;
  case'foul':P2.card(m,e);SND.fx('whistle',.9);break;
  case'fixed':P2.fixed(m,e);board();hudTeams();btns();break;
  case'pre':B.goalSay(m);$('#tob').classList.add('hide');if(G.toQ){G.toQ=false;if(m.to[0]>0)m.wantTo=0}if(G.subQ){G.subQ=false;setTimeout(()=>{if(G.m===m&&G.mode==='play'&&m.phase==='pre'&&!G.paused){pause(true);go('subs')}},60)}m.P.forEach(p=>p.cel=null);if(!$('#wk').classList.contains('hide')){$('#wk').classList.add('hide');G.hello&&G.hello();arena.led('KHEL KABADDI')}board();btns();pickUI(e);if(m.tk&&!m.o.two&&!(m.half===1&&m.raids<1))coachTip(m,e);P2.pre(m,e);if(e.dod){toast('Do or die',mine?'Score on this raid or you are out':'They must score or lose the raider');}
   if(m.clock<=60&&m.half===2&&m.clock>0&&!m.f60){m.f60=1;TALK.ev('lastmin',{})}break;
  case'raid':buf.length=0;$('#pick').classList.add('hide');$('#rcard').classList.add('hide');SND.fx('whistle',.35);btns();SND.chant(.32);under(m);break;
  case'move':SND.fx('whoosh');break;
  case'star':{const T=m.teams[e.p.team],u=e.p.team===0;G.starT={p:e.p,t:1.3};toast(e.p.sn||T.star.n,e.p.name,u?'#ffc53d':T.a,2);SND.fx('star');X(.95,2);burst(e.p.x,e.p.z);if(u){G.slow=.35;buzz([30,20,60])}btns()}break;
  case'starready':if(e.t===0){SND.fx('ready');chip('Star move ready','gold')}break;
  case'bump':SND.fx('thud');G.shake=.3;buzz(60);puff(e.p.x,e.p.z,12,1.1);break;
  case'wave':break;
  case'lineout':pop(e.p,'Out of court');chip(`${e.p.name} stepped over the line: 1 point to the raiders`,'');SND.fx('whistle',.4);if(m.human(e.p.team))buzz([60,40,60]);G.edge=1;break;
  case'baulk':chip('Baulk line crossed','ok');if(mine)SND.fx('tick');break;
  case'bonus':pop(e.p,'Bonus');SND.fx('score');X(.5,1);break;
  case'touch':SND.fx('slap');buzz(35);pop(e.p,(TECH[e.how]||['Touch'])[0]);if(TECH[e.how]&&(mine||m.o.two)){SND.fx('ready');excite(.7);if(e.how==='frog'){G.slow=.4;puff(e.raider.x,e.raider.z,8,.8)}}puff(e.p.x,e.p.z,5,.6);X(.6,1.2);if(mine&&e.n===1&&!m.o.train&&!(G.starT&&G.starT.t>.2))toast('Get home','Cross the midline to bank it','#0f8b8d',1);break;
  case'strike':SND.fx('whoosh');break;
  case'evade':{SND.fx('whoosh');pop(e.raider,{jump:'Lion jump',frog:'Frog jump',dubki:'Dubki',dodge:'Dodge'}[e.how]);X(.75,1.4);puff(e.p.x,e.p.z,8);if(mine||m.sel===e.p){G.slow=.55;SND.fx('slow');buzz(20)}G.wow=true}break;
  case'miss':SND.fx('thud');puff(e.p.x,e.p.z,8);break;
  case'dash':SND.fx('grab');buzz(60);G.shake=.25;break;
  case'hold':G.hold0=e.p;if(mine&&m.tk){m.tk.caught[e.n]=(m.tk.caught[e.n]||0)+1;m.tk.last=e.n}SND.fx('grab');buzz([50,30,50]);G.hit=still?0:.09;G.shake=cl(e.J/700,.2,.45);puff(e.raider.x,e.raider.z,8);X(.8,2.4);G.held=true;btns();break;
  case'join':SND.fx('grab');G.shake=.14;break;
  case'escape':SND.fx('score');G.shake=.3;toast(mine?'Broke free':'He slips out',mine?'Run for the line':'Chase him down','#0f8b8d',1);X(1,2);buzz(90);btns();break;
  case'lowbreath':SND.fx('heart');break;
  case'timelow':break;
  case'nobreath':SND.fx('tick');break;
  case'mood':if(G.mode==='play'&&!m.o.train)setTimeout(()=>{if(G.m===m&&G.mode==='play')chip(e.k>0?`${e.p.name} is full of confidence`:`${e.p.name} is losing confidence`,e.p.team?'':e.k>0?'gold':'')},700);break;
  case'read':chip(`They are reading your ${RD[e.k]||'moves'}. Mix it up`,'');G.readN=(G.readN||0)+1;break;
  case'switch':SND.fx('tick');break;
  // the far corner is on his way
  case'swing':if(e.mine){if((G.swN=(G.swN||0)+1)<=6||G.swN%3===0)chip(`${KE.SPOT[e.side>0?0:6]} brings the chain${G.swN<=6?`: ${touchy?'tap Chain':kl('L')+' to strike'}`:''}`,'cam')}else if(m.L.hint<1&&m.turn===0)chip('Chain coming from behind you','cam');break;
  case'trap':chip('Trapped in the corner!','gold');break;
  case'end':onEnd(e);under(m);B.end2(m,e);break;
  case'half':B.goalAt(m,'half');SND.hush();SND.fx('whistle',.9);setTimeout(()=>G.mode==='play'&&results(false),1100);break;
  case'second':toast('Second half','',"#fff6ea");m.f60=0;break;
  case'golden':toast('Golden raid','One raid each. Score and stop them to win','#ffc53d');break;
  case'full':{const mine=()=>m.men(0).map(p=>({t:m.teams[0].id,sq:p.sq,r:p.raidPts,k:p.tackPts,id:p.pid,n:p.name,u:p.num,rd:p.raids,tk:p.tacks,c:p.tal,hurt:p.hurt}));delete(cup||{}).live;SND.chant(0);SND.fx('whistle',1.3);if(m.o.endless){runOver();break}$('#tob').classList.add('hide');
   const u=e.win,lvl=m.o.level;if(m.o.two){e.gold=false;X(1,5);G.gold=null;const w=u<0?1:0;m.P.forEach(p=>{if(p.team===w)p.cel=p===e.mvp?'twirl':['flex','point','roar','twirl',null][p.i%5]});arena.fire([m.teams[w].a,'#ffc53d'],w?1:-1,15,.32);setTimeout(()=>G.m===m&&G.mode==='play'&&results(true,e),3600);break}X(1,5);let gold=false;G.out=null;
   if(G.sea){G.out=CR.record(m.score,u,[...mine(),...m.men(1).map(p=>({t:m.teams[1].id,sq:p.sq,r:p.raidPts,k:p.tackPts}))]);awards(G.out);gold=!!(G.out.over&&G.out.over.reached==='champion');G.prize.push(['Season match',G.out.coins]);B.goalEnd(m,u)}
   else{const c=Math.round(((u>0?40:u?12:20)+m.score[0])*CR.MUL[lvl]);CR.earn(c);G.prize.push([u>0?'Match won':'Match played',c]);if(G.cup&&cup){if(!CR.okPs(cup.ps))cup.ps={m:0,from:cup.round+1,p:{}};CR.book(cup.ps,mine());CR.bookAll(m.teams[0].id,mine());store.set('cup',cup)}if(G.cup&&cup&&cup.round===2&&u>0){gold=true;const cc=Math.round(400*CR.MUL[lvl]);CR.earn(cc);G.prize.push(['Khel Cup',cc])}}
   if(m.derby&&u>0){CR.earn(60);G.prize.push([m.derby==='Derby'?'Derby won':m.derby+' won',60])}
   G.grew=CR.grow(TEAMS.find(t=>t.id===m.teams[0].id)||m.teams[0],m.men(0));G.bond=m.teams[0].pairs?CR.bond(m.teams[0],m.tog,m.togN,m.men(0)):[];G.lvl=CR.addXp((20+m.score[0]+(u>0?30:0))*CR.MUL[lvl]);CR.d.played++;
   if(u>0){tro('win');if(lvl===2)tro('hard');if(lvl===3)tro('extreme');if(G.cup&&cup&&cup.round===2)tro('cup')}if(G.out&&G.out.over&&G.out.over.reached==='champion')tro('season');if(CR.d.streak>=7)tro('streak7');P2.done(m,e);
   const w=u<0?1:0,CE=['flex','point','roar','twirl',null];if(u)m.P.forEach(p=>{if(p.team===w)p.cel=p===e.mvp?'twirl':CE[p.i%5]});G.gold=null;
   if(u>0||(G.cup&&u<0))arena.fire([m.teams[w].a,'#ffc53d','#fff0d0',m.teams[w].b],w?1:-1,gold?9:15,.32);if(u>0)arena.jets(3);
   e.gold=gold;SND.fx('dhol',16,.8);arena.led(gold?'CHAMPIONS':'FULL TIME','#b3261c');setTimeout(()=>{if(G.m!==m||G.mode!=='play')return;const end=()=>results(true,e);gold?B.start(w,e,'Champions',G.sea?`Season ${CR.d.season.n}`:'Khel Cup',end):end()},gold?3200:3600)}break;
 }
 if(!(n==='full'&&m.o.endless))TALK.ev(n,e);
}
/* trophies for the season's best raider and defender */
const awards=o=>{if(o&&o.over)(o.over.aw||[]).forEach(a=>a.mine&&tro(a.o==='r'?'topr':'topt'))};
/* everything the daily challenge can count */
function track(n,e,mine){if(G.train||G.m.o.two)return;
 const P=(ev,k,set)=>CR.event(ev,k,set).forEach((w,i)=>{G.prize.push([w.text,w.coins]);setTimeout(()=>{if(G.mode==='play'){toast(w.text==='All three missions'?'All missions done':'Mission done',`${w.text}: +${w.coins} coins`,'#ffc53d');SND.fx('score');SND.fx('ready')}},900+i*1700)});
 if(n==='touch'&&mine){P('touch');if(/toe|back|sting|tip/.test(e.how))P('kick')}else if(n==='evade'&&mine)P(e.how==='frog'?'jump':e.how);else if(n==='bonus'&&mine)P('bonus');else if(n==='star'&&!e.p.team)P('star');else if(n==='wave')P('wave',e.n,true);
 else if(n==='end'){if(!mine&&e.dpts)P('tackle',e.dpts);if(mine&&e.superRaid)P('super');if(e.allout===1)P('allout');if(mine&&e.superRaid)tro('super');if(e.allout===1)tro('allout');if(mine&&e.super10)tro('super10');if(!mine&&e.high5)tro('high5');CR.flush()}
 else if(n==='full'&&!G.run){P('match');if(G.m.tk&&G.m.tk.to)P('timeout');if(e.win>0){if(G.m.o.level>0)P('win');if(G.sea)P('season');if(G.m.tk&&G.m.tk.sub>1)P('sub',2,true)}CR.flush()}}
function tro(id){const t=CR.trophy(id);if(!t)return;G.prize&&G.prize.push(['Trophy: '+t.name,t.coins]);setTimeout(()=>{if(G.mode==='play'){toast('Trophy won',`${t.name}: +${t.coins} coins`,'#ffc53d');SND.fx('star')}},1500)}
const WHY={foul:'Foul',timeout:'Raid clock ran out',breathout:'Out of breath',nobaulk:'Never crossed the baulk line',lineout:'Stepped out of court',dashout:'Pushed out of court',dodfail:'No points on do or die',tackle:'Raider down'};
const SIGN=['twirl','flex','roar','point'];
/* a season or cup match counts from its first raid */
function under(m){if(G.sea)CR.under(m.score);else if(G.cup&&cup&&cup.live&&m.o.user){cup.live.on=1;cup.live.s=[m.score[0],m.score[1]];store.set('cup',cup)}}
function onEnd(e){
 const m=G.m,A=m.teams,mine=e.user;if(m.o.endless)return runEnd(e);if(m.tk&&mine){if(e.why==='breathout'){m.tk.breath++;m.tk.last='breath'}else if(!e.out)m.tk.last=null}tipOff();
 if(!e.out&&e.pts>1)e.raider.cel=e.superRaid?SIGN[A[e.team].id%4]:'point';if(e.out&&e.tacklers[0])e.tacklers[0].cel=e.superTackle?SIGN[A[1-e.team].id%4]:'roar';G.close=e.superRaid;SND.chant(0);if(e.why!=='foul')SND.fx('whistle',.5);board();P2.best(m,e);hudTeams();btns();
 const good=(mine&&e.pts>0&&!e.out)||(!mine&&e.dpts>0);
 if(e.tacklers.length&&e.out){G.shake=.2;if(!still)G.slow=.75}
 let k,t,s='';const nm=e.raider.name;
 if(!e.out){if(e.superRaid){k='super';t='Super raid';s=`${nm} +${e.pts}`}else if(e.pts){k=e.pts===1?'safe1':'safe2';t=`Raid +${e.pts}`;s=nm+(e.why==='drag'?' drags them over the line':e.lo&&e.lo.length?', with a defender over the line':e.tech?' and a technical point':'')}else{k='empty';t='Empty raid';s=m.empty[e.team]===2?'Next one is do or die':''}}
 else{k=e.superTackle?'supertackle':e.why==='tackle'?'tackle':e.why==='dodfail'?'empty':e.why;t=e.superTackle?'Super tackle +2':e.why==='tackle'?'Tackle +1':'Raider out +1';s=(e.tacklers[0]?`${e.tacklers[0].name} takes ${nm}`:WHY[e.why])+(e.bonus&&e.pts?', bonus stands':'')+(e.lo&&e.lo.length?', and a defender stepped out too':'')}
 const col=e.out?A[1-e.team].a:e.pts?A[e.team].a:'#34122a';toast(t,s,col);
 const big=e.superRaid||e.superTackle||e.allout>=0;excite(big?1:e.pts||e.dpts?.8:.3);if(e.pts||e.dpts){SND.cheer(big?1:.75,big?4:2.2);SND.fx(big?'dhol':'score',6)}
 if(big){arena.wave();arena.jets(1.6);arena.led(t.toUpperCase(),'#b3261c');setTimeout(()=>G.m===m&&arena.led('KHEL KABADDI'),6000)}
 if(e.allout>=0){setTimeout(()=>{if(G.m===m&&G.mode==='play'){toast('All out +2',A[e.allout].name+' are wiped out','#e2472f');SND.cheer(1,4);SND.fx('dhol',12,.7);arena.fire([A[1-e.allout].a,'#ffc53d','#fff0d0',A[1-e.allout].b],e.allout?1:-1,11,.27)}},1300)}
 G.endT=G.time;if(e.why==='foul'){G.wow=false;m.wait=true;setTimeout(()=>{if(G.m===m)m.wait=false},2600);return}if(e.call){G.wow=false;m.wait=true;P2.close(m,e);return}
 const showIt=big||e.pts>1||(e.why==='tackle'&&R()<.4)||(G.wow&&e.pts&&R()<.7);G.wow=false;
 if(showIt&&!still&&!m.o.train){m.wait=true;G.repAt=G.time+(e.allout>=0?5:2.1)}
 else if(e.allout>=0){m.wait=true;G.repAt=G.time+4.4}
}

/* ---------- replay ---------- */
const buf=[];
function record(){const l=buf[buf.length-1];if(l&&G.time-l.t<.03)return;buf.push({t:G.time,f:figs.map(f=>{const a=f.save();a[74]=f.vis?1:0;return a})});while(buf.length&&G.time-buf[0].t>8)buf.shift()}
/* replays play on the stadium screen: first the broadcast camera, then a closer look at the finish from another place */
function startReplay(){if(buf.length<3){const f=G.rvw;G.rvw=null;G.m.wait=false;if(f)f();return}if(G.rvw)return startReview();const t1=G.endT+.55,t0=Math.max(buf[0].t,G.endT-2.5);if(t1-t0<.8){G.m.wait=false;return}const V=['low','top','end','rail'];let v;do v=V[Math.floor(R()*4)];while(v===G.repV);G.repV=v;
 G.repN=(G.repN||0)+1;G.rep={t:t0,t0,t1,i:0,v:'cast',side:R()<.5?-1:1,sp:.72,full:1,next:{t:Math.max(t0,G.endT-1.15),v,sp:.4,full:1},age:0};G.vt=9;TALK.replay();repOn('Replay','');$('#rep').className='cl'}
function repOn(t,q){G.cut=true;$('#rep').className='';$('#rep b').textContent=t;$('#rep em').innerHTML=q;$('#hud').classList.add('hide');$('#ctl').classList.add('hide');$('#tags').classList.add('hide');$('#toast').classList.remove('on')}
/* a video review: once on the big screen, then full screen and very slow with a ring on the spot, then the answer */
function startReview(){const v=G.rvw,L=buf[buf.length-1].t,at=cl(v.at,buf[0].t+.25,L-.1),t0=Math.max(buf[0].t,at-1.3);
 G.repN=(G.repN||0)+1;G.rep={t:t0,t1:Math.min(L,at+.75),i:0,v:'cast',full:1,side:R()<.5?-1:1,sp:.8,age:0,rv:v,hold:2,next:{t:Math.max(buf[0].t,at-.5),t1:Math.min(L,at+.12),v:'spot',sp:.2,full:1}};G.vt=9;repOn('Video review',v.q)}
function endReplay(){if(!G.rep)return;G.rep=null;G.cut=true;$('#rep').classList.add('hide');$('#tags').classList.remove('hide');if(G.mode==='play'){$('#hud').classList.remove('hide');$('#ctl').classList.remove('hide')}if(G.rvw){const f=G.rvw;G.rvw=null;f();return}const m=G.m;P2.rpSeen();m.wait=false;m.pt=m.phase==='post'&&m.last.may&&m.snap&&m.rv[0]>0?1.4:99}
function repStep(rt){const p=G.rep;p.age+=rt;p.t+=rt*p.sp;while(p.i<buf.length-2&&buf[p.i+1].t<p.t)p.i++;if(p.t<p.t1&&p.i<buf.length-2)return;if(p.next){const n=p.next;p.t=p.t0=n.t;p.v=n.v;p.sp=n.sp;if(!p.rv){const e=$('#rep');e.className='';void e.offsetWidth;e.className='cl'}if(n.t1)p.t1=n.t1;p.full=!!n.full;p.i=0;p.z=null;p.next=null;p.cp=null;p.la=null}else if(p.hold>0){if(!p.said){p.said=1;$('#rep').className=p.rv.yes?'yes':'no';$('#rep em').innerHTML=p.rv.a;SND.fx(p.rv.yes?'ready':'thud');SND.fx('dhol',4)}p.hold-=rt}else endReplay()}
/* the close look. Seen from whichever side has fewer bodies in the way */
let spotM=null;
function spotCam(c){const p=G.rep,v=p.rv,a=buf[p.i],b=buf[Math.min(p.i+1,buf.length-1)],q=cl((p.t-a.t)/Math.max(.001,b.t-a.t),0,1);figs.forEach((f,i)=>f.load(a.f[i],b.f[i],q));
 const r=figs[G.m.last.raider.id].root.position;if(p.v!=='spot'){tvCam('cast',r,G.m.last);c.position.copy(vcam.position);c.lookAt(port?r.x:r.x*.6,.6,port?r.z:vcam.position.z*.35+r.z*.65);c.fov=port?46:29;c.updateProjectionMatrix();if(spotM)spotM.visible=false;return}
 const d=v.p?figs[v.p.id].root.position:null;let x,y,z,nx,nz;if(d){const k=Math.max(.01,hyp(d.x-r.x,d.z-r.z));x=lerp(r.x,d.x,.76);z=lerp(r.z,d.z,.76);y=/toe|back|sting/.test(v.p.th||'')?.78:1.05;nx=(d.z-r.z)/k;nz=-(d.x-r.x)/k}else{x=r.x;z=r.z<0?-4.75:4.75;y=.05;nx=1;nz=0}
 const D=port?4.7:3.5,inWay=(f,s)=>{const o=f.root.position,u=(o.x-x)*nx*s+(o.z-z)*nz*s,w=Math.abs((o.x-x)*nz-(o.z-z)*nx);return f.root.visible&&o!==r&&o!==d&&u>.35&&u<D+.7&&w<.45+u*.2};if(!p.sd){const n=s=>figs.reduce((k,f)=>k+(inWay(f,s)?1:0),Math.abs(x+nx*s*D)>7?1.5:0);p.sd=n(1)<=n(-1)?1:-1}
 figs.forEach(f=>{if(inWay(f,p.sd))f.root.visible=false});
 const w={x:cl(x+nx*p.sd*D,-7,7),y:d?1.5:.8,z:z+nz*p.sd*D,tx:x,ty:d?.92:.35,tz:z},kk=1-Math.exp(-Math.min(.1,p.age-(p.la==null?p.age:p.la))*5);p.la=p.age;p.cp=p.cp||w;for(const k in w)p.cp[k]+=(w[k]-p.cp[k])*kk;const o=p.cp;c.position.set(o.x,o.y,o.z);c.fov=port?54:42;c.updateProjectionMatrix();c.lookAt(o.tx,o.ty,o.tz);
 if(!spotM){spotM=new THREE.Mesh(new THREE.RingGeometry(.27,.31,48),new THREE.MeshBasicMaterial({color:'#fff6ea',transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));spotM.renderOrder=9;scene.add(spotM)}
 spotM.visible=true;spotM.position.set(x,y,z);if(d)spotM.quaternion.copy(c.quaternion);else spotM.rotation.set(-Math.PI/2,0,0);spotM.scale.setScalar(p.said?1.15:1.25+Math.sin(p.age*7)*.12);spotM.material.color.set(p.said?(v.yes?'#5dff9b':'#ff5a3c'):'#ffd23f')}
/* shadows on or off in the middle of a match. Taking the light's shadow away makes the phone build every shader again, which stops the picture for a second or more.
   So the shadow box is made empty instead: nothing is drawn into it and nothing is read from it */
const shOn=v=>G.noSh?(G.shQ=(G.shQ||0)-1)>=0:v;
function shadows(on){const k=arena.key,c=k.shadow.camera;if(k.castShadow){c.near=on?4:.1;c.far=on?26:.2;c.updateProjectionMatrix()}else if(on){c.near=4;c.far=26;c.updateProjectionMatrix();k.castShadow=true}G.noSh=!on;G.shQ=2;blob(!on)}
/* draw one frame: the match, or the close look at a review */
function draw(){const p=G.rep,SM=ren.shadowMap;SM.autoUpdate=false;if(!p||!p.full){
  // above about 90 frames a second the shadows are redrawn every other frame: nobody can see it and it saves a third of the work
  SM.needsUpdate=shOn(!(fast()&&(G.kS=!G.kS)));
  // through his eyes his own head must not be in the way
  const hb=G.eyes&&!G.rep&&figs[G.m.P.indexOf(G.m.raider)].bones[4];if(hb)hb.scale.setScalar(.001);ren.render(scene,cam);if(hb)hb.scale.setScalar(1);if(!p)UI3.draw(ren);return}
 SM.needsUpdate=shOn(true);if(!p.rv){if(buf[p.i])drawReplay(p);else ren.render(scene,cam);return}
 const S=figs.map(f=>f.save()),O=[...refs.map(r=>r.f),...cos.map(c=>c.f)].map(f=>[f,f.root.visible]),C={p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov};spotCam(cam);O.forEach(([f])=>f.root.visible=f.root.visible&&hyp(f.root.position.x-cam.position.x,f.root.position.z-cam.position.z)>2.6);
 ren.render(scene,cam);if(spotM)spotM.visible=false;figs.forEach((f,i)=>f.load(S[i],S[i],0));O.forEach(([f,v])=>f.root.visible=v);cam.position.copy(C.p);cam.quaternion.copy(C.q);cam.fov=C.f;cam.updateProjectionMatrix()}
/* a replay fills the screen: the men in the move, the mat and nothing else. No rings, tags, light beams or people standing in the way */
function drawReplay(p){const m=G.m,S=figs.map(f=>f.save()),e=m.last,rf=figs[e.raider.id],key=new Set([rf,...e.tacklers.map(q=>figs[q.id]),...e.touches.map(q=>figs[q.id])]),C={p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov},V=[],hide=o=>{if(o&&o.visible){V.push(o);o.visible=false}};
 const a=buf[p.i],b=buf[Math.min(p.i+1,buf.length-1)],q=cl((p.t-a.t)/Math.max(.001,b.t-a.t),0,1);figs.forEach((f,i)=>f.load(a.f[i],b.f[i],q));
 // the camera glides after the raider instead of copying every step he takes
 const h=rf.bones[0].getWorldPosition(sV),k=p.fx?1-Math.exp(-Math.min(.05,p.age-p.fa)*6):1;p.fa=p.age;p.fx=p.fx||{x:h.x,z:h.z};p.fx.x+=(h.x-p.fx.x)*k;p.fx.z+=(h.z-p.fx.z)*k;
 const F=p.fx,asp=W/H;let hw; // hw = metres of picture to show on each side of him
 if(p.v==='cast'){cam.position.set(8.8,3.5,F.z*.72);cam.lookAt(F.x*.94,.72,F.z);hw=port?1.75:3.3}
 else{tvCam(p.v,F,e);cam.position.copy(vcam.position);cam.lookAt(F.x,p.v==='top'?.3:.68,F.z);hw=port?1.35:2.5}
 const D=hyp(cam.position.x-F.x,cam.position.y-.7,cam.position.z-F.z);cam.fov=cl(2*Math.atan(hw/D/asp)*180/Math.PI,18,62);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 [ringS,ringR,ringB,reach,spotM,dust,edg,...(lob||[]),...arena.beams].forEach(hide);
 const cx=cam.position.x,cz=cam.position.z,L=Math.max(.01,hyp(p.fx.x-cx,p.fx.z-cz)),ux=(p.fx.x-cx)/L,uz=(p.fx.z-cz)/L,k2=H*(G.pr||prMax)/(2*Math.tan(cam.fov*Math.PI/360))*1.8;let n=0;
 const others=[...refs.map(r=>r.f),...cos.map(c=>c.f)];for(const L2 of subF)for(const o of L2)others.push(o.f);
 for(const f of [...figs,...others]){if(!f.root.visible)continue;const o=f.root.position,u=(o.x-cx)*ux+(o.z-cz)*uz,w=Math.abs((o.x-cx)*uz-(o.z-cz)*ux);
  if(!key.has(f)&&u>-1&&u<L-.5&&w<.6+u*.16){hide(f.root);continue}
  if(figs.includes(f)){f.lod(k2/Math.max(.5,hyp(o.x-cx,cam.position.y-1,o.z-cz)),LODS);const g=f.bones[0].getWorldPosition(sV),d=G.blob?1.15:.8;sM.compose(sV.set(g.x,.013,g.z),sQ,sS.set(d,d,1));shade.setMatrixAt(n++,sM)}}
 shade.count=n;shade.instanceMatrix.needsUpdate=true;ren.render(scene,cam);
 figs.forEach((f,i)=>f.load(S[i],S[i],0));V.forEach(o=>o.visible=true);cam.position.copy(C.p);cam.quaternion.copy(C.q);cam.fov=C.f;cam.updateProjectionMatrix();
 const u=cl((p.t-p.t0)/Math.max(.1,p.t1-p.t0),0,1);$('#rep').style.setProperty('--p',(p.next?u*.5:.5+u*.5).toFixed(3))}
/* where the television camera stands. f = the raider's place in the picture */
function tvCam(v,f,e){const c=vcam,p=G.rep,s=e&&e.team?-1:1,sd=p?p.side:1;let x,y,z,tx=f.x,ty=.6,tz=f.z,fov=24;
 if(v==='low'){const a=sd*1.05+(s<0?Math.PI:0);x=cl(f.x+Math.sin(a)*3.5,-5.9,6.6);z=f.z+Math.cos(a)*3.5;y=.85;ty=.72;fov=27}
 else if(v==='top'){x=f.x*.8;y=8.4;z=f.z+s*1.6;ty=.2;fov=25}
 else if(v==='end'){x=f.x*.35+sd*1.2;y=2.9;z=f.z-s*6.4;z=cl(z,-9.2,9.2);fov=26}
 else if(v==='rail'){x=6.3;y=1.5;z=f.z+s*2.6;tx=f.x-.2;fov=25}
 else{x=10.3;y=4.5;tx=f.x*.4-.5;ty=.45;z=f.z*.6+s*.5;tz=f.z*.86;fov=25}
 if(p&&v==='cast'){p.z=p.z==null?z:lerp(p.z,z,.12);tz+=p.z-z;z=p.z}c.position.set(x,y,z);c.fov=fov;c.lookAt(tx,ty,tz);c.updateProjectionMatrix();c.updateMatrixWorld()}
const fr2=()=>{G.fr=G.fr||new THREE.Frustum();G.pm=G.pm||new THREE.Matrix4();cam.updateMatrixWorld();G.fr.setFromProjectionMatrix(G.pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));return[-1,1].some(q=>G.fr.intersectsSphere(new THREE.Sphere(new THREE.Vector3(0,8,q*17.3),3.2)))};
/* the pictures on the stadium screens: a replay when there is one, live play when the screen is in view, else the score */
function jumbo(rt){const m=G.m;if(G.noVid||!m||G.mode==='load'||arena.mud)return;const p=G.rep;if(p&&p.full)return;const live=hi&&!lite()&&!p&&G.mode!=='sel'&&G.mode!=='res'&&!G.slowGpu&&fr2(),w=p?'REPLAY':live?'LIVE':'';arena.video(w);if(!w)return;
 G.vt=(G.vt||0)+rt;if(G.vt<(p?(hi?.03:.05):.09))return;G.vt=0;
 if(p){const a=buf[p.i],b=buf[Math.min(p.i+1,buf.length-1)],q=cl((p.t-a.t)/Math.max(.001,b.t-a.t),0,1),S=figs.map(f=>f.save());figs.forEach((f,i)=>f.load(a.f[i],b.f[i],q,0));tvCam(p.v,figs[m.last.raider.id].root.position,m.last);arena.shoot(ren,vcam);figs.forEach((f,i)=>f.load(S[i],S[i],0,0))}
 else{const f=m.raider;tvCam('cast',f,{team:m.turn});arena.shoot(ren,vcam)}}

/* ---------- HUD ---------- */
function toast(t,s='',c='#e2472f',lite){if(G.train)return;const e=$('#toast');if(lite===1&&e.classList.contains('on')&&G.time-(G.tT||0)<.6)return;G.tT=G.time;e.style.setProperty('--tc',c);e.style.setProperty('--ti',ink(c));e.innerHTML=`<b>${esc(t)}</b>${s?`<p><span>${esc(s)}</span></p>`:''}`;e.classList.remove('on');e.classList.toggle('sm',!!lite);void e.offsetWidth;e.classList.add('on')}
let capT;const WHO={x:['Expert','विशेषज्ञ'],a:['Stadium','स्टेडियम']};let capW='',capE=0;function caption(t,d,w){if(G.mode!=='play'&&G.mode!=='train')return;if(w==='a'&&capW!=='a'&&performance.now()<capE)return;capW=w;capE=performance.now()+d*1000;const c=$('#cm'),b=c.firstElementChild;b.textContent=t;if(WHO[w])b.prepend(Object.assign(document.createElement('b'),{textContent:WHO[w][cfg.voice==='hi'?1:0]}));c.classList.add('on');clearTimeout(capT);capT=setTimeout(()=>c.classList.remove('on'),d*1000+700)}
let chipT=null;const chip=(t,k)=>{chipT={t,k,u:G.time+1.6}};
const tint=(e,T)=>{e.style.setProperty('--a',T.a);e.style.setProperty('--b',T.b);e.style.setProperty('--a2',FIG.mix(T.a,'#1d0913',.16));e.style.setProperty('--i',ink(T.a))};const tst=T=>`--a:${T.a};--b:${T.b};--a2:${FIG.mix(T.a,'#1d0913',.16)};--i:${ink(T.a)}`;
function hudTeams(){const m=G.m;$('#sb').classList.toggle('run',!!m.o.endless);if(m.o.endless)return hudRun();['#tA','#tB'].forEach((q,t)=>{const e=$(q),T=m.teams[t];tint(e,T);const tk=T.tag+T.name+T.a+T.b+T.em;if(e.dataset.k!==tk){e.dataset.k=tk;e.querySelector('.cr').innerHTML=crest(T);e.querySelector('b').innerHTML=`<em>${esc(T.tag)}</em><s style="font-size:${T.name.length>19?17:T.name.length>16?20:23}px">${esc(T.name)}</s>`}const n0=e.querySelector('i');const sc=sco(m)[t];if(n0.textContent!==String(sc)){n0.textContent=sc;if(sc){n0.classList.remove('up');void n0.offsetWidth;n0.classList.add('up')}}const n=m.active(t).length;e.querySelector('.pips').innerHTML=[...Array(7)].map((_,i)=>`<u class="${i<n?'on':''}"></u>`).join('');e.setAttribute('aria-label',`${T.name} ${m.score[t]}`)})}
const memo={};const put=(k,v,f)=>{if(memo[k]!==v){memo[k]=v;f(v)}};
function hud(){
 const m=G.m,live=m.phase==='raid'||m.phase==='struggle';
 const wk=m.phase==='walk',noPick=m.o.train||m.o.endless;put('pk',m.phase==='pre'&&m.isUserRaid()&&!noPick&&!m.o.two,v=>$('#cm').classList.toggle('pk',v));
 put('cto',m.phase==='timeout',v=>$('#hud').classList.toggle('to',v));
 put('cst',m.phase==='struggle',v=>$('#cm').classList.toggle('st',v));
 put('mid',live?Math.ceil(Math.max(0,m.rt)):'',v=>{$('#mid b').textContent=v===''?'·':v});put('ring',live?Math.round(132*(1-Math.max(0,m.rt)/30)):0,v=>$('#mid').style.setProperty('--o',v));put('low',live&&m.rt<10,v=>$('#mid').classList.toggle('low',v));
 const c=Math.ceil(m.clock);put('clk',m.o.endless?'Wave '+m.wave:m.golden?'Gold':m.so?`Raid ${Math.min(5,(m.so.n>>1)+1)} of 5`:m.phase==='toss'?'Toss':`H${m.half} ${Math.floor(c/60)}:${String(c%60).padStart(2,'0')}`,v=>$('#mid span').textContent=G.train?'Practice':v);
 put('br',live?Math.round(m.breath):-1,v=>{const b=$('#breath');b.parentNode.style.visibility=v<0?'hidden':'';b.style.setProperty('--b',Math.max(0,v)+'%');b.classList.toggle('low',v>=0&&v<22)});
 put('rt',live||m.phase==='pre'?m.turn:-1,v=>{$('#tA').classList.toggle('raid',v===0);$('#tB').classList.toggle('raid',v===1)});
 const l=[];if(live){if(m.dod)l.push(['Do or die','hot']);if(m.so&&!m.golden)l.push(['Baulk line is the bonus line','']);if(m.phase==='struggle'&&m.G){const n=m.G.T.length;if(n>1)l.push([`${n+m.G.lean} on ${m.isUserRaid()?'you':'him'}`,n>2?'hot':''])}if(m.nDef<=3&&!m.o.endless)l.push(['Super tackle on','']);if(m.raider.drive>0)l.push(['Charging','gold']);const n=m.touches.filter(p=>!p.byGrab).length+(m.bonus?1:0);if(n)l.push([`+${n} waiting`,'ok']);if(m.isUserRaid()&&!m.baulk&&!m.touches.length&&!m.o.train)l.push(['Cross the baulk line','']);else if(m.isUserRaid()&&m.nDef>=6&&!m.bonus&&!m.touches.length&&!m.o.train)l.push(['Bonus line open',''])}
 if(chipT&&G.time<chipT.u&&(!l.length||/gold|cam/.test(chipT.k)))l.push([chipT.t,chipT.k]);
 put('chips',l.map(x=>`<span class="${x[1]}">${x[0]}</span>`).join(''),v=>$('#chips').innerHTML=v);
 const st=m.phase==='struggle'&&G.mode!=='rep';P2.hud(m);put('mash',st&&!m.o.two&&(m.isUserRaid()||!!m.sel),v=>{$('#mash').classList.toggle('hide',!v);});put('held',st?G.fgt?2:1:0,v=>{$('#mash').classList.toggle('on',v===2);if(v)$('#mash h2').textContent=v===2?'Keep holding!':touchy?'Press and hold!':'Hold space!'});
 put('ctl',st||wk||(m.phase==='pre'&&m.isUserRaid()&&!noPick)||m.phase==='full'||m.phase==='timeout'||m.phase==='toss'||m.o.two||m.phase==='post'&&aoShot(m),v=>{$('#btns').classList.toggle('hide',v);$('#stick').classList.toggle('hide',v)});
 if(st)$('#mash p i').style.width=m.G.v+'%';
 if(st){const n=m.G.T.length,r=m.raider,h=m.G.T[0];put('why',m.isUserRaid()?(n>3?`${n+m.G.lean} men on ${r.name}: almost no way out`:`${r.name}, strength ${KE.show(r.pow)}: ${['easy to break free','fair chance to break free','hard to break free','almost no chance'][gr(r)]}`):`${h.name}, strength ${KE.show(h.pow)}: ${h.dfn+h.pow>=1.72?'strong grip':h.dfn+h.pow>=1.5?'steady grip':'weak grip, do not let go'}`,v=>$('#mash em').textContent=v)}
 {const ok=!m.o.train&&!G.train&&!m.o.endless&&!m.o.two&&!m.golden&&!m.so&&m.to[0]>0&&!/walk|toss|full|half|timeout/.test(m.phase);put('tob',(ok?1:0)+(G.toQ?2:0),v=>{const b=$('#tb');b.classList.toggle('hide',!(v&1));b.classList.toggle('q',!!(v&2))})}
 put('plb',B.planOk(m)?B.planName():'',v=>{const b=$('#plb');b.classList.toggle('hide',!v);if(v){b.dataset.v=v;$('#plb b').textContent=v}});
 if(m.phase==='timeout')put('toc',Math.max(0,Math.ceil((m.o.toLen||20)-m.pt)),v=>{const c=$('#toc');if(c)c.textContent=v});
 // star button: only when your star can use his move in this raid
 const z=m.isUserRaid()?(m.raider.star&&KE.STAR[m.raider.star].raid?m.raider:null):m.dStar(0);
 put('stb',z?Math.round(m.pw[0]):-1,v=>{const b=$('#btns .g');if(!b)return;b.classList.toggle('hide',v<0);b.style.setProperty('--p',Math.max(0,v)+'%');b.classList.toggle('rdy',v>=100)});
 if(wk){const q=m.pt<2.7?0:m.pt<4.5?1:2;if(G.wkS!==q+1){G.wkS=q+1;const el=$('#wk');el.classList.remove('hide');if(q<2){const T=m.teams[q],p=m.starOf(q);el.style.cssText=tst(T);el.innerHTML=`${crest(T)}<b>${esc(T.name)}</b><span>${STAR_I}${esc(p.name)}: ${esc(T.star.n)}</span>`;el.className='rcard wk'}else el.className='rcard wk out'}}
}
/* endless raid scoreboard: score and lives on the left, the best run on the right */
function hudRun(){const m=G.m,T=m.teams[0],b=Math.max(CR.d.best,m.score[0]);[['#tA',T,m.score[0],'Score',m.lives],['#tB',{a:'#34122a',b:'#ffc53d',name:'',tag:''},b,'Best',-1]].forEach(([q,t,v,l,n])=>{const e=$(q);tint(e,t);e.dataset.k='';e.querySelector('.cr').innerHTML=n<0?'':crest(t);e.querySelector('b').innerHTML=`<em>${l}</em><s>${l}</s>`;const c=e.querySelector('i');c.style.fontSize=W<700&&v>=1e4?(v>=1e5?'20px':'24px'):'';if(c.textContent!==num(v)){c.textContent=num(v);if(v&&n>=0){c.classList.remove('up');void c.offsetWidth;c.classList.add('up')}}e.querySelector('.pips').innerHTML=n<0?'':[0,1,2].map(i=>`<u class="${i<n?'on':''}"></u>`).join('');e.setAttribute('aria-label',l+' '+v+(n<0?'':', '+n+' lives'))})}
/* floating labels */
const v3=()=>_v;let _v;const pops=[];
function pop(p,t){const h=pops.reduce((a,o)=>o.p===p&&o.t<.7?Math.max(a,(o.h||0)+.42):a,0),d=document.createElement('div');d.className='pop';d.textContent=t;$('#tags').append(d);pops.push({d,p,t:0,h})}
function place(d,x,y,z,s=1){_v=_v||new THREE.Vector3();_v.set(x,y,z).project(cam);const on=_v.z<1&&Math.abs(_v.x)<1.1;d.style.display=on?'':'none';d.at=[(_v.x+1)/2*W,Math.max(port?0:182,(1-_v.y)/2*H),on];if(on)d.style.transform=`translate(${((_v.x+1)/2*W).toFixed(1)}px,${Math.max(port?0:182,(1-_v.y)/2*H).toFixed(1)}px) scale(${s})`}
/* a warning about a man beside or behind him stands at that edge of the picture */
function edge(d,x,y,z){place(d,x,y,z);if(d.style.display!=='none'&&Math.abs(_v.x)<.72)return;const b=cp.tz-cp.z,a=cp.tx-cp.x,q=(x-cp.x)*-b+(z-cp.z)*a>0?1:-1;d.style.display='';d.style.transform=`translate(${W*(q>0?.8:.2)}px,${H*.4}px)`}
const tag=(c)=>{const d=document.createElement('div');d.className=c;d.style.display='none';$('#tags').append(d);return d};let nmT,hinT;
function labels(dt){
 nmT=nmT||tag('nm');hinT=hinT||tag('hint');const m=G.m,live=G.mode==='play'&&!G.rep&&m&&(m.phase==='raid'||m.phase==='struggle'||m.phase==='pre');
 const me=live?(m.isUserRaid()?m.raider:m.sel):null;if(me){const t=(me.star?STAR_I:'')+esc(`${me.num} ${me.name}`)+rate(me,m.isUserRaid());if(nmT.k!==t){nmT.k=t;nmT.innerHTML=t}if(G.eyes)nmT.style.display='none';else place(nmT,me.x,2.12+(me.act?.3:0),me.z)}else nmT.style.display='none';
 let h=null;G.call=null;arcs.forEach(a=>a.visible=false);
 if(live&&m.phase==='raid'){let k=0;for(const p of m.P){const a=p.act;if(!a||!KE.HOLD[a.n]||p.team===m.turn)continue;const Z=KE.HOLD[a.n],q=arcs[k++];if(!q)break;q.visible=true;q.position.set(p.x,.02+k*.002,p.z);q.rotation.set(-Math.PI/2,0,p.yaw+Math.PI);const f=a.ph==='wind'?cl(a.t/a.w,.15,1):1;q.scale.setScalar((Z.range+.35)*f);q.material.color.set(Z.as?'#ffb21e':'#ff3d22');q.material.opacity=.25+f*.35;
   if(a.ph==='wind'&&m.isUserRaid()&&cfg.hints&&a.t>=a.w*(m.L.hint||0)&&(!h||hyp(p.x-m.raider.x,p.z-m.raider.z)<h.d)){const d=hyp(p.x-m.raider.x,p.z-m.raider.z);if(d<2.9)h={p,b:Z.beat,d}}}}
 if(h){G.call=h.b;const t={jump:'Jump!',dubki:'Duck!',dodge:'Dodge!'}[h.b];if(hinT.textContent!==t)hinT.textContent=t;if(G.eyes)edge(hinT,h.p.x,1.72,h.p.z);else place(hinT,h.p.x,2.15,h.p.z)}else hinT.style.display='none';
 /* the same three buttons turn into the advanced touches when the moment is right */
 {const r=m.raider,on=G.mode==='play'&&m.phase==='raid'&&m.isUserRaid()&&!m.o.two&&r;if(!on||!r.act)put('tq',on?m.pick(r,'hand')+' '+m.pick(r,'kick')+' '+m.pick(r,'jump'):'',v=>{if(!v)return;const q=v.split(' ');['hand','kick','jump'].forEach((n,i)=>{const b=$(`#btns [data-n=${n}]`),k=q[i];if(!b||b.dataset.k===k)return;b.dataset.k=k;const t=TECH[k];b.classList.toggle('tq',!!t);b.querySelector('svg').innerHTML=IC[k]||IC[n];b.children[1].textContent=t?t[1]:SET.raid.find(s=>s[1]===n)[2]})})}
 if(!G.call&&m.sw&&m.phase==='raid'&&!m.isUserRaid()&&(m.sw.rdy||m.sw.t<1.2&&m.sw.a!==m.sel))G.call='chain';
 put('call',G.call,v=>$$('#btns button').forEach(b=>b.classList.toggle('call',!!v&&b.dataset.n===v)));
 for(let i=pops.length;i--;){const o=pops[i];o.t+=dt;if(o.t>1.1){o.d.remove();pops.splice(i,1)}else{place(o.d,o.p.x,(G.eyes?1.8:2.55)+(o.h||0)*(port?1.25:.8)+o.t*(G.eyes?.3:.7),o.p.z,o.t<.12?1.5-o.t*4:1);o.d.style.opacity=o.t>.8?(1.1-o.t)/.3:1}}
 ringS.visible=!!me&&live;if(me){ringS.position.set(me.x,.016,me.z);const s=1+Math.sin(G.time*6)*.04;ringS.scale.set(s,s,s)}
 const o2=m.o.two&&m.isUserRaid()?m.sel:m.raider,rr=live&&!!o2&&(m.o.two||!m.isUserRaid())&&m.phase!=='pre';ringR.visible=rr;if(rr)ringR.position.set(o2.x,.015,o2.z);
 reach.visible=live&&m.isUserRaid()&&m.phase==='raid';if(reach.visible){reach.position.set(me.x,.014,me.z);reach.rotation.z=me.yaw+Math.PI}
}

/* ---------- controls ---------- */
const IC={hand:'<path d="M9 17V8a2 2 0 0 1 4 0V5a2 2 0 0 1 4 0v3a2 2 0 0 1 4 0v9c0 5-3 8-7 8s-6-2-8-6l-2-4a2 2 0 0 1 3-2z"/>',kick:'<path d="M5 5l5 9 9 1 5 5M10 14l-5 10M19 15l5-6"/>',dubki:'<path d="M4 7h20M14 11v10M9 17l5 5 5-5"/>',jump:'<path d="M4 23h20M14 18V6M9 11l5-5 5 5"/>',run:'<circle cx="17" cy="4.500" r="2.500"/><path d="M26 9l-7 1-4 7 4 4-1 5M15 17l-4 5H5M18 10l-7-1-4 4M2 9h4M1 17h5"/>',tip:'<circle cx="7" cy="6" r="2.500"/><path d="M7 11l1 7 9 2 9 3M8 18l-3 6h5M7 12l6 2"/>',frog:'<path d="M4 24c0-6 3-9 7-9s7 3 7 9M5 13C7 4 17 2 23 11M23 4v7h-7"/>',dodge:'<path d="M4 9h15l-5-5M24 19H9l5 5"/>',eye:'<path d="M3 14s4-7 11-7 11 7 11 7-4 7-11 7S3 14 3 14z"/><circle cx="14" cy="14" r="3"/>',block:'<path d="M5 6v11l9 7 9-7V6l-9-2z"/>',ankle:'<path d="M12 3v13l-4 4v4h13v-3l-6-3V3M4 13l5 3-5 3"/>',chain:'<path d="M12 9H8a5 5 0 0 0 0 10h4M16 9h4a5 5 0 0 1 0 10h-4M10 14h8"/>',dash:'<path d="M4 9h8M2 14h9M4 19h8M15 5l9 9-9 9"/>',star:'<path fill="currentColor" stroke="none" d="M14 2l3.700 8 8.800 1-6.500 6 1.700 8.700-7.700-4.400-7.700 4.400L8 17l-6.500-6 8.800-1z"/>',switch:'<path d="M5 11a9 9 0 0 1 17-2M23 4v6h-6M23 17a9 9 0 0 1-17 2M5 24v-6h6"/>'};
const RD={hand:'hand touch',toe:'kick',back:'back kick',run:'running touch',tip:'toe touch',frog:'frog jump',jump:'jump',dubki:'dubki',dodge:'dodge'};
/* confidence and chemistry in words */
const CF=v=>v>.5?['High',2]:v>.15?['Good',1]:v>=-.15?['Steady',0]:v>-.45?['Shaky',-1]:['Low',-2],cfI=v=>{const[c,k]=CF(v);return`<i class="cf k${k<0?'m'+-k:k}" title="Confidence: ${c}">${c}</i>`},pips=(n,of=4)=>`<i class="pp" aria-hidden="true">${Array.from({length:of},(_,i)=>`<b class="${i<n?'on':''}"></b>`).join('')}</i>`;
const TECH={run:['Running touch','Run tag'],tip:['Toe touch','Toe'],frog:['Frog jump','Frog']};
const KL={},kl=k=>k.length===1?KL['Key'+k]||k:k;
const SET={raid:[['m','hand','Touch','J'],['b','kick','Kick','K'],['c','dubki','Dubki','L'],['d','jump','Jump','Space'],['e','dodge','Dodge','I'],['f','eye','Focus','E'],['g','star','Star','F']],def:[['m','block','Block','J'],['b','ankle','Ankle','K'],['c','chain','Chain','L'],['d','dash','Dash','Space'],['f','switch','Switch','E'],['g','star','Star','F']]};
let bmode='';function btns(){const m=G.m,k=m&&!m.isUserRaid()?'def':'raid';if(k===bmode)return;bmode=k;delete memo.stb;setTimeout(P2.layout,0);$('#btns').innerHTML=SET[k].map(([c,n,l,kb])=>`<button class="${c}" data-n="${n}" aria-label="${l}"><svg viewBox="0 0 28 28">${IC[n]}</svg><span>${l}</span><kbd>${kl(kb)}</kbd></button>`).join('')}
function doAct(n){
 const m=G.m;if(!m||G.paused)return;if(G.rep){endReplay();return}
 if(G.mode!=='play')return;
 if(m.phase==='walk'){if(m.pt>.4)m.skipWalk();return}
 if(m.phase==='timeout'||m.phase==='toss'||m.o.two)return;
 if(m.phase==='post'){skip();return}
 if(m.phase==='pre'){if(!m.isUserRaid()){if(n==='tap')skip()}else if(m.pt>.5)m.startNow();return}
 if(m.phase==='struggle'){hq=true;fight(0);return}
 if(n==='eye'){if(m.phase==='raid'&&m.isUserRaid()&&G.eye<=0&&m.breath>18){m.breath-=12;G.eye=1.7;SND.fx('slow');SND.fx('heart')}else SND.fx('tick');return}
 if(n==='star'){if(m.phase==='raid'&&!m.act('star'))SND.fx('tick');return}
 if(m.phase==='raid'&&!m.act(n))G.buf={n,t:m.isUserRaid()?.28:.5};
}
/* a tap between raids moves the match along */
function skip(){const m=G.m;if(m.phase==='post'){const long=m.last&&m.last.tacklers.length?1.5:.8;if(m.pt<long||G.rvw||m.last&&(m.last.call&&m.snap&&P2.asking||m.last.why==='foul'||m.last.allout>=0&&m.pt<3))return false;G.repAt=0;m.wait=false}if(!m.skip())return false;SND.fx('ui');return true}
const keys={},joy={id:null,x:0,y:0,sp:false};
/* a hold on the mat is fought by pressing and holding: a finger anywhere but on the stick, the mouse, or any move key.
   Holding is worth 8 taps a second, and nobody can beat that by tapping */
const HT=1/8,hd=new Map();let hq=false,hT=0,hn=0;
const holding=()=>{for(const id of hd.keys())if(id!==joy.id)return true;for(const k in keys)if(keys[k]&&(KM.raid[k]||KM.def[k]))return true;return[0,1,2,3,4,5,6].some(i=>padB[i])};
function fight(rt){const m=G.m;if(m.phase!=='struggle'||m.o.two||!(m.isUserRaid()||m.sel)){hq=G.fgt=false;hT=hn=0;return}
 const h=G.fgt=holding();hT=Math.max(h?-HT:0,hT-rt);if((h||hq)&&hT<=0){hT+=HT;hq=false;m.tap();if(!(hn&1))SND.fx('tap');if(!(hn++&3))buzz(8)}}
const KM={raid:{KeyJ:'hand',KeyZ:'hand',KeyK:'kick',KeyX:'kick',KeyL:'dubki',KeyC:'dubki',Space:'jump',KeyI:'dodge',KeyV:'dodge',KeyE:'eye',KeyQ:'eye',KeyF:'star',KeyH:'run',KeyU:'tip',KeyN:'frog'},def:{KeyJ:'block',KeyZ:'block',KeyK:'ankle',KeyX:'ankle',KeyL:'chain',KeyC:'chain',Space:'dash',KeyE:'switch',KeyQ:'switch',KeyF:'star'}};
function bind(){
 const root=document.documentElement;root.classList.toggle('keys',!touchy);
 addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const c=e.code;if(!touchy||c.startsWith('Key')||c.startsWith('Arrow'))root.classList.add('keys');
  if(G.mode!=='play'){if(/^Arrow|^Space/.test(c)&&/menu|sel/.test(G.mode)&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName||''))e.preventDefault();return}if(c==='KeyP'){e.preventDefault();pause(!G.paused);return}if(G.paused)return;if(c==='KeyT'&&!e.repeat){nextCam();return}if(c==='KeyO'&&!e.repeat){askTime();return}if(c==='KeyR'&&!e.repeat){P2.askRv();return}if(c==='KeyB'&&!e.repeat){P2.askRep();return}if(c==='KeyG'&&!e.repeat){B.nextPlan();return}
  keys[c]=1;if(/Arrow|Space/.test(c)||KM.raid[c])e.preventDefault();if(e.repeat)return;
  if(P2.key(c,e))return;
  if(c==='Enter'){if(G.rep)endReplay();else if(G.m.phase==='post')skip();else if(G.m.phase==='pre'){if(G.m.human(G.m.turn))G.m.startNow();else skip()}else if(G.m.phase==='walk')G.m.skipWalk();return}
  const n=(G.m.isUserRaid()?KM.raid:KM.def)[c];if(n)doAct(n);else if(/^Digit[123]/.test(c)&&G.m.phase==='pre'){const b=$$('#pick button')[+c[5]-1];b&&b.click()}});
 addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;hd.clear()});
 addEventListener('pointerdown',e=>{if(e.isPrimary)hd.clear();hd.set(e.pointerId,1)},true);for(const n of['pointerup','pointercancel'])addEventListener(n,e=>hd.delete(e.pointerId),true);addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons)hd.delete(e.pointerId)},{capture:true,passive:true});
 const st=$('#stick'),knob=st.firstElementChild,pad=$('#pad'),sw={};
 pad.addEventListener('pointerdown',e=>{e.preventDefault();SND.start();if(G.rep){endReplay();return}if(e.pointerType!=='mouse')root.classList.remove('keys');
  const m=G.m;try{pad.setPointerCapture(e.pointerId)}catch(_){}if(m&&m.phase==='struggle'){hd.set(e.pointerId,'s');doAct('tap');return}
  if(!onStick(e))
   sw[e.pointerId]={x:e.clientX,y:e.clientY,t:performance.now()}});
 const onStick=e=>{if((e.clientX<W*.5)===cfg.left||joy.id!==null||e.pointerType==='mouse')return false;joy.id=e.pointerId;joy.cx=cl(e.clientX,60,W-60);joy.cy=cl(e.clientY,60,H-60);st.classList.add('live');st.style.left=joy.cx+'px';st.style.top=joy.cy+'px';mvJ(e);return true};
 const mvJ=e=>{let dx=e.clientX-joy.cx,dy=e.clientY-joy.cy;const l=hyp(dx,dy),rr=58;if(l>rr*1.7){joy.cx+=dx*(1-rr*1.7/l);joy.cy+=dy*(1-rr*1.7/l);st.style.left=joy.cx+'px';st.style.top=joy.cy+'px'}const k=Math.min(1,l/rr)/(l||1);joy.x=dx*k;joy.y=dy*k;if(l<8)joy.x=joy.y=0;joy.sp=l>rr*1.18;st.classList.toggle('run',joy.sp);knob.style.transform=`translate(${joy.x*46}px,${joy.y*46}px)`};
 pad.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)mvJ(e);else if(hd.get(e.pointerId)==='s'&&G.m&&G.m.phase==='raid')onStick(e)});
 const up=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;joy.sp=false;st.classList.remove('live','run');st.style.left=st.style.top='';knob.style.transform='';return}
  const s=sw[e.pointerId];if(!s)return;delete sw[e.pointerId];const dx=e.clientX-s.x,dy=e.clientY-s.y,l=hyp(dx,dy);if(e.type==='pointercancel')return;const rd=G.m&&G.m.isUserRaid();
  if(l<26){if(G.m&&/post|pre/.test(G.m.phase))doAct(G.m.isUserRaid()&&G.m.phase==='pre'?'hand':'tap');else if(performance.now()-s.t<300&&e.pointerType!=='mouse'||G.m&&/walk/.test(G.m.phase))doAct(rd?'hand':'block')}
  else if(Math.abs(dy)>Math.abs(dx))doAct(rd?(dy<0?'jump':'dubki'):(dy<0?'dash':'ankle'));
  else if(rd){joy.fx=Math.sign(dx);doAct('dodge')}else doAct('switch')};
 pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);
 $('#btns').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();try{$('#btns').setPointerCapture(e.pointerId)}catch(_){}SND.start();b.classList.add('p');setTimeout(()=>b.classList.remove('p'),110);doAct(b.dataset.n)});
 $('#rep').style.pointerEvents='auto';$('#rep').addEventListener('pointerdown',()=>endReplay());
 $('#pz').addEventListener('click',()=>pause(true));$('#cb').addEventListener('click',()=>nextCam());$('#tb').addEventListener('click',()=>askTime());$('#plb').addEventListener('click',()=>B.nextPlan());document.addEventListener('pointerdown',()=>{if(/menu|sheet|sel/.test(G.mode))SND.start()},{passive:true});document.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){SND.start();SND.fx('ui');go(b.dataset.go,b)}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.mode==='play'&&!G.paused&&G.m.phase!=='full'&&G.m.phase!=='half')pause(true);SND.pause(true)}else if(!CG.adOpen)SND.pause(false)});
}
let padB={};
function input(dt){
 let x=joy.x,y=joy.y,s=joy.sp;const k=(a,b)=>keys[a]||keys[b]?1:0;
 const kx=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),ky=k('KeyS','ArrowDown')-k('KeyW','ArrowUp');if(kx||ky){const l=hyp(kx,ky);x=kx/l;y=ky/l;s=!!k('ShiftLeft','ShiftRight')}
 try{const g=navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean);if(g){const gx=g.axes[0]||0,gy=g.axes[1]||0;if(hyp(gx,gy)>.2){x=gx;y=gy;s=g.buttons[7]?.pressed}
  const d=G.m&&!G.m.isUserRaid();[d?'block':'hand',d?'dash':'jump',d?'ankle':'kick',d?'chain':'dubki',d?'switch':'eye','star',d?'switch':'dodge'].forEach((n,i)=>{const p=g.buttons[i]?.pressed;if(p&&!padB[i]&&n)doAct(n);padB[i]=p});const p=g.buttons[9]?.pressed;if(p&&!padB[9])pause(!G.paused);padB[9]=p;const v=g.buttons[8]?.pressed;if(v&&!padB[8])nextCam();padB[8]=v}}catch(e){}
 if(joy.fx){if(!G.buf&&!(G.m.raider.act))joy.fx=0;else x=joy.fx,y=0}
 if(G.m.o.two){P2.input(dt);return}
 // from the side, right on screen is up the court: turn the stick to match what the player sees
 const c=G.m.ctrl,tv=cfg.cam==='tv';c.mx=tv?y:x;c.mz=tv?-x:y;c.sprint=!!s;
 if(G.buf){G.buf.t-=dt;if(G.m.phase!=='raid'||G.m.act(G.buf.n)||G.buf.t<0)G.buf=null}
}

/* ---------- camera ---------- */
const CAMS=[['Classic','classic'],['TV side','tv'],['High','high'],['Close','close'],['Team back','back'],['Rival court','half'],['Raider eyes','eyes']],camN=()=>(CAMS.find(c=>c[1]===cfg.cam)||CAMS[0])[0];
function nextCam(){const i=CAMS.findIndex(c=>c[1]===cfg.cam);cfg.cam=CAMS[(i+1)%CAMS.length][1];store.set('cfg',cfg);G.cut=true;va=null;SND.fx('ui');chipT={t:'Camera: '+camN()+(cfg.cam==='eyes'&&G.m&&!G.m.isUserRaid()?', in your raids':''),k:'cam',u:G.time+1.8}}
/* the player's own choice of angle while a raid is on. Returns null for the classic view */
const aoShot=m=>m.last&&m.last.allout>=0&&m.pt>1.35;
function angle(m){
 if(m.o.two&&!G.rep&&/raid|pre|struggle|post/.test(m.phase)&&!aoShot(m))return P2.cam(m,port);let c=cfg.cam;const r=m.raider,s=m.sel||r,ph=m.phase,u=m.isUserRaid();if(!r||G.rep||c==='classic'||ph==='post'&&aoShot(m)||!/raid|pre|struggle|post/.test(ph))return null;
 if(c==='back')return backCam(r,s,ph,port);
 if(c==='half'){if(ph==='pre')G.hf=false;else if(ph==='raid'){const d=r.z*m.s;if(d>.1)G.hf=true;else if(d<-.6)G.hf=false}return G.hf&&ph!=='post'?halfCam(m,r,ph):null}
 if(c==='eyes'){if(u&&ph==='raid')return eyeCam(m,r);c='close'}
 if(ph==='struggle'||ph==='post'){const dn=ph==='struggle'||m.last.out&&m.last.tacklers.length;
  if(c==='tv')return{a:1.45,q:port?6.4:5,y:port?3.4:2.3,ty:.6,f:port?52:42,k:3.6};
  if(c==='high')return{a:.35,q:port?3.4:2.7,y:port?8:6,ty:.3,f:port?54:46,k:3.6};
  return{a:u?.4:-.5,q:port?4.4:3.6,y:dn?(port?1.9:1.35):1.45,ty:dn?.55:1,f:port?56:50,k:4.5}}
 if(c==='tv'){const z=(u?r.z:lerp(s.z,r.z,.6))*(port?.92:.8)+(m.s||0)*(port?.7:.3),x=(u?r.x:lerp(s.x,r.x,.5));return{x:port?10.4:9.5,y:port?5.6:4.2,z,tx:x*.4-(port?.2:.9),ty:port?.2:.45,tz:z,f:port?64:46,k:4.5}}
 if(c==='high'){const z=(u?r.z:lerp(s.z,r.z,.5))*.86,x=(u?r.x:lerp(s.x,r.x,.5))*.5;return{x,y:port?10:8.4,z:Math.min(8.7,z+(port?5:5.2)),tx:x*1.05,ty:0,tz:z-(port?1.2:.9),f:port?62:50,k:4.5}}
 return u||ph==='pre'&&u?{x:r.x+(port?.35:.62),y:port?2.35:1.95,z:r.z+(port?3.5:2.75),tx:r.x*.94+.12,ty:port?.95:1.05,tz:r.z-3.2,f:port?70:62,k:8}:{x:s.x+(port?.3:.6),y:port?2.5:2.05,z:s.z+(port?3.6:2.8),tx:lerp(s.x,r.x,.62),ty:.9,tz:Math.min(r.z,s.z-1.4),f:port?70:62,k:7}}
/* from behind our own end line, high enough that nobody on the mat is hidden or out of the picture */
function backCam(r,s,ph,tall){const z=lerp(r.z,0,.72),x=r.x*(tall?.06:.14),near=ph==='struggle'?.5:ph==='post'?.3:0;return tall?{x,y:10.4-near*1.6,z:12.6-near*1.4,tx:x+r.x*near*.5,ty:0,tz:z*.5+.75+near*r.z*.5,f:71-near*12,k:3}:{x,y:5.7-near*.5,z:12.4-near*1.2,tx:x*1.6+r.x*near*.6,ty:.2,tz:z*.5-.9+near*r.z*.5,f:44-near*9,k:3}}
/* only the half of the mat where the raid is: the defenders, their court and the raider. The distance is worked out so that the whole half fits any screen */
function halfCam(m,r,ph){const e=port?.98:.84,f=port?74:42,tv=Math.tan(f/114.6),th=tv*W/H,se=Math.sin(e),ce=Math.cos(e),z0=m.s*3.25,in1=ph==='struggle';let D=0;
 for(const[x,y,z]of port?[[m.s<0?3.35:4.1,0,3.3],[4.2,0,1.6],[4.15,1,-3.3]]:[[5,0,3.35],[5,0,-3.35],[4,1.9,3.1],[4,1.9,-3.1]]){const d=-y*se-z*ce,v=Math.abs(y*ce-z*se);D=Math.max(D,x/th-d,v/tv*(port?1.5:H<480?1.3:1.16)-d)}
 let x=0,z=z0;
 // a tall screen is narrow: when the men close in, the camera comes nearer, with every one of them still in the picture
 if(port&&!in1){const L=m.active(1-r.team).concat(r),lo=k=>Math.min(...L.map(o=>o[k])),hi2=k=>Math.max(...L.map(o=>o[k])),cx=(lo('x')+hi2('x'))/2,cz=(lo('z')+hi2('z'))/2;let q=0;
  for(const o of L)for(const y of[0,1.9]){const Z=o.z-cz,d=-y*se-Z*ce;q=Math.max(q,(Math.abs(o.x-cx)+.75)/th-d,Math.abs(y*ce-Z*se)/tv*2.1-d)}
  const D1=cl(q,D*.62,D),t=cl((D-D1)/(D*.12),0,1);x=cx*Math.max(t,.5);z=lerp(z0,cz,t);D=D1}
 if(in1){D*=port?.48:.62;x=r.x*.8;z=lerp(z0,r.z,.8)}
 const v=(in1?(H<480?.15:.3):port?.14:H<480?-.15:-.05)*tv*D/se;return{x,y:D*se,z:z+D*ce+v,tx:x,ty:0,tz:z+v,f,k:port?2.4:3.2}}
/* what the raider sees. The eyes stay on the men who can reach him, but never turn far: back on the stick is always home */
const ey={x:0,y:1.6,z:0,a:0};
function eyeCam(m,r){const F=figs[m.P.indexOf(r)],J=F.J,p=F.root.position,dt=G.eyT||.016,b=m.s<0?Math.PI:0,home=m.ctrl.mz*m.s<-.3;let A=0,Q=0;
 if(!home)for(const o of m.active(1-r.team)){const dx=o.x-r.x,dz=o.z-r.z,d=hyp(dx,dz),q=KE.wrap(Math.atan2(dx,dz)-b);if(o.st==='down'||Math.abs(q)>2)continue;const w=(o.act?3:1)/(d*d*d+.6);A+=q*w;Q+=w}
 const lim=port?.55:.36,q=cl(Q?A/Q:0,-lim,lim),n=!G.eyW,K=k=>n?1:1-Math.exp(-dt*k);
 ey.x+=(J[12]-p.x-ey.x)*K(9);ey.z+=(J[14]-p.z-ey.z)*K(9);ey.y+=(J[13]-ey.y)*K(12);ey.a+=(q-ey.a)*K(3);G.eyes=true;
 const a=b+ey.a,sx=Math.sin(a),sz=Math.cos(a),x=p.x+cl(ey.x,-.5,.5)+sx*.13,z=p.z+cl(ey.z,-.5,.5)+sz*.13,y=Math.max(.5,ey.y+.05);return{x,y,z,tx:x+sx*3,ty:y-(port?.62:.42),tz:z+sz*3,f:port?92:72,k:1e4}}
/* score each direction by how many standing bodies would block the shot, then ease round to the best */
let va=null,vt=0;function clear(p,pref,dt){if(va===null){va=pref;vt=0}vt-=dt;if(vt<=0){vt=.5;let best=pref,bs=1e9;for(let i=-5;i<=5;i++){const a=pref+i*.3,sx=Math.sin(a),sz=Math.cos(a);let s=Math.abs(i)*.16+Math.abs(KE.wrap(a-va))*.35;for(const o of G.m.P){if(!o.on||o===p||o.st==='hold'||o.st==='pin'||o.st==='down')continue;const x=o.x-p.x,z=o.z-p.z,al=x*sx+z*sz,la=Math.abs(x*sz-z*sx);if(al>.5&&al<4.6)s+=Math.max(0,.75-la)*3}if(s<bs){bs=s;best=a}}G.va=best}va+=KE.wrap(G.va-va)*(1-Math.exp(-dt*2.4));G.m.view=va;return va}
const halfOn=m=>cfg.cam==='half'&&G.hf&&G.mode==='play'&&!G.rep&&!m.o.two&&/raid|struggle/.test(m.phase);
const cp={x:0,y:5,z:12,tx:0,ty:1,tz:0,f:50};
function camera(dt){
 const m=G.m;let x,y,z,tx,ty,tz,f=port?62:46,k=4.5;const t=G.time;G.eyW=G.eyes;G.eyes=false;G.eyT=dt;
 if(G.rep&&!G.rep.full){const q=Math.min(1,G.rep.age/6);x=Math.sin(t*.25)*.9;y=1.7;z=port?3.4:2.8;tx=0;ty=port?6.4:6.7;tz=-17.3;f=port?78:40-q*5;k=6}
 else if(B.cer)({x,y,z,tx,ty,tz,f,k}=B.view(port));
 else if(m.phase==='timeout'&&G.mode==='play'){const s0=m.toT?-1:1;x=port?-4.7:-5.2;y=1.9;z=s0*3.1+(port?5.6:7.4);tx=port?-4.95:-1.5;ty=port?-.55:.9;tz=s0*3.1;f=port?56:46;k=5}
 else if(G.mode==='menu'||G.mode==='sheet'){const a=t*.055+.5,q=m.raider;if(port){x=Math.sin(a)*8.5;z=Math.cos(a)*10.5;y=3.4;tx=q.x*.5;ty=.4;tz=q.z*.6;f=58}else{x=Math.sin(a)*7.6;z=Math.cos(a)*8.6;y=2.6;const r=1.8;tx=q.x*.5-Math.cos(a)*r;tz=q.z*.6+Math.sin(a)*r;ty=.9}k=1.6}
 else if(G.mode==='sel'&&G.lk){const a=G.lk.all;x=port?0:a?.95:.42;z=a?(port?6.3:3.5):(port?1.75:1.35);y=a?1.15:1.68;tx=port?0:a?.95:.42;ty=a?(port?-.24:.9):(port?1.34:1.6);tz=0;f=port?40:34;k=6}
 else if(G.mode==='sel'){const s=Math.sin(t*.35)*.3;x=s;z=port?4.9:4.4;y=1.45;tx=0;ty=port?.62:.68;tz=0;f=port?50:36;k=5}
 else{
  const r=m.raider,ph=m.phase,u=m.isUserRaid();
  if(ph!=='struggle'&&ph!=='post'){va=null;m.view=null}
  if(ph==='walk'){const c=m.pt<2.7?0:m.pt<4.5?1:2;if(G.wkC!==c){G.wkC=c;G.cut=true}if(c<2){const q=m.starOf(c),d=c?-1:1;x=q.x+d*(port?2.3:2.7);y=1.25;z=q.z+(port?2.1:1.75);tx=q.x-d*(port?.1:.75);ty=1.16;tz=q.z;f=port?50:40;k=9}else{const w=m.pt-4.5;x=2.6-w*1.2;z=port?9.6:7.6;y=port?3.4:2.5;tx=0;ty=.8;tz=0;f=port?56:46;k=5}}
  else if(ph==='toss'){G.wkC=null;const w=Math.min(1,m.pt/3);x=port?.9:1.9-w*.5;z=port?3.7:3;y=1.62;tx=port?0:-.35;ty=port?.75:1.05;tz=0;f=port?56:44;k=5}
  else if(ph==='pre'){G.wkC=null;const w=Math.min(1,m.pt/m.preLen);if(u){x=r.x+1.2*(1-w);z=r.z+(port?4.6:3.6);y=2.2+w*1.2;tx=r.x;ty=1;tz=r.z-3;f=port?60:48}else{x=lerp(3.5,0,w);z=port?10.8:9.4;y=port?5.6:4.2;tx=0;ty=.7;tz=0}k=3}
  else if(ph==='raid'){
   if(u){x=r.x*.72;z=r.z+(port?6.1:5.1);y=port?4.7:3.55;tx=r.x*.86;ty=.55;tz=r.z-(port?2.2:2.6);f=port?60:50}
   else{const s=m.sel||r;x=(s.x*.6+r.x*.25);z=Math.max(s.z,r.z)+(port?5.4:4.7);y=port?5:3.9;tx=lerp(s.x,r.x,.5)*.9;ty=.5;tz=lerp(s.z,r.z,.6)-.4;f=port?60:50}k=6}
  else if(ph==='struggle'){const a=clear(r,u?.5:-.6,dt);const q=port?5.2:4;x=r.x+Math.sin(a)*q;z=r.z+Math.cos(a)*q;y=port?3.3:2.5;tx=r.x;ty=.55;tz=r.z;f=port?50:42;k=3.6}
  else if(ph==='post'&&aoShot(m)){const s=m.last.allout?1:-1;x=-1.1;y=1.15;z=-s*3.3;tx=.2;ty=port?3.4:3;tz=s*8;f=port?72:60;k=3}
  else if(ph==='post'&&G.close&&m.last&&!m.last.out&&m.pt>.3){const p=r,a=clear(p,p.yaw,dt),q=port?3.2:2.7;x=p.x+Math.sin(a)*q;z=p.z+Math.cos(a)*q;y=1.45;tx=p.x;ty=1.22;tz=p.z;k=3.4;f=port?46:36}
  else if(ph==='post'){const dn=m.last.out&&m.last.tacklers.length,p=r,a=clear(p,.7,dt),q=port?5.4:4.3;x=p.x+Math.sin(a)*q;z=p.z+Math.cos(a)*q;y=dn?(port?2.9:2.3):1.7;tx=p.x;ty=dn?.45:.9;tz=p.z;k=2.6;f=port?54:44}
  else{const w=m.score[1]>m.score[0]?-1:1,g=!!G.gold,a=(w<0?Math.PI:0)+Math.sin(t*.35)*.55,q=g?(port?5:4.1):(port?6.6:5.4);tx=0;tz=w*2.9;x=Math.sin(a)*q;z=tz+Math.cos(a)*q;if(m.o.endless){x=Math.sin(t*.3)*4;z=5.5;tz=0}const fw=w===1||m.score[1]>m.score[0]?cl(1.4-m.pt/6,0,1):0;y=g?1.35:1.9-fw*.6;ty=(g?1.35:.95)+fw*.75;k=1.8;f=(port?56:44)+fw*8;m.o.view=Math.atan2(x-tx,z-tz)}
  const o=angle(m);if(o){({y,ty,f,k}=o);if(o.a!=null){const p=r,a=clear(p,o.a,dt);x=cl(p.x+Math.sin(a)*o.q,-9.6,9.6);z=p.z+Math.cos(a)*o.q;tx=p.x;tz=p.z}else({x,z,tx,tz}=o)}
  if(G.eye>0||G.slow>0)f*=.88;
 }
 if(G.eyW&&!G.eyes)G.cut=true;
 const a=G.cut?1:1-Math.exp(-dt*k),g=(n,v)=>cp[n]+=(v-cp[n])*a;G.cut=false;g('x',x);g('y',y);g('z',z);g('tx',tx);g('ty',ty);g('tz',tz);g('f',f);
 let sx=0,sy=0;if(G.shake>0&&!still){G.shake-=dt;const q=G.shake*.22;sx=(R()-.5)*q;sy=(R()-.5)*q}
 cam.position.set(cp.x+sx,cp.y+sy,cp.z);arena.eye=cam.position;cam.lookAt(cp.tx+sx,cp.ty+sy,cp.tz);if(Math.abs(cam.fov-cp.f)>.02){cam.fov=cp.f;cam.updateProjectionMatrix()}
}

/* ---------- frame ---------- */
const seat={id:0,x:0,z:0,vx:0,vz:0,yaw:0,st:'sit',act:null,team:0};
/* people beside the mat step out of the picture when the camera shoots across them */
const veil=(x,z)=>{if(G.mode==='menu'||G.mode==='sheet')return hyp(x-cp.x,z-cp.z)<1.4;const dx=cp.tx-cp.x,dz=cp.tz-cp.z,L=hyp(dx,dz)||1,u=((x-cp.x)*dx+(z-cp.z)*dz)/L,w=Math.abs((x-cp.x)*dz-(z-cp.z)*dx)/L;return hyp(x-cp.x,z-cp.z)<1.7||u>0&&u<L-.4&&w<.42+u*.05&&cp.y+(cp.ty-cp.y)*u/L<1.9};
/* A man who is out leaves by the nearest line, goes round the outside of the mat and sits down. He never runs across the court to his seat */
const LX=5.8,LZ=7.85,offMat=(x,z)=>Math.abs(x)>5.15||Math.abs(z)>6.65;
function route(x,z,tx,tz){const h=tx<0?-1:1,e=z<0?-1:1,L=[h*LX,tz],E=[h*LX,e*LZ],F=[-h*LX,e*LZ];
 if(offMat(x,z))return x*h>5.15?[L]:Math.abs(z)>6.65?[E,L]:[F,E,L];
 const down=Math.abs(e*LZ-tz)*.25,A=h*LX-x,a=Math.abs(A)+Math.abs(tz-z)*.25,b=LZ-Math.abs(z)+Math.abs(A)*.25+down,c=LX+h*x+(LX*2+LZ-Math.abs(z))*.25+down;
 return a<=b&&a<=c?[[h*LX,z+(tz-z)*.4],L]:b<=c?[[x+A*.2,e*LZ],E,L]:[[-h*LX,z+e*.8],F,E,L]}
/* one step on the way to a seat. True once he is there */
function leave(b,tx,tz,dt,hurry){
 const d=hyp(tx-b.x,tz-b.z),face=tx<0?Math.PI/2:-Math.PI/2;if(d<.12){b.vx=b.vz=b.v=0;b.yaw+=KE.wrap(face-b.yaw)*(1-Math.exp(-dt*7));b.st='sit';return true}
 if(!b.way)b.way=route(b.x,b.z,tx,tz);while(b.way.length&&hyp(b.way[0][0]-b.x,b.way[0][1]-b.z)<.45)b.way.shift();
 const g=b.way[0]||[tx,tz],on=!offMat(b.x,b.z);let x=g[0]-b.x,z=g[1]-b.z,l=hyp(x,z)||1;x/=l;z/=l;
 for(const o of[refs[0].p,refs[1].p,refs[2].p,cos[0].p,cos[1].p]){const u=b.x-o.x,w=b.z-o.z,q=hyp(u,w)||.01;if(q<.95&&d>1){const k=(.95-q)*2.2,sd=u*z-w*x>0?1:-1;x+=u/q*k+z*sd*k*.6;z+=w/q*k-x*sd*k*.6}}
 l=hyp(x,z)||1;b.v=Math.min(on?(hurry?5.6:4.1):3.1,b.way.length?9:Math.max(.7,d*4),(b.v||0)+dt*7);b.vx=x/l*b.v;b.vz=z/l*b.v;b.x+=b.vx*dt;b.z+=b.vz*dt;
 b.yaw+=KE.wrap((d<.8?face:Math.atan2(b.vx,b.vz))-b.yaw)*(1-Math.exp(-dt*9));b.st='idle';return false}
function bench(p,f,dt){const q=KE.SEAT,tx=q.x,tz=(p.team?-1:1)*(q.z+p.i*q.gap),m=G.m;
 const b=p.bn||(p.bn={id:p.id,team:null,x:G.snap?tx:p.x,z:G.snap?tz:p.z,vx:0,vz:0,yaw:G.snap?Math.PI/2:p.yaw,st:'idle',act:null});
 if(f.gu>0||f.wasLy)b.vx=b.vz=0;else leave(b,tx,tz,dt,m.phase!=='post');
 p.away=p.seen=true;p.x=b.x;p.z=b.z;p.yaw=b.yaw;p.vx=p.vz=0;
 f.minY=b.st==='sit'?.58:0;if(f.body&&f.body.on){f.body.on=false;f.body.w=0;f.fade(.35)}f.root.visible=!veil(b.x,b.z);f.update(b,m,G.time,dt,G.snap);f.write()
}
/* sent off this raid: he takes a moment on the mat before he goes. Everyone already on the bench stays there */
const lingers=(p,m)=>!p.away&&m.phase==='post'&&m.pt<(p===m.last.raider?(m.last.tacklers.length?2.3:1.2):.65+(p.i%3)*.18);
/* the coach follows the play along his half, shouts, claps and drops his head */
function coachBody(c,m,dt){
 const p=c.p,s=c.s,r=m.raider,ph=m.phase,live=ph==='raid'||ph==='struggle',mine=m.turn===c.t,e=m.last;let tz=s*2.4;
 if(live)tz=mine?s*1.15:s*cl(Math.abs(r.z)*.8+.5,1.15,5.2);else if(ph==='walk')tz=s*4.4;else if(ph==='timeout')tz=s*3.1;else if(ph==='full')tz=s*3.4;
 const d=tz-p.z,v=Math.abs(d)>(c.go?.12:.6)?cl(d*1.8,-2.3,2.3):0;c.go=!!v;p.vx+=(cl((CX-p.x)*2,-1,1)-p.vx)*Math.min(1,dt*6);p.vz+=(v-p.vz)*Math.min(1,dt*6);p.x+=p.vx*dt;p.z+=p.vz*dt;
 const slow=Math.abs(p.vz)<.45;c.u-=dt;
 if(c.u<0){c.u=1.1+R()*1.7;c.w=live?(ph==='struggle'?'shout':R()<.42?'shout':R()<.5?'talk':'point'):R()<.55?'fold':'talk'}
 if(G.talk&&G.talk.t===c.t&&G.time<G.talk.u)c.w='shout';
 let st=c.w,cel=null;if(ph==='post'&&e){const good=e.team===c.t?e.pts>0&&!e.out:e.dpts>0,bad=e.team===c.t?e.out:e.pts>0;if(e.allout>=0&&m.pt>1)st=e.allout===c.t?'sad':'roar';else if(good)st='clap';else if(bad)st='sad'}
 if(ph==='full'&&!m.o.endless){const w=m.score[c.t]-m.score[1-c.t];st=w>0?'win':w<0?'sad':'clap'}if(ph==='walk')st='clap';if(ph==='timeout')st=c.w==='fold'?'talk':c.w;
 if(/shout|point|clap|roar/.test(st)){cel=st;st='win'}p.st=slow?st:'idle';p.cel=cel;
 const a=slow||live?Math.atan2(r.x-p.x,(ph==='full'?m.score[0]===m.score[1]?0:s*2.5:ph==='timeout'?s*3.1:r.z)-p.z):Math.atan2(p.vx,p.vz);p.yaw+=KE.wrap(a-p.yaw)*(1-Math.exp(-dt*6));
 c.f.seen(G.mode!=='sel'&&!veil(p.x,p.z),dt,G.fcut>0);c.f.update(p,null,G.time,dt,G.snap);c.f.write()}
let last=0,fs=.016,fpsT=0,fpsN=0,stepT=0;
function frame(rt){
 const m=G.m;let ts=1;
 const on=G.mode==='play'&&!G.paused&&!G.adb&&m&&m.phase!=='half'&&m.phase!=='full';if(on!==!!G.gp){G.gp=on;CG.play(on)}
 if(G.paused)rt=0;
 if(G.hit>0){G.hit-=rt;ts=.12}else if(G.eye>0){G.eye-=rt;ts=.38}else if(G.slow>0){G.slow-=rt;ts=.34}
 $('#fx').classList.toggle('on',G.eye>0);
 const dt=rt*ts;G.time+=dt;SND.tick(G.paused);if(G.mode==='play'&&!G.paused&&!G.rep&&!G.train)TALK.tick(rt);
 if(!G.paused&&m){
  if(G.rep&&(buf.length<3||m.phase!=='post'))endReplay();if(G.rep)repStep(rt);
  // nothing may hold the match for ever: if the thing it waits for never comes, play on
  if(m.wait&&m.phase==='post'&&!G.rep&&m.pt>(P2.asking?24:12)){m.wait=false;P2.asking=false;G.repAt=0}
  {
   if(G.mode==='play'){input(rt);fight(rt)}if(G.train)coachStep(dt);
   if(G.mode!=='sel'&&!B.cer){const n=Math.max(1,Math.ceil(dt/.0125));for(let i=0;i<n;i++)m.step(dt/n)}B.step(rt);B.tick(rt);
   if(arena.mud&&G.mode!=='sel'&&(G.mudT=(G.mudT||0)-rt)<0){G.mudT=lite()?.16:.08;const L=m.P.filter(p=>p.on&&!p.hide&&hyp(p.vx,p.vz)>2.2);if(L.length){const p=L[R()*L.length|0];puff(p.x,p.z,2,.35)}}
   const live=m.phase==='raid'||m.phase==='struggle';if(G.cut||G.snap)G.fcut=3;else if(G.fcut>0)G.fcut--;
   const half=halfOn(m),quick=fast()&&(G.thin||!hi||lite()),court=[],wait2=(!hi||lite()||G.slowGpu||quick)&&m.phase==='raid'&&G.mode==='play'&&!G.rep;G.kF=(G.kF||0)+1;m.P.forEach((p,i)=>{const f=figs[i];
    if(G.mode==='sel'){const k=G.lk,s=i===0||i===7&&!k;f.root.visible=s;if(s)f.update({id:i,team:null,x:k?0:i?.78:-.78,z:0,vx:0,vz:0,yaw:k?Math.sin(G.time*.7)*.85+(k.yaw||0):i?-.42:.42,st:i?'fold':'talk',act:null},null,G.time,rt,G.snap);if(s){if(f.body)f.body.on=false;f.write()}return}
    f.vis=f.root.visible=!(m.o.train&&!p.on)&&!p.hide;if(!f.root.visible)return;const near=G.rep&&G.rep.full?false:G.rep?hyp(p.x-cp.x,p.z-cp.z)<4.2:G.mode==='play'&&m.phase!=='struggle'&&m.phase!=='timeout'&&m.phase!=='walk'&&p!==m.raider&&p!==m.sel&&hyp(f.root.position.x-cp.x,f.root.position.z-cp.z)<(G.eyes?.5:1.5)||half&&p.team===m.turn&&p!==m.raider;if(near)f.root.visible=false;
    if(!p.on&&!lingers(p,m))return bench(p,f,dt);p.bn=null;p.away=false;f.minY=0;const jm=G.snap||p.jmp;p.jmp=false;
    // men waiting on their own half move little: on phones they are posed every other frame
    if(wait2&&!jm&&p!==m.raider&&!(f.body&&f.body.on)&&(p.team===m.turn?(quick?(i+G.kF)&3:(i+G.kF)&1):quick&&p!==m.sel&&!p.act&&(i+G.kF)&1)){f.owe=(f.owe||0)+dt;f.skip=true}else{f.update(p,m,G.time,dt+(f.owe||0),jm);f.owe=0;f.skip=false}if(jm&&f.body)f.body.on=false,f.body.w=0;court.push({f,p});if(G.mode==='play'&&p!==m.raider&&p!==m.sel&&p.team===0&&!/post|struggle|walk|full|timeout/.test(m.phase)&&!near)f.root.visible=p.z<cp.z-1.9||hyp(p.x-cp.x,p.z-cp.z)>3.4;
    const gl=live&&p.touched&&p.team!==m.turn?.5+.3*Math.sin(G.time*10):0;const sg=G.starT&&G.starT.p===p||p.drive>0?.34+.16*Math.sin(G.time*22):0;if(sg)f.glow(sg,sg*.6,sg*.1);else f.glow(gl,gl*.25,gl*.12)});
   if(G.mode!=='sel')for(let i=0;i<14;i++)figs[i].seen(figs[i].root.visible,rt,G.fcut>0);else for(let i=0;i<14;i++){const f=figs[i],v=f.root.visible;f.seen(v,1,true)}
   if(G.starT&&(G.starT.t-=rt)<0)G.starT=null;
   B.carry(figs);
   if(court.length){PHYS.step(court,m,dt);if(m.phase==='post')PHYS.sync(court);for(const c of court)if(!c.f.skip)c.f.write();if(PHYS.land&&G.mode==='play'){SND.fx('thud');G.shake=.4;buzz(90);puff(m.raider.x,m.raider.z,26,1.3)}}
   G.snap=false;if(G.mode==='play'&&!G.rep&&(live||m.phase==='post'&&G.time<G.endT+.8))record();
   if(live){const r=m.raider,s=hyp(r.vx,r.vz);stepT-=dt*s;if(stepT<0&&s>1){stepT=1.25;SND.fx('step')}SND.chant(m.phase==='struggle'?.12:.32,.94+(1-m.breath/100)*.2)}
   if(!G.rep&&G.repAt&&G.time>G.repAt){G.repAt=0;if(m.phase==='post'&&buf.length>20&&!still)startReplay();else m.wait=false}
  }
  // coaches and referees: every frame on a strong machine at 60, less often otherwise. The time they miss is added up
  const eco=!hi||lite()||G.slowGpu,every=(eco?2:1)*(fast()?2:1);G.owC=(G.owC||0)+dt;G.owR=(G.owR||0)+dt;if(G.kF%every===0){const o=G.owC;G.owC=0;for(const c of cos)coachBody(c,m,o)}
  if(later.length){const [o,T,p]=later.shift();wear(o.f,T,p,true);o.set=0}
  for(const L of subF)for(const[k,o]of L.entries()){if(o.go){const s=L===subF[1]?-1:1;if(leave(o.p,-KE.SEAT.x,s*(KE.SEAT.z+k*KE.SEAT.gap),dt)){o.go=false;o.end=1.2}}if(o.go||o.end>0){if(!o.go)o.end-=dt;o.f.minY=o.go?0:.58;o.f.update(o.p,null,G.time,dt,o.jm);o.jm=false;o.f.write();o.set=1}else if(o.f.wk&&!o.set){o.set=1;o.f.minY=.58;o.f.update(o.p,null,G.time,dt,true);o.f.write()}o.f.seen(!!o.f.wk&&G.mode!=='sel'&&!m.o.train&&!veil(o.p.x,o.p.z),rt,G.fcut>0)}
  if(G.kF%every===every>>1){const dt=G.owR;G.owR=0;for(const r of refs){const o=r.p;if(o.id<22){const z=m.phase==='timeout'?(m.toT?4.6:-4.6):cl(m.raider.z,-5.5,5.5)*.85,d=z-o.z;o.vz=cl(d*1.6,-2,2)*(Math.abs(d)>.35?1:0);o.z+=o.vz*dt}r.f.seen(!(o.id===21&&cfg.cam==='tv'&&G.mode==='play')&&!halfOn(m)&&G.mode!=='sel'&&hyp(o.x-cp.x,o.z-cp.z)>1.9&&(o.id===22||!veil(o.x,o.z)),rt,G.fcut>0);r.f.update(o,m,G.time,dt);r.f.write()}}
  detail(rt)
 }
 exT=Math.max(B.floor(),exT-rt*.16);arena.ex.value+=(exT-arena.ex.value)*(1-Math.exp(-rt*3.7));if((G.cr=(G.cr||0)-rt)<0){G.cr=.4;SND.crowd(exT)}
 arena.update(dt,rt);dustStep(dt);camera(rt||.0001);if(!G.paused)jumbo(rt);if(G.mode==='play'&&!G.rep){hud()}labels(dt);cine(rt||0);
}
/* the lit 3D scoreboard, clock, name and point calls (ui3.js). Phones set to Smooth, or too slow for shadows, keep the flat ones */
function cine(rt){const m=G.m;const p=G.pr||prMax;if(p<.95&&devicePixelRatio>1.3)G.soft3=true;UI3.use(cfg.cin&&!lite()&&!G.noSh&&!G.soft3);if(!UI3.on||!m)return;const me=m.isUserRaid()?m.raider:m.sel;
 UI3.frame({m,cam,W,H,dt:rt,dp:G.pr||prMax,calm:still,eyes:!!G.eyes,show:(G.mode==='play'||G.paused)&&!G.rep&&!m.o.two&&!B.cer,tag:nmT&&me?{d:nmT,p:{x:me.x,y:2.12+(me.act?.3:0),z:me.z}}:null,pops})}
/* the frame rate. The game runs as fast as the screen, up to 120. It learns what the screen can do from the shortest gaps between frames.
   A phone that cannot hold 120 even with a softer picture goes to a steady 60 with the full picture instead */
const TO_COINS=100;let rafT=0,hz=60,gaps=[],miss=0,f60=false,fpsS=0;
const goal=()=>cfg.fps==='60'||f60?60:Math.min(120,hz),fast=()=>goal()>90&&fs<.0118;
function learn(gap){if(gap<4||gap>60)return;gaps.push(gap);if(gaps.length<40)return;gaps.sort((a,b)=>a-b);const g=gaps[8],h=g<7.4?144:g<9.6?120:g<12.4?90:60;gaps=[];if(h>=hz||++miss>12){hz=h;miss=0}}
/* the next frame is asked for first, so one bad frame can never stop the game */
let bad=0;function loop(t){if(!G.stop)requestAnimationFrame(loop);if(G.lost)return;try{step(t);bad=0}catch(e){oops(e)}}
function oops(e){if(!bad++)console.error(e);if(G.rep)try{endReplay()}catch(x){G.rep=G.rvw=null}
 if(bad===40)try{G.paused=false;go('menu')}catch(x){}if(bad===120)halt('The game hit a problem.')}
function halt(t){let q=$('#halt');if(!q){q=document.createElement('button');q.id='halt';q.style.cssText='position:absolute;inset:0;z-index:20;width:100%;border:0;background:rgba(29,9,19,.94);color:#fff6ea;font:600 24px/1.4 Teko,sans-serif;padding:24px';q.onclick=()=>location.reload();document.body.append(q)}q.innerHTML=`${t}<br>Tap to load it again.`;q.classList.toggle('hide',!t)}
/* a phone may take the graphics away from a page, when memory is short or after a call. Pause, wait for them to come back, and carry on */
function guard(){const c=$('#gl');let z;c.addEventListener('webglcontextlost',e=>{e.preventDefault();G.lost=true;try{pause(true)}catch(x){}clearTimeout(z);z=setTimeout(()=>{if(G.lost)halt('The phone stopped the 3D graphics.')},4000)});
 c.addEventListener('webglcontextrestored',()=>{clearTimeout(z);G.lost=false;G.shQ=2;szK='';size();last=performance.now();if($('#halt'))halt('')})}
function step(t){
 // held at 60: leave out the frames in between so that the gaps stay even
 learn(t-rafT);rafT=t;if(goal()===60&&hz>=115&&t-last<13.2)return;
 const raw=t-last;last=t;const r0=Math.min(.05,raw/1000||.016);fs+=(r0-fs)*(Math.abs(r0-fs)>.012?1:.2);const rt=fs;frame(rt);draw();
 // keep the frame rate up on slower phones by easing the resolution down
 if(raw<400&&!G.paused){fpsT+=raw;if(++fpsN>=50){const ms=fpsT/fpsN;fpsT=fpsN=0;fpsS=1000/ms;if(ms>24)G.slowGpu=true;let p=G.pr||prMax;const want=1000/goal();
  if(want<14){ // aiming above 60: first a softer picture, then fewer pose updates for the men who are not in the move, then a steady 60
   if(!G.rep&&!document.hidden){const soft=cfg.gfx!=='high';if(ms>want*1.13){G.upN=0;if(soft&&p>.8){G.pr=G.top=p=Math.max(.8,p*.88);size()}else if(!G.thin)G.thin=true;else if(ms>want*1.3&&(G.slowN=(G.slowN||0)+1)>=4){f60=true;G.thin=false;G.pr=prMax;size()}}
    else{G.slowN=0;if(soft&&p<prMax&&ms<want*1.03&&(G.upN=(G.upN||0)+1)>(p<(G.top||9)?5:45)){G.upN=0;G.pr=p=Math.min(prMax,p*1.05);size()}}}
  }else if(cfg.gfx!=='high'){if(ms>25&&p>.75){G.cap=p*.95;p=Math.max(.75,p*.86)}else if(ms<17.5&&p<Math.min(prMax,G.cap||9))p=Math.min(prMax,G.cap||9,p*1.06);else if(G.cap&&ms<17.5&&(G.capN=(G.capN||0)+1)>30){G.capN=0;G.cap*=1.1}if(ms>36&&p<=.8&&!G.noSh)shadows(false);if(p!==(G.pr||prMax)){G.pr=p;size()}}}}
}
/* a soft patch of shade under everybody, in one draw call. With real shadows it only darkens where the feet meet the mat; without them it is the shadow */
let shade=null;const sM=new THREE.Matrix4(),sQ=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2),sV=new THREE.Vector3(),sS=new THREE.Vector3();
function shadeUp(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(.45,'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);
 shade=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.4,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),64);shade.frustumCulled=false;shade.renderOrder=1;shade.count=0;scene.add(shade)}
function blob(v){G.blob=v;if(!shade)shadeUp();shade.material.opacity=v?.62:.4}
/* after the camera has moved: pick each man's mesh by his size on the screen, and lay the shade */
/* the lobby: dark while it is closed, lit from the first touch. A red strip warns the man you control when he is close to a live line */
let lob=null,edg=null,lobA=0,lobT=0,lobO=false;
function lobbyUp(rt){const m=G.m;if(!lob){const mk=(w,c,o)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,13),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));q.rotation.x=-Math.PI/2;q.position.y=.009;scene.add(q);return q};lob=[mk(.98,'#12040f',0),mk(.98,'#12040f',0)];lob[0].position.x=-4.5;lob[1].position.x=4.5;edg=mk(.16,'#ff3b24',0);edg.position.y=.014}
 const on=G.mode==='play'&&m&&!m.o.train,raid=on&&m.phase==='raid',op=on&&(raid?m.open():m.phase==='struggle'||m.phase==='post'&&lobO);
 if(raid&&op&&!lobO){lobT=1;chip('Touch! The lobby is open','ok')}if(raid)lobO=op;if(on&&m.phase==='pre')lobO=false;
 lobA+=((on&&!op?.58:0)-lobA)*Math.min(1,rt*8);lobT=Math.max(0,lobT-rt*1.3);for(const q of lob){q.material.color.set(lobT>0?'#ffd98a':'#12040f');q.material.opacity=Math.max(lobA*(lobT>0?0:1),lobT*.55);q.visible=q.material.opacity>.01}
 let w=0;if(raid&&!m.o.two){const p=m.isUserRaid()?m.raider:m.sel;if(p&&p.on&&!p.touched&&p.st==='idle'&&!p.push){const X=op?KE.C.HW:KE.C.PLAY,s=Math.sign(p.x)||1,g=X-Math.abs(p.x)-Math.max(0,p.vx*s)*.12;w=cl(1-g/.75,0,1);edg.position.x=s*X;if(w>.55&&!G.edW){G.edW=true;buzz(18)}else if(w<.2)G.edW=false}}
 edg.material.opacity+=((w?.25+w*.75:0)-edg.material.opacity)*Math.min(1,rt*14);edg.visible=edg.material.opacity>.02}
function detail(rt=1/60){lobbyUp(rt);if(!shade)shadeUp();const k=H*(G.pr||prMax)/(2*Math.tan(cp.f*Math.PI/360))*1.8,all=figs.concat(refs.map(r=>r.f),cos.map(c=>c.f));let n=0;
 const put=(x,z,y,a)=>{const w=a*Math.max(.35,1-y*1.1);sM.compose(sV.set(x,.013,z),sQ,sS.set(w,w,1));shade.setMatrixAt(n++,sM)};
 for(const f of all){if(!f.root.visible||f.fd===0)continue;const r=f.root.position;f.lod(k/Math.max(.5,hyp(r.x-cp.x,cp.y-1,r.z-cp.z)),LODS);if(G.blob)put(r.x,r.z,Math.max(0,f.gy-1),1.15);else for(const s of[0,1]){const q=f.foot[s];if(q.y<.5&&hyp(q.x-r.x,q.z-r.z)<1.4)put(q.x,q.z,Math.max(0,q.y)*2,.4)}}
 for(const L of subF)for(const o of L)if(o.f.lod&&hi&&o.f.root.visible)o.f.lod(k/Math.max(.5,hyp(o.f.root.position.x-cp.x,cp.y-1,o.f.root.position.z-cp.z)),LODS.slice(1));
 shade.count=n;shade.instanceMatrix.needsUpdate=true}

/* ---------- screens ---------- */
function show(n){if(n!=='play'){tipOff();P2.hide()}if(G.mode==='sheet'||G.mode==='sel'||G.mode==='menu')SND.music(true);else if(G.mode==='play'||G.mode==='train')SND.music(false);for(const s of['menu','sel','sheet','res'])$('#'+s).classList.toggle('hide',s!==n);const p=n==='play';$('#hud').classList.toggle('hide',!p);$('#ctl').classList.toggle('hide',!p);if(p){bmode='';btns();for(const k in memo)delete memo[k]}}
function go(n,b){
 sheetOff();if((n==='menu'||n==='again')&&B.bound())n='leave';
 if(n==='menu'){B.stop();G.first=false;if(!store.get('seen',0))store.set('seen',1);kind('');G.train=null;$('#coach').classList.add('hide');$('#wk').classList.add('hide');SND.hush();TALK.stop();G.paused=false;if(G.rep)endReplay();if(G.mode!=='menu'&&G.mode!=='sheet'||!G.m||G.m.o.user)demo();G.mode='menu';G.snap=true;menuUI();show('menu');SND.music(true)}
 else if(n==='quick'){kind('');G.mode='sel';G.snap=G.cut=true;selUI();show('sel')}
 else if(n==='subs'){subsUI();show('sheet')}
 else if(n==='subsnext'){G.subQ=true;pause(false);chip('Substitution after this raid','cam')}
 else if(n==='timeend'){G.m.endTime()}
 else if(n==='gift'){const g=CR.takeGift();if(g){SND.fx('star');SND.fx('score')}dailyUI(g)}
 else if(/^(cup|season|squad|daily|endless|market)$/.test(n)){if(G.mode!=='menu'&&G.mode!=='sheet')demo();G.mode='sheet';if(n==='squad'){G.sqR=true;G.sqB=b&&b.dataset.from||''}({cup:cupUI,season:seasonUI,squad:squadUI,daily:dailyUI,endless:runUI,market:marketUI})[n]();show('sheet');$('#sheet').scrollTop=0}
 else if(n==='seasonplay'){const f=()=>{const x=CR.next();if(!x)return go('season');kind('season');G.inSea=true;CR.begin();startMatch({teams:[TEAMS[CR.d.team],TEAMS[x.opp]],level:x.level,half:90,title:x.title,sea:true,walkout:true,venue:P2.venue(x)})};G.inSea?adThen(f):f()}
 else if(n==='endlessplay'){const f=()=>{kind('endless');const a=CR.d.team??pickd.a;startMatch({teams:[TEAMS[a],TEAMS[(a+1+Math.floor(R()*11))%12]],endless:true,level:1,half:1e9,title:'Endless raid',sub:'Three lives. Every wave is tougher'})};G.mode==='res'?adThen(f):f()}
 else if(P2.go(n,b)||B.go(n,b)){}
 else if(n==='moves'){G.back=G.paused?'pause':'menu';if(!G.paused)G.mode='sheet';movesUI();show('sheet')}
 else if(n==='set'){G.back=G.paused?'pause':'menu';if(!G.paused)G.mode='sheet';setUI();show('sheet')}
 else if(n==='back')G.back==='pause'?pause(true):go('menu');
 else if(n==='lookend'){const k=G.lk?G.lk.k:0;lkOff();G.mode='sheet';G.snap=G.cut=true;redress();demo();G.mode='sheet';teamUI(k);show('sheet')}
 else if(n==='teams'){lkOff();if(G.mode!=='menu'&&G.mode!=='sheet')demo();G.mode='sheet';teamsUI();show('sheet')}
 else if(n==='train'){G.first=false;train(0)}
 else if(n==='skip'){if(G.train)G.first?firstMatch():nextLesson()}
 else if(n==='resume')pause(false);
 else if(n==='start'){store.set('pick',pickd);quick({teams:[TEAMS[pickd.a],TEAMS[pickd.b]],level:pickd.level,half:pickd.half,venue:pickd.v>=0?pickd.v:pickd.a})}
 else if(n==='again'){G.paused=false;if(G.train!=null&&G.train)train(G.train.i);else if(G.mode==='res')adThen(()=>startMatch({...G.last,walkout:false}));else startMatch({...G.last,walkout:false})}
 else if(n==='half2')adThen(()=>{show('play');G.mode='play';G.m.resume()});
 else if(n==='cupplay'){if(cup.round>0||G.mode==='res')adThen(cupMatch);else cupMatch()}
 else if(n==='cupnew'){cup=null;store.set('cup',null);cupUI()}
}
async function adThen(next){if(G.adb)return;G.adb=true;const b=$('#adb');b.classList.remove('hide');try{await CG.ad(()=>SND.mute('ad',true))}catch(e){}SND.mute('ad',false);b.classList.add('hide');G.adb=false;next()}
const BACK=`<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="4"><path d="M13 2 5 10l8 8"/></svg>`;
const top=(t,g='back')=>`<div class="top"><button class="bk" data-go="${g}" aria-label="Back">${BACK}</button><h2>${t}</h2></div>`;
const seg=(id,o,v)=>`<div class="seg" data-k="${id}">${o.map(([l,x])=>`<button data-v="${x}" aria-pressed="${String(x)===String(v)}">${l}</button>`).join('')}</div>`;
const segs=(root,fn)=>root.querySelectorAll('.seg').forEach(s=>s.onclick=e=>{const b=e.target.closest('button');if(!b)return;SND.start();SND.fx('ui');s.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));fn(s.dataset.k,b.dataset.v)});
const lvSeg=()=>seg('level',KE.LEVEL.map((l,i)=>[l.name,i]),pickd.level),lvRow=()=>`<div class="opt lvr"><span>Difficulty</span>${lvSeg()}</div><p class="fine">${['A gentle start. Rivals are slow and their holds are loose.','A fair fight. Skill and timing decide it. Coins x1.25.','Rivals attack in pairs, bluff and grip hard. The Jump, Duck and Dodge calls come late. Coins x1.6.','For experts only. Fast, strong and ruthless, and no Jump, Duck or Dodge calls. Coins x2.1.'][pickd.level]}</p>`,lvBind=f=>segs($('#sheet'),(k,v)=>{if(k==='level'){setLevel(v);f()}});
function selUI(){lkOff();
 const A=TEAMS[pickd.a],B=TEAMS[pickd.b];dress(A,B);G.snap=true;
 const card=(T,k)=>`<div class="tc" style="--a:${T.a};--i:${ink(T.a)}"><button data-t="${k}" data-d="-1" aria-label="Previous team">‹</button><div>${crest(T)}<h3>${esc(T.name)}</h3><p>${esc(T.city)}</p><p class="stn">${STAR_I}${esc(T.star.n)}</p></div><button data-t="${k}" data-d="1" aria-label="Next team">›</button></div>`;
 const av=T=>{const S=CR.mine(T).squad.map(num4);return[0,1,2,3].map(k=>S.reduce((a,s)=>a+s[k],0)/7)},qa=av(A),qb=av(B),wd=v=>cl((v-50)*2.2,6,100),bar=(l,k)=>`<u><i style="width:${wd(qa[k])}%;--c:${A.a}"></i></u><span>${l}</span><u class="r"><i style="width:${wd(qb[k])}%;--c:${B.a};right:auto;left:0"></i></u>`;
 $('#selb').innerHTML=`<div class="vs">${card(A,'a')}${card(B,'b')}</div><div class="bars">${AT.map((l,k)=>bar(l,k)).join('')}</div><div class="opt"><span>Difficulty</span>${lvSeg()}<span>Half</span>${seg('half',[['1½ min',90],['3 min',180],['5 min',300]],pickd.half)}</div><button class="vnb" id="ven"><span>Stadium</span><b>${esc(vName(pickd.v>=0?pickd.v:pickd.a))}</b><i>Change</i></button><div class="row"><button class="btn go" data-go="start">Step on the mat</button><button class="btn lt" data-go="squad" data-from="sel">Line-up</button></div>`;$('#ven').onclick=()=>{SND.start();SND.fx('ui');pickd.v=(v=>v===-1?12:v===12?0:v===11?-1:v+1)(pickd.v??-1);store.set('pick',pickd);toGround(pickd.v>=0?pickd.v:pickd.a);selUI()};
 $$('#selb [data-t]').forEach(b=>b.onclick=()=>{SND.start();SND.fx('ui');const k=b.dataset.t,o=k==='a'?'b':'a';do pickd[k]=(pickd[k]+ +b.dataset.d+TEAMS.length)%TEAMS.length;while(pickd[k]===pickd[o]);selUI()});
 segs($('#selb'),(k,v)=>k==='level'?setLevel(v):pickd[k]=+v);
}
function pickUI(e){
 const el=$('#pick'),rc=$('#rcard');rc.classList.add('hide');if(G.m.o.train){el.classList.add('hide');return}if(!e.user){el.classList.add('hide');const T=G.m.teams[1],p=e.raider;rc.style.cssText=tst(T);rc.innerHTML=`${crest(T)}<b>${p.num} ${esc(p.name)}</b><span>${num4(p).map((v,i)=>`${AT[i]} ${v}`).join(', ')}. ${['Very hard','Hard','Easier','Easy'][gr(p)]} to hold</span>`;rc.classList.remove('hide');return}const l=G.m.raidersList(0).slice(0,3);
 el.innerHTML=l.map(p=>`<button data-id="${p.id}" class="${p===e.raider?'on':''}">${esc(p.name)}<em style="font-size:14px">Points<span>${p.raidPts}</span>${num4(p).map((v,i)=>`${AT[i]}<span class="n4" style="--v:${v}%">${v}</span>`).join('')}Break free<span class="gr g${gr(p)}">${GR[gr(p)]}</span>Energy<span class="n4 en ${p.fit<.45?'lo':''}" style="--v:${p.fit*100}%">${Math.round(p.fit*100)}</span><span class="cfw">Mood ${cfI(p.cf)}</span></em></button>`).join('');el.classList.remove('hide');
 el.querySelectorAll('button').forEach(b=>b.onpointerdown=b.onclick=ev=>{ev.stopPropagation();const p=G.m.P[+b.dataset.id];if(G.m.phase!=='pre')return;const same=G.m.raider===p;G.m.pickRaider(p);G.m.formation();el.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));SND.fx('ui');if(ev.type==='pointerdown')G.m.pt=Math.max(G.m.pt,G.m.preLen-.9)});
}
function pause(p){if(G.mode!=='play'||p&&(G.m.phase==='full'||G.m.phase==='half'))return;G.paused=p;if(p){if(G.rep)endReplay();SND.chant(0);const s=G.m;$('#sheet>div').innerHTML=`<h2 class="t" style="font-size:72px">Paused</h2>${G.train?'':`<p style="margin:0">${esc(s.teams[0].name)} ${s.score[0]}, ${esc(s.teams[1].name)} ${s.score[1]}</p>`}<button class="btn go" data-go="resume">Resume</button>${B.bound()?'':'<button class="btn lt" data-go="again">Restart</button>'}${G.train||s.o.endless?'':`${s.o.two?'':B.planSeg()+B.goalRow(s)}<button class="btn" style="background:var(--plum2)" data-go="${s.canSub(0)?'subs':'subsnext'}">${s.canSub(0)?'Substitutions':'Substitute after this raid'} (${s.subs[0]} left)</button>`}<button class="btn" style="background:var(--plum2)" data-go="moves">Moves</button><button class="btn" style="background:var(--plum2)" data-go="set">Settings</button><button class="btn" style="background:var(--plum2)" data-go="${B.bound()?'leave':'menu'}">${B.bound()?'Leave match (counts as a loss)':'Quit to menu'}</button>`;segs($('#sheet'),(k,v)=>{if(k==='plan')B.setPlan(v)});show('sheet')}else show('play')}
function sheetOff(){const d=$('#sheet>div');d.oninput=d.onchange=d.onclick=null}
function movesUI(){
 const p=(n,k,t)=>`<p><b>${n}</b><span>${t} <kbd>${kl(k)}</kbd></span></p>`;
 $('#sheet>div').innerHTML=top('Moves')+`<h3>Raiding</h3><div class="mv">${p('Touch','J','Fast hand tag. Aims at the nearest defender in front.')}${p('Kick','K','Longer reach, slower. Becomes a back kick when they are behind you.')}${p('Jump','Space','Leaps over an ankle hold. Swipe up.')}${p('Dubki','L','Ducks under a block or a chain. Swipe down.')}${p('Dodge','I','Sidesteps a dash. Swipe left or right.')}${p('Focus','E','Slows time for a moment. Costs breath.')}${p('Running touch','H','Press Touch while you sprint. You tag a man on either side and keep running. An ankle hold bites harder at that speed.')}${p('Toe touch','U','Press Kick when they are just out of range. The longest reach, but slow, and a man who is backing off gets away. Caught on one leg, you are easy to hold.')}${p('Frog jump','N','Push towards a crouched defender and press Jump. You go over his back and tag him. If he stands up to block, he catches you in the air.')}${p('Star move','F','Your star player only. Fills up as you score. '+esc(TEAMS[pickd.a].squad[TEAMS[pickd.a].star.i].name)+' has the '+esc(TEAMS[pickd.a].star.n)+'.')}${p('Sprint','Shift','Push the stick past its ring. Burns breath fast.')}</div>
 <h3>Defending</h3><div class="mv">${p('Block','J','Grab the waist from close range.')}${p('Ankle','K','Long dive at the feet. Miss and you are on the mat.')}${p('Chain','L','Two defenders strike together. Wide reach, stronger hold.')}${p('Corner trap','L','When the raider goes into one corner, your far corner and the man beside him join hands and come round behind him. Press Chain and they run in and strike. That hold is very hard to break.')}${p('Dash','Space','Shoulder charge. Can push the raider out of court.')}${p('Star move','F','If your star is a defender, this sends him in, wherever he stands.')}${p('Switch','E','Take over the defender nearest the raider.')}</div>
 <h3>Squad, energy and timeouts</h3><div class="mv"><p><b>Line-up</b><span>Every club has 12 players. Choose your seven on the Squad page before a match.</span></p><p><b>Positions</b><span>On the Squad page, in a timeout or on the Substitutions page, tap two men to change their places. Corners need skill and agility, ins speed, covers strength. A man in the right place reaches further and holds harder.</span></p><p><b>Defence plan</b><span>${touchy?'Tap the Plan button':`Press ${kl('G')}`} while the rivals raid, or choose it in a timeout. Attack: your team-mates go in early and pull harder, but a raider who gets away often takes more points. Safe: they are harder to tag, but make fewer holds. Balanced is in between.</span></p><p><b>Rest and injuries</b><span>Season matches make your men tired. A tired man starts the next match with less energy and gets hurt more easily. A man who rests for one match recovers well. A hard tackle can injure a man for one or two season matches. Cup and quick matches do not tire anybody.</span></p><p><b>Coach's goal</b><span>The coach sets one goal for every season match. Do it and you get extra coins at full time.</span></p><p><b>Energy</b><span>Raiding and tackling tires a man, and a tired man loses up to 16% of his ratings. He recovers on the bench, at half time and in a timeout.</span></p><p><b>Substitutes</b><span>Five changes a match, between raids: from the pause menu, at half time or in a timeout.</span></p><p><b>Timeout</b><span>One for each team in each half. ${touchy?'Tap the TO button.':`Press ${kl('O')}.`} Yours pays ${TO_COINS} coins.</span></p></div>
 <h3>New rules</h3><div class="mv"><p><b>Lines</b><span>Step over a line and you are out. A raider who does it gives the defenders a point. A defender who does it leaves the mat and gives the raiders a point. A red strip warns you when you are close.</span></p><p><b>Lobby</b><span>The two side strips are closed at the start of a raid, so the inner lines count. The first touch or hold opens them for everybody until the raid ends.</span></p><p><b>Combo</b><span>Start a different move just before the last one ends. It costs less breath and fills the star meter.</span></p><p><b>Toss</b><span>Win it and choose: raid first, or take the court and defend first.</span></p><p><b>Video review</b><span>You get one in each half. Press Review after a raid to question the decision. You keep it when you are right.</span></p><p><b>Replay</b><span>Press Replay after a point to see it again on the big screen.</span></p><p><b>Cards</b><span>A dash into a man in the air, or into his back, is a foul. Green is a warning. Yellow costs two raids and a point. Red ends his match.</span></p><p><b>Tie-breaker</b><span>Level at full time? Five raids each, a new raider every time, and the baulk line is the bonus line. Still level: golden raids.</span></p></div>
 <h3>Player ratings</h3><div class="mv"><p><b>Skill</b><span>A raider reaches further, gets more warning and saves breath. A defender strikes sooner and reaches further.</span></p><p><b>Speed</b><span>Runs faster, home with the points or back to cut a raider off.</span></p><p><b>Agility</b><span>Jump, Dubki and Dodge last longer and cost less breath. He turns quickly and gets up fast after a missed hold.</span></p><p><b>Strength</b><span>Decides who wins a hold. A strong raider breaks free when you press and hold, a strong defender keeps him down.</span></p><p><b>Growth</b><span>After every match the coach trains the players who scored enough points, if you have the coins. The rating they used most goes up.</span></p><p><b>Confidence</b><span>Points and tackles lift a man, a run of failures drags him down. It moves his ratings by up to 4% and fades back to normal. On the raider cards it is shown as Mood.</span></p><p><b>Chemistry</b><span>Men who play together again and again defend better as a pair. See it on the Squad page.</span></p><p><b>Smart rivals</b><span>From Medium up, defenders remember what you do. Use one move too often and they wait for it, so mix them up.</span></p><p><b>Numbers</b><span>Every extra man on the raider makes the hold stronger. Four or more, and there is almost no way out.</span></p></div>
 <h3>Star moves</h3><div class="mv">${TEAMS.map(t=>`<p><b class="sm">${esc(t.star.n)}</b><span>${esc(t.squad[t.star.i].name)}, ${esc(t.name)}. ${KE.STAR[t.star.k].tip}.</span></p>`).join('')}</div>
 <h3>Scoring</h3><div class="mv"><p><b>Raid</b><span>1 for each defender touched, if you get home before 30 seconds and before your breath runs out.</span></p><p><b>Bonus</b><span>1 for crossing the dashed bonus line while 6 or 7 defenders are on court.</span></p><p><b>Tackle</b><span>1 for stopping the raider, 2 with three or fewer defenders left.</span></p><p><b>All out</b><span>2 extra for clearing the whole team. Everyone comes back.</span></p><p><b>Home rule</b><span>Touch someone or cross the baulk line before you return, or you are out.</span></p><p><b>Do or die</b><span>After two empty raids the third must score.</span></p></div>`}
function setUI(){
 const r=(l,s)=>`<span>${l}</span>${s}`,yn=[['On',true],['Off',false]];
 $('#sheet>div').innerHTML=top('Settings')+`<div class="opt" style="grid-template-columns:minmax(92px,auto) 1fr;gap:10px 14px">${r('Commentary',seg('voice',[['English','en'],['हिन्दी','hi'],['Text only','off']],cfg.voice))}${r('Sound',seg('sfx',yn,cfg.sfx))}${r('Home music',seg('music',yn,cfg.music))}${r('Difficulty',lvSeg())}${r('Camera',seg('cam',CAMS,cfg.cam))}${r('Cinema look',seg('cin',yn,cfg.cin))}${r('Move hints',seg('hints',yn,cfg.hints))}${r('Graphics',seg('gfx',[['Auto','auto'],['High','high'],['Light','low'],['Smooth','smooth']],cfg.gfx))}${r('Frame rate',seg('fps',[['Up to 120','120'],['60','60']],cfg.fps||'120'))}${r('Left-handed',seg('left',yn,cfg.left))}${r('Vibration',seg('vib',yn,cfg.vib))}</div><p style="margin:0;font-size:15px;color:var(--soft)">Smooth puts speed first: a smaller crowd, simple shadows and a softer picture. Crowd size and body detail change fully the next time you open the game.</p><p style="margin:0;font-size:15px;color:var(--soft)">${hz>70?`This screen can show ${Math.min(hz,120)} frames a second.`:'This screen shows 60 frames a second, so the game runs at 60.'} Right now: <b>${Math.round(fpsS)||60} FPS</b>.${f60&&cfg.fps!=='60'?' Your device could not hold 120, so the game is on a steady 60.':' If your device cannot hold 120, the game goes to a steady 60 by itself.'} 120 uses more battery.</p><div class="row">${touchy||location.search.includes('dev')?'<button class="btn go" data-go="layout">Move the buttons</button>':''}<button class="btn lt" data-go="moves">See all moves</button></div>${G.back==='menu'?'<button class="btn lt" data-go="backup">Save or move progress</button>':''}`;
 segs($('#sheet'),(k,v)=>{if(k==='level'){setLevel(v);return}cfg[k]=v==='true'?true:v==='false'?false:v;if(k==='fps'||k==='gfx'){f60=false;G.thin=false;G.slowN=0;G.top=0}applyCfg();if(k==='voice'){SND.set({voice:cfg.voice});SND.hush();SND.say('raid',5)}})}
function applyCfg(){store.set('cfg',cfg);document.documentElement.classList.toggle('cin',!!cfg.cin);SND.set({voice:cfg.voice,sfx:cfg.sfx,music:cfg.music});document.documentElement.classList.toggle('left',cfg.left);if(ren){prMax=cfg.gfx==='high'?Math.min(devicePixelRatio||1,2):cfg.gfx==='low'?1:lite()?Math.min(.95,(devicePixelRatio||1)*.6):Math.max(prMax,1);if(arena){arena.lite(lite());if(lite()&&!G.noSh)shadows(false);else if(!lite()&&G.noSh&&cfg.gfx!=='low')shadows(true)}G.pr=Math.min(G.pr||prMax,prMax);if(cfg.gfx==='high')G.pr=prMax;size()}}
const aft=()=>B.after();
function results(full,e){
 const m=G.m;G.mode='res';SND.chant(0);const [A,B]=m.teams,S=m.stat,D=m.score[0]-m.score[1];
 const row=(l,k)=>{const a=S[0][k],b=S[1][k],x=Math.max(a,b,1);return`<b>${a}</b><u class="l"><i style="width:${a/x*100}%;--c:${A.a}"></i></u><span>${l}</span><u><i style="width:${b/x*100}%;--c:${B.a}"></i></u><b>${b}</b>`};
 let head='Half time',act=`<button class="btn go" data-go="half2">Start second half</button>`;
 const line=D?`${esc((D>0?A:B).name)} ${full?'win':'lead'} by ${Math.abs(D)}`:full&&m.so?`${esc((e.win>0?A:B).name)} win the tie-breaker ${Math.max(...m.so.s)}-${Math.min(...m.so.s)}`:'Scores level';
 if(full&&m.o.two){head=e.win>0?'Player 1 wins':'Player 2 wins';act=`<button class="btn go" data-go="twoagain">Rematch</button><button class="btn lt" data-go="quick">Change teams</button><button class="btn" style="background:var(--plum2)" data-go="menu">Menu</button>`}
 else if(full){const w=e.win;head=w>0?'You win':w<0?'Beaten':'Honours even';
  if(G.sea){const o=G.out;if(e.gold)head='Season champions';act=`<button class="btn go" data-go="season">${o.over?'Season result':'Season table'}</button><button class="btn lt" data-go="squad">See squad</button><button class="btn" style="background:var(--plum2)" data-go="menu">Menu</button>`}
  else act=`<button class="btn go" data-go="again">Rematch</button><button class="btn lt" data-go="quick">Change teams</button><button class="btn" style="background:var(--plum2)" data-go="menu">Menu</button>`;
  if(G.cup&&cup){if(w>0){cup.round++;cup.log.push(m.score.slice())}else if(w<0)cup.out=m.score.slice();store.set('cup',cup);if(cup.round>2){head='Khel Cup champions';CG.happy()}act=`<button class="btn go" data-go="${w===0?'cupplay':'cup'}">${w===0?'Replay the tie':cup.round>2?'See the cup':w>0?'Next round':'See the cup'}</button><button class="btn" style="background:var(--plum2)" data-go="menu">Menu</button>`}}
 // points by half
 const h1=m.hs[0]||m.score,h2=[m.score[0]-h1[0],m.score[1]-h1[1]],hv=(T,t)=>`<span>${esc(T.name)}</span><span>${h1[t]}</span><span>${full?h2[t]:'-'}</span><span class="tot">${m.score[t]}</span>`;
 // lead after every raid
 const big=Math.max(4,...m.log.map(l=>Math.abs(l.s[0]-l.s[1])));let ph=1;const flow=m.log.map(l=>{const d=l.s[0]-l.s[1],h=Math.abs(d)/big*50,c=ph!==l.half?'<u class="hf"></u>':'';ph=l.half;return`${c}<u class="${l.ao>=0?'ao':''}"><i style="${d>=0?`bottom:50%;--c:${A.a}`:`top:50%;--c:${B.a}`};height:${Math.max(h,d?3:0)}%"></i></u>`}).join('');
 const best=(t,k)=>m.men(t).sort((a,b)=>b[k]-a[k])[0],star=(t,k,l)=>{const p=best(t,k);return p[k]?`<div>${crest(m.teams[t])}<b>${esc(p.name)}</b><span>${l}, ${esc(m.teams[t].tag)}</span><strong>${p[k]}</strong></div>`:''};
 const mv=full?e.mvp:null,tab=t=>`<table class="squad"><thead><tr><th>${esc(m.teams[t].name)}</th><th>Raids</th><th>Raid pts</th><th>Tackle pts</th><th>Total</th></tr></thead><tbody>${[...m.P.filter(p=>p.team===t),...m.bench[t].filter(b=>b.raids||b.raidPts||b.tacks||b.tackPts)].sort((a,b)=>b.raidPts+b.tackPts-a.raidPts-a.tackPts).map(p=>`<tr class="${p===mv?'mv1':''}"><td><small>${p.num}</small> ${esc(p.name)}</td><td>${p.raids}</td><td>${p.raidPts}</td><td>${p.tackPts}</td><td>${p.raidPts+p.tackPts}</td></tr>`).join('')}</tbody></table>`;
 $('#res>div').innerHTML=`<div class="cardh"><h2 class="t" style="font-size:clamp(52px,11vw,88px);padding-top:.12em">${head}</h2><p>${line}</p></div>
 <div class="fin"><div style="${tst(A)}">${crest(A)}<b>${m.score[0]}</b><span>${esc(A.name)}</span></div><div style="${tst(B)}"><b>${m.score[1]}</b>${crest(B)}<span>${esc(B.name)}</span></div></div>
 ${m.o.two?'':prizes()}<div class="row">${act}</div>${full&&G.sea?aft():''}${full&&!m.o.two?P2.after(m,e):''}
 ${full?(m.o.two?'':progress()+trained(m)):m.o.two?'':halfTalk(m)+(m.o.endless||m.o.two?'':`<h3>Substitutions</h3><div id="hsub"></div>`)}
 ${mv?`<div class="stars" style="grid-template-columns:1fr"><div style="background:var(--red)">${crest(m.teams[mv.team])}<b>${esc(mv.name)}</b><span style="color:inherit">Player of the match: ${mv.raidPts} raid points, ${mv.tackPts} tackle points</span><strong>${mv.raidPts+mv.tackPts}</strong></div></div>`:''}
 <div class="hv"><span class="h">Points</span><span class="h">1st half</span><span class="h">2nd half</span><span class="h">Total</span>${hv(A,0)}${hv(B,1)}</div>
 <h3>Lead after each raid</h3><div class="flow" role="img" aria-label="${line}. Largest lead ${big}.">${flow}</div><div class="flk"><span>First raid</span><span>Dots mark all outs</span><span>Raid ${m.log.length}</span></div>
 <div class="stars">${star(0,'raidPts','Top raider')}${star(1,'raidPts','Top raider')}${star(0,'tackPts','Top defender')}${star(1,'tackPts','Top defender')}</div>
 <div class="bars">${row('Touch points','touch')}${row('Bonus points','bonus')}${row('Tackle points','tackle')}${row('All outs','allout')}${row('Super raids','superRaid')}${row('Super tackles','superTackle')}</div>
 ${P2.stats(m)}<h3>Player scorecard</h3>${tab(0)}${tab(1)}`;P2.drawStats(m);show('res');$('#res').scrollTop=0;if(!full&&$('#hsub'))subBox($('#hsub'),m)}
/* team and player editor */
const RL={raider:'Raider',corner:'Corner',cover:'Cover',allround:'All-rounder'};let edT=0;
function redress(){dressed='';if(G.m&&!G.m.o.user){const A=G.m.teams[0].id,B=G.m.teams[1].id;G.m.teams=[TEAMS[A],TEAMS[B]];dress(TEAMS[A],TEAMS[B])}}
function teamsUI(msg){
 sheetOff(); G.back='menu';const d=$('#sheet>div');
 d.innerHTML=top('Teams and players')+`<p style="margin:0">Tap a team to change its name, colours, crest and players. Changes stay on this device.</p>${msg?`<p class="note" role="status">${esc(msg)}</p>`:''}
 <div class="pickt">${TEAMS.map(t=>`<button data-e="${t.id}" class="tt" style="${tst(t)}">${crest(t)}<span>${esc(t.name)}</span></button>`).join('')}</div>
 <div class="row"><button class="btn go" data-go="newclub">Create your own club</button></div><h3>Load squads</h3><p style="margin:0">Choose a squad file, or paste the text. Each team starts with a # line, then one player per line.</p>
 <label class="btn go" style="text-align:center" for="sqf">Choose squad file</label><input type="file" id="sqf" accept=".txt,text/plain" class="vh">
 <textarea id="sqt" rows="7" spellcheck="false" autocomplete="off" aria-label="Squad text" placeholder="# Team name | TAG | City | #ff6a13 | #3a0d2e&#10;Player name, 7, raider&#10;Player name, 4, corner"></textarea>
 <div class="row"><button class="btn lt" id="sqgo">Use pasted squads</button><button class="btn" style="background:var(--plum2)" id="sqcp">Copy all teams</button><button class="btn" style="background:var(--plum2)" id="sqrs">Original teams</button></div>`;
 d.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{SND.start();SND.fx('ui');teamUI(+b.dataset.e)});
 const use=t=>{const n=TeamBook.bring(t);if(n){redress();SND.fx('score');teamsUI(`${n} team${n===1?'':'s'} loaded.`);$('#sheet').scrollTop=0}else note('No teams found. Each team needs a line that starts with #.')},note=t=>{let q=d.querySelector('.note');if(!q){q=document.createElement('p');q.className='note';d.querySelector('p').after(q)}q.textContent=t;$('#sheet').scrollTop=0};
 $('#sqf').onchange=e=>{const f=e.target.files[0];if(f)f.text().then(use).catch(()=>note('That file could not be read.'))};
 $('#sqgo').onclick=()=>use($('#sqt').value);
 $('#sqcp').onclick=()=>{const t=TeamBook.text();$('#sqt').value=t;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>note('All teams copied.')).catch(()=>{$('#sqt').focus();$('#sqt').select();note('Select and copy the text in the box.')})};
 let sure=0;$('#sqrs').onclick=e=>{if(!sure){sure=1;e.target.textContent='Tap again to reset';setTimeout(()=>{sure=0;if(e.target.isConnected)e.target.textContent='Original teams'},3000);return}TeamBook.reset();redress();teamsUI('All teams are back to the originals.')}}
function teamUI(k){
 edT=k;const t=JSON.parse(JSON.stringify(TeamBook.raw[k])),d=$('#sheet>div');$('#sheet').scrollTop=0;
 const fld=(id,l,v,n)=>`<label for="${id}">${l}</label><input id="${id}" value="${esc(v)}" maxlength="${n}" autocomplete="off" spellcheck="false">`;
 d.innerHTML=top('Edit team','teams')+`<div class="tprev" id="tpv"></div>
 <div class="form">${fld('tn','Team name',t.name,22)}${fld('tg','Short name',t.tag,4)}${fld('tc','City',t.city,20)}${fld('th','Coach',t.coach,18)}<label for="ca">Shirt colour</label><input type="color" id="ca" value="${t.a}"><label for="cb2">Second colour</label><input type="color" id="cb2" value="${t.b}"></div><p class="fine">Skill, speed, agility and strength cannot be set here. They rise with the points your players score and the coins you win.</p>
 <h3>Crest</h3><div class="ems">${['ABC',...TeamBook.MARKS].map(m=>`<button data-m="${m}" aria-label="${m==='ABC'?'Letters':'Emblem '+(TeamBook.MARKS.indexOf(m)+1)}"></button>`).join('')}</div>
 <h3>Players</h3><div class="sq">${t.squad.map((p,i)=>`<input id="n${i}" inputmode="numeric" maxlength="2" value="${p.num}" aria-label="Shirt number, player ${i+1}"><input id="p${i}" maxlength="18" value="${esc(p.name)}" autocomplete="off" spellcheck="false" aria-label="Name, player ${i+1}"><select id="o${i}" aria-label="Role, player ${i+1}">${Object.entries(RL).map(([v,l])=>`<option value="${v}"${v===p.role?' selected':''}>${l}</option>`).join('')}</select><button class="lkb" data-lk="${i}" aria-label="Change the look of ${esc(p.name)}">Look</button>`).join('')}</div>
 <div class="row"><button class="btn go" data-go="teams">Done</button><button class="btn" style="background:var(--plum2)" id="trs">Reset this team</button></div>`;
 const paintT=()=>{const T=TEAMS[k];$('#tpv').style.cssText=tst(T);$('#tpv').innerHTML=`${crest(T)}<div><b>${esc(T.name)}</b><span>${esc([T.tag,T.city].filter(Boolean).join(', '))}</span></div>`;const look=T.a+T.b+T.tag;d.querySelectorAll('[data-m]').forEach(b=>{if(b.dataset.l!==look){b.dataset.l=look;b.innerHTML=crest({...T,em:b.dataset.m})}b.setAttribute('aria-pressed',b.dataset.m===T.em)})};
 const V=i=>$('#'+i).value;let em=t.em;const save=()=>{TeamBook.set(k,{name:V('tn'),tag:V('tg'),city:V('tc')||' ',a:V('ca'),b:V('cb2'),em,pat:t.pat,coach:V('th'),squad:t.squad.map((_,i)=>({name:V('p'+i),num:V('n'+i),role:V('o'+i),lk:TeamBook.raw[k].squad[i].lk}))});paintT()};
 d.oninput=save;d.onchange=e=>{if(e.target.id==='sqf')return;save();redress()};d.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{em=b.dataset.m;SND.fx('ui');save();redress()});
 d.querySelectorAll('[data-lk]').forEach(b=>b.onclick=()=>{SND.fx('ui');save();lookUI(k,+b.dataset.lk)});$('#trs').onclick=()=>{TeamBook.reset(k);redress();teamUI(k)};paintT()}
/* ---- the look of one player, shown live on the mat ---- */
const LKP=[['Hair',['Short','Quiff','Curly','Shaved','Top knot','Faux hawk','Thick']],['Beard',['Full beard','Stubble','Moustache','Clean','Chin beard']],['Skin',null],['Height',['Short','Below average','Average','Tall','Very tall']],['Headband',['None','First colour','Second colour','White','Gold','Black']]],SKO=[5,2,0,4,1,7,3,6];
function lkOff(){if(!G.lk)return;G.lk=null;$('#sel').classList.remove('lkp');const h=$('#sel>header');h.querySelector('h2').textContent=G.selH;h.querySelector('button').dataset.go='menu'}
function lookUI(k,i){
 if(G.mode==='play'||G.paused)return;const T=TEAMS[k],h=$('#sel>header');if(!G.lk){G.selH=h.querySelector('h2').textContent;G.lk={}}const L=G.lk,nw=L.k!==k||L.i!==i;L.k=k;L.i=i;G.mode='sel';h.querySelector('h2').textContent='Player look';h.querySelector('button').dataset.go='lookend';
 const raw=TeamBook.raw[k].squad[i],p=T.squad[i],bo=FIG.born(T,p),cur=[bo.hair,bo.beard,FIG.skinOf(T,p),FIG.tallOf(T,p),bo.band?bo.star?4:1:0].map((v,j)=>raw.lk&&raw.lk[j]>=0?raw.lk[j]:v);
 wear(figs[0],T,p);if(nw)G.snap=G.cut=true;
 const put=l=>{const q=JSON.parse(JSON.stringify(TeamBook.raw[k]));q.squad[i].lk=l;TeamBook.set(k,q);lookUI(k,i)},row=([n,o],j)=>o?`<div class="lkr"><span>${n}</span><button data-j="${j}" data-d="-1" aria-label="${n}: previous">‹</button><b>${o[cur[j]]}</b><button data-j="${j}" data-d="1" aria-label="${n}: next">›</button></div>`:`<div class="lkr sk"><span>${n}</span><div>${SKO.map(c=>`<button data-c="${c}" style="background:${FIG.SK[c]}" aria-label="Skin tone ${SKO.indexOf(c)+1}" aria-pressed="${c===cur[j]}"></button>`).join('')}</div></div>`;
 $('#sel').classList.add('lkp');$('#selb').innerHTML=`<div class="lkh" style="${tst(T)}"><button data-n="-1" aria-label="Previous player">‹</button><div><b><small>${p.num}</small> ${esc(p.name)}</b><span>${RL[p.role]}, ${esc(T.name)}</span></div><button data-n="1" aria-label="Next player">›</button></div>${LKP.map(row).join('')}<div class="row"><button class="btn lt" id="lkx">Surprise me</button><button class="btn" ${plain} id="lko">First look</button><button class="btn go" data-go="lookend">Done</button></div>`;
 const q=$('#selb');q.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{SND.fx('ui');const j=+b.dataset.j,n=LKP[j][1].length,l=[...cur];l[j]=(l[j]+ +b.dataset.d+n)%n;L.all=j===3;put(l)});q.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{SND.fx('ui');const l=[...cur];l[2]=+b.dataset.c;L.all=false;put(l)});
 q.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{SND.fx('ui');lookUI(k,(i+ +b.dataset.n+12)%12)});$('#lkx').onclick=()=>{SND.fx('go');L.all=false;put([7,5,8,5,6].map(n=>R()*n|0))};$('#lko').onclick=()=>{SND.fx('ui');put(null)};show('sel')}
/* ---------- coins, daily challenge, season, squad, endless raid ---------- */
const purse=()=>`<span class="purse">${COIN}${num(CR.d.coins)}</span>`,topC=(t,g='menu')=>`<div class="top"><button class="bk" data-go="${g}" aria-label="Back">${BACK}</button><h2>${t}</h2>${purse()}</div>`;
const prizes=()=>G.prize&&G.prize.length?`<div class="prz" role="status">${G.prize.map(([t,c])=>`<span>${esc(t)}<b>${COIN}+${num(c)}</b></span>`).join('')}</div>`:'';
const plain='style="background:var(--plum2)"',mate=(T,x='')=>`<div class="mt" style="${tst(T)}">${crest(T)}<b>${esc(T.name)}</b><span>${STAR_I}${esc(T.squad[T.star.i].name)}: ${esc(T.star.n)}</span>${x}</div>`;
function menuUI(){const t=CR.today(),g=CR.gift(),L=CR.level(),s=CR.d.season,q=s&&!s.over?(s.po?'Playoffs':`Round ${s.round+1} of ${s.fix.length}`):'Win the league',nx=t.l.find(m=>!m.done);
 $('#mcoin').innerHTML=`<button class="lvb" data-go="daily" aria-label="Manager level ${L.n}, ${L.title}">Level ${L.n}<u style="--v:${L.x/L.need*100}%"></u></button>`+purse();
 $('#mday').classList.toggle('gift',g.ready);$('#mday').innerHTML=`<b>${g.ready?'Your daily gift is ready':nx?'Missions: '+esc(nx.text[0].toLowerCase()+nx.text.slice(1)):'All missions done today'}</b><span>${g.ready?`Collect ${g.coins} coins and see today's missions`:nx?`${3-t.left} of 3 done${t.streak?`, day ${t.streak} streak`:''}`:`Day ${t.streak} streak. New missions tomorrow`}</span><u style="--v:${(3-t.left)/3*100}%"></u>`;
 $('#mplay').innerHTML=`Play match<small>${LV()}</small>`;$('#msea').innerHTML=`Season<small>${s&&!s.over?esc(TEAMS[CR.d.team].tag)+': '+q.toLowerCase():q}</small>`;$('#mrun').innerHTML=`Endless raid<small>${CR.d.best?'Best '+num(CR.d.best):'Beat your best'}</small>`}
/* gifts, missions, manager level, mats and trophies */
function dailyUI(got){G.back='menu';const t=CR.today(),g=CR.gift(),L=CR.level(),nm=CR.MATS.find(m=>m[1]>L.n),d=$('#sheet>div'),y=$('#sheet').scrollTop;
 d.innerHTML=topC('Daily rewards')+`<h3>Daily gift</h3><div class="wk7">${CR.GIFT.map((c,i)=>{const at=g.ready?g.n:(g.n+6)%7,won=i<at||!g.ready&&i===at;return`<div class="${won?'won':g.ready&&i===at?'now':''}"><b>${i===6?'Big day':'Gift '+(i+1)}</b><span>${won?'Taken':COIN+c}</span></div>`}).join('')}</div>
 ${g.ready?`<button class="btn go" data-go="gift">Collect ${g.coins} coins</button>`:`<p class="fine">${got&&got.coins?`You collected ${got.coins} coins. `:''}The next gift is ready tomorrow. If you miss a day, you carry on from the same gift.</p>`}
 <h3>Today's missions</h3><div class="mis">${t.l.map(m=>`<div class="${m.done?'ok':''}"><b>${esc(m.text)}</b><span>${m.done?'Done':`${m.n} of ${m.need}`}</span><i>${COIN}${m.pay}</i><u style="--v:${m.done?100:m.n/m.need*100}%"></u></div>`).join('')}<p class="fine">Finish all three for ${CR.FULL} more coins${t.all?'. Done today':''}. ${t.streak?`You are on a ${t.streak} day streak`:'One mission a day starts a streak'}, and one missed day does not break it.</p></div>
 <div class="row"><button class="btn go" data-go="start">Play a match</button><button class="btn lt" data-go="endless">Endless raid</button></div>
 <h3>Manager level ${L.n}: ${L.title}</h3><div class="day"><span>${L.need-L.x} more points to level ${L.n+1}. Every match counts${nm?`. Level ${nm[1]} opens the ${nm[0]} mat`:''}.</span><u style="--v:${L.x/L.need*100}%"></u></div>
 <div class="mats">${CR.MATS.map(([n,l],i)=>`<button data-mat="${i}" ${l>L.n?'aria-disabled="true"':''} class="${i===(CR.d.mat||0)?'on':''} ${l>L.n?'lk':''}"><i class="mt${i}"></i>${n}<small>${l>L.n?'Level '+l:i===(CR.d.mat||0)?'In use':'Use'}</small></button>`).join('')}</div>
 <h3>Trophies: ${Object.keys(CR.d.tro).length} of ${CR.TRO.length}</h3><div class="tro">${CR.TRO.map(([k,n,x,c])=>`<div class="${CR.d.tro[k]?'won':''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3h12v2h4v3c0 3-2 5-5 5.300A6 6 0 0 1 13 16v2h4v3H7v-3h4v-2a6 6 0 0 1-4-2.700C4 13 2 11 2 8V5h4zm0 4H4v1c0 1.500.8 2.600 2 3zm12 0v4c1.200-.4 2-1.500 2-3V7z"/></svg><b>${n}</b><span>${x}</span>${CR.d.tro[k]?'':`<i>${COIN}${c}</i>`}</div>`).join('')}</div>`;$('#sheet').scrollTop=got?y:0;
 d.querySelectorAll('[data-mat]').forEach(b=>b.onclick=()=>{const i=+b.dataset.mat;SND.start();if(b.classList.contains('lk')){SND.fx('tick');return}SND.fx('go');CR.d.mat=i;CR.save();arena.setMat(i);dailyUI({})})}
/* after a match: what it was worth and what is close */
const T0=performance.now();
function progress(){const g=G.lvl;if(!g)return'';const L=g.to,t=CR.today(),nx=t.l.filter(m=>!m.done).sort((a,b)=>b.n/b.need-a.n/a.need)[0];
 return`<div class="lvl">${g.up.map(u=>`<p class="up">Level ${u.n}: ${u.title}<span>${COIN}+${u.coins}${u.mat?`, ${u.mat} mat opened`:''}</span></p>`).join('')}<div class="day"><b>Level ${L.n}</b><span>+${g.gain} points, ${L.need-L.x} to level ${L.n+1}</span><u style="--v:${L.x/L.need*100}%"></u></div>${nx?`<button class="nxm" data-go="daily"><b>${esc(nx.text)}</b><span>${nx.n} of ${nx.need}, ${COIN}${nx.pay}</span></button>`:''}${performance.now()-T0>54e5?'<p class="fine">You have played for a long time. This is a good place to stop: your progress and streak are safe.</p>':''}</div>`}
/* ---- line-ups and substitutions: tap a man on the mat, then the man who replaces him ---- */
const mcard=(p,k,i,sel,x)=>`<button class="mc ${sel?'on':''} ${p.star?'st':''}" data-m="${k}.${i}" aria-pressed="${!!sel}"><b><small>${p.num}</small> ${p.star?STAR_I:''}${esc(p.name)}</b><span>${RL[p.role]}, raid ${RT(p)}, defence ${DT(p)}</span>${x||''}</button>`;
const enrg=p=>`<u class="en ${p.fit<.45?'lo':''}" style="--v:${p.fit*100}%"></u><span>Confidence ${cfI(p.cf)}</span>`;
/* ---- who stands where in defence. L: the seven, left to right. Tap one man, then another, and they change places ---- */
const PK={corner:['Corner','Skill and agility','Dives for the ankles. When the raider goes to the other corner, he brings the chain round behind him.'],in:['In','Skill and speed','Second man of the chain. He has to keep up with the corner beside him.'],cover:['Cover','Skill and strength','Stands closest to the end line. Chains, dashes and stops a strong raider.'],centre:['Centre','A bit of everything','Fills the gaps and helps on both sides.']},PX=[[10,17],[21.5,50],[35.5,83],[50,50],[64.5,83],[78.5,50],[90,17]],PL=['L corner','L in','L cover','Centre','R cover','R in','R corner'];
const plR=(p,k)=>KE.show(KE.placeR(p,k));
function matMap(L,sel,T){const K7=KE.KIND[7],s=sel==null?-1:sel,p=L[s];
 return`<div class="mat7" style="${tst(T)}"><i class="ml">Raider comes from here</i>${L.map((q,k)=>`<button data-pl="${k}" class="${k===s?'on':''} ${KE.OWN[K7[k]].test(q.role)?'ok':''}" style="left:${PX[k][0]}%;top:${PX[k][1]}%" aria-pressed="${k===s}" aria-label="${KE.SPOT[k]}: ${esc(q.name)}, ${plR(q,K7[k])}"><b>${q.num}</b><span>${esc(q.name)}</span><em>${plR(q,K7[k])}</em><small>${PL[k]}</small></button>`).join('')}</div>
 ${p?`<div class="pinf"><p><b>${p.star?STAR_I:''}${esc(p.name)}</b> ${RL[p.role]}. Now tap the man he should change places with.</p><div class="p4">${Object.keys(PK).map(k=>`<div class="${k===K7[s]?'now':''}"><span>${PK[k][0]}</span><b>${plR(p,k)}</b><u style="--v:${plR(p,k)}%"></u></div>`).join('')}</div><p class="fine"><b>${PK[K7[s]][0]}: ${PK[K7[s]][1].toLowerCase()}.</b> ${PK[K7[s]][2]}</p></div>`:'<p class="fine">Tap a man, then the place you want him in. The number shows how good he is there, and a gold edge means it is his own place.</p>'}`}
let pickM='';function twoTap(root,fn,draw){root.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{SND.fx('ui');const v=b.dataset.m;if(!pickM||pickM===v||pickM[0]===v[0]){pickM=pickM===v?'':v;draw();return}const x=pickM[0]==='x'?pickM:v,y=pickM[0]==='x'?v:pickM;pickM='';fn(+x.slice(2),+y.slice(2));draw()})}
function subBox(root,m){let pp=null;const draw=()=>{const P=m.P.filter(p=>p.team===0),n=m.subs[0],Z=P.every(p=>p.slot!=null)?[...P].sort((a,b)=>a.slot-b.slot):KE.arrange(P);root.innerHTML=`${m.o.two?'':B.planSeg()}<h4>Defence positions</h4>${matMap(Z,pp,m.teams[0])}<h4>Substitutes</h4><p class="fine">${n?`${pickM?'Now tap the man to swap him with.':'Tap a tired man, then a fresh one from the bench.'} ${n} change${n===1?'':'s'} left.`:'No changes left in this match.'}</p><div class="sl">${P.map((p,i)=>mcard(p,'x',i,pickM==='x.'+i,enrg(p)+(p.on?'':'<em>Out</em>'))).join('')}</div><h4>Bench</h4><div class="sl">${m.bench[0].map((p,i)=>mcard(p,'b',i,pickM==='b.'+i,enrg(p))).join('')}</div>`;twoTap(root,(a,b)=>{if(m.sub(0,a,b))SND.fx('score');else SND.fx('tick')},draw);
 segs(root,(k,v)=>{if(k==='plan')B.setPlan(v)});root.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{const k=+b.dataset.pl;SND.fx('ui');if(pp==null)pp=k;else if(pp===k)pp=null;else{Z.forEach((p,i)=>p.slot=i);Z[pp].slot=k;Z[k].slot=pp;pp=null;SND.fx('go')}pickM='';draw()})};pickM='';draw()}
function subsUI(){const m=G.m;G.back='pause';$('#sheet>div').innerHTML=top('Substitutions')+`<div id="psub"></div><div class="row"><button class="btn go" data-go="resume">Back to the match</button></div>`;subBox($('#psub'),m)}
/* ---- timeouts ---- */
function askTime(){const m=G.m;if(G.mode!=='play'||G.paused||G.rep||!m||m.o.train||m.o.endless||m.o.two||m.golden||m.so||m.to[0]<1||/walk|toss|full|half|timeout/.test(m.phase))return;SND.start();SND.fx('ui');if(m.phase==='pre'){m.wantTo=0;m.pt=Math.max(m.pt,.51);return}G.toQ=!G.toQ;chip(G.toQ?'Timeout after this raid':'Timeout cancelled','cam')}
function timeOn(t){const m=G.m,T=m.teams[t],q=$('#tob'),us=t===0;m.o.toLen=us?25:15;SND.hush();SND.chant(0);SND.fx('whistle',.8);SND.fx('dhol',6,.6);tipOff();$('#pick').classList.add('hide');$('#rcard').classList.add('hide');G.cut=true;va=null;
 if(us){CR.earn(TO_COINS);G.prize.push(['Timeout',TO_COINS]);if(m.tk)m.tk.to=1;SND.fx('ready')}
 q.innerHTML=`<div class="th" style="${tst(T)}">${crest(T)}<div><b>${us?'Your timeout':esc(T.name)+' timeout'}</b><span>${us?`${COIN}+${TO_COINS} coins. Everyone gets some energy back.`:'Use it to rest your men or make a change.'}</span></div><i id="toc">${m.o.toLen}</i></div><p class="tt2"><b>${coachN(m.teams[0])}:</b> ${halfLine(m)}</p><div id="tsub"></div><button class="btn go" data-go="timeend">Back to the mat</button>`;q.classList.remove('hide');q.scrollTop=0;delete memo.toc;subBox($('#tsub'),m);arena.led('TIMEOUT','#b3261c');setTimeout(()=>G.m===m&&arena.led('KHEL KABADDI'),9000)}
/* choose a club. Each one keeps its own season, line-up and growth, so changing loses nothing */
function clubPick(d){const C=CR.d;d.innerHTML=topC('Choose your club')+`<p style="margin:0">Bid in the player auction, play the league, and finish in the top eight to reach the title race. Every club keeps its own season and players, so you can change club at any time.</p><div class="opt"><span>New season</span>${seg('long',[['11 matches',false],['18 matches',true]],store.get('long',false))}</div><div class="pickt clubs">${TEAMS.map(t=>{const s=CR.seasonOf(t.id),st=s?s.over?`Season ${s.n} finished`:s.po?`Season ${s.n}, playoffs`:`Season ${s.n}, round ${s.round+1}`:`${t.squad[t.star.i].name}: ${t.star.n}`;return`<button data-c="${t.id}" class="tt ${t.id===C.team?'mine':''}" style="${tst(t)}">${crest(t)}<span>${esc(t.name)}<small>${esc(st)}</small></span></button>`}).join('')}</div>`;
 segs(d,(k,v)=>store.set('long',v==='true'));d.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{SND.start();SND.fx('go');const id=+b.dataset.c;myClub(id);if(!C.season||C.season.over)CR.start(id,store.get('long',false));seasonUI();$('#sheet').scrollTop=0})}
function myClub(id){CR.pick(id);pickd.a=id;if(pickd.b===id)pickd.b=(id+1)%12;store.set('pick',pickd)}
const clubRow=(T,x)=>`<div class="tprev sm clb" style="${tst(T)}">${crest(T)}<div><b>${esc(T.name)}</b><span>${coachN(T)}</span></div>${x}</div>`;
function seasonUI(){
 const d=$('#sheet>div'),C=CR.d,s=C.season;G.back='menu';if(G.sP){G.sP=false;return clubPick(d)}
 if(!s||G.newSea){G.newSea=false;return clubPick(d)}
 const me=C.team,T=TEAMS[me],x=CR.next(),tb=CR.table(),pl=CR.place(),nm=i=>esc(TEAMS[i].name);
 const nth=n=>n+(n===1?'st':n===2?'nd':n===3?'rd':'th');
 let h=topC(`Season ${s.n}`)+clubRow(T,'<button id="chc">Change club</button>')+B.note(s);const der=x&&!s.over?B.derby(me,x.opp):'';
 if(s.over){const o=s.over,win=o.reached==='champion';h+=`<div class="day ${win?'ok':''}"><b>${win?'You are the champions':nm(o.champ)+' are champions'}</b><span>${{champion:'You won the final',final:'You lost in the final',semi:s.v===2?'You were one or two wins from the final':'You went out in the semi-final',playoff:'You went out in the playoffs',league:`You finished ${nth(o.place)} and missed the playoffs`}[o.reached]}. Season prize ${num(o.coins)} coins.</span></div>${(o.aw||[]).map(a=>`<div class="day ${a.mine?'ok':''}"><b>${a.n}: ${esc(a.name)}</b><span>${nm(a.t)}, ${a.v} points${a.mine?'. 250 coins for you':''}</span></div>`).join('')}<div class="row"><button class="btn go" id="nsea">Start season ${s.n+1}</button><button class="btn lt" data-go="squad">See squad</button></div>`}
 else h+=`${s.v===2&&!s.round&&!s.po&&!(s.auc&&s.auc.done)?`<button class="btn go" data-go="auction">${s.auc?'Back to the player auction':'Player auction: bid for new players'}</button>`:''}<div class="nxt"><div class="nh"><b>${esc(x.title)}${der?': '+der:''}</b><span>${LV()}</span></div><div class="nv">${mate(T)}${mate(TEAMS[x.opp])}</div></div><div class="row"><button class="btn go" data-go="seasonplay">Play ${x.ko?x.title.toLowerCase():'round '+(s.round+1)}</button><button class="btn lt" data-go="squad">Line-up and squad</button></div>${lvRow()}${B.goalCard()+B.fitLine(T)}<p class="fine">Finish every season match. If you leave after the first raid, it counts as a loss.</p>`;
 h+='<button class="btn pfb" data-go="perf" data-k="season">Team performance<small>All players</small></button>';if(s.po&&s.v===2)h+=P2.race(s);else if(s.po){const line=(m,l)=>m?`<div><b>${l}</b><span>${nm(m[0])} v ${nm(m[1])}</span></div>`:`<div><b>${l}</b><span>Winners of the semi-finals</span></div>`;h+=`<h3>Playoffs</h3><div class="cup po">${line(s.po.sf[0],'Semi-final 1')}${line(s.po.sf[1],'Semi-final 2')}${line(s.po.final,'Final')}</div>`}
 h+=`<h3>Table${s.round?`: you are ${nth(pl)}`:''}</h3><table class="squad lg"><thead><tr><th>Club</th><th>P</th><th>W</th><th>T</th><th>L</th><th>+/-</th><th>Points</th></tr></thead><tbody>${tb.map((r,i)=>`<tr class="${r.id===me?'mv1':''}${i===(s.v===2?7:3)?' cutl':''}"><td><small>${i+1}</small>${crest(TEAMS[r.id])}${nm(r.id)}</td><td>${r.p}</td><td>${r.w}</td><td>${r.t}</td><td>${r.l}</td><td>${r.d>0?'+':''}${r.d}</td><td>${r.pts}</td></tr>`).join('')}</tbody></table><p class="fine">${s.v===2?'A win is 2 points and there are no draws. The top eight reach the title race: 5 to 8 start in the play-ins, 3 and 4 get a second chance, and the top two need one win for the final.':'A win is 5 points, a tie 3, and a loss by 7 or fewer 1. The top four reach the playoffs.'}</p>`+(s.v===2?P2.awards(s):'');
 if(s.res.length)h+=`<h3>Last round</h3><div class="lres">${s.res.map(([a,b,p,q])=>`<div class="${a===me||b===me?'me':''}"><span>${nm(a)}</span><b>${p} : ${q}</b><span>${nm(b)}</span></div>`).join('')}</div>`;
 d.innerHTML=h;lvBind(()=>{const y=$('#sheet').scrollTop;seasonUI();$('#sheet').scrollTop=y});$('#chc').onclick=()=>{SND.fx('ui');G.sP=true;seasonUI();$('#sheet').scrollTop=0};const n=$('#nsea');if(n)n.onclick=()=>{SND.fx('go');CR.start(me,store.get('long',false));seasonUI();$('#sheet').scrollTop=0}}
const coachN=T=>'Coach '+esc(T.coach);
/* what the coach did with the points and coins from this match */
function trained(m){const g=G.grew,T=m.teams[0];if(!g||G.train)return'';const w=g.wait[0];
 return`<div class="trn" style="${tst(T)}"><div class="th">${crest(T)}<div><b>${g.up.length?`${coachN(T)} trained your players`:`${coachN(T)}: training`}</b><span>${g.up.length?`${num(g.spent)} coins spent. ${w?`${esc(w.name)} is next, win ${num(w.need)} more coins.`:'More points bring the next rise.'}`:w?`${esc(w.name)} has scored enough points. Win ${num(w.need)} more coins and he goes up.`:'Nobody has enough points for a rise yet. Score more with the same players.'}</span></div></div>${g.up.map(u=>`<p><b>${esc(u.name)}</b><span>${u.what}</span><i>${u.from}</i><em>${u.to}</em></p>`).join('')}${(G.bond||[]).slice(0,3).map(b=>`<p class="bd"><b>${esc(b.a)} and ${esc(b.b)}</b><span>Chemistry ${pips(b.lv)}</span><em>${b.to}</em></p>`).join('')}</div>`}
/* half time: one thing to fix, from what really happened in the first half */
function halfLine(m){const c=m.tk||{},h=c.caught||{},k=Object.keys(h).sort((a,b)=>h[b]-h[a])[0],S=m.stat,d=m.score[0]-m.score[1];
 const t=(c.breath>1?'You ran out of breath too often. Turn back before the chant fades. ':k&&h[k]>1?{ankle:'They caught you at the ankles. Jump when the cone turns red. ',block:'They caught you with blocks. Duck under their arms. ',chain:'The chain caught you. Duck under it, or stay wide. ',dash:'Their dash hurt us. Step aside as he charges. '}[k]:S[0].bonus<S[1].bonus?'Take the bonus line when six or seven defenders are on. ':S[0].tackle<S[1].tackle?'We need more tackles. Wait for his kick, then go in with two. ':d<0?'Stay calm and pick your moment. ':'Good half. Keep the same rhythm. ')+(d>6?'Protect the lead.':d<-6?'Go for two-point raids now.':d<0?`We are only ${-d} behind.`:'This one is close, so make every raid count.');
 return t}
function halfTalk(m){const T=m.teams[0];return`<div class="trn" style="${tst(T)}"><div class="th">${crest(T)}<div><b>${coachN(T)}</b><span>${halfLine(m)}</span></div></div></div>`}
/* a short tip before a raid, picked from the ratings on the mat and from how you were caught */
function coachTip(m,e){if(m.o.endless||m.o.train||e.dod||G.time-(G.tipAt??-99)<11)return;const c=m.tk,r=e.raider,mine=e.user,L=[],n=m.active(1-m.turn).length,D=m.score[0]-m.score[1],late=m.half===2&&m.clock<40;
 const T=(w,t)=>{if(t!==G.tipL)L.push([w+R()*2,t])};
 if(mine){const l=c.last;if(l==='ankle')T(9,'They dive at your ankles. Jump when the cone turns red.');if(l==='block'||l==='chain')T(9,'They come in high. Duck under the hold.');if(l==='dash')T(9,'He will charge again. Step aside.');if(l==='breath')T(9,'Watch your breath. Turn back earlier.');
  if(late&&D>0)T(8,`We lead by ${D}. One safe touch is enough.`);if(late&&D<0)T(8,`We are ${-D} behind. Go for two.`);
  const g=gr(r);if(g===0)T(4,`${r.name} is strong. If they grab him, press and hold.`);if(g>1)T(6,`${r.name} is not strong. Do not let them hold him.`);if(r.agi>=.9)T(4,`${r.name} is agile. Trust his jump and dodge.`);if(r.spd>=.95)T(4,`${r.name} is quick. Touch and run.`);
  if(n>=6)T(4,'Six or more on the mat. The bonus line is open.');if(n<=2)T(8,`Only ${n} left. Clear the mat for an all out.`)}
 else{const g=gr(r);if(n<=3)T(8,'Three or fewer of us. A tackle is worth two now.');if(g===0)T(6,`${r.name} is strong. Go in with two, use Chain.`);if(g>1)T(6,`${r.name} is weak in a hold. One good block stops him.`);if(r.agi>=.9)T(5,`${r.name} is agile. Wait for his kick, then strike.`);if(r.spd>=.95)T(5,`${r.name} is quick. Cut off his way home.`);if(late&&D>0)T(7,'Hold your shape. They must come to us.');if(late&&D<-3&&B.plan()!=='atk')T(8,'We need the ball back, so go for holds. Try the Attack plan.');if(late&&D>4&&B.plan()==='atk')T(8,'We are well ahead. The Safe plan protects the lead.')}
 L.sort((a,b)=>b[0]-a[0]);if(!L.length)return;c.last=null;tipShow(m,L[0][1])}
function tipShow(m,t){const A=m.teams[0],q=$('#tip');G.tipL=t;G.tipAt=G.time;G.talk={t:0,u:G.time+2.6};q.style.cssText=tst(A);q.innerHTML=`<b>${coachN(A)}</b><span>${esc(t)}</span>`;q.classList.remove('hide');q.classList.remove('on');void q.offsetWidth;q.classList.add('on');clearTimeout(G.tipT);G.tipT=setTimeout(()=>q.classList.add('hide'),4600)}
const tipOff=()=>{clearTimeout(G.tipT);$('#tip').classList.add('hide')};
let sqT=null;
/* team chemistry: how the seven know each other, best pairs first */
function chemUI(T,Q,xi,own){const id=T.id,P=[];for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)P.push([xi[i],xi[j],CR.shared(id,xi[i],xi[j])]);P.sort((a,b)=>b[2]-a[2]);const c=CR.chem(id),avg=P.reduce((s,p)=>s+p[2],0)/P.length,w=CR.BOND[CR.bondLv(avg)][0],any=P[0][2]>0;
 const one=i=>{const x=xi.filter(j=>j!==i).map(j=>CR.shared(id,i,j)),n=x.reduce((a,b)=>a+b,0)/6;return CR.bondLv(n)};
 return`<h3>Chemistry and confidence</h3><p class="fine">Men who play together learn to defend together: they close up faster, strike in pairs and hold harder. Every shared match helps, and a tackle won together helps more. A new man starts from zero.</p>
 <div class="chm"><div class="cht"><span>Team chemistry</span><b>${w}</b><em>${Math.round(c*100)}%</em><u style="--v:${c*100}%"></u></div>
 <div class="chs">${xi.map(i=>{const k=one(i);return`<div><b><small>${Q[i].num}</small> ${esc(Q[i].name)}</b><span>${pips(k)}${CR.BOND[k][0]}</span><span>Confidence ${cfI(CR.mood(id,i))}</span></div>`}).join('')}</div>
 ${any?`<h4>Best pairs</h4><div class="chp">${P.slice(0,4).filter(p=>p[2]>0).map(([a,b,n])=>{const k=CR.bondLv(n);return`<p><b>${esc(Q[a].name)} and ${esc(Q[b].name)}</b><span>${pips(k)}${CR.BOND[k][0]}</span></p>`}).join('')}</div>`:`<p class="fine">Play a match with this seven to start building it.</p>`}</div>`}
function squadUI(msg){
 const C=CR.d,d=$('#sheet>div');G.back='menu';if(C.team==null){C.team=pickd.a;CR.save()}if(sqT==null||G.sqR){sqT=G.sqB==='sel'?pickd.a:C.team;G.sqR=false;pickM=''}
 const T=TEAMS[sqT],own=sqT===C.team||!!C.clubs[sqT],c=C.clubs[sqT],Q=CR.squad(T).squad,B0=T.squad,xi=CR.xi(sqT),PO=(CR.heal(T),CR.pos(T)),ed=own||G.sqB==='sel',fx=p=>ed?B.fitn(T,p.i):'',rest=Q.filter(p=>!xi.includes(p.i));
 d.innerHTML=topC('Squad',G.sqB==='sel'?'quick':G.sqB==='menu'||!C.season?'menu':'season')+`<div class="tprev sm sqh" style="${tst(T)}"><button data-s="-1" aria-label="Previous club">‹</button>${crest(T)}<div><b>${esc(T.name)}</b><span>${coachN(T)}</span></div><button data-s="1" aria-label="Next club">›</button></div>
 ${sqT===C.team?'<p class="fine">This is your club.</p>':`<button class="btn go" id="mycl">Play as ${esc(T.name)}</button>`}${msg?`<p class="note" role="status">${msg}</p>`:''}
 ${ed?`<h3>Defence positions</h3>${matMap(PO.map(i=>Q[i]),pickM[0]==='x'?PO.indexOf(+pickM.slice(2)):null,T)}${CR.ownPos(sqT)?'<button class="btn" '+plain+' id="autop">Let the coach place them</button>':''}`:''}
 <h3>Starting seven</h3>${ed?`<p class="fine">${pickM?'Now tap the man to swap him with.':'Tap a starter, then a man on the bench to swap them.'}</p>`:''}<div class="sl">${CR.xi(sqT).map(i=>mcard(Q[i],'x',i,pickM==='x.'+i,fx(Q[i]))).join('')}</div><h4>Bench</h4><div class="sl">${rest.map(p=>mcard(p,'b',p.i,pickM==='b.'+p.i,fx(p))).join('')}</div>${ed?B.fitHelp(T):''}
 ${ed?`<div class="row"><button class="btn lt" id="best">Pick my strongest seven</button><button class="btn" ${plain} data-go="market">Sign a star</button></div>`:''}
 ${ed?`<h3>Captain</h3><p class="fine">While he is on the mat, his raiders lose breath 5% slower and his defenders hold 5% harder.</p><div class="caps">${xi.map(i=>`<button data-cap="${i}" aria-pressed="${CR.cap(T)===i}"><small>${Q[i].num}</small> ${esc(Q[i].name)}</button>`).join('')}</div>`:''}
 ${chemUI(T,Q,xi,own)}
 ${sqT===C.team?`<button class="btn" ${plain} id="sqlk">Change names and looks</button>`:''}<h3>Ratings and growth</h3><p class="fine">When a player has scored enough points, ${coachN(T)} trains him after the match. Half of the coins you win go to training. The other half is yours to spend.</p>
 <div class="ups">${Q.map((p,i)=>{const l=CR.lev(sqT,i),R0=CR.rec(sqT,i),need=CR.NEED(l),x=Math.min(need,R0?R0.x:0),a=num4(p),b=num4(p.sid!=null?MARKET[p.sid]:p.con?c.con[i].p:B0[i]),cost=CR.COST(l),sh=x>=need&&C.fund<cost;
  return`<div class="upr"><div class="un"><b><small>${p.num}</small> ${esc(p.name)}</b><span>${p.star?`${STAR_I}${esc(p.sn)}`:RL[p.role]}${p.con?', signed for this season':''}</span><span class="abl">Raid <b>${RT(p)}</b> Defence <b>${DT(p)}</b></span><span class="abl">Breaks free: <b class="gr g${gr(p)}">${GR[gr(p)]}</b></span></div>
  <div class="a4">${a.map((v,k)=>`<div><span>${AT[k]}</span><b>${v}${v>b[k]?`<sup>+${v-b[k]}</sup>`:''}</b><u style="--v:${v}%;--w:${b[k]}%"></u></div>`).join('')}</div>
  <div class="gro"><u style="--v:${x/need*100}%"></u><span>${sh?`Ready: win ${num(Math.ceil((cost-C.fund)*2))} more coins`:`${x} of ${need} points, then ${COIN}${cost}`}</span>${p.sid!=null?`<button data-un="${i}">Rest ${esc(p.name)}</button>`:''}</div></div>`}).join('')}</div>`;
 const keep=f=>{const y=$('#sheet').scrollTop;f();$('#sheet').scrollTop=y};
 d.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{SND.start();SND.fx('ui');pickM='';sqT=(sqT+ +b.dataset.s+TEAMS.length)%TEAMS.length;squadUI()});
 let no='';const sw=(a,b)=>{if(CR.swap(sqT,a,b)!==false){SND.fx('go');return''}SND.fx('tick');const h=Q[CR.hurt(sqT,a)?a:b];return`${esc(h.name)} is injured. He can play again after ${CR.hurt(sqT,h.i)===1?'one more season match':'two more season matches'}.`};if(ed)twoTap(d,(a,b)=>{no=sw(a,b)},()=>keep(()=>squadUI(no)));
 d.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{const i=PO[+b.dataset.pl],v='x.'+i;SND.fx('ui');if(pickM[0]==='x'&&pickM!==v){CR.seat(T,+pickM.slice(2),i);pickM='';SND.fx('go')}else if(pickM[0]==='b'){no=sw(i,+pickM.slice(2));pickM=''}else pickM=pickM===v?'':v;keep(()=>squadUI(no))});
 {const q=$('#autop');if(q)q.onclick=()=>{SND.fx('go');pickM='';CR.autoPos(sqT);keep(()=>squadUI())}}
 d.querySelectorAll('[data-cap]').forEach(b=>b.onclick=()=>{SND.fx('go');CR.setCap(sqT,+b.dataset.cap);redress();keep(()=>squadUI())});
 {const q=$('#sqlk');if(q)q.onclick=()=>{SND.fx('ui');teamUI(sqT)}}const q=$('#mycl');if(q)q.onclick=()=>{SND.start();SND.fx('go');myClub(sqT);squadUI(`${esc(T.name)} is your club now.`)};const bs=$('#best');if(bs)bs.onclick=()=>{SND.fx('go');CR.best(T);pickM='';keep(()=>squadUI())};
 d.querySelectorAll('[data-un]').forEach(b=>b.onclick=()=>{SND.fx('ui');const i=+b.dataset.un,n=Q[i].name;CR.unsign(T,i);keep(()=>squadUI(`${esc(n)} is resting. ${esc(B0[i].name)} is back. Bring him in again from the star market, free.`))})}
/* ---- the star market ---- */
let mkW=null;function marketUI(msg){const C=CR.d,d=$('#sheet>div');G.back='menu';if(C.team==null){C.team=pickd.a;CR.save()}const T=TEAMS[C.team],c=CR.club(T.id),at=i=>Object.keys(c.sign).find(k=>c.sign[k]===i);
 d.innerHTML=topC('Star market')+`<p style="margin:0">Sign a star for ${esc(T.name)} with the coins you win. He is yours for good and can move with you to any club. On Hard and Extreme hard, rivals answer with a guest star of their own.</p>${msg?`<p class="note" role="status">${msg}</p>`:''}<div class="ups">${MARKET.map(p=>{const own=CR.owns(p.id),here=at(p.id)!=null,ok=C.coins>=p.cost;
  return`<div class="upr"><div class="un"><b>${esc(p.name)}</b><span>${STAR_I}${esc(p.sn)}</span><span class="abl">${RL[p.role]}, raid <b>${RT(p)}</b> defence <b>${DT(p)}</b></span><span class="abl">${KE.STAR[p.star].tip}</span></div><div class="a4">${num4(p).map((v,k)=>`<div><span>${AT[k]}</span><b>${v}</b><u style="--v:${v}%;--w:${v}%"></u></div>`).join('')}</div>
  <div class="gro mk">${here?'<span>In your squad</span>':own?`<button class="btn lt" data-buy="${p.id}">Bring him in, free</button>`:ok?`<button class="btn ${mkW===p.id?'go':'lt'}" data-buy="${p.id}">${mkW===p.id?`Tap again to pay ${COIN}${num(p.cost)}`:`Sign for ${COIN}${num(p.cost)}`}</button>`:`<u style="--v:${C.coins/p.cost*100}%"></u><span>${COIN}${num(p.cost)}, ${num(p.cost-C.coins)} more to go</span>`}</div></div>`}).join('')}</div>`;
 d.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{SND.start();const id=+b.dataset.buy,y=$('#sheet').scrollTop;if(!CR.owns(id)&&mkW!==id){mkW=id;SND.fx('ui');marketUI();$('#sheet').scrollTop=y;return}mkW=null;
  // he takes the shirt of the weakest man on the bench who does his kind of job
  const S=CR.squad(T).squad,p=MARKET[id],v=q=>Math.max(KE.raidR(q),KE.defR(q)),L=S.filter(q=>q.sid==null&&!q.star&&!c.xi.includes(q.i)),o=(L.filter(q=>q.role===p.role)[0]?L.filter(q=>q.role===p.role):L.length?L:S.filter(q=>q.sid==null&&!q.star)).sort((a,b)=>v(a)-v(b))[0];if(!o){SND.fx('tick');marketUI('Your squad is full of stars. Rest one of them on the Squad page first.');return}
  const nw=!CR.owns(id);if(!CR.sign(id,T,o.i)){SND.fx('tick');return}SND.fx('star');if(nw)tro('sign');marketUI(`${esc(p.name)} joins ${esc(T.name)} in place of ${esc(o.name)}. <button class="lnk" data-go="squad">Put him in the line-up</button>`);$('#sheet').scrollTop=0})}
function runUI(){G.back='menu';const C=CR.d,T=TEAMS[C.team??pickd.a],L=CR.mine(T).squad,p=[...L].sort((a,b)=>(b.star&&KE.STAR[b.star].raid?1:0)-(a.star&&KE.STAR[a.star].raid?1:0)||KE.raidR(b)-KE.raidR(a))[0];
 $('#sheet>div').innerHTML=topC('Endless raid')+`<div class="tprev" style="${tst(T)}">${crest(T)}<div><b>${esc(p.name)}</b><span>${esc(T.name)}${p.star?`, ${esc(p.sn)}`:''}</span></div></div>
 <div class="two2"><div class="stat"><b>${num(C.best)}</b><span>Best score</span></div><div class="stat"><b>${C.wave||'-'}</b><span>Best wave</span></div></div>
 <div class="mv"><p><b>3 lives</b><span>Get caught, run out of time or come home empty and you lose one.</span></p><p><b>Waves</b><span>Every scoring raid brings the next wave: more defenders, faster holds, bigger points.</span></p><p><b>Score</b><span>100 a tag, 50 a dodge, 150 for a super raid, and a bonus for breath left.</span></p></div>
 <div class="row"><button class="btn go" data-go="endlessplay">Start the run</button><button class="btn lt" data-go="board">Weekly best</button><button class="btn" ${plain} data-go="join">Challenge code</button></div>`}
function runEnd(e){const m=G.m;SND.chant(0);SND.fx('whistle',.4);board();hudTeams();btns();
 if(!e.out&&e.pts){const n=e.touches.length;toast('+'+num(e.gain),`${n?`${n} tag${n===1?'':'s'}`:'Bonus line'}${e.mult>1?`, x${e.mult.toFixed(1)} for wave ${e.wave}`:''}`,m.teams[0].a);P2.best(m,e);SND.cheer(e.superRaid?1:.75,2.4);SND.fx(e.superRaid?'dhol':'score',6);excite(e.superRaid?1:.8);if(e.superRaid){arena.wave();arena.jets(1.3)}e.raider.cel=e.superRaid?SIGN[m.teams[0].id%4]:'point';G.close=false;
  if(m.score[0]>CR.d.best&&CR.d.best&&!m.topped){m.topped=1;setTimeout(()=>{if(G.m===m){toast('New best score','','#ffc53d');SND.say('best',5);SND.fx('ready');arena.fire([m.teams[0].a,'#ffc53d','#fff0d0'],-1,8)}},1300)}}
 else{G.shake=.2;if(!still&&e.tacklers.length)G.slow=.5;toast(e.lives?`${e.lives} ${e.lives===1?'life':'lives'} left`:'Run over',e.out?(e.tacklers[0]?`${e.tacklers[0].name} takes you down`:WHY[e.why]):'No points on that raid','#b3261c');SND.cheer(.4,1.6)}
 CR.flush()}
function runOver(){const m=G.m,x=CR.run(m.score[0],m.wave);P2.week(m);G.prize.push(['Endless raid',x.coins]);G.grew=CR.grow(TEAMS.find(t=>t.id===m.teams[0].id)||m.teams[0],m.men(0));G.lvl=CR.addXp(Math.min(90,10+m.wave*5));if(m.wave>=10)tro('wave10');SND.say(x.top?'best':'over',5);if(x.top){arena.fire([m.teams[0].a,'#ffc53d','#fff0d0'],-1,14);CG.happy()}
 setTimeout(()=>{if(G.m!==m||G.mode!=='play')return;G.mode='res';$('#res>div').innerHTML=`<div class="cardh"><h2 class="t" style="font-size:clamp(52px,11vw,88px);padding-top:.12em">${x.top?'New best score':'Run over'}</h2><p>Wave ${m.wave}</p></div><div class="stat big"><b>${num(m.score[0])}</b><span>${x.top?'Your highest yet':`Best ${num(x.best)}`}</span></div>${prizes()}<div class="row"><button class="btn go" data-go="endlessplay">Run again</button><button class="btn lt" data-go="squad">See squad</button><button class="btn" ${plain} data-go="menu">Menu</button></div>${P2.after(m,{endless:true})}${progress()}${trained(m)}<div class="two2"><div class="stat"><b>${m.stat[0].touch}</b><span>Defenders tagged</span></div><div class="stat"><b>${m.stat[0].ok}</b><span>Holds dodged</span></div></div>`;show('res');$('#res').scrollTop=0},1500)}
/* cup */
const RN=['Quarter-final','Semi-final','Final'];
function cupUI(){
 const d=$('#sheet>div');G.back='menu';
 if(!cup){d.innerHTML=top('Khel Cup')+`<p style="margin:0">Three knockout matches, each against tougher rivals. Pick your team.</p>${lvRow()}<div class="pickt">${TEAMS.map(t=>`<button data-c="${t.id}" style="--a:${t.a};--i:${ink(t.a)}">${esc(t.name)}</button>`).join('')}</div>`;
  lvBind(cupUI);d.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{SND.start();SND.fx('go');const t=+b.dataset.c,o=TEAMS.filter(x=>x.id!==t).sort(()=>R()-.5).slice(0,3).sort((a,b)=>a.raid+a.def-b.raid-b.def).map(x=>x.id);cup={team:t,opp:o,round:0,log:[]};store.set('cup',cup);cupUI()});return}
 const T=TEAMS[cup.team],done=cup.round>2;
 d.innerHTML=top('Khel Cup')+B.note(cup)+`<h3>${esc(T.name)}${done?' are champions':cup.out?' are knocked out':''}</h3><div class="cup">${RN.map((n,i)=>{const w=i<cup.round,now=i===cup.round,o=TEAMS[cup.opp[i]];return`<div class="${w?'won':now&&!cup.out?'now':''}"><b>${n}</b><b>${w?cup.log[i].join(' : '):now&&cup.out?cup.out.join(' : '):''}</b><span>v ${esc(o.name)}</span><span>${now&&!cup.out?LV():''}</span></div>`}).join('')}</div>${done||cup.out?'':lvRow()+'<p class="fine">Finish every cup match. If you leave after the first raid, you are out of the cup.</p>'}<div class="row">${done||cup.out?'':`<button class="btn go" data-go="cupplay">Play ${RN[cup.round].toLowerCase()}</button>`}<button class="btn ${done||cup.out?'go':''}" style="${done||cup.out?'':'background:var(--plum2)'}" data-go="cupnew">New cup</button></div>${cup.ps||cup.round||cup.out?'<button class="btn pfb" data-go="perf" data-k="cup">Team performance<small>All players</small></button>':''}`;lvBind(cupUI)}
function cupMatch(){kind('cup');cup.live={on:0,cut:cup.live?cup.live.cut|0:0,s:[0,0]};delete cup.note;store.set('cup',cup);startMatch({walkout:true,teams:[TEAMS[cup.team],TEAMS[cup.opp[cup.round]]],level:pickd.level,half:90,title:RN[cup.round]})}

/* ---------- training ---------- */
let LES=[];const by=(t,k)=>touchy?t:`press ${kl(k)}`;
function lessons(){const mv=touchy?'Drag your left thumb':`Use ${['W','A','S','D'].map(kl).join(', ')} or the arrow keys`;return[
 {t:'Cross the midline',p:`${mv} to move. Go into their half and cross the solid baulk line.`,ev:'baulk',n:1,nd:0},
 {t:'Tag two defenders',t1:'Tag a defender',p:`Get close and ${by('press Touch','J')}. The white arc is your reach.`,ev:'touch',n:2,nd:3},
 {t:'Kick for reach',p:`${touchy?'Press Kick':'Press '+kl('K')}. It reaches further than your hand, and goes backwards if they are behind you.`,ev:'touch',f:e=>/toe|back|tip/.test(e.how),n:2,nd:3},
 {t:'Running touch',p:`${touchy?'Push the stick past its ring to sprint':'Hold Shift to sprint'} past a defender and ${by('press Touch','J')}. The button says Run tag when you are fast enough.`,ev:'touch',f:e=>e.how==='run',n:2,nd:3},
 {t:'Toe touch',p:`Stand just out of kicking range. When the button says Toe, ${by('press it','K')} and stretch.`,ev:'touch',f:e=>e.how==='tip',n:2,nd:3},
 {t:'Frog jump',p:`Push straight at a crouched defender. When the button says Frog, ${by('press it','space')} and go over his back.`,ev:'touch',f:e=>e.how==='frog',n:2,nd:3},
 {t:'Jump the ankle hold',p:`When the red cone grows and it says Jump, ${by('press Jump or swipe up','space')}.`,ev:'evade',f:e=>e.how==='jump',n:2,nd:2,atk:'ankle'},
 {t:'Dubki under the block',p:`Duck beneath their arms: ${by('press Dubki or swipe down','L')}.`,ev:'evade',f:e=>e.how==='dubki',n:2,nd:2,atk:'block'},
 {t:'Dodge the dash',p:`Step aside: ${by('press Dodge or swipe sideways','I')}.`,ev:'evade',f:e=>e.how==='dodge',n:2,nd:2,atk:'dash'},
 {t:'Use your star move',p:`Every team has one star. When his meter is full, ${by('press Star','F')}.`,ev:'star',n:1,nd:3,star:1},
 {t:'Break a hold',p:`You will be grabbed. ${touchy?'Press and hold anywhere':'Hold space'} until you break free.`,ev:'escape',n:1,real:'grab'},
 {t:'Now defend',p:`Stop the raider. ${touchy?'Block up close, Ankle from range, Dash to shove him out.':`${kl('J')} blocks, ${kl('K')} dives at the ankles, space dashes, ${kl('E')} switches player.`}`,ev:'end',f:e=>e.dpts>0,n:1,real:'def'},
 {t:'Put each man in his place',p:'Corner men make the best trap. Tap a man on the map, then tap the place you want him in.',ev:'posn',n:1,real:'pos'},
 {t:'Corner trap',p:`He goes into one corner, and your far corner comes round with the chain. ${touchy?'Press Chain':'Press '+kl('L')}, then ${touchy?'press and hold anywhere':'hold space'}.`,ev:'end',f:e=>e.dpts>0&&G.train.trap,n:1,real:'trap'}
]}
/* first visit: three quick tasks on the mat, then a real match. Can be skipped at any time */
const FIRST=[0,1,6];function first(){G.first=true;train(FIRST[0])}
function firstMatch(){G.first=false;kind('');store.set('seen',1);setLevel(0);startMatch({teams:[TEAMS[pickd.a],TEAMS[pickd.b]],level:0,half:90})}
function train(i){SND.start();kind('');const l=LES[i];G.train={i,n:0,cd:2,done:0,need:G.first?1:l.n};G.on=trainEv;G.mode='play';G.paused=false;$('#tob').classList.add('hide');
 const teams=[TEAMS[pickd.a],TEAMS[pickd.b]];const m=l.real?newMatch({teams,level:0,half:9999,firstRaid:l.real==='grab'?0:1}):newMatch({teams,train:true,firstRaid:0,solo:true,nd:l.nd,level:0,half:9999});
 if(!l.real)m.P.forEach(p=>{p.on=p.team===0?p.i===0:p.i<l.nd});if(!l.real){if(l.star){m.P.forEach(p=>p.star=null);const z=teams[0].star.k;m.P[0].star=KE.STAR[z].raid?z:'leap'}m.raider=m.P[0];m.formation();m.P.forEach(p=>{p.x=p.hx||0;p.z=p.hz||0})}
 if(l.real==='trap')trapMan(m);G.last={teams};TALK.start(m,false,true);show('play');hudTeams();coach();if(l.real==='pos')placeMen(m);G.snap=G.cut=true}
function coach(){const t=G.train,l=LES[t.i],c=$('#coach');c.className=t.done?'done':'';const at=G.first?FIRST.indexOf(t.i):t.i,of=G.first?FIRST.length:LES.length;c.innerHTML=(t.done?`<h3>${at===of-1?'You are match ready':'Well done'}</h3>`:`<h3>${at+1} of ${of}: ${G.first&&l.t1||l.t}</h3><p>${l.p}</p><u style="--v:${t.n/t.need*100}%"></u>`)+`<button class="skip" data-go="skip">${G.first?'Skip to match':'Skip'}</button>`}
function nextLesson(){const t=G.train;if(G.first){const k=FIRST.indexOf(t.i)+1;k<FIRST.length?train(FIRST[k]):firstMatch()}else if(t.i<LES.length-1)train(t.i+1);else go('menu')}
function trainEv(n,e){const t=G.train;if(!t)return;const l=LES[t.i],m=G.m;
 if(n==='touch'||n==='evade'||n==='hold'||n==='escape'||n==='move'||n==='strike'||n==='dash'||n==='join'||n==='bonus'||n==='switch'||n==='swing'||n==='trap'||n==='star'||n==='bump')onEvent(n,e);if(n==='raid'){btns();SND.fx('whistle',.3)}if(n==='pre'){$('#pick').classList.add('hide');$('#rcard').classList.add('hide')}
 if(n==='trap')t.trap=1;if(n==='trainhit'){SND.fx('grab');G.shake=.2;pop(m.raider,'Caught')}
 if(n==='end'){SND.fx('thud');board();SND.chant(0);m.score=[0,0]}
 if(n===l.ev&&(!l.f||l.f(e))&&!t.done){t.n++;if(t.n>=t.need){t.done=1;SND.fx('score');SND.cheer(.8,2);excite(.9)}coach()}
 if(n==='touch'&&!l.real)e.p.tT=G.time+.8;
 if(n==='end'&&!t.done)setTimeout(()=>G.m===m&&G.train===t&&train(t.i),1700)}
/* a raider who walks into one corner and stays there, so the far corner can come round behind him */
function trapMan(m){const x=R()<.5?-2.65:2.65;m.clock=9999;m.raidAI=()=>{const r=m.raider,w=Math.sin(m.t*2.1)*.25;return{mx:cl((x+w-r.x)*1.1,-1,1),mz:cl((m.s*3.15-r.z)*1.1,-1,1),sprint:false}}}
/* practice with the map of places: the men on the mat change places at once */
function placeMen(m){const q=$('#tob');let pp=null;const draw=()=>{const P=m.P.filter(p=>p.team===0),Z=P.every(p=>p.slot!=null)?[...P].sort((a,b)=>a.slot-b.slot):KE.arrange(P);q.innerHTML=`<h4 style="margin-top:14px">Defence positions</h4><div>${matMap(Z,pp,m.teams[0])}</div><p class="fine">This is practice. For your matches, set the places on the Squad page.</p>`;
 q.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{const k=+b.dataset.pl;SND.fx('ui');if(pp==null)pp=k;else if(pp===k)pp=null;else{Z.forEach((p,i)=>p.slot=i);Z[pp].slot=k;Z[k].slot=pp;pp=null;SND.fx('go');m.formation();trainEv('posn',{})}draw()})};draw();q.classList.remove('hide');q.scrollTop=0}
function coachStep(dt){const t=G.train,l=LES[t.i],m=G.m;if(t.done){t.done+=dt;if(t.done>(G.first?1.5:2.4))nextLesson();return}
 if(l.real==='pos'&&m.phase==='pre')m.pt=Math.min(m.pt,.45);if(m.phase!=='raid')return;if(l.real==='trap'){m.gcd=1;m.rt=30;m.breath=100;m.raider.pow=.3}
 if(!l.real)for(const p of m.touches)if(G.time>p.tT){p.touched=false;m.touches=m.touches.filter(x=>x!==p)}
 if(l.real==='grab'&&!t.g&&m.depth(m.raider)>1.4){t.g=1;const p=m.near(m.raider);p.x=m.raider.x+.5;p.z=m.raider.z-.4;m.P.forEach(o=>{if(o.team===1&&o!==p&&o.i%3)o.on=false});m.grab(p,'block')}
 if(l.real==='grab')m.gcd=2;if(l.star&&!t.n)m.pw[0]=100;
 if(l.atk){t.cd-=dt;if(t.cd<0){const p=m.near(m.raider);if(p&&hyp(p.x-m.raider.x,p.z-m.raider.z)<2.6&&m.attack(p,l.atk,1.7))t.cd=2.6}
  for(const p of m.active(1)){const a=Math.atan2(p.x-m.raider.x,p.z-m.raider.z);p.hx=cl(m.raider.x+(p.i?.95:-.95),-3.6,3.6);p.hz=cl(m.raider.z-1.45,-6,-1.7)}}}

const P2=EXTRA({$,$$,esc,cl,num,tst,ink,G,CR,store,cfg,pickd,toast,go,show,seg,segs,top,topC,startMatch,buzz,COIN,STAR_I,num4,RT,DT,RL,AT,plain,touchy,still,startReplay,endReplay,buf,kind,keys,BACK,redress,myClub,teamUI,demo,
 port:()=>port,arena:()=>arena,ren:()=>ren,scene:()=>scene,cam:()=>cam,vcam:()=>vcam,setBtns:()=>{bmode='';btns()},btnScale:()=>{const b=$('#btns');return b.getBoundingClientRect().width/b.offsetWidth||1}});
const reload=()=>{TeamBook.load();Object.assign(pickd,{a:0,b:1,level:1,half:90},store.get('pick',null));pickIn();CR.load();CR.lvl=pickd.level=cl(pickd.level|0,0,3);cup=cupIn();kind('');G.inSea=false;redress()};
const B=BIG({$,esc,num,G,CR,cfg,store,toast,chip,go,show,top,tst,ink,still,touchy,excite,seg,buzz,aw:awards,reload,cup:()=>cup,cupLose:()=>cupLose(cup,G.m.score,'left'),tip:(m,t)=>tipShow(m,t),H:()=>H,arena:()=>arena,scene:()=>scene});
/* for automated play-testing */
if(/[?&]dev\b/.test(location.search))G.dev={loop,shadows,rate:()=>({hz,f60,goal:goal(),fps:Math.round(fpsS),pr:+(G.pr||prMax).toFixed(2),prMax,thin:!!G.thin,fast:fast(),slow:!!G.slowGpu}),cos,subF,buf,get vcam(){return vcam},startReplay,askTime,get scene(){return scene},get arena(){return arena},get cam3(){return cam},get ren(){return ren},get refs(){return refs},KL,B,lookUI,frame,render:draw,go,train,startMatch,endReplay,doAct,cfg,pickd,cam:cp,figs,CR,kind,quick};
boot();
})();
