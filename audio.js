/* Synthesised arena sound plus recorded two-language commentary with a priority queue */
(function(){
let ac,out,mst,crowd,cheerG,voiceG,noise,chant,chantG,on={sfx:true,voice:'en'};
const A={lines:null,cache:{},onLine:null};
function mk(sec,fn){const b=ac.createBuffer(1,ac.sampleRate*sec,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=fn(i/ac.sampleRate,i);return b}
/* reasons to be silent: the site's mute switch, or an ad with its own sound */
const quiet=new Set();A.mute=(why,v)=>{v?quiet.add(why):quiet.delete(why);if(out)out.gain.value=quiet.size?0:.9};
// phones only restart sound from inside a tap, also after a call or a tab switch
A.wake=()=>{if(ac&&ac.state!=='running')ac.resume().catch(()=>{})};
A.start=()=>{
 if(ac){A.wake();return}
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{ac=new C()}catch(e){return}
 mst=ac.createDynamicsCompressor();mst.threshold.value=-14;mst.ratio.value=5;out=ac.createGain();out.gain.value=quiet.size?0:.9;mst.connect(out);out.connect(ac.destination);
 noise=mk(2,()=>Math.random()*2-1);
 // crowd bed: many short formant murmurs over band-passed noise, looped
 const L=6,sr=ac.sampleRate,b=ac.createBuffer(2,L*sr,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);let p=0,q=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;p+=(w-p)*.09;q+=(p-q)*.02;d[i]=(p-q)*.9}
  for(let v=0;v<130;v++){const s=Math.floor(Math.random()*d.length),n=Math.floor((.25+Math.random()*.7)*sr),f=130+Math.random()*260,g=.006+Math.random()*.014,vb=4+Math.random()*3;let ph=0;for(let i=0;i<n;i++){const t=i/sr;ph+=(f*(1+.04*Math.sin(vb*6.28*t)+.12*t))/sr;const e=Math.sin(Math.PI*i/n),x=(ph%1)*2-1;d[(s+i)%d.length]+=x*e*g}}
  const f=Math.floor(sr*.4);for(let i=0;i<f;i++){const k=i/f;d[i]=d[i]*k+d[d.length-f+i]*(1-k)}}
 const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=L-.4;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.35;crowd=ac.createGain();crowd.gain.value=0;s.connect(bp);bp.connect(crowd);crowd.connect(mst);s.start();
 const s2=ac.createBufferSource();s2.buffer=b;s2.loop=true;s2.playbackRate.value=1.32;const hp=ac.createBiquadFilter();hp.type='bandpass';hp.frequency.value=1700;hp.Q.value=.5;cheerG=ac.createGain();cheerG.gain.value=0;s2.connect(hp);hp.connect(cheerG);cheerG.connect(mst);s2.start(0,1.7);
 voiceG=ac.createGain();voiceG.gain.value=1.25;voiceG.connect(mst);chantG=ac.createGain();chantG.gain.value=0;chantG.connect(mst);
 load('chant').then(b=>{if(!b)return;const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.connect(chantG);s.start();chant=s});
 A.crowd(.35);A.preload();A.music(want);
};
const got={};const get=n=>A.cache[n]||(A.cache[n]=fetch('voice/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>got[n]=b).catch(()=>{delete A.cache[n];return null}));
const dec=b=>new Promise((y,n)=>ac.decodeAudioData(b,y,n));
const load=n=>get(n).then(b=>b&&dec(b.slice(0))).catch(()=>null);
// recordings are mp3 packs of joined clips. Keep the packs packed and decode a clip when it is spoken, which saves a phone a lot of memory
const clip=p=>get(p.f).then(b=>b&&dec(b.slice(p.o,p.o+p.n))).catch(()=>null);
A.lang=()=>on.voice==='off'?'en':on.voice;
/* two packs for each language: the main lines first, then the extra ones */
A.preload=async()=>{if(!ac||!A.lines||on.voice==='off')return;const lg=on.voice;await get(lg);await get(lg+'2')};
A.has=n=>on.voice==='off'||!ac||!!got[n];
A.crowd=x=>{if(!ac)return;const v=on.sfx?1:0;crowd.gain.setTargetAtTime((.16+x*.42)*v,ac.currentTime,.4)};
A.cheer=(x=1,len=2)=>{if(!ac||!on.sfx)return;const t=ac.currentTime,g=cheerG.gain;g.cancelScheduledValues(t);g.setTargetAtTime(.75*x,t,.09);g.setTargetAtTime(0,t+len*.5,len*.45)};
const env=(g,t,a,d,v)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+d)};
function tone(f0,f1,d,v,type='sine',t=0){const T=ac.currentTime+t,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),T+d);env(g,T,.004,d,v);o.connect(g);g.connect(mst);o.start(T);o.stop(T+d+.05)}
function burst(f,q,d,v,t=0,type='bandpass'){const T=ac.currentTime+t,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type=type;b.frequency.value=f;b.Q.value=q;env(g,T,.003,d,v);s.connect(b);b.connect(g);g.connect(mst);s.start(T,Math.random());s.stop(T+d+.05)}
const FX={
 slap(){burst(1900,.8,.07,.9);burst(500,.7,.09,.6)},whoosh(){burst(800,.9,.22,.28)},step(){burst(170,.8,.06,.22,0,'lowpass')},
 thud(){tone(120,38,.28,.95);burst(220,.6,.16,.8,0,'lowpass')},grab(){tone(170,70,.12,.5);burst(700,.7,.1,.5)},
 whistle(l=.45){const T=ac.currentTime;for(const f of[2780,2960]){const o=ac.createOscillator(),g=ac.createGain(),m=ac.createOscillator(),mg=ac.createGain();o.type='triangle';o.frequency.value=f;m.frequency.value=34;mg.gain.value=95;m.connect(mg);mg.connect(o.frequency);g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(.11,T+.02);g.gain.setValueAtTime(.11,T+l);g.gain.linearRampToValueAtTime(0,T+l+.06);o.connect(g);g.connect(mst);o.start(T);m.start(T);o.stop(T+l+.1);m.stop(T+l+.1)}},
 rocket(){const f=900+Math.random()*500;tone(f*.6,f*1.7,.7,.035,'triangle');burst(2600,.7,.55,.07)},
 boom(){const g=.55+Math.random()*.3;tone(105+Math.random()*25,30,.55,.7*g);burst(900,.4,.4,.45*g,0,'lowpass');for(let i=0;i<9;i++)burst(2600+Math.random()*2600,1.6,.03,.1+Math.random()*.1,.28+Math.random()*.75)},
 ui(){tone(520,700,.06,.13,'triangle')},go(){tone(330,660,.16,.2,'triangle');burst(2400,.6,.1,.12)},tick(){tone(1250,1200,.04,.12,'square')},tap(){tone(240,150,.05,.2,'triangle')},
 slow(){tone(420,60,.6,.35,'sawtooth')},heart(){tone(64,40,.16,.8);tone(58,38,.18,.6,'sine',.2)},
 star(){tone(180,900,.35,.3,'sawtooth');burst(3200,.6,.4,.28,.06);[0,.07,.14,.21].forEach((t,i)=>tone([523,784,1047,1568][i],[523,784,1047,1568][i],.28,.16,'triangle',t+.1))},ready(){[0,.08].forEach((t,i)=>tone([988,1319][i],[988,1319][i],.22,.15,'triangle',t))},
 score(){[0,.09,.18].forEach((t,i)=>tone([523,659,880][i],[523,659,880][i],.2,.16,'triangle',t))},
 dhol(n=8,g=1){const pat='D.t.D.ttD.tkD.t.',st=.115;for(let i=0;i<n*2;i++){const c=pat[i%16],t=i*st;if(c==='D'){tone(115,52,.22,.75*g,'sine',t);burst(240,.8,.07,.35*g,t)}else if(c!=='.'){burst(c==='t'?1500:2300,2.2,.05,.4*g,t);tone(420,310,.05,.2*g,'triangle',t)}}}
};
A.fx=(n,...a)=>{if(ac&&ac.state==='running'&&on.sfx)try{FX[n](...a)}catch(e){}};
A.chant=(v,rate=1)=>{if(ac&&chantG)chantG.gain.setTargetAtTime(on.sfx?v:0,ac.currentTime,.12);if(chant)chant.playbackRate.setTargetAtTime(rate,ac.currentTime,.2)};
/* ---- the commentary desk ----
   Two channels: v is the commentary box (caller and expert take turns), p is the stadium speaker, which may talk under them.
   A line is {parts, pr, who, ttl, rate}. Higher priority cuts in, the rest wait their turn until ttl seconds have passed. */
