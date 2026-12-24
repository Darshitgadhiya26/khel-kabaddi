/* The arena: mat, stands, crowd, LED boards, giant screen, lights, fireworks */
(function(){
/* mats: two halves, lobby. The manager level opens the later ones */
const MATS=[['#0a7f86','#086f79','#dc3a20'],['#1c3f94','#183784','#e39a18'],['#a6562c','#964c25','#2f6b46'],['#5d2b90','#522580','#e2ae2a'],['#b48517','#a27611','#5a1230']];
const MAT={half:'#0a7f86',half2:'#086f79',lobby:'#dc3a20',out:'#3b1230',line:'#fff6ea'};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const F=(n,w=700)=>`${w} ${n}px Teko, Impact, sans-serif`;
function matTex(k=0){[MAT.half,MAT.half2,MAT.lobby]=MATS[k]||MATS[0];
 const S=96,W=16,D=18,c=cv(W*S,D*S),g=c.getContext('2d'),X=x=>(x+W/2)*S,Z=z=>(z+D/2)*S;
 g.fillStyle=MAT.out;g.fillRect(0,0,c.width,c.height);
 g.globalAlpha=.07;g.strokeStyle='#ffb199';g.lineWidth=3;for(let i=-20;i<40;i++){g.beginPath();g.moveTo(i*60,0);g.lineTo(i*60+c.height*.6,c.height);g.stroke()}g.globalAlpha=1;
 g.fillStyle=MAT.lobby;g.fillRect(X(-5),Z(-6.5),10*S,13*S);
 for(const s of[0,1]){g.fillStyle=s?MAT.half:MAT.half2;g.fillRect(X(-4),Z(s?0:-6.5),8*S,6.5*S)}
 // baulk to bonus band
 g.fillStyle='rgba(255,246,234,.09)';g.fillRect(X(-4),Z(3.75),8*S,S);g.fillRect(X(-4),Z(-4.75),8*S,S);
 // mat tile joints and wear
 g.strokeStyle='rgba(0,0,0,.13)';g.lineWidth=2;for(let i=-5;i<=5;i++){g.beginPath();g.moveTo(X(i),Z(-6.5));g.lineTo(X(i),Z(6.5));g.stroke()}for(let i=-6;i<=6;i++){g.beginPath();g.moveTo(X(-5),Z(i));g.lineTo(X(5),Z(i));g.stroke()}
 for(let i=0;i<2600;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.05)';g.fillRect(X(-5+Math.random()*10),Z(-6.5+Math.random()*13),2+Math.random()*26,1+Math.random()*3)}
 // centre crest: rising breath rings
 g.save();g.translate(X(0),Z(0));g.strokeStyle='rgba(255,246,234,.22)';for(let i=1;i<5;i++){g.lineWidth=12-i*2;g.beginPath();g.arc(0,0,i*30,0,7);g.stroke()}g.restore();
 g.fillStyle='rgba(255,246,234,.17)';g.textAlign='center';g.textBaseline='middle';g.font=F(190);g.fillText('KHEL',X(0),Z(2.35));g.save();g.translate(X(0),Z(-2.2));g.rotate(Math.PI);g.fillText('KHEL',0,0);g.restore();
 // lines
 g.strokeStyle=MAT.line;g.lineWidth=S*.055;const L=(a,b,x,y)=>{g.beginPath();g.moveTo(X(a),Z(b));g.lineTo(X(x),Z(y));g.stroke()};
 g.strokeRect(X(-5),Z(-6.5),10*S,13*S);L(-4,-6.5,-4,6.5);L(4,-6.5,4,6.5);g.lineWidth=S*.08;L(-5,0,5,0);g.lineWidth=S*.05;for(const s of[-1,1]){L(-4,s*3.75,4,s*3.75);g.setLineDash([S*.28,S*.14]);L(-4,s*4.75,4,s*4.75);g.setLineDash([])}
 g.fillStyle='rgba(255,246,234,.75)';g.font=F(32,600);for(const s of[-1,1]){g.save();g.translate(X(-3.35),Z(s*3.55));if(s<0)g.rotate(Math.PI);g.fillText('BAULK LINE',0,0);g.restore();g.save();g.translate(X(-3.35),Z(s*4.95));if(s<0)g.rotate(Math.PI);g.fillText('BONUS LINE',0,2);g.restore()}
 // the floodlights: a bright pool over the middle, falling away towards the edges
 {let q=g.createRadialGradient(X(0),Z(0),S*1.2,X(0),Z(0),S*7.6);q.addColorStop(0,'rgba(255,244,222,.09)');q.addColorStop(.55,'rgba(255,240,215,.02)');q.addColorStop(1,'rgba(255,240,215,0)');g.fillStyle=q;g.fillRect(0,0,c.width,c.height);q=g.createRadialGradient(X(0),Z(0),S*3.4,X(0),Z(0),S*10);q.addColorStop(0,'rgba(18,3,22,0)');q.addColorStop(1,'rgba(18,3,22,.62)');g.fillStyle=q;g.fillRect(0,0,c.width,c.height)}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t;
}
/* one look for each club's home. draw() paints the skyline: temples on the hill, dunes and a fort, boats, snow, kites, palms */
const v=(bg,fog,s1,s2,sky,glow,light,ink,ink2,draw)=>({bg,fog,s1,s2,sky,glow,light,ink,ink2,draw});
const palm=(o,x,y,h)=>{const{g,c}=o;g.strokeStyle=c;g.lineWidth=5;g.beginPath();g.moveTo(x,256);g.quadraticCurveTo(x-10,y+h*.5,x+4,y);g.stroke();g.lineWidth=4;for(let i=0;i<7;i++){const a=-2.9+i*.45;g.beginPath();g.moveTo(x+4,y);g.quadraticCurveTo(x+4+Math.cos(a)*22,y+Math.sin(a)*22-6,x+4+Math.cos(a)*40,y+Math.sin(a)*26+16);g.stroke()}};
const boat=(o,x,y,s)=>{o.P([[x-30*s,y],[x+30*s,y],[x+20*s,y+13*s],[x-20*s,y+13*s]],o.c);o.P([[x-3*s,y-4],[x-3*s,y-52*s],[x+26*s,y-6]],o.c)};
const VEN=[
 v('#16060f','#2a0c1d','#3a1129','#541a35','#4a1230','#e2652f','#ff9d7a','#1b0712','#2c0c1e',o=>{o.hill(150,78,1.5,o.c2);o.hill(196,48,2.5,o.c,.6);for(const x of[300,1000,1680]){o.B(x-22,96,44,60,o.c);o.dome(x,98,20,o.c);o.P([[x+20,150],[x+36,150],[x+28,96]],o.c);for(let i=0;i<9;i++)o.B(x+30+i*11,150+i*7,12,3,'#ffb21e')}}),
 v('#1a0f08','#3a2212','#3d2415','#5a361b','#6b3410','#f2a63b','#ffc27a','#241206','#3c2210',o=>{o.hill(190,40,2,o.c2);for(const x of[260,1280]){o.B(x,118,330,90,o.c);for(let i=0;i<6;i++){o.B(x+i*62,96,34,112,o.c);for(let k=0;k<3;k++)o.B(x+i*62+k*13,88,8,10,o.c)}}o.hill(224,30,3,o.c,.4)}),
 v('#061320','#0c2a3a','#0f2c40','#164259','#0d3f58','#27a6b8','#7fe0ee','#041019','#0a2333',o=>{o.B(0,206,o.W,50,o.c2);for(let i=0;i<7;i++)boat(o,130+i*300,196+(i%3)*8,1+(i%2)*.4);for(let i=0;i<40;i++)o.B((i*173)%o.W,214+(i*13)%36,44,2,'rgba(120,220,235,.35)')}),
 v('#170b08','#35180f','#43201a','#5e2f20','#5b2416','#e8b04a','#ffcf87','#1f0d07','#321710',o=>{o.B(0,216,o.W,40,o.c2);for(const x of[330,1020,1720]){for(let i=0;i<7;i++)o.B(x-66+i*8,206-i*20,132-i*16,22,o.c);o.B(x-14,58,28,14,o.c);for(let i=0;i<6;i++)o.B(x-5,190-i*20,10,10,'#e8b04a')}}),
 v('#0a1222','#1b2c48','#22314f','#304468','#2a4670','#bcd6ee','#cfe4ff','#101d33','#22385a',o=>{for(let i=0;i<9;i++){const x=i*250,h=96+(i*53)%70;o.P([[x-190,256],[x,256-h-60],[x+190,256]],o.c2);o.P([[x-32,256-h-34],[x,256-h-60],[x+32,256-h-34],[x+12,256-h-40],[x-4,256-h-26]],'#dfeaf6')}o.hill(226,26,4,o.c)}),
 v('#0b1408','#1d3015','#25391d','#365127','#3f5a1c','#f0c94a','#ffe49a','#111d0a','#223515',o=>{o.B(0,212,o.W,44,'#8a7a22');for(let i=0;i<170;i++)o.B(i*12+3,200+(i*7)%9,3,18,'#caa835');for(const x of[420,1430]){o.B(x-70,140,20,76,o.c);o.B(x+50,140,20,76,o.c);o.B(x-80,126,160,20,o.c);o.dome(x,128,26,o.c)}}),
 v('#150a22','#2b1646','#331c50','#4a2a6e','#4d2478','#f08ad0','#e3b4ff','#170a28','#2a1546',o=>{o.hill(214,22,3,o.c2);for(const x of[420,1440]){o.B(x-92,120,184,110,o.c);o.dome(x,122,78,o.c);for(const q of[-100,92]){o.B(x+q-9,84,18,140,o.c);o.dome(x+q,86,11,o.c)}}}),
 v('#070b0a','#12211b','#17271f','#213a2d','#123c2c','#38e07b','#a7ffd0','#08120d','#132a20',o=>{o.B(0,214,o.W,42,o.c2);for(const x of[300,1240]){for(let i=0;i<8;i++)o.B(x+i*56,132,36,88,o.c);o.B(x,120,430,22,o.c);for(let i=0;i<14;i++)o.B(x+i*31,110,16,12,o.c)}}),
 v('#0d1216','#222e36','#2a3740','#3b4c57','#33505c','#dfe7d8','#dbeef7','#121b20','#24323a',o=>{o.hill(188,56,2,o.c2);for(let i=0;i<100;i++){const x=i*21,h=40+(i*31)%46;o.P([[x-14,256],[x,232-h],[x+14,256]],o.c)}}),
 v('#120a24','#2a1540','#331a4d','#4c2463','#6a2a63','#ff7aa8','#ffb3d0','#170c2c','#2b1845',o=>{o.B(0,218,o.W,38,o.c2);for(const x of[200,1180]){o.B(x,196,620,10,o.c);for(let i=0;i<6;i++){o.B(x+40+i*104,150,8,70,o.c);o.g.strokeStyle=o.c;o.g.lineWidth=4;o.g.beginPath();o.g.moveTo(x+44+i*104,152);o.g.lineTo(x+96+i*104,196);o.g.moveTo(x+44+i*104,152);o.g.lineTo(x-8+i*104,196);o.g.stroke()}}const K=['#ffd23f','#ff5f7e','#4fd6c9','#ffffff','#ff9d3b'];for(let i=0;i<26;i++){const x=(i*317)%o.W,y=22+(i*47)%96,s=9+(i%3)*4;o.P([[x,y-s],[x+s,y],[x,y+s*1.3],[x-s,y]],K[i%5])}}),
 v('#060d20','#11224a','#162a57','#213c78','#1c3c84','#ffd84a','#b9d0ff','#081230','#132451',o=>{o.hill(180,46,2,o.c2);o.B(0,216,o.W,40,'#1a3a7c');for(let i=0;i<6;i++){const x=170+i*340;o.g.fillStyle=o.c;o.g.beginPath();o.g.ellipse(x,214,34,17,0,0,7);o.g.fill();o.P([[x+28,212],[x+52,196],[x+46,220]],o.c)}boat(o,900,200,1.3);boat(o,1800,200,1.1)}),
 v('#04130f','#0b2f27','#0f352b','#175041','#0e5a48','#ffb14a','#a8ffe2','#051c16','#0c3a2f',o=>{o.B(0,210,o.W,46,o.c2);for(let i=0;i<13;i++)palm(o,90+i*160,118+(i*41)%46,60);boat(o,520,202,1.3);boat(o,1390,204,1.1)})
];
class Arena{
 constructor(scene,hi){
  this.scene=scene;this.hi=hi;this.ex={value:.25};this.tm={value:0};this.t=0;
  scene.background=new THREE.Color('#16060f');scene.fog=new THREE.Fog('#2a0c1d',24,62);
  // floor and mat
  const plat=new THREE.Mesh(new THREE.BoxGeometry(16,.5,18),new THREE.MeshStandardMaterial({color:'#2a0d22',roughness:.8}));plat.position.y=-.26;scene.add(plat);
  const mat=this.mat=new THREE.Mesh(new THREE.PlaneGeometry(16,18),new THREE.MeshStandardMaterial({color:new THREE.Color(.6,.6,.6),map:matTex(),roughness:.5,metalness:0,envMapIntensity:.35}));mat.rotation.x=-Math.PI/2;mat.receiveShadow=true;scene.add(mat);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(90,90),new THREE.MeshStandardMaterial({color:'#1d0a18',roughness:.45,metalness:.1}));fl.rotation.x=-Math.PI/2;fl.position.y=-.5;scene.add(fl);
  this.plat=plat;this.floor=fl;this.stands();this.sky();this.flags();this.banners();this.leds();this.screen();this.lights();this.rockets();this.sparks();this.cup();
 }
 setMat(k){if(k===this.mk)return;this.mk=k;const o=this.mat.material.map;this.mat.material.map=matTex(k);o&&o.dispose()}
 stands(){
  const rows=this.hi?13:10,mt=new THREE.MeshLambertMaterial({color:'#3a1129'}),mt2=new THREE.MeshLambertMaterial({color:'#541a35'});this.stm=[mt,mt2];
  const spots=[],sides=[[0,-1,13.2,30],[0,1,13.2,30],[-1,0,11.6,24],[1,0,11.6,24]]; // normal, distance, length
  const box=new THREE.BoxGeometry(1,1,1),steps=[];
  sides.forEach(([nx,nz,d0,len],si)=>{for(let r=0;r<rows;r++){const d=d0+r*.95,y=.35+r*.55,L=len+r*1.7;
   const m=new THREE.Object3D();m.position.set(nx*d,y/2-.5,nz*d);m.scale.set(nx?.95:L,y+1,nz?.95:L);m.updateMatrix();steps.push([m.matrix.clone(),r%2]);
   const sp=this.hi?.62:.78,n=Math.floor(L/sp);for(let i=0;i<n;i++){const u=(i-n/2+.5)*sp;if(Math.abs((Math.abs(u)%7.5)-3.75)<.42)continue;if(Math.random()<.05)continue;
    spots.push([nx?nx*d:u+(Math.random()-.5)*.12,y,nz?nz*d:u+(Math.random()-.5)*.12,Math.atan2(-nx,-nz)])}}});
  for(const q of[0,1]){const l=steps.filter(s=>s[1]===q),im=new THREE.InstancedMesh(box,q?mt2:mt,l.length);l.forEach((s,i)=>im.setMatrixAt(i,s[0]));im.frustumCulled=false;this.scene.add(im)}
  // one spectator: body, head, two arms. aP marks shirt(0) / skin(1) / arm(2)
  const parts=[],add=(g,p,x,y,z,rx=0,rz=0)=>{g=g.toNonIndexed();g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);const n=g.attributes.position.count;parts.push([g,p,n])};
  const sq=(g,x,y,z)=>{g.scale(x,y,z);return g},H=this.hi,Cy=(a,b,h,n,o)=>new THREE.CylinderGeometry(a,b,h,n,1,o),Sp=(r,a,b,t)=>new THREE.SphereGeometry(r,a,b,0,Math.PI*2,0,t||Math.PI);
  add(sq(Cy(.165,.13,.44,H?7:5,true),1,1,.68),0,0,.26,0);add(sq(Sp(.17,H?7:5,H?3:2,1.6),1,.42,.68),0,0,.478,0);if(H)add(Cy(.042,.05,.09,4,true),1,0,.56,0);
  add(sq(Sp(.098,H?7:5,H?5:4),.88,1.14,1),1,0,.665,.012);add(sq(Sp(.106,H?6:5,H?3:2,1.45),.92,1.1,1.02),3,0,.685,-.008);
  add(sq(Sp(.112,H?6:5,2,1.5),.94,1,1.04),4,0,.697,-.004);if(H){add(new THREE.PlaneGeometry(.15,.1),4,0,.708,.12,-Math.PI/2);add(new THREE.BoxGeometry(.16,.24,.05),5,0,.61,-.075)}
  for(const q of[-1,1]){if(H){add(Cy(.036,.028,.2,4,true),2,q*.2,.4,.03);add(Cy(.027,.022,.2,4,true),2,q*.2,.215,.05)}else add(Cy(.036,.026,.38,3,true),2,q*.2,.31,.04)}
  const N=parts.reduce((a,b)=>a+b[2],0),pos=new Float32Array(N*3),nor=new Float32Array(N*3),ap=new Float32Array(N);let o=0;for(const[g,p,n]of parts){pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);ap.fill(p,o,o+n);o+=n}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('aP',new THREE.BufferAttribute(ap,1));
  const n=spots.length,io=new Float32Array(n*4),ic=new Float32Array(n*3),ir=new Float32Array(n*2);this.ic=ic;this.spots=spots;
  spots.forEach((s,i)=>{io.set(s,i*4);ir[i*2]=Math.random();ir[i*2+1]=Math.random()});
  g.setAttribute('iO',new THREE.InstancedBufferAttribute(io,4));this.icA=new THREE.InstancedBufferAttribute(ic,3);g.setAttribute('iC',this.icA);g.setAttribute('iR',new THREE.InstancedBufferAttribute(ir,2));g.instanceCount=n;this.crowdN=n;
  const m=this.crowdM=new THREE.ShaderMaterial({uniforms:{t:this.tm,ex:this.ex,fogC:{value:new THREE.Color('#2a0c1d')},wave:{value:-9}},vertexShader:`
   attribute vec3 iC;attribute vec4 iO;attribute vec2 iR;attribute float aP;uniform float t,ex,wave;varying vec3 vC;varying float vF;
   void main(){vec3 p=position;float e=clamp(ex*1.25-iR.x*.35,0.,1.);float w=t*(4.+iR.y*3.5)+iR.x*40.;
    float jump=abs(sin(w*.75))*e*.34;float ang=atan(iO.x,iO.z);float wv=smoothstep(.45,0.,abs(mod(ang-wave+3.1416,6.2832)-3.1416));jump+=wv*.35;
    if(aP>1.5&&aP<2.5){float s=sign(p.x);vec3 q=p-vec3(s*.18,.48,0.);float a=s*(mix(.25,2.55+sin(w*1.3)*.35,clamp(e*step(.28,iR.y)+wv,0.,1.)));float c=cos(a),d=sin(a);q=vec3(q.x*c-q.y*d,q.x*d+q.y*c,q.z);p=q+vec3(s*.18,.48,0.);}
    if(aP>3.5&&aP<4.5&&iR.y<.76)p=vec3(0.,.6,0.);if(aP>4.5&&iR.x<.72)p=vec3(0.,.6,0.);
    p.x+=sin(w*.5)*.03;p*=.95+iR.x*.18;p.y+=jump;
    float c=cos(iO.w),s=sin(iO.w);vec3 P=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+iO.xyz;vec3 nn=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c);
    vec3 skin=mix(vec3(.21,.09,.045),vec3(.5,.26,.15),iR.y);vC=aP<.5?iC*(step(.66,fract(iR.x*7.3))*step(.5,fract(p.y*9.))*.55+.75):(aP<2.5?skin:(aP>3.5&&aP<4.5?iC.zxy*.7+iC*.5:vec3(.012,.008,.008)));
    vec3 L=normalize(vec3(0.,7.,0.)-P);float df=max(dot(nn,L),0.)*.8+.34;vC*=df*(1.05-iO.y*.075);
    vec4 mv=viewMatrix*vec4(P,1.);vF=smoothstep(14.,58.,-mv.z);gl_Position=projectionMatrix*mv;}`,fragmentShader:`varying vec3 vC;varying float vF;uniform vec3 fogC;void main(){gl_FragColor=vec4(mix(vC,fogC,vF*.8),1.);
   #include <tonemapping_fragment>
   #include <encodings_fragment>
   }`});
  const mesh=this.crowdMesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;this.scene.add(mesh);
  // phone torches in the crowd
  const pg=new THREE.BufferGeometry(),pp=[],pr=[];spots.forEach(s=>{if(Math.random()<.2){pp.push(s[0],s[1]+.75,s[2]);pr.push(Math.random())}});pg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));pg.setAttribute('r',new THREE.Float32BufferAttribute(pr,1));
  const pts=this.torch=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:this.tm,ex:this.ex},vertexShader:`attribute float r;uniform float t,ex;varying float a;void main(){float k=fract(t*(.12+r*.3)+r*17.);a=smoothstep(.06,.0,k)+step(.82,r)*(.25+.25*sin(t*2.+r*60.));a*=.55+ex;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(26.,(70.+130.*a)/-m.z);gl_Position=projectionMatrix*m;}`,fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.86)*a*smoothstep(.5,.0,d),1.);}`}));pts.frustumCulled=false;this.scene.add(pts);
 }
 /* every club's city has its own look: the colours of the hall, and a painted skyline above the stands */
 sky(){const c=this.kc=cv(2048,256),t=this.kt=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=THREE.RepeatWrapping;t.repeat.x=2;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;const m=new THREE.Mesh(new THREE.CylinderGeometry(37,37,14.5,48,1,true),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,toneMapped:false}));m.position.y=11.2;m.renderOrder=-1;this.scene.add(m)}
 setVenue(k,name){k=((k|0)%12+12)%12;name=(name||'').trim();const key=k+name;if(key===this.vk)return;this.vk=key;const V=VEN[k],S=this.scene;S.background.set(V.bg);S.fog.color.set(V.fog);for(const m of[this.crowdM,this.fM.material])m.uniforms.fogC.value.set(V.fog);this.stm[0].color.set(V.s1);this.stm[1].color.set(V.s2);this.plat.material.color.set(V.s1);this.floor.material.color.set(V.bg);this.back.color.set(V.light);this.beamM.color.set(V.light);this.city=name;
  const g=this.kc.getContext('2d'),W=2048,H=256,sk=g.createLinearGradient(0,0,0,H);sk.addColorStop(0,V.bg);sk.addColorStop(.55,V.sky);sk.addColorStop(1,V.glow);g.fillStyle=sk;g.fillRect(0,0,W,H);
  const hill=(y,a,f,c,o=0)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=8){const u=x/W*Math.PI*2;g.lineTo(x,y-Math.abs(Math.sin(u*f+o))*a-Math.sin(u*f*3+o)*a*.16)}g.lineTo(W,H);g.fill()},P=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()},B=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},dome=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,Math.PI,0);g.fill();B(x-1.5,y-r-12,3,14,c)},star=n=>{g.fillStyle='rgba(255,246,234,.75)';for(let i=0;i<n;i++)g.fillRect((i*397)%W,(i*83)%110,2,2)};
  star(70);B(0,H-46,W,46,V.ink);g.save();g.translate(0,-46);V.draw({g,W,H,hill,P,B,dome,c:V.ink,c2:FIG.mix(V.ink,V.sky,.42)});g.restore();
  // lit windows of the town
  g.fillStyle=V.glow;for(let i=0;i<150;i++){const x=(i*211)%W,y=214+(i*37)%38;g.globalAlpha=.35+(i%5)*.12;g.fillRect(x,y,3,3)}g.globalAlpha=1;this.kt.needsUpdate=true;if(this.A)this.led('KHEL KABADDI')}
 /* the light picture for slow phones: fewer people, no flags, torches or beams */
 lite(v){this.crowdMesh.geometry.instanceCount=v?Math.floor(this.crowdN*.45):this.crowdN;this.fM.visible=!v;this.torch.visible=!v;this.beams.forEach(b=>b.visible=!v)}
 /* big team flags waved in the stands */
 flags(){
  const n=this.fN=this.hi?52:30,W=1.5,H=.95,P=new THREE.PlaneGeometry(W,H,this.hi?12:7,3).toNonIndexed(),B=new THREE.CylinderGeometry(.016,.02,2.3,5,1,true).toNonIndexed();P.translate(W/2,1.74,0);B.translate(0,1.12,0);
  const a=P.attributes.position.count,b=B.attributes.position.count,pos=new Float32Array((a+b)*3),uv=new Float32Array((a+b)*2),c=new Float32Array(a+b);pos.set(P.attributes.position.array);pos.set(B.attributes.position.array,a*3);uv.set(P.attributes.uv.array);c.fill(1,0,a);
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('cl',new THREE.BufferAttribute(c,1));
  const io=new Float32Array(n*4),ir=new Float32Array(n*3),S=this.spots.filter(s=>s[1]>.6&&s[1]<(this.hi?5.6:4.4));for(let i=0;i<n;i++){const s=S[Math.floor((i+Math.random())/n*S.length)];io.set([s[0],s[1]+.12,s[2],s[3]],i*4);ir.set([Math.random(),.62+Math.random()*.55,Math.random()],i*3)}
  this.fO=io;this.fA=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);this.fB=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);g.setAttribute('iO',new THREE.InstancedBufferAttribute(io,4));g.setAttribute('iR',new THREE.InstancedBufferAttribute(ir,3));g.setAttribute('iA',this.fA);g.setAttribute('iB',this.fB);g.instanceCount=n;
  const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:this.tm,ex:this.ex,fogC:{value:new THREE.Color('#2a0c1d')}},vertexShader:`attribute vec4 iO;attribute vec3 iR,iA,iB;attribute float cl;uniform float t,ex;varying vec2 vU;varying vec3 vA,vB;varying float vC,vF,vL;
   /* the pole swings at its own steady beat; the cloth keeps its length and streams out behind the pole,
      each part following a moment later than the part before it, sagging when the pole slows to turn */
   void main(){vU=uv;vA=iA;vB=iB;vC=cl;float w=1.7+iR.z*1.2,ph=iR.x*37.,A=.24+.3*ex;float a=A*sin(w*t+ph)+.05*sin(w*.41*t+ph*2.);
    float c=cos(a),s=sin(a),h=position.y;vec3 p=vec3(position.x*(1.-cl)*c-h*s,h*c+position.x*(1.-cl)*s,position.z*(1.-cl)+h*.07*cos(w*t+ph));vL=1.;
    if(cl>.5){float ds=uv.x*1.5/7.;for(int i=0;i<7;i++){float q=(float(i)+.5)/7.*uv.x,T=t-q*.42,v=cos(w*T+ph),S=v/sqrt(v*v+.09);
      float y=1.5708*(1.-S)+(.16+.34*q)*sin(8.5*q-t*6.4+ph)*(.45+.55*abs(v)),d=.1+.62*(1.-smoothstep(0.,.75,abs(v)))+.22*q;p+=ds*vec3(cos(y)*cos(d),-sin(d),sin(y)*cos(d));vL=.62+.46*abs(dot(vec2(-sin(y),cos(y)),vec2(.42,.907)));}}
    p*=iR.y;float c2=cos(iO.w),s2=sin(iO.w);vec3 P=vec3(p.x*c2+p.z*s2,p.y,-p.x*s2+p.z*c2)+iO.xyz;vec4 mv=viewMatrix*vec4(P,1.);vF=smoothstep(14.,58.,-mv.z);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying vec2 vU;varying vec3 vA,vB;varying float vC,vF,vL;uniform vec3 fogC;void main(){vec3 c=vec3(.5,.4,.35);if(vC>.5){c=vU.y>.68||vU.y<.32?vA:vB;float d=length((vU-vec2(.5))*vec2(1.58,1.));c=mix(c,vec3(.95,.9,.82),smoothstep(.2,.185,d));c=mix(c,vA*.8,smoothstep(.125,.11,d));}
    gl_FragColor=vec4(mix(c*vL,fogC,vF*.7),1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
   }`});const M=this.fM=new THREE.Mesh(g,m);M.frustumCulled=false;this.scene.add(M)}
 /* tall banners over the end stands: one pair for each team */
 banners(){this.bn=[0,1].map(q=>{const c=cv(192,512),t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const m=new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,toneMapped:false});m.color.setScalar(.62);const L=[];for(const x of[-11.6,11.6])for(const z of[-1,1]){const g=new THREE.PlaneGeometry(1.9,5,1,8),p=new THREE.Mesh(g,m);p.position.set(x+(q?-1:1)*Math.sign(x)*-1.15*(q?-1:1),7.6,z*15.2);p.position.x=x+(q?1.15:-1.15);p.rotation.y=z>0?Math.PI:0;this.scene.add(p);L.push(p)}return{c,t,L}})}
 hang(A,B){[A,B].forEach((T,q)=>{const b=this.bn[q],g=b.c.getContext('2d'),w=192,h=512;g.fillStyle=T.a;g.fillRect(0,0,w,h);g.fillStyle=T.b;g.fillRect(0,0,w,26);g.beginPath();g.moveTo(0,h);g.lineTo(0,h-96);g.lineTo(w/2,h-30);g.lineTo(w,h-96);g.lineTo(w,h);g.fill();
   g.save();g.translate(w/2+4,h*.6);g.rotate(-Math.PI/2);g.textAlign='center';g.textBaseline='middle';g.fillStyle=FIG.lum(T.a)>.45?'#1a0a12':'#fff6ea';g.font=F(118);g.fillText(T.tag,0,8,220);g.restore();b.t.needsUpdate=true;
   const im=new Image();im.onload=()=>{if((q?this.B:this.A)===T){g.drawImage(im,42,44,108,122);b.t.needsUpdate=true}};im.src='data:image/svg+xml,'+encodeURIComponent(crest(T).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="216" height="244" '))})}
 /* spark fountains at the mat's edge */
 sparks(){const E=4,k=this.hi?130:70,n=E*k,b=new Float32Array(n),r=new Float32Array(n*4);for(let i=0;i<n;i++){b[i]=i%E;for(let j=0;j<4;j++)r[i*4+j]=Math.random()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('b',new THREE.BufferAttribute(b,1));g.setAttribute('r',new THREE.BufferAttribute(r,4));
  this.spU={t:this.tm,pw:{value:0},E:{value:[0,1,2,3].map(()=>new THREE.Vector3(0,-9,0))}};const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:this.spU,vertexShader:`attribute float b;attribute vec4 r;uniform float t,pw;uniform vec3 E[4];varying float a;void main(){vec3 e=b<.5?E[0]:b<1.5?E[1]:b<2.5?E[2]:E[3];float g=fract(t*(1.1+r.x*.5)+r.y);float an=r.z*6.283,q=r.w*.62;vec3 v=vec3(cos(an)*q,4.6+r.x*2.6,sin(an)*q)*(.45+.55*pw);vec3 P=e+v*g+vec3(0.,-4.6*g*g,0.);a=(1.-g)*step(.02,pw)*min(1.,pw*2.)*step(r.y,pw+.15);vec4 m=viewMatrix*vec4(P,1.);gl_PointSize=(70.+80.*r.x)/-m.z;gl_Position=projectionMatrix*m;}`,fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(1.,.62,.22),vec3(1.,.95,.8),a)*a*smoothstep(.5,.0,d)*1.9,1.);}`});
  this.sp=new THREE.Points(g,m);this.sp.frustumCulled=false;this.sp.visible=false;this.scene.add(this.sp);this.spT=0}
 jets(sec,at){(at||[[-6.9,-7.9],[6.9,-7.9],[-6.9,7.9],[6.9,7.9]]).concat([[0,0,1],[0,0,1],[0,0,1],[0,0,1]]).slice(0,4).forEach((p,i)=>this.spU.E.value[i].set(p[0],p[2]?-30:0,p[1]));this.spT=sec;this.sp.visible=true}
 /* the trophy, shown when a cup or a season is won */
 cup(){const P=[[0,0],[.1,0],[.105,.025],[.06,.04],[.028,.07],[.022,.12],[.034,.15],[.06,.165],[.105,.21],[.125,.28],[.135,.36],[.142,.375],[.13,.38],[.118,.3],[.09,.23],[0,.19]].map(p=>new THREE.Vector2(...p)),m=new THREE.MeshStandardMaterial({color:'#ffbe2e',metalness:.55,roughness:.26,envMapIntensity:.9,emissive:'#7a4a00',emissiveIntensity:.55,side:THREE.DoubleSide});const g=this.trophy=new THREE.Group();g.add(new THREE.Mesh(new THREE.LatheGeometry(P,28),m));for(const s of[-1,1]){const h=new THREE.Mesh(new THREE.TorusGeometry(.066,.0115,8,18,Math.PI*1.25),m);h.position.set(s*.135,.285,0);h.rotation.z=s>0?-Math.PI*.62:Math.PI*.38;g.add(h)}const b=new THREE.Mesh(new THREE.CylinderGeometry(.105,.115,.06,24),new THREE.MeshStandardMaterial({color:'#24101a',roughness:.4}));b.position.y=-.03;g.add(b);g.scale.setScalar(1.25);g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.visible=false;this.scene.add(g)}
 fans(A,B){const c=new THREE.Color(),pal=['#e8dccb','#b9372a','#2b6f8f','#d99a2b','#7a2f63','#3c6b45','#c8c2be','#26222c'];
  this.spots.forEach((s,i)=>{const r=Math.random(),home=s[2]>0?.62:.34;c.set(r<home?(Math.random()<.75?A.a:A.b):r<.86?(Math.random()<.75?B.a:B.b):pal[Math.floor(Math.random()*pal.length)]);const k=.5+Math.random()*.4;this.ic[i*3]=c.r*k+.01;this.ic[i*3+1]=c.g*k+.01;this.ic[i*3+2]=c.b*k+.01});this.icA.needsUpdate=true;
  this.A=A;this.B=B;this.hang(A,B);const a1=new THREE.Color(A.a),a2=new THREE.Color(A.b),b1=new THREE.Color(B.a),b2=new THREE.Color(B.b);for(let i=0;i<this.fN;i++){const h=Math.random()<(this.fO[i*4+2]>0?.68:.36),x=h?a1:b1,y=h?a2:b2;this.fA.setXYZ(i,x.r+.01,x.g+.01,x.b+.01);this.fB.setXYZ(i,y.r+.01,y.g+.01,y.b+.01)}this.fA.needsUpdate=this.fB.needsUpdate=true;this.led('KHEL KABADDI');}
 leds(){
  const c=this.lc=cv(2048,64),t=this.lt=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;
  const m=new THREE.MeshBasicMaterial({map:t,toneMapped:false});m.color.setScalar(.92);const dk=new THREE.MeshStandardMaterial({color:'#14060f'});
  for(const[x,z,l,r]of[[0,-9.7,17,0],[0,9.9,17,Math.PI],[-8.7,0,18.5,Math.PI/2],[8.7,0,18.5,-Math.PI/2]]){const g=new THREE.PlaneGeometry(l,.72),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*l/22);const p=new THREE.Mesh(g,m);p.position.set(x,-.08,z);p.rotation.y=r;this.scene.add(p);const b=new THREE.Mesh(new THREE.BoxGeometry(l+.1,.8,.12),dk);b.position.set(x-Math.sin(r)*.08,-.09,z-Math.cos(r)*.08);b.rotation.y=r;this.scene.add(b)}
 }
 led(txt,col){const g=this.lc.getContext('2d'),A=this.A,B=this.B;g.fillStyle=col||'#b3261c';g.fillRect(0,0,2048,64);if(!col){g.fillStyle=A.a;g.fillRect(0,0,512,64);g.fillStyle=B.a;g.fillRect(1024,0,512,64)}g.textBaseline='middle';g.textAlign='center';g.font=F(56);
  const ink=c=>FIG.lum(c)>.45?'#1a0a12':'#fff';if(col){g.fillStyle=ink(col);for(let i=0;i<4;i++)g.fillText(txt,256+i*512,36)}else{[[A.name.toUpperCase(),A.a],[txt,'#b3261c'],[B.name.toUpperCase(),B.a],[this.city?'WELCOME TO '+this.city.toUpperCase():'ONE BREATH. SEVEN RIVALS.','#b3261c']].forEach(([s,c],i)=>{g.fillStyle=ink(c);g.fillText(s,256+i*512,36,480)})}this.lt.needsUpdate=true}
 /* two giant screens. The canvas shows the score; the video plane in front of it shows live pictures and replays */
 screen(){
  const c=this.sc=cv(1024,496),t=this.st=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;
  const m=new THREE.MeshBasicMaterial({map:t,toneMapped:false,fog:false});m.color.setScalar(.9);const fr=new THREE.MeshStandardMaterial({color:'#1a0912',roughness:.5});
  const w=this.hi?1024:640,rt=this.rt=new THREE.WebGLRenderTarget(w,Math.round(w/2.48),{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false});
  this.vm=new THREE.MeshBasicMaterial({map:rt.texture,fog:false});this.vp=[];this.vid='';
  for(const s of[-1,1]){const g=new THREE.Group();g.position.set(0,8.05,s*17.3);g.rotation.order='YXZ';g.rotation.y=s>0?Math.PI:0;g.rotation.x=.1;const p=new THREE.Mesh(new THREE.PlaneGeometry(13.6,6.59),m);g.add(p);const v=new THREE.Mesh(new THREE.PlaneGeometry(13.6,5.48),this.vm);v.position.set(0,.555,.04);v.visible=false;g.add(v);this.vp.push(v);const b=new THREE.Mesh(new THREE.BoxGeometry(14.1,7.1,.3),fr);b.position.z=-.2;g.add(b);this.scene.add(g)}
 }
 show(A,B,s,sub){this.sh=[A,B,s,sub];const g=this.sc.getContext('2d'),ink=c=>FIG.lum(c)>.45?'#1a0a12':'#fff',v=this.vid;g.fillStyle='#1d0913';g.fillRect(0,0,1024,496);g.textBaseline='middle';
  if(v){// a score strip under the pictures
   const y=412,h=84;g.fillStyle=A.a;g.fillRect(0,y,330,h);g.fillStyle=B.a;g.fillRect(694,y,330,h);g.fillStyle=v==='LIVE'?'#0f8b8d':'#b3261c';g.fillRect(338,y,348,h);g.textAlign='center';g.fillStyle='#fff6ea';g.font=F(66);g.fillText(v,512,y+47,330);
   g.font=F(76);g.fillStyle=ink(A.a);g.fillText(A.tag,96,y+48,170);g.fillText(s[0],262,y+48,120);g.fillStyle=ink(B.a);g.fillText(s[1],762,y+48,120);g.fillText(B.tag,928,y+48,170)}
  else{g.fillStyle=A.a;g.fillRect(0,0,506,366);g.fillStyle=B.a;g.fillRect(518,0,506,366);g.textAlign='center';g.font=F(310);g.fillStyle=ink(A.a);g.fillText(s[0],253,222,470);g.fillStyle=ink(B.a);g.fillText(s[1],771,222,470);g.font=F(70,600);g.fillStyle=ink(A.a);g.fillText(A.tag,86,48);g.fillStyle=ink(B.a);g.fillText(B.tag,938,48);g.font=F(108);g.fillStyle='#fff6ea';g.fillText(sub,512,438,980)}this.st.needsUpdate=true}
 /* '' for the score, or a label such as LIVE or REPLAY for pictures */
 video(v){if(v===this.vid)return;this.vid=v;this.vp.forEach(p=>p.visible=!!v);if(this.sh)this.show(...this.sh)}
 /* draw one frame of pictures, as seen by camera c, onto both screens */
 shoot(ren,c){const v=this.vp.map(p=>p.visible);this.vp.forEach(p=>p.visible=false);const o=ren.getRenderTarget();ren.setRenderTarget(this.rt);ren.render(this.scene,c);ren.setRenderTarget(o);this.vp.forEach((p,i)=>p.visible=v[i])}
 lights(){
  const S=this.scene;S.add(this.hemi=new THREE.HemisphereLight('#ffeee4','#1f8a8c',.44));
  const k=this.key=new THREE.DirectionalLight('#fff1de',1.68);k.position.set(4.5,13,6.5);k.target.position.set(0,0,0);k.castShadow=true;k.shadow.mapSize.set(this.hi?2048:1024,this.hi?2048:1024);const c=k.shadow.camera;c.left=-7.6;c.right=7.6;c.top=8.6;c.bottom=-8.6;c.near=4;c.far=26;k.shadow.bias=-.0005;k.shadow.normalBias=.018;k.shadow.radius=2.4;S.add(k);S.add(k.target);
  const b=this.back=new THREE.DirectionalLight('#ffa684',.95);b.position.set(-6,7,-9);S.add(b);
  // truss, lamps, beams
  const tr=new THREE.MeshStandardMaterial({color:'#5b3a4d',metalness:.6,roughness:.4});const bar=(x,y,z,l,r)=>{for(const o of[-.22,.22]){const m=new THREE.Mesh(new THREE.BoxGeometry(l,.07,.07),tr);m.position.set(x,y+o,z);m.rotation.y=r;S.add(m)}};
  bar(0,10.4,-8,19,0);bar(0,10.4,8,19,0);bar(-9.4,10.4,0,16,Math.PI/2);bar(9.4,10.4,0,16,Math.PI/2);
  const gl=cv(128,128),g=gl.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.16,'rgba(255,240,220,.8)');gr.addColorStop(.45,'rgba(255,190,150,.16)');gr.addColorStop(1,'rgba(255,150,120,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);const gt=new THREE.CanvasTexture(gl);
  const bc=cv(8,128),bg=bc.getContext('2d'),bl=bg.createLinearGradient(0,0,0,128);bl.addColorStop(0,'#5a4a42');bl.addColorStop(.5,'#1c1512');bl.addColorStop(1,'#000');bg.fillStyle=bl;bg.fillRect(0,0,8,128);const bt=new THREE.CanvasTexture(bc);
  const bm=this.beamM=new THREE.MeshBasicMaterial({map:bt,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,opacity:.13}),sm=new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false});this.beams=[];
  const cone=new THREE.CylinderGeometry(.14,2,12,16,1,true);cone.translate(0,-6,0);
  for(let i=0;i<20;i++){const e=i%4,u=(Math.floor(i/4)-2)*3.6,p=e===0?[u,10.3,-8]:e===1?[u,10.3,8]:e===2?[-9.4,10.3,u*.9]:[9.4,10.3,u*.9];const s=new THREE.Sprite(sm);s.position.set(...p);s.scale.setScalar(2.3);S.add(s);
   if(i%2===0||this.hi){const q=new THREE.Mesh(cone,bm);q.position.set(...p);q.rotation.order='YXZ';S.add(q);q.userData={y:Math.atan2(-p[0],-p[2]),p:Math.random()*6,s:.3+Math.random()*.3};this.beams.push(q)}}
 }
 /* fireworks: rockets climb from behind the boards and burst over the stands. Nothing falls on the mat */
 rockets(){const S=this.fS=this.hi?9:7,K=this.hi?170:90,T=3,n=S*K*T,d=new Float32Array(n*3),q=new Float32Array(n*3);let o=0;
  for(let s=0;s<S;s++)for(let k=0;k<K;k++){const u=Math.random()*2-1,a=Math.random()*6.283,r=Math.sqrt(1-u*u),v=5.2+Math.random()*1.3,h=Math.random();for(let j=0;j<T;j++){d.set([r*Math.cos(a)*v,u*v,r*Math.sin(a)*v],o*3);q.set([s,h,j],o*3);o++}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(d,3));g.setAttribute('q',new THREE.BufferAttribute(q,3));
  this.fU={t:this.tm,E:{value:[...Array(S)].map(()=>new THREE.Vector4(0,-30,0,-99))},C:{value:[...Array(S)].map(()=>new THREE.Vector4(1,1,1,1))}};
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:this.fU,vertexShader:`attribute vec3 q;uniform float t;uniform vec4 E[${S}],C[${S}];varying float a;varying vec3 c;
   void main(){int i=int(q.x+.5);vec4 e=E[i],k=C[i];float g=t-e.w;vec3 P=vec3(0.,-30.,0.);a=0.;c=k.rgb;float z=1.;
    if(g>0.&&g<.8){float u=g-q.y*.34;if(u>0.&&q.z<.5&&q.y<.6){float h=1.-u/.8;P=vec3(e.x+sin(q.y*90.)*.05*q.y,mix(.2,e.y,1.-h*h),e.z);a=(1.-q.y*1.6)*.9;c=vec3(1.,.72,.38);}}
    else if(g>=.8){float b=g-.8-q.z*.055;if(b>0.&&b<2.2){P=e.xyz+position*k.w*(1.-exp(-b*2.1))*.476+vec3(0.,-.5*b*b,0.);float f=1.-b/2.2;a=f*f*(1.-q.z*.3)*(b>.95?.35+.65*step(.45,fract(q.y*37.+t*8.)):1.);c=mix(vec3(1.),k.rgb,smoothstep(0.,.3,b));z=1.25-q.z*.25;}}
    vec4 m=viewMatrix*vec4(P,1.);gl_PointSize=a>0.?(75.+85.*a)*z/-m.z:0.;gl_Position=projectionMatrix*m;}`,
   fragmentShader:`varying float a;varying vec3 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.22,.0,d)*.6)*a*smoothstep(.5,.04,d)*2.1,1.);}`});
  this.fw=new THREE.Points(g,m);this.fw.frustumCulled=false;this.fw.visible=false;this.scene.add(this.fw);this.fq=[];this.fi=0;this.fp=[...Array(S)].fill(1);this.fl=0}
 /* cols: colours of the bursts. end: which end of the court they rise from (1, -1, or 0 for both). n rockets */
 fire(cols,end=0,n=12,gap=.3){const T=this.tm.value;if(this.calm){n=Math.ceil(n/3);gap*=2}this.fq=[];for(let i=0;i<n;i++)this.fq.push({at:T+i*gap+Math.random()*gap*.5,c:cols[i%cols.length],x:(((i*5)%7-3)*2.2+(Math.random()-.5)*1.4)*(this.nar?.5:1),y:4.9+Math.random()*3.1,z:(end||(i%2?1:-1))*(8.6+Math.random()*3)});this.fw.visible=true}
 fireStep(rt){if(!this.fw.visible)return;const T=this.tm.value,E=this.fU.E.value;let live=this.fq.length>0;
  while(this.fq.length&&this.fq[0].at<=T){const f=this.fq.shift(),i=this.fi=(this.fi+1)%this.fS,c=new THREE.Color(f.c),h={};c.getHSL(h);c.setHSL(h.h,Math.min(1,h.s*1.15),Math.max(.52,h.l));E[i].set(f.x,f.y,f.z,T);this.fU.C.value[i].set(c.r,c.g,c.b,.8+Math.random()*.45);this.fp[i]=0;this.onRocket&&this.onRocket(0)}
  for(let i=0;i<this.fS;i++){const g=T-E[i].w;if(g<3.2)live=true;if(!this.fp[i]&&g>.8){this.fp[i]=1;this.fl=1;this.onRocket&&this.onRocket(1)}}
  this.fl*=Math.exp(-rt*7);this.hemi.intensity=.42+(this.calm?0:this.fl*.38);if(!live){this.fw.visible=false;this.hemi.intensity=.42}}
 wave(){this.wv=-Math.PI}
 update(dt,rt){
  this.t+=dt;this.tm.value+=rt;this.lt.offset.x+=rt*.018;
  if(this.wv!=null){this.wv+=rt*2.2;this.crowdM.uniforms.wave.value=this.wv;if(this.wv>Math.PI*1.6){this.wv=null;this.crowdM.uniforms.wave.value=-9}}
  for(const b of this.beams){const u=b.userData;b.rotation.y=u.y+Math.sin(this.t*u.s+u.p)*.7;b.rotation.x=-(.45+Math.sin(this.t*u.s*1.3+u.p)*.22)}
  if(this.sp.visible){this.spT-=rt;const u=this.spU.pw;u.value+=((this.spT>0?1:0)-u.value)*(1-Math.exp(-rt*(this.spT>0?7:3)));if(this.spT<-2)this.sp.visible=false}
  this.fireStep(rt);
 }
}
window.Arena=Arena;
})();
