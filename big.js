/* Big match feeling (derbies, the last minute, the trophy ceremony), defence plans and the progress code */
(function(){'use strict';
window.BIG=D=>{const{$,esc,num,G,CR,cfg,store,toast,chip,go,show,top,tst,still,touchy,excite}=D,B={},cl=(v,a,b)=>Math.min(b,Math.max(a,v)),R=Math.random;

/* ---------- a short message over any page ---------- */
B.notice=t=>{let q=$('#ntc');if(!q){q=document.createElement('div');q.id='ntc';q.setAttribute('role','alert');document.body.append(q)}q.innerHTML=`<span>${esc(t)}</span><button>OK</button>`;q.className='on';q.querySelector('button').onclick=()=>q.className=''};
SAVE.onFull=()=>B.notice('There is no free space left for the game, so new progress is not being saved. Free some space on this device. Settings, Save or move progress, gives you a code to keep it safe.');
/* what was repaired when the game opened */
B.greet=()=>{const t={copy:'Your save was damaged. The last good copy is back, so your progress is safe.',lost:'Your save was damaged and could not be read, so the game starts fresh.',season:'Your season was damaged and starts again. Your coins, players and trophies are safe.','season copy':'Your season was damaged. The last good copy is back.'}[CR.fix];if(t)B.notice(t);CR.fix=''};

/* ---------- defence plans ---------- */
const PLN=[['Attack','atk'],['Balanced','bal'],['Safe','safe']],PT={atk:'Team-mates go in for the hold early and pull harder. Raiders get more chances for two or more points.',bal:'Team-mates wait for an opening, then go in.',safe:'Team-mates are harder to tag and only two go after the raider. Fewer big raids, and fewer holds from them.'};
B.plan=()=>PLN.some(p=>p[1]===cfg.plan)?cfg.plan:'bal';
B.planSeg=()=>`<div class="opt"><span>Defence plan</span>${D.seg('plan',PLN,B.plan())}</div><p class="fine pln">${PT[B.plan()]}</p>`;
B.setPlan=(v,say)=>{if(!PT[v])return;cfg.plan=v;store.set('cfg',cfg);if(G.m)G.m.plan=v;document.querySelectorAll('.pln').forEach(p=>p.textContent=PT[v]);if(say)chip('Defence plan: '+PLN.find(p=>p[1]===v)[0],'cam')};
B.nextPlan=()=>{const m=G.m;if(!B.planOk(m)||G.paused||G.rep||G.mode!=='play')return;SND.fx('ui');const i=PLN.findIndex(p=>p[1]===B.plan());B.setPlan(PLN[(i+1)%3][1],true)};
B.planOk=m=>!!m&&!m.o.train&&!m.o.endless&&!m.o.two&&!G.train&&m.turn===1&&/pre|raid|struggle/.test(m.phase);
B.planName=()=>({atk:'Attack',bal:'Normal',safe:'Safe'})[B.plan()];

/* ---------- derbies: clubs from the same part of the country ---------- */
const DER=[[0,9,'Gujarat derby'],[1,5,'Border derby'],[2,11,'Coast derby'],[3,6,'Southern derby'],[4,7,'Northern derby'],[8,10,'Forest derby']];
/* a club the player has renamed keeps its rival, but the name of the derby may no longer fit */
B.derby=(a,b)=>{const d=DER.find(d=>d[0]===a&&d[1]===b||d[0]===b&&d[1]===a);if(!d)return'';const own=i=>TEAMS[i].name!==TeamBook.plain(i).name||TEAMS[i].city!==TeamBook.plain(i).city;return own(a)||own(b)?'Derby':d[2]};
B.begin=o=>{const m=G.m;B.stop();B.lm=false;B.dt=0;G.gl=o.sea?{...CR.goal(),done:false}:null;if(G.gl&&!G.gl.k)G.gl=null;G.hold0=null;m.derby=m.o.train||m.o.endless||m.o.two?'':B.derby(o.teams[0].id,o.teams[1].id);if(!m.derby)return;
 o.sub0=o.title&&o.title!==m.derby?o.title:'';excite(1);SND.cheer(.9,4);D.arena().led(m.derby.toUpperCase(),'#b3261c');setTimeout(()=>G.m===m&&!B.cer&&D.arena().led('KHEL KABADDI'),9000);
 D.arena().fire([TEAMS[o.teams[0].id].a,TEAMS[o.teams[1].id].a,'#ffc53d'],0,8,.35)};
B.hello=o=>G.m.derby?[G.m.derby,`${o.sub0?o.sub0+'. ':''}${o.teams[0].name} v ${o.teams[1].name}`]:null;

/* ---------- the coach's goal: one for every season match ---------- */
const gv=(m,g)=>{const s=m.stat[0],M=()=>m.men(0);switch(g.k){case'super':return s.superRaid;case'bonus':return s.bonus;case'tackle':return s.tackle;case'allout':return s.allout;case'touch':return s.touch;case'raider':return Math.max(...M().map(p=>p.raidPts));case'def':return Math.max(...M().map(p=>p.tackPts));case'by':return Math.max(0,m.score[0]-m.score[1]);case'subs':return m.made[0];case'half':return g.half||0;case'keep':return m.stat[1].allout?0:1}return 0};
const gDone=(m,g)=>{g.done=true;const t=()=>{if(G.m===m&&G.mode==='play'){toast("Coach's goal done",`${g.text}: +${num(g.pay)} coins at full time`,'#ffc53d');SND.fx('score')}};setTimeout(t,2300)};
B.goalAt=(m,w)=>{const g=G.gl;if(!g||g.done||g.end)return;if(w==='half'&&g.k==='half'&&m.score[0]>m.score[1])g.half=1;if(gv(m,g)>=g.need){if(w==='half')g.done=true;else gDone(m,g)}};
B.goalSay=m=>{const g=G.gl;if(!g||g.said||!m.o.sea||$('#wk')&&!$('#wk').classList.contains('hide')&&!m.raids&&m.phase==='walk')return;g.said=true;D.tip(m,`Your goal today: ${g.text[0].toLowerCase()+g.text.slice(1)}. ${num(g.pay)} coins.`)};
B.goalEnd=(m,u)=>{const g=G.gl;if(!g)return;const v=gv(m,g);if(!g.done&&(g.k!=='half')&&v>=g.need&&(g.k!=='subs'||u>0)&&(g.k!=='by'||u>0))g.done=true;g.v=Math.min(v,g.need);if(g.done){CR.earn(g.pay);G.prize.push(["Coach's goal",g.pay]);const s=CR.d.season;if(s){s.gd=(Number.isFinite(s.gd)?s.gd:0)+1;CR.save()}}};
const gNow=(m,g)=>g.done?'Done':g.k==='half'||g.k==='keep'?'':`${Math.min(gv(m,g),g.need)} of ${g.need}`;
B.goalRow=m=>G.gl&&m.o.sea?`<div class="day gl ${G.gl.done?'ok':''}"><b>Coach's goal: ${G.gl.text}</b><span>${[gNow(m,G.gl),num(G.gl.pay)+' coins'].filter(Boolean).join(', ')}</span></div>`:'';
B.goalCard=()=>{const g=CR.goal(),s=CR.d.season;return g?`<div class="day gl"><b>Coach's goal: ${g.text}</b><span>${num(g.pay)} extra coins if you do it in this match${s&&s.gd?`. Goals done this season: ${s.gd}`:''}</span></div>`:''};

/* ---------- tired and injured men ---------- */
const WR=v=>v>=85?'Very tired':v>=65?'Tired':v>=40?'Getting tired':'Fresh',outN=n=>n===1?'one season match':'two season matches',live=id=>CR.d.team===id&&CR.d.season&&!CR.d.season.over;
B.fitn=(T,i)=>{if(!live(T.id))return'';const h=CR.hurt(T.id,i),w=CR.wear(T.id,i);return h?`<em class="inj">Injured</em><span>Out for ${outN(h)}</span>`:`<u class="en ${w>=65?'lo':''}" style="--v:${100-w}%"></u><span>${WR(w)}</span>`};
B.fitHelp=T=>live(T.id)?'<p class="fine">The bar shows how rested he is for the next season match. Everyone who plays gets tired, and one match on the bench brings most of it back. Injured men cannot be picked.</p>':'';
B.fitLine=T=>{if(!live(T.id))return'';const S=CR.squad(T).squad,xi=CR.xi(T.id),hu=S.filter(p=>CR.hurt(T.id,p.i)),ti=S.filter(p=>xi.includes(p.i)&&CR.wear(T.id,p.i)>=65),nm=L=>L.map(p=>esc(p.name)).join(', ');return hu.length||ti.length?`<div class="day wrn">${hu.length?`<b>Injured: ${hu.map(p=>`${esc(p.name)}, ${outN(CR.hurt(T.id,p.i))}`).join('. ')}</b>`:''}${ti.length?`<span>${ti.length===1?'This starter is':'These starters are'} tired: ${nm(ti)}. Rest ${ti.length===1?'him':'some of them'} on the line-up page.</span>`:''}</div>`:''};
/* a hard tackle can hurt one man in a season match. A tired man is hurt more easily, and never more than two are out at a time */
B.end2=(m,e)=>{B.goalAt(m,'end');const by=G.hold0;G.hold0=null;if(!G.sea||!m.o.user||m.men(0).some(p=>p.hurt))return;const T=TEAMS[CR.d.team];if(CR.squad(T).squad.filter(p=>CR.hurt(T.id,p.i)).length>1)return;
 const p=e.user?e.out&&e.tacklers.length?e.raider:null:!e.out&&by&&by.team===0?by:null;if(!p)return;const c=(e.user?.0045+.002*(e.tacklers.length-1):.0035)*(1+CR.wear(T.id,p.sq)/45)*(G.hurtK||1);if(R()>=c)return;
 p.hurt=R()<.65?1:2;p.top=.35;p.fit=Math.min(p.fit,.2);setTimeout(()=>{if(G.m===m&&G.mode==='play'&&m.phase!=='full'){toast(p.name+' is hurt','He has little strength left. Bring on a fresh man','#b3261c');SND.fx('tick')}},2200)};
/* after a season match: the goal, and who is hurt or tired */
B.after=()=>{const g=G.gl,f=G.out&&G.out.fit,L=[];if(g)L.push(`<div class="day gl ${g.done?'ok':''}"><b>Coach's goal: ${g.text}</b><span>${g.done?`Done. ${num(g.pay)} coins for you`:'Not this time'+(g.k==='half'||g.k==='keep'?'':`, you got ${g.v||0} of ${g.need}`)}</span></div>`);
 if(f&&!(G.out&&G.out.over)){f.hurt.forEach(h=>L.push(`<div class="day wrn"><b>${esc(h.name)} is injured</b><span>He misses ${outN(h.n)}.${h.by?` ${esc(h.by)} takes his place.`:''}</span></div>`));if(f.back.length)L.push(`<div class="day ok"><b>${f.back.map(esc).join(', ')} ${f.back.length>1?'are':'is'} fit again</b><span>Put him back in the line-up when you want.</span></div>`.replace('Put him',f.back.length>1?'Put them':'Put him'));if(f.tired.length)L.push(`<div class="day wrn"><b>Tired now: ${f.tired.map(esc).join(', ')}</b><span>A match on the bench brings their strength back.</span></div>`)}return L.length?`<div class="aft">${L.join('')}</div>`:''};

/* ---------- the last minute ---------- */
const span=m=>Math.min(60,m.o.half*.45);
/* 0 to 1: how tense this moment is */
B.heat=m=>{if(!m||m.o.train||m.o.endless||G.train||!/pre|raid|struggle|post/.test(m.phase))return 0;const close=Math.abs(m.score[0]-m.score[1])<=7;if(m.so||m.golden)return 1;if(m.half!==2||m.clock>span(m))return 0;return(close?.55:.2)+(close?.45:.15)*(1-m.clock/span(m))};
/* the level the stands never fall below */
B.floor=()=>G.mode!=='play'?.22:.32+(G.m&&G.m.derby?.12:0)+B.heat(G.m)*.38;
B.tick=rt=>{const m=G.m;if(B.cer)return;const h=B.heat(m);if(!h||G.mode!=='play')return;
 if(!B.lm&&!m.so&&!m.golden){B.lm=true;const d=m.score[0]-m.score[1];chip(span(m)>=60?'Last minute':`Last ${Math.round(span(m)/5)*5} seconds`,'gold');SND.cheer(.9,3.5);excite(.95);D.arena().wave();D.arena().led(Math.abs(d)<=7?'LAST MINUTE':'FULL TIME IS NEAR','#b3261c')}
 if(m.phase!=='raid'||h<.5)return;B.dt-=rt;if(B.dt<0){B.dt=3.3-h*1.5;SND.fx('dhol',4,.12+h*.16)}};

/* ---------- trophy ceremony ---------- */
let set=null;const V3=()=>new THREE.Vector3();
/* the board behind the team, the stand for the trophy and the confetti */
function stage(T,title,sub){const S=D.scene();if(!set){const g=new THREE.Group(),c=document.createElement('canvas');c.width=1024;c.height=448;const tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=4;
  const bd=new THREE.Mesh(new THREE.PlaneGeometry(5.6,2.45),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));bd.position.set(0,1.85,-1.5);const fr=new THREE.Mesh(new THREE.BoxGeometry(5.8,2.65,.1),new THREE.MeshStandardMaterial({color:'#1d0913',roughness:.7}));fr.position.set(0,1.85,-1.57);
  for(const x of[-2.6,2.6]){const l=new THREE.Mesh(new THREE.BoxGeometry(.1,.62,.1),fr.material);l.position.set(x,.3,-1.57);g.add(l)}
  const st=new THREE.Group(),col=new THREE.Mesh(new THREE.CylinderGeometry(.17,.21,.9,20),new THREE.MeshStandardMaterial({color:'#4a1230',roughness:.55})),tp=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.05,24),new THREE.MeshStandardMaterial({color:'#ffbe2e',metalness:.5,roughness:.35}));col.position.y=.45;tp.position.y=.925;col.castShadow=tp.castShadow=true;st.add(col,tp);
  const N=260,ge=new THREE.BufferGeometry(),s=new Float32Array(N*3),q=new Float32Array(N*4);for(let i=0;i<N;i++){s[i*3]=(R()-.5)*9;s[i*3+1]=0;s[i*3+2]=(R()-.5)*6-.2;q[i*4]=R();q[i*4+1]=R();q[i*4+2]=R();q[i*4+3]=i%4}ge.setAttribute('position',new THREE.BufferAttribute(s,3));ge.setAttribute('q',new THREE.BufferAttribute(q,4));
  const mt=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:-1},px:{value:600},a:{value:new THREE.Color()},b:{value:new THREE.Color()}},vertexShader:`attribute vec4 q;uniform float t,px;uniform vec3 a,b;varying vec3 c;varying float al,sp;
   void main(){float g=t-q.x*3.2;float f=.75+q.y*.7;vec3 p=position;p.y=6.6-g*f;p.x+=sin(g*(1.5+q.z*2.)+q.y*6.)*.35;p.z+=cos(g*(1.2+q.x*2.)+q.z*6.)*.25;al=step(0.,g)*step(.03,p.y);sp=abs(cos(g*(4.+q.z*6.)+q.x*6.));c=q.w<.5?a:q.w<1.5?vec3(1.,.77,.24):q.w<2.5?b:vec3(1.,.96,.9);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(.05+q.y*.035)/-m.z;}`,
   fragmentShader:`varying vec3 c;varying float al,sp;void main(){vec2 p=gl_PointCoord-.5;if(al<.5||abs(p.y)>.12+sp*.34||abs(p.x)>.32)discard;gl_FragColor=vec4(c*(.62+sp*.45),1.);}`});
  const cf=new THREE.Points(ge,mt);cf.frustumCulled=false;g.add(fr,bd,st,cf);g.visible=false;S.add(g);set={g,c,tex,st,cf,mt}}
 const c=set.c.getContext('2d'),W=1024,H=448,ink=D.ink(T.a);c.fillStyle=T.a;c.fillRect(0,0,W,H);c.fillStyle=T.b;c.globalAlpha=.9;c.fillRect(0,H-46,W,46);c.globalAlpha=.1;c.fillStyle=ink;for(let i=0;i<9;i++){c.beginPath();c.moveTo(W/2,H+40);const a=-Math.PI+(i+.1)*Math.PI/9;c.arc(W/2,H+40,900,a,a+Math.PI/18);c.fill()}c.globalAlpha=1;
 c.fillStyle=ink;c.textAlign='center';c.textBaseline='alphabetic';const fit=(t,y,s,w)=>{do c.font=`700 ${s}px Teko, sans-serif`;while(c.measureText(t).width>w&&(s-=4)>20);c.fillText(t,W/2,y)};fit(title.toUpperCase(),178,170,960);fit(T.name,272,92,940);c.globalAlpha=.85;fit(sub,344,56,900);c.globalAlpha=1;set.tex.needsUpdate=true;
 set.mt.uniforms.a.value.set(T.a);set.mt.uniforms.b.value.set(T.b);set.mt.uniforms.t.value=-1;set.mt.uniforms.px.value=D.H()*1.9*(G.pr||1);set.st.position.set(0,0,1.55);set.g.visible=true}