let T=0,lastT=0;const ch={v:{q:[]},p:{q:[]}};
A.busy=c=>!!ch[c||'v'].cur||ch[c||'v'].q.length>0;A.now=()=>T;A.idle=()=>A.busy()?0:T-(ch.v.off||0);
/* every line for a moment is used once before any is heard again */
const bags={};
A.line=k=>{const lg=A.lang(),S=A.lines&&A.lines[lg][k];if(!S)return null;const b=k+lg,q=bags[b]||(bags[b]={l:[],z:null}),ok=l=>!l[4]||A.has(lg+'2');
 let x=q.l.findIndex(ok);if(x<0){q.l=S.slice().sort(()=>Math.random()-.5);if(q.l.length>1&&q.l[0]===q.z)q.l.push(q.l.shift());x=q.l.findIndex(ok);if(x<0)return null}
 const l=q.z=q.l.splice(x,1)[0];return{f:lg+(l[4]||''),o:l[0],n:l[1],s:l[2],t:l[3],k}};
A.left=k=>{const q=bags[k+A.lang()];return q?q.l.length:99};
const GAP=.07;
A.cue=j=>{j.parts=j.parts.filter(Boolean);if(!j.parts.length)return false;const n=j.who==='a'?'p':'v',c=ch[n];j.pr=j.pr||1;j.t=T;j.rate=j.rate||1;j.ttl=j.ttl||0;
 j.gap=j.gap??GAP;j.len=j.parts.reduce((a,p)=>a+p.s,0)/j.rate+(j.parts.length-1)*j.gap;
 if(j.wait){j.at=T+j.wait;j.wait=0;c.q.push(j);return true}
 const hold=j.after&&(ch.p.cur||ch.p.q.length);
 if(hold){}else if(!c.cur){if(!c.q.some(q=>q.pr>=j.pr&&!q.at)){start(n,j);return true}}
 else if(j.pr>c.cur.pr){halt(n);start(n,j);return true}
 if(j.ttl<=0)return false;c.q.push(j);if(c.q.length>6){c.q.sort((a,b)=>b.pr-a.pr||a.t-b.t);c.q.pop()}return true};