const ROW=[[-1.02,.12],[1.02,.12],[-1.56,-.62],[-.52,-.62],[.52,-.62],[1.56,-.62]];
/* w = side of the winners, done = what follows */
B.start=(w,e,title,sub,done)=>{const m=G.m,T=m.teams[w],L=m.P.filter(p=>p.team===w),cap=m.capt(w)||e.mvp;stage(T,title,sub);
 const C=B.cer={t:0,w,cap,done,T,men:L.filter(p=>p!==cap),boom:0,to:D.arena().trophy};G.gold=null;
 m.P.forEach(p=>{p.vx=p.vz=0;p.act=null;p.st='win';p.up=0;if(p.team!==w)p.hide=true});cap.cel='clap';cap.x=0;cap.z=.5;cap.yaw=0;C.men.forEach((p,i)=>{[p.x,p.z]=ROW[i];p.yaw=-Math.atan2(p.x,9);p.cel='clap'});
 G.snap=G.cut=true;C.to.visible=true;C.to.position.set(0,.95,1.55);C.to.rotation.y=0;$('#hud').classList.add('cer');const q=$('#cer');q.style.cssText=tst(T);q.innerHTML=`<p>${esc(sub)}</p><b>${esc(title)}</b><span>${esc(T.name)}</span><i>${touchy?'Tap':'Click'} to go on</i>`;q.className='on';q.onclick=()=>C.t>1.2&&B.end();
 D.arena().led('CHAMPIONS','#b3261c');D.arena().show(m.teams[0],m.teams[1],m.score,'CHAMPIONS');SND.fx('dhol',8,.5);excite(.9);SND.music(true)};
/* every frame, before the figures are posed */
B.step=dt=>{const C=B.cer;if(!C)return;C.t+=dt;const t=C.t,c=C.cap,A=D.arena();
 // he walks to the stand, takes the trophy and lifts it
 if(t>2.1&&c.z<1.02){c.vz=1.05;c.z=Math.min(1.02,c.z+1.05*dt)}else c.vz=0;c.x=0;c.yaw=0;
 if(t>3)c.cel='lift';
 // the stand sinks away and he steps out in front of his team
 if(t>3.9){const k=cl((t-3.9)/1.1,0,1);set.st.position.y=-1.05*k*k;if(t>4.7&&c.z<1.5){c.vz=.5;c.z=Math.min(1.5,c.z+.5*dt)}}
 if(t>3.55&&!C.boom){C.boom=1;const a=C.T;SND.cheer(1,6);SND.fx('dhol',18,.9);excite(1);A.wave();A.jets(5,[[-3.4,-1.9],[3.4,-1.9],[-4.4,1],[4.4,1]]);A.fire([a.a,'#ffc53d','#fff0d0',a.b],0,still?10:28,.24);D.buzz([60,50,120]);const E=['flex','roar','point','twirl',null,'roar'];C.men.forEach((p,i)=>p.cel=E[i])}
 if(C.boom)set.mt.uniforms.t.value+=dt;if(C.boom<2&&t>8){C.boom=2;SND.cheer(.8,4);A.jets(3,[[-3.4,-1.9],[3.4,-1.9],[-4.4,1],[4.4,1]])}
 if(t>12.5)B.end()};