/* forget waiting lines below a priority, and stop the present one if it is below it too */
A.drop=(pr,cut)=>{for(const n in ch){ch[n].q=ch[n].q.filter(q=>q.pr>=pr);if(cut&&ch[n].cur&&ch[n].cur.pr<pr)halt(n)}};
A.untag=t=>{ch.v.q=ch.v.q.filter(q=>q.tag!==t)};
A.say=(k,pr=1)=>{const l=A.line(k);return !!l&&A.cue({parts:[l],pr,ttl:pr>=2?2.6:0})};
function halt(n){const c=ch[n].cur;if(c&&c.src)try{c.g.gain.setTargetAtTime(0,ac.currentTime,.03);c.src.forEach(s=>s.stop(ac.currentTime+.16))}catch(e){}ch[n].cur=null}
function start(n,j){const c=ch[n],t0=performance.now();c.cur=j;j.end=T+j.len+.05;j.go=T;A.onLine&&A.onLine(j.parts.map(p=>p.t).join(' '),j.len,j.who||'c');A.onCue&&A.onCue(j);
 if(!ac||ac.state!=='running'||on.voice==='off')return;
 Promise.all(j.parts.map(clip)).then(B=>{if(c.cur!==j||performance.now()-t0>900)return;let at=ac.currentTime+.01;const g=j.g=ac.createGain();g.gain.value=(j.who==='a'?.62:j.who==='x'?.94:1)*(j.vol||1);g.connect(voiceG);j.src=[];const z=at;
  B.forEach((b,i)=>{if(!b)return;const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=j.rate;s.connect(g);s.start(at);j.src.push(s);if(j.parts[i].crowd)answer(b,at+.95);at+=b.duration/j.rate+j.gap});j.end=T+(at-j.gap-z)+.05;
  crowd.gain.setTargetAtTime(crowd.gain.value*.75,z,.1)})}