/* after the figures are posed: the trophy goes from the stand into his hands */
B.carry=F=>{const C=B.cer;if(!C)return;const J=F[G.m.P.indexOf(C.cap)].J,k=cl((C.t-3)/.42,0,1),s=k*k*(3-2*k),h=C.to,x=(J[21]+J[24])/2,y=(J[22]+J[25])/2-.06,z=(J[23]+J[26])/2;h.visible=true;h.position.set(x*s,.95+(y-.95)*s,1.55+(z-1.55)*s);h.rotation.y=C.t>3?(C.t-3)*.2:0};
B.view=port=>{const C=B.cer,t=still?8:C.t,e=x=>{x=cl(x,0,1);return x*x*(3-2*x)},a=(1-e(t/3))*-.62+Math.sin(Math.max(0,t-4)*.3)*.24,near=e(t/3)*(1-e((t-3.9)/2.2)),far=e((t-4)/5),d=port?7.6-near*2.7+far*.8:6.6-near*2.5+far*.7,y=1.75-near*.25+far*.75;
 return{x:Math.sin(a)*d,y,z:.3+Math.cos(a)*d,tx:0,ty:(port?1.5:1.62)+far*.12,tz:0,f:port?54:42,k:t<.1?1e4:5}};
B.end=()=>{const C=B.cer;if(!C)return;const f=C.done;B.stop();f()};
B.stop=()=>{if(!B.cer)return;B.cer=null;if(set)set.g.visible=false;D.arena().trophy.visible=false;$('#hud').classList.remove('cer');const q=$('#cer');q.className='';q.onclick=null;SND.music(false)};

/* ---------- progress code: everything you have won, as text you can carry to another device ---------- */
const KEYS=['career','teams','cup','pick','long','nm','seen'],TAG='KHEL1',MAX=3e6;
const sum=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un64=s=>{const b=atob(s.replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function pipe(u,S){const r=new Blob([u]).stream().pipeThrough(S).getReader(),L=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>MAX){r.cancel();throw 0}L.push(value)}const o=new Uint8Array(n);let i=0;for(const a of L){o.set(a,i);i+=a.length}return o}
B.pack=async()=>{const d={};for(const k of KEYS){const v=SAVE.get(k);if(v!=null)d[k]=v}const u=new TextEncoder().encode(JSON.stringify({v:1,t:Date.now(),d}));let s;try{s='c'+b64(await pipe(u,new CompressionStream('deflate')))}catch(e){s='p'+b64(u)}return`${TAG}.${sum(s)}.${s}.`};
/* text from outside is never trusted: only known parts, plain keys, short strings without markup */
const clean=(x,n=0)=>{if(n>9)return null;if(typeof x==='string')return x.replace(/[<>&"`]/g,'').slice(0,60);if(typeof x==='number')return Number.isFinite(x)?x:0;if(Array.isArray(x))return x.slice(0,400).map(v=>clean(v,n+1));if(x&&typeof x==='object'){const o={};let c=0;for(const k of Object.keys(x))if(/^[\p{L}\p{M}\p{N}_:.,'()| -]{1,90}$/u.test(k)&&!/^(__proto__|constructor|prototype)$/.test(k)&&c++<900)o[k]=clean(x[k],n+1);return o}return x===true||x===false?x:null};
B.unpack=async txt=>{const m=String(txt).slice(0,8e5).replace(/\s+/g,'').match(/KHEL1\.([a-z0-9]+)\.([cp][\w-]+)(\.?)/);if(!m)throw'This is not a progress code. Copy the whole code, from KHEL1 to the end.';if(!m[3])throw'A part of the code is missing. Copy the whole code again, to the dot at the end.';if(sum(m[2])!==m[1])throw'A part of the code is missing. Copy the whole code again.';
 let o;try{let u=un64(m[2].slice(1));if(m[2][0]==='c'){if(!window.DecompressionStream)throw 1;u=await pipe(u,new DecompressionStream('deflate'))}o=JSON.parse(new TextDecoder().decode(u))}catch(e){throw e===1?'This browser is too old to read the code. Update it and try again.':'The code could not be read. Copy it again.'}
 if(!o||o.v!==1||!o.d||typeof o.d!=='object')throw'This code is from another version of the game.';const d={};for(const k of KEYS){if(typeof o.d[k]!=='string')continue;try{d[k]=clean(JSON.parse(o.d[k]))}catch(e){}}
 if(!d.career||d.career.v!==1)throw'There is no progress in this code.';return{t:Number.isFinite(o.t)?o.t:0,d}};
/* all or nothing: when one part does not fit, the old progress comes back */
B.restore=x=>{const old={};for(const k of KEYS)old[k]=SAVE.get(k);const put=(k,v)=>SAVE.set(k,v)!==false;SAVE.set('career.bak',JSON.stringify(x.d.career));let ok=true;for(const k of KEYS)ok=ok&&put(k,x.d[k]===undefined?'null':JSON.stringify(x.d[k]));if(!ok)for(const k of KEYS)put(k,old[k]==null?'null':old[k]);D.reload();return ok};
const say=d=>{const c=d.career,s=c.season,n=TEAMS[c.team];return`${n?esc(n.name)+', ':''}${s&&Number.isInteger(s.n)?`season ${s.n}, `:''}${num(Math.max(0,+c.coins||0))} coins, ${Object.keys(c.tro||{}).length} trophies`};
B.ui=()=>{G.back='menu';const d=$('#sheet>div');d.innerHTML=top('Save or move progress','set')+`<h3>Your code</h3><p class="fine">It holds your coins, clubs, season, players, trophies and edited teams. Keep it in a message to yourself, or send it to your other phone.</p><textarea id="bkt" readonly rows="3" aria-label="Your progress code">Making your code...</textarea><div class="row"><button class="btn go" id="bkc">Copy code</button>${navigator.share?'<button class="btn lt" id="bks">Send code</button>':''}</div><p class="fine" id="bkm" role="status"></p>
 <h3>Use a code</h3><p class="fine">Paste a code from another phone here. It replaces the progress on this one.</p><textarea id="bkp" rows="3" placeholder="KHEL1..." aria-label="Paste a code" spellcheck="false" autocapitalize="off"></textarea><div id="bkq"><button class="btn lt" id="bkr">Check the code</button></div><p class="fine" id="bkn" role="status"></p>`;
 const a=$('#bkt'),msg=t=>{const n=$('#bkm');if(n)n.textContent=t},no=t=>{const n=$('#bkn');if(n)n.textContent=t};let code='';B.pack().then(c=>{code=c;a.value=c}).catch(()=>a.value='The code could not be made.');
 const pick=()=>{a.focus();a.select()};$('#bkc').onclick=()=>{SND.fx('ui');if(!code)return;(navigator.clipboard?navigator.clipboard.writeText(code):Promise.reject()).then(()=>msg('Copied. Now paste it in a message to yourself.')).catch(()=>{pick();msg('Press and hold the code, then choose Copy.')})};
 const s=$('#bks');if(s)s.onclick=()=>{SND.fx('ui');if(code)navigator.share({text:code}).catch(e=>{if(e&&e.name!=='AbortError'){pick();msg('Sharing is blocked here. Copy the code instead.')}})};
 const ask=()=>{$('#bkq').innerHTML='<button class="btn lt" id="bkr">Check the code</button>';$('#bkr').onclick=async()=>{SND.fx('ui');no('');let x;try{x=await B.unpack($('#bkp').value)}catch(e){no(typeof e==='string'?e:'The code could not be read. Copy it again.');return}if(!$('#bkq'))return;
   $('#bkq').innerHTML=`<div class="day"><b>Found: ${say(x.d)}</b><span>${x.t?`Saved on ${new Date(x.t).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}. `:''}The progress on this phone now (${say({career:CR.d})}) will be replaced and cannot come back.</span></div><div class="row"><button class="btn go" id="bky">Replace my progress</button><button class="btn lt" id="bkx">Keep what I have</button></div>`;
   $('#bkx').onclick=()=>{SND.fx('ui');ask()};$('#bky').onclick=()=>{const ok=B.restore(x);SND.fx(ok?'score':'tick');go('menu');B.notice(ok?'Your progress is here. Have a good match!':'There is not enough free space, so nothing was changed.')}}};ask()};

/* ---------- team performance: every man of your team in this season or cup ---------- */
const PC=[['Matches','M',0],['Raid points','Raid',2],['Bonus points','Bonus',3],['Defence points','Def',4],['Times out in defence','Out',6],['Super raids','Super',7]];let pfK='season',pfS=2,pfO='',pfA=false;
const RS={champion:'Champions',final:'Lost the final',semi:'Semi-final stage',playoff:'Playoffs',league:'League stage'},pTab=season=>`<div class="seg ptab" data-k="ptab">${[[season?'This season':'This cup',false],['Club records',true]].map(([l,v])=>`<button data-v="${v}" aria-pressed="${pfA===v}">${l}</button>`).join('')}</div>`;
const pHead=(T,t)=>`<div class="tprev sm clb" style="${tst(T)}">${crest(T)}<div><b>${esc(T.name)}</b><span>${t}</span></div></div>`,pTot=L=>`<div class="pft">${PC.slice(1).map(([l,,i])=>`<div><b>${num(L.reduce((a,p)=>a+p.c[i],0))}</b><span>${l}</span></div>`).join('')}</div>`;
const pTable=(L,more)=>`<table class="squad pf"><thead><tr><th>Player</th>${PC.map(([l,t,i])=>`<th aria-sort="${i===pfS?'descending':'none'}"><button data-s="${i}" aria-label="Sort by ${l.toLowerCase()}" class="${i===pfS?'on':''}">${t}</button></th>`).join('')}</tr></thead><tbody>${L.map(p=>`<tr data-p="${esc(p.k)}" class="${p.c[0]||p.c[2]||p.c[4]?'':'no'} ${pfO===p.k?'op':''}"><td><button aria-expanded="${pfO===p.k}"><small>${p.u}</small>${esc(p.n)}${p.gone?'<em>Left the club</em>':''}</button></td>${PC.map(([,,i])=>`<td class="${i===pfS?'on':''}">${p.c[i]}</td>`).join('')}</tr>${pfO===p.k?more(p):''}`).join('')}</tbody></table>`;
const pBind=()=>{const d=$('#sheet>div'),again=()=>{const y=$('#sheet').scrollTop;B.perf();$('#sheet').scrollTop=y};d.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{SND.fx('ui');pfS=+b.dataset.s;again()});d.querySelectorAll('[data-p]').forEach(r=>r.onclick=()=>{SND.fx('ui');pfO=pfO===r.dataset.p?'':r.dataset.p;again()});d.querySelector('.ptab').onclick=e=>{const b=e.target.closest('button');if(!b)return;SND.fx('ui');pfA=b.dataset.v==='true';pfO='';B.perf();$('#sheet').scrollTop=0}};
/* club records: best men, best single matches and every finished season */
const pAll=(T,season)=>{const a=CR.tot(T.id),live=new Map(CR.squad(T).squad.map(p=>[CR.pid(T.id,p.i),p])),L=Object.keys(a.p).map(k=>({k,n:a.p[k].n,u:a.p[k].u,c:a.p[k].c,b:a.p[k].b,gone:!live.has(k)}));live.forEach((p,k)=>{if(!a.p[k])L.push({k,n:p.name,u:p.num,c:Array(10).fill(0),b:[0,0,0]})});
 L.sort((x,y)=>y.c[pfS]-x.c[pfS]||y.c[2]+y.c[4]-x.c[2]-x.c[4]||y.c[0]-x.c[0]);const best=(l,f,u)=>{const p=[...L].sort((x,y)=>f(y)-f(x))[0];return p&&f(p)?`<div><span>${l}</span><b>${esc(p.n)}</b><strong>${num(f(p))}</strong><em>${u}</em></div>`:''};
 const more=p=>{const c=p.c,f=(l,v)=>`<div><span>${l}</span><b>${v}</b></div>`;return`<tr class="pfd"><td colspan="7"><div class="pfg">${f('Raids',c[1])}${f('Points a match',c[0]?((c[2]+c[4])/c[0]).toFixed(1):0)}${f('Best match',p.b[2])}${f('Tackles',c[5])}${f('Super tackles',c[9])}${f('Out while raiding',c[8])}</div></td></tr>`};
 const recs=best('Best raider',p=>p.c[2],'raid points')+best('Best defender',p=>p.c[4],'defence points')+best('Most points in one match',p=>p.b[2],'points')+best('Best raider in one match',p=>p.b[0],'raid points')+best('Best defender in one match',p=>p.b[1],'defence points')+best('Most super raids',p=>p.c[7],'super raids');
 return`${top('Team performance',season?'season':'cup')}${pHead(T,`All seasons and cups, ${a.m} match${a.m===1?'':'es'} counted`)}${pTab(season)}${recs?`<div class="rcs">${recs}</div>`:'<p class="fine">Play a season or cup match to set the first record.</p>'}${pTot(L)}${pTable(L,more)}
 ${a.h.length?`<h3>Finished seasons</h3><div class="hst">${[...a.h].reverse().map(h=>`<div class="${h.r==='champion'?'ok':''}"><b>Season ${h.n}: ${RS[h.r]||'Finished'}</b><span>${h.w} won, ${h.l} lost${h.p?`, place ${h.p} in the league`:''}</span>${h.br||h.bd?`<span>${[h.br&&`${esc(h.br[0])} ${h.br[1]} raid points`,h.bd&&`${esc(h.bd[0])} ${h.bd[1]} defence points`].filter(Boolean).join('. ')}</span>`:''}</div>`).join('')}</div>`:''}
 <p class="fine">These numbers stay when a new season starts. They begin with the season you were playing when club records came in.</p>`};
B.perf=()=>{const season=pfK==='season',c=D.cup(),id=season?CR.d.team:c&&c.team,T=TEAMS[id],s=CR.d.season;if(!T||season&&!s){go('season');return false}if(pfA){$('#sheet>div').innerHTML=pAll(T,season);pBind();return true}
 const ps=season?CR.perf():CR.okPs(c.ps)?c.ps:{m:0,from:1,p:{}},left={...ps.p},L=CR.squad(T).squad.map(p=>{const k=CR.pid(id,p.i),q=ps.p[k];delete left[k];return{k,n:p.name,u:p.num,c:q?q.c:Array(10).fill(0),h:q?q.h:[],star:p.star}});
 for(const k in left)L.push({k,n:left[k].n,u:left[k].u,c:left[k].c,h:left[k].h,gone:1});
 const say=c=>c[2]+c[4];L.sort((a,b)=>b.c[pfS]-a.c[pfS]||say(b.c)-say(a.c)||b.c[0]-a.c[0]);const all=ps.m,big=Math.max(6,...L.flatMap(p=>p.h.map(h=>h[0]+h[1])));
 const more=p=>{const c=p.c,f=(l,v)=>`<div><span>${l}</span><b>${v}</b></div>`,best=p.h.length?Math.max(...p.h.map(h=>h[0]+h[1])):0;return`<tr class="pfd"><td colspan="7"><div class="pfg">${f('Raids',c[1])}${f('Points a match',c[0]&&p.h.length?(p.h.reduce((a,h)=>a+h[0]+h[1],0)/p.h.length).toFixed(1):0)}${f('Best match',best)}${f('Tackles',c[5])}${f('Super tackles',c[9])}${f('Out while raiding',c[8])}</div>${p.h.length?`<div class="pfh" role="img" aria-label="Points in each match: ${p.h.map(h=>h[0]+h[1]).join(', ')}">${p.h.map(h=>`<i><b>${h[0]+h[1]}</b><u class="d" style="height:${h[1]/big*58}px"></u><u style="height:${h[0]/big*58}px"></u></i>`).join('')}</div><p class="fine"><em class="k r"></em>Raid points <em class="k d"></em>Defence points, one bar for each match he played</p>`:'<p class="fine">He has not played in this '+(season?'season':'cup')+' yet.</p>'}</td></tr>`};
 const h=`${top('Team performance',season?'season':'cup')}${pHead(T,`${season?`Season ${s.n}`:'Khel Cup'}, ${all} match${all===1?'':'es'} counted`)}${pTab(season)}
 ${pTot(L)}
 ${pTable(L,more)}
 <p class="fine">Tap a player to see more. Tap a heading to sort. <b>M</b> is matches, <b>Def</b> is defence points, <b>Out</b> is how many times he was out while defending, and <b>Super</b> is super raids. Raid points include bonus points.</p>${ps.from>1?`<p class="fine">${season?`This season began before these numbers were counted. Raid and defence points are complete, everything else counts from match ${ps.from}.`:`This cup began before these numbers were counted, so they start from match ${ps.from}.`}</p>`:''}`;
 $('#sheet>div').innerHTML=h;pBind();return true};

B.go=(n,b)=>{if(n==='perf'){if(b&&b.dataset.k){pfK=b.dataset.k;pfO='';pfA=b.dataset.all==='1'}if(B.perf()){show('sheet');$('#sheet').scrollTop=0}return true}
 if(n==='backup'){if(G.paused||G.mode==='play')return true;B.ui();show('sheet');$('#sheet').scrollTop=0;return true}
 if(n==='leave'){const s=G.m.score;$('#sheet>div').innerHTML=`<h2 class="t" style="font-size:60px">Leave this match?</h2><p style="margin:0">${G.cup?'A cup':'A season'} match has to be finished. If you leave now, it counts as a loss, ${s[0]} : ${Math.max(s[1],s[0]+7)}, ${G.cup?'and you are out of the cup':'and it pays no coins'}.</p><button class="btn go" data-go="resume">Keep playing</button><button class="btn lt" data-go="leaveyes">Leave and take the loss</button>`;G.paused=true;show('sheet');return true}
 if(n==='leaveyes'&&G.cup){D.cupLose();G.paused=false;go('menu');go('cup');return true}
 if(n==='leaveyes'){const o=CR.forfeit(G.m.score);D.aw(o);G.paused=false;go('menu');go('season');return true}
 return false};
/* a season match counts from its first raid */
B.bound=()=>{const c=D.cup();return!!(G.m&&G.m.o.user&&G.m.phase!=='full'&&(G.sea&&CR.d.live&&CR.d.live.on||G.cup&&c&&c.live&&c.live.on))};
B.note=s=>{const n=s.note;return n?`<div class="day"><b>${n.w==='cut'?'Your last match was cut off':'Your last match counts as a loss'}</b><span>${n.w==='cut'?'It happens once, so play it again. If this match is cut off a second time, it counts as a loss.':n.w==='cut2'?`It was cut off a second time. The result is ${n.s[0]} : ${n.s[1]}.`:`You left it early. The result is ${n.s[0]} : ${n.s[1]}.`}</span></div>`:''};
return B}})();