/* the stands shout the name back: many slightly different copies of the name, softened like a crowd */
function answer(b,at){const lp=ac.createBiquadFilter(),g=ac.createGain();lp.type='bandpass';lp.frequency.value=1100;lp.Q.value=.45;g.gain.value=on.sfx?.2:0;lp.connect(g);g.connect(mst);for(let i=0;i<9;i++){const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=.9+i*.033;s.connect(lp);s.start(at+Math.random()*.13,0,b.duration)}A.cheer(.6,1.6)}
/* the clock only runs while the game runs, so a pause never swallows a line */
A.tick=held=>{const n=performance.now()/1000,d=lastT?n-lastT:0;lastT=n;if(held)return;T+=d;
 for(const k in ch){const c=ch[k];const due=c.q.filter(q=>q.at&&q.at<=T);if(due.length){c.q=c.q.filter(q=>!due.includes(q));due.forEach(q=>{q.at=0;A.cue(q)})}if(c.cur&&T>=c.cur.end){c.free=T+(k==='v'?.1:.05);c.off=T;c.cur=null}
  if(!c.cur&&c.q.length&&T>=(c.free||0)){c.q=c.q.filter(q=>q.at||T-q.t<=q.ttl);let b=null;for(const q of c.q)if(!q.at&&!(q.after&&(ch.p.cur||ch.p.q.length))&&(!b||q.pr>b.pr))b=q;if(b){c.q.splice(c.q.indexOf(b),1);start(k,b)}}}};
/* the anthem on the home screen: a seamless loop, faded in and out. want is remembered until sound may start */
let mus=null,want=false;const MLEN=42.857142857;
A.music=v=>{want=v;if(!ac||!A.lines)return;const go=v&&on.music!==false,T=ac.currentTime;
 if(go&&!mus){const m=mus={g:ac.createGain()};m.g.gain.value=0;m.g.connect(mst);load('anthem').then(b=>{if(mus!==m)return;if(!b){mus=null;return}const s=m.s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.12;s.loopEnd=.12+MLEN;s.connect(m.g);s.start(0,.25);m.g.gain.setTargetAtTime(.62,ac.currentTime,.5)})}
 else if(!go&&mus){const m=mus;mus=null;m.g.gain.setTargetAtTime(0,T,.3);if(m.s)m.s.stop(T+1.8)}};
A.playing=()=>!!mus;
A.hush=()=>{for(const n in ch){halt(n);ch[n].q=[]}A.chant(0)};
A.set=o=>{const v=on.voice;Object.assign(on,o);if(ac){if(!on.sfx){crowd.gain.value=0;cheerG.gain.cancelScheduledValues(0);cheerG.gain.value=0;chantG.gain.value=0}if(on.voice!==v){for(const n in ch){halt(n);ch[n].q=[]}A.preload()}A.music(want)}};
A.pause=p=>{if(ac)p?ac.suspend().catch(()=>{}):ac.resume().catch(()=>{})};
A.state=()=>ac?ac.state:'none';
window.SND=A;
})();
