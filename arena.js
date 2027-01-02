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
/* the village ground: a court of watered clay with lines of lime powder, on dry earth */
const soil=(g,w,h,S,base)=>{g.fillStyle=base;g.fillRect(0,0,w,h);const n=w*h/(S*S);for(let i=0;i<n*9;i++){const r=(.1+Math.random()*.5)*S,x=Math.random()*w,y=Math.random()*h;g.fillStyle=Math.random()<.5?'rgba(255,214,160,.045)':'rgba(70,30,10,.05)';for(const a of[0,w,-w])for(const b of[0,h,-h])if(x+a>-r&&x+a<w+r&&y+b>-r&&y+b<h+r){g.beginPath();g.ellipse(x+a,y+b,r,r*.6,0,0,7);g.fill()}}
 for(let i=0;i<n*170;i++){g.fillStyle=Math.random()<.5?'rgba(255,226,184,.2)':'rgba(66,28,10,.24)';const q=1+Math.random()*S*.03;g.fillRect(Math.random()*w,Math.random()*h,q,q)}};
function soilTex(){const c=cv(512,512),g=c.getContext('2d');soil(g,512,512,64,'#b5814f');const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
function mudTex(){const S=96,W=16,D=18,c=cv(W*S,D*S),g=c.getContext('2d'),X=x=>(x+W/2)*S,Z=z=>(z+D/2)*S,R=Math.random;soil(g,c.width,c.height,S,'#b5814f');
 // the clay: darker where it was watered, with a soft edge
 const q=cv(c.width/4,c.height/4),h=q.getContext('2d');h.filter='blur(7px)';h.fillStyle='#8f4f2a';h.fillRect(q.width/2-5.75*S/4,q.height/2-7.25*S/4,11.5*S/4,14.5*S/4);g.globalAlpha=.9;g.drawImage(q,0,0,c.width,c.height);g.globalAlpha=1;
 for(let i=0;i<260;i++){const x=(R()-.5)*11,z=(R()-.5)*14,r=(.15+R()*.9)*S;g.fillStyle=R()<.5?'rgba(214,150,96,.07)':'rgba(74,32,14,.08)';g.beginPath();g.ellipse(X(x),Z(z),r,r*(.4+R()*.5),R()*3,0,7);g.fill()}
 for(let i=0;i<9000;i++){g.fillStyle=R()<.5?'rgba(232,178,126,.16)':'rgba(60,24,10,.2)';const a=1+R()*3;g.fillRect(X((R()-.5)*11.4),Z((R()-.5)*14.4),a,a)}
 // foot marks and scrapes
 for(let i=0;i<420;i++){const x=(R()-.5)*10,z=(R()-.5)*13;g.save();g.translate(X(x),Z(z));g.rotate(R()*6.3);g.fillStyle='rgba(58,24,10,.17)';g.beginPath();g.ellipse(0,0,5,11,0,0,7);g.fill();g.fillStyle='rgba(236,186,136,.12)';g.beginPath();g.ellipse(2,2,5,11,0,0,7);g.fill();g.restore()}
 for(let i=0;i<46;i++){const x=(R()-.5)*9.6,z=(R()-.5)*12.4,a=R()*6.3,l=.4+R()*1.3;g.strokeStyle='rgba(228,176,124,.2)';g.lineWidth=5+R()*10;g.lineCap='round';g.beginPath();g.moveTo(X(x),Z(z));g.quadraticCurveTo(X(x+Math.cos(a)*l*.5+.1),Z(z+Math.sin(a)*l*.5),X(x+Math.cos(a)*l),Z(z+Math.sin(a)*l));g.stroke()}
 // lime powder: every line is many small heaps, so the edges are rough and a little is trodden away
 const L=(a,b,x,y,w=.06,al=.9)=>{const d=Math.hypot(x-a,y-b),n=d*S/2.2;for(let i=0;i<=n;i++){const u=i/n,k=R();if(k<.05)continue;const r=w*S*(.36+R()*.3);g.fillStyle=`rgba(250,243,228,${al*(.55+R()*.45)})`;g.beginPath();g.arc(X(a+(x-a)*u)+(R()-.5)*3.4,Z(b+(y-b)*u)+(R()-.5)*3.4,r,0,7);g.fill()}for(let i=0;i<d*26;i++){const u=R(),o=(R()-.5)*w*5;g.fillStyle='rgba(250,243,228,.3)';const h=x===a;g.fillRect(X(a+(x-a)*u+(h?o:0)),Z(b+(y-b)*u+(h?0:o)),2,2)}};
 L(-5,-6.5,5,-6.5);L(-5,6.5,5,6.5);L(-5,-6.5,-5,6.5);L(5,-6.5,5,6.5);L(-4,-6.5,-4,6.5,.05);L(4,-6.5,4,6.5,.05);L(-5,0,5,0,.085);for(const s of[-1,1]){L(-4,s*3.75,4,s*3.75,.05);for(let x=-4;x<3.9;x+=.62)L(x,s*4.75,x+.36,s*4.75,.05)}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
/* many simple shapes in one mesh. add(shape, colour, x, y, z, turn, scale) */
class Kit{constructor(){this.p=[];this.n=[];this.c=[]}
 add(g,col,x=0,y=0,z=0,ry=0,s=1,flat){g=g.index?g.toNonIndexed():g.clone();if(flat)g.computeVertexNormals();const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(ry.isEuler?ry:new THREE.Euler(0,ry,0)),s.isVector3?s:new THREE.Vector3(s,s,s));g.applyMatrix4(m);const k=new THREE.Color(col),a=g.attributes.position.array,b=g.attributes.normal.array;for(let i=0;i<a.length;i+=3){this.p.push(a[i],a[i+1],a[i+2]);this.n.push(b[i],b[i+1],b[i+2]);this.c.push(k.r,k.g,k.b)}return this}
 mesh(m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));return new THREE.Mesh(g,m)}}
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
  // everything that belongs to the hall hangs in one group, so the village ground can take its place
  this.hall=new THREE.Group();scene.add(this.hall);this.hall.add(plat,fl);this.plat=plat;this.floor=fl;this.scene=this.hall;this.stands();this.sky();this.flags();this.banners();this.leds();this.screen();this.scene=scene;this.lights();this.rockets();this.sparks();this.cup();
 }
 setMat(k){if(k===this.mk)return;this.mk=k;if(this.mud)return;const o=this.mat.material.map;this.mat.material.map=matTex(k);o&&o.dispose()}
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
  this.pg=[pos,nor,ap];const mesh=this.crowdMesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;this.scene.add(mesh);
  // phone torches in the crowd
  const pg=new THREE.BufferGeometry(),pp=[],pr=[];spots.forEach(s=>{if(Math.random()<.2){pp.push(s[0],s[1]+.75,s[2]);pr.push(Math.random())}});pg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));pg.setAttribute('r',new THREE.Float32BufferAttribute(pr,1));
  const pts=this.torch=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:this.tm,ex:this.ex},vertexShader:`attribute float r;uniform float t,ex;varying float a;void main(){float k=fract(t*(.12+r*.3)+r*17.);a=smoothstep(.06,.0,k)+step(.82,r)*(.25+.25*sin(t*2.+r*60.));a*=.55+ex;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(26.,(70.+130.*a)/-m.z);gl_Position=projectionMatrix*m;}`,fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.86)*a*smoothstep(.5,.0,d),1.);}`}));pts.frustumCulled=false;this.scene.add(pts);
 }
 /* every club's city has its own look: the colours of the hall, and a painted skyline above the stands */
 sky(){const c=this.kc=cv(2048,256),t=this.kt=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=THREE.RepeatWrapping;t.repeat.x=2;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;const m=new THREE.Mesh(new THREE.CylinderGeometry(37,37,14.5,48,1,true),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,toneMapped:false}));m.position.y=11.2;m.renderOrder=-1;this.scene.add(m)}
 setVenue(k,name){if(k===12){this.vk='mud';this.ground(true);return}this.ground(false);k=((k|0)%12+12)%12;name=(name||'').trim();const key=k+name;if(key===this.vk)return;this.vk=key;const V=VEN[k],S=this.scene;S.background.set(V.bg);S.fog.color.set(V.fog);for(const m of[this.crowdM,this.fM.material])m.uniforms.fogC.value.set(V.fog);this.stm[0].color.set(V.s1);this.stm[1].color.set(V.s2);this.plat.material.color.set(V.s1);this.floor.material.color.set(V.bg);this.back.color.set(V.light);this.beamM.color.set(V.light);this.city=name;
  const g=this.kc.getContext('2d'),W=2048,H=256,sk=g.createLinearGradient(0,0,0,H);sk.addColorStop(0,V.bg);sk.addColorStop(.55,V.sky);sk.addColorStop(1,V.glow);g.fillStyle=sk;g.fillRect(0,0,W,H);
  const hill=(y,a,f,c,o=0)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=8){const u=x/W*Math.PI*2;g.lineTo(x,y-Math.abs(Math.sin(u*f+o))*a-Math.sin(u*f*3+o)*a*.16)}g.lineTo(W,H);g.fill()},P=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()},B=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},dome=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,Math.PI,0);g.fill();B(x-1.5,y-r-12,3,14,c)},star=n=>{g.fillStyle='rgba(255,246,234,.75)';for(let i=0;i<n;i++)g.fillRect((i*397)%W,(i*83)%110,2,2)};
  star(70);B(0,H-46,W,46,V.ink);g.save();g.translate(0,-46);V.draw({g,W,H,hill,P,B,dome,c:V.ink,c2:FIG.mix(V.ink,V.sky,.42)});g.restore();
  // lit windows of the town
  g.fillStyle=V.glow;for(let i=0;i<150;i++){const x=(i*211)%W,y=214+(i*37)%38;g.globalAlpha=.35+(i%5)*.12;g.fillRect(x,y,3,3)}g.globalAlpha=1;this.kt.needsUpdate=true;if(this.A)this.led('KHEL KABADDI')}
 /* the light picture for slow phones: fewer people, no flags, torches or beams */
 lite(v){this.li=v;if(this.vil)this.vc.geometry.instanceCount=v?Math.floor(this.vn*.6):this.vn;this.crowdMesh.geometry.instanceCount=v?Math.floor(this.crowdN*.45):this.crowdN;this.fM.visible=!v;this.torch.visible=!v;this.beams.forEach(b=>b.visible=!v)}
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
  this.A=A;this.B=B;if(this.vil)this.folk();this.hang(A,B);const a1=new THREE.Color(A.a),a2=new THREE.Color(A.b),b1=new THREE.Color(B.a),b2=new THREE.Color(B.b);for(let i=0;i<this.fN;i++){const h=Math.random()<(this.fO[i*4+2]>0?.68:.36),x=h?a1:b1,y=h?a2:b2;this.fA.setXYZ(i,x.r+.01,x.g+.01,x.b+.01);this.fB.setXYZ(i,y.r+.01,y.g+.01,y.b+.01)}this.fA.needsUpdate=this.fB.needsUpdate=true;this.led('KHEL KABADDI');}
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
  const tr=new THREE.MeshStandardMaterial({color:'#5b3a4d',metalness:.6,roughness:.4});const bar=(x,y,z,l,r)=>{for(const o of[-.22,.22]){const m=new THREE.Mesh(new THREE.BoxGeometry(l,.07,.07),tr);m.position.set(x,y+o,z);m.rotation.y=r;this.hall.add(m)}};
  bar(0,10.4,-8,19,0);bar(0,10.4,8,19,0);bar(-9.4,10.4,0,16,Math.PI/2);bar(9.4,10.4,0,16,Math.PI/2);
  const gl=cv(128,128),g=gl.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.16,'rgba(255,240,220,.8)');gr.addColorStop(.45,'rgba(255,190,150,.16)');gr.addColorStop(1,'rgba(255,150,120,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);const gt=new THREE.CanvasTexture(gl);
  const bc=cv(8,128),bg=bc.getContext('2d'),bl=bg.createLinearGradient(0,0,0,128);bl.addColorStop(0,'#5a4a42');bl.addColorStop(.5,'#1c1512');bl.addColorStop(1,'#000');bg.fillStyle=bl;bg.fillRect(0,0,8,128);const bt=new THREE.CanvasTexture(bc);
  const bm=this.beamM=new THREE.MeshBasicMaterial({map:bt,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,opacity:.13}),sm=new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false});this.beams=[];
  const cone=new THREE.CylinderGeometry(.14,2,12,16,1,true);cone.translate(0,-6,0);
  for(let i=0;i<20;i++){const e=i%4,u=(Math.floor(i/4)-2)*3.6,p=e===0?[u,10.3,-8]:e===1?[u,10.3,8]:e===2?[-9.4,10.3,u*.9]:[9.4,10.3,u*.9];const s=new THREE.Sprite(sm);s.position.set(...p);s.scale.setScalar(2.3);this.hall.add(s);
   if(i%2===0||this.hi){const q=new THREE.Mesh(cone,bm);q.position.set(...p);q.rotation.order='YXZ';this.hall.add(q);q.userData={y:Math.atan2(-p[0],-p[2]),p:Math.random()*6,s:.3+Math.random()*.3};this.beams.push(q)}}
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
  this.fl*=Math.exp(-rt*7);const h0=this.mud?.78:.42;this.hemi.intensity=h0+(this.calm?0:this.fl*.38);if(!live){this.fw.visible=false;this.hemi.intensity=h0}}
 /* ---------- the village ground: a clay court under an evening sky, people on the earth around it ---------- */
 ground(on){if(!!this.mud===on)return;this.mud=on;if(on&&!this.vil)this.village();const S=this.scene,o=this.mat.material,t=o.map;this.hall.visible=!on;this.vil&&(this.vil.visible=on);o.map=on?mudTex():matTex(this.mk||0);o.roughness=on?.97:.5;o.envMapIntensity=on?.08:.35;t&&t.dispose();
  const k=this.key,b=this.back,h=this.hemi;if(on){this.keep=[k.position.clone(),k.color.clone(),k.intensity,b.position.clone(),b.color.clone(),b.intensity,h.color.clone(),h.groundColor.clone(),h.intensity];k.position.set(9.4,9.2,5.2);k.color.set('#ffc98c');k.intensity=2.05;b.position.set(-8,6,-7);b.color.set('#8ea2ff');b.intensity=.5;h.color.set('#ffdcc0');h.groundColor.set('#9a6238');h.intensity=.78;S.background.set('#37406e');S.fog.color.set('#c98f63');S.fog.near=34;S.fog.far=120;this.crowdM.uniforms.fogC.value.set('#c08055');this.folk()}
  else{const q=this.keep;k.position.copy(q[0]);k.color.copy(q[1]);k.intensity=q[2];b.position.copy(q[3]);b.color.copy(q[4]);b.intensity=q[5];h.color.copy(q[6]);h.groundColor.copy(q[7]);h.intensity=q[8];S.fog.near=24;S.fog.far=62;this.vk=''}}
 folk(){const A=this.A||{a:'#ff6a13',b:'#3a0d2e'},B=this.B||{a:'#1748c9',b:'#ffe14d'},c=new THREE.Color(),pal=['#efe7d8','#f4efe4','#e2d5bd','#c9b79a','#b9372a','#d99a2b','#3c6b45','#2b6f8f','#8c3f6b','#e07b39'];this.vs.forEach((s,i)=>{const r=Math.random();c.set(r<.2?A.a:r<.36?B.a:pal[Math.floor(Math.random()*pal.length)]);const k=.62+Math.random()*.4;this.va.setXYZ(i,c.r*k+.01,c.g*k+.01,c.b*k+.01);if(this.vl&&i<this.vl.count)this.vl.setColorAt(i,c.setRGB(c.r*k*.8,c.g*k*.8,c.b*k*.8))});this.va.needsUpdate=true;if(this.vl&&this.vl.instanceColor)this.vl.instanceColor.needsUpdate=true}
 village(){const V=this.vil=new THREE.Group(),R=Math.random;this.scene.add(V);const hi=this.hi;
  // dry earth as far as you can see
  const st=soilTex();st.repeat.set(26,26);const gr=new THREE.Mesh(new THREE.PlaneGeometry(130,130),new THREE.MeshStandardMaterial({color:new THREE.Color(.6,.6,.6),map:st,roughness:1,envMapIntensity:.08}));gr.rotation.x=-Math.PI/2;gr.position.y=-.012;V.add(gr);
  // the evening: a low sun behind the trees, thin clouds, fields, huts, a temple and a water tank far away
  {const W=hi?4096:2048,H=512,c=cv(W,H),g=c.getContext('2d'),s=g.createLinearGradient(0,0,0,H),U=W/2048;s.addColorStop(0,'#37406e');s.addColorStop(.34,'#7d5f86');s.addColorStop(.58,'#d8805c');s.addColorStop(.78,'#ffb765');s.addColorStop(.86,'#ffd38a');g.fillStyle=s;g.fillRect(0,0,W,H);const sx=W*.169,sy=H*.79;let q=g.createRadialGradient(sx,sy,0,sx,sy,340*U);q.addColorStop(0,'rgba(255,246,206,1)');q.addColorStop(.09,'rgba(255,232,160,.95)');q.addColorStop(.13,'rgba(255,196,110,.5)');q.addColorStop(1,'rgba(255,150,80,0)');g.fillStyle=q;g.fillRect(0,0,W,H);
   for(let i=0;i<46;i++){const x=R()*W,y=90+R()*210,l=(60+R()*260)*U;g.fillStyle=`rgba(255,${170+R()*50|0},${130+R()*50|0},${.08+R()*.16})`;for(let k=0;k<5;k++){g.beginPath();g.ellipse(x+(k-2)*l*.2,y+(R()-.5)*7,l*.3,3+R()*6,0,0,7);g.fill()}}
   const hl=(y,a,f,c,o)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=6){const u=x/W*Math.PI*2;g.lineTo(x,y-Math.abs(Math.sin(u*f+o))*a-Math.sin(u*f*5+o)*a*.14)}g.lineTo(W,H);g.fill()};hl(424,38,3,'#a8614f',.4);hl(438,20,5,'#8a4c3c',1.7);
   const tr=(x,y,r,c)=>{g.fillStyle=c;g.fillRect(x-2*U,y-r*.5,4*U,r+20);for(let i=0;i<9;i++){g.beginPath();g.arc(x+(R()-.5)*r*1.5,y-r*.7+(R()-.5)*r*.9,r*(.34+R()*.3),0,7);g.fill()}};for(let i=0;i<120;i++)tr(R()*W,452+R()*6,(9+R()*17)*U,R()<.5?'#5a3430':'#6d4036');
   g.fillStyle='#7c5a2c';g.fillRect(0,452,W,60);for(let i=0;i<W;i+=5){g.fillStyle=`rgba(${190+R()*50|0},${140+R()*40|0},60,.5)`;g.fillRect(i,450+R()*6,2,14)}
   const D='#3f2230';for(const x of[.42*W,.9*W]){g.fillStyle=D;for(let i=0;i<8;i++)g.fillRect(x-(26-i*3)*U,440-i*13,(52-i*6)*U,20);g.fillRect(x-1.5*U,318,3*U,30);g.fillStyle='#ff7a2f';g.beginPath();g.moveTo(x+1.5*U,318);g.lineTo(x+22*U,325);g.lineTo(x+1.5*U,333);g.fill()}
   for(const x of[.62*W]){g.fillStyle=D;g.fillRect(x-22*U,372,44*U,24);for(const d of[-17,-4,10])g.fillRect(x+d*U,390,5*U,66)}
   for(let i=0;i<26;i++){const x=R()*W,w=(18+R()*24)*U;g.fillStyle=D;g.fillRect(x,440,w,18);g.beginPath();g.moveTo(x-5*U,441);g.lineTo(x+w/2,425);g.lineTo(x+w+5*U,441);g.fill();g.fillStyle='#ffcf7a';if(R()<.7)g.fillRect(x+w*.4,446,4*U,5)}
   for(let i=0;i<9;i++){const x=(.1+R()*.3)*W,y=120+R()*90;g.strokeStyle='rgba(50,26,40,.8)';g.lineWidth=1.6;g.beginPath();g.moveTo(x-7,y-3);g.quadraticCurveTo(x-3,y-5,x,y);g.quadraticCurveTo(x+3,y-5,x+7,y-3);g.stroke()}
   const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;const m=new THREE.Mesh(new THREE.CylinderGeometry(46,46,27,64,1,true),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,toneMapped:false}));m.position.y=10.3;m.renderOrder=-1;V.add(m)}
  const K=new Kit(),bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cy=(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n),E=(x,y,z)=>new THREE.Euler(x,y,z),sc=(x,y,z)=>new THREE.Vector3(x,y,z),ball=new THREE.IcosahedronGeometry(1,1);
  // banks of earth to sit on, and a low mud wall with more people behind it
  const sides=[[0,-1,12.7,25],[0,1,12.7,25],[-1,0,11.3,21],[1,0,11.3,21]],P=[],top=[];
  sides.forEach(([nx,nz,d0,len])=>{for(let r=0;r<4;r++){const d=d0+r*.86,L=len+r*1.2;if(r)K.add(bx(nx?.86:L+.5,.19*r,nz?.86:L+.5),r%2?'#a06a3f':'#a97347',nx*d,.095*r,nz*d);const sp=hi?.66:.84,n=Math.floor(L/sp);for(let i=0;i<n;i++){const u=(i-n/2+.5)*sp;if(Math.abs(Math.abs(u)-4.2)<.45||R()<.07)continue;P.push([nx?nx*d:u+(R()-.5)*.16,.19*r,nz?nz*d:u+(R()-.5)*.16,Math.atan2(-nx,-nz)+(R()-.5)*.25])}}
   const w=d0+4.15;K.add(bx(nx?.34:len+3,1.06,nz?.34:len+3),'#b07a4c',nx*w,.53,nz*w).add(bx(nx?.46:len+3.1,.1,nz?.46:len+3.1),'#c89664',nx*w,1.09,nz*w);const n=Math.floor((len+1)/.9);for(let i=0;i<n;i++)if(R()<.72)top.push([nx?nx*(w+.42):(i-n/2+.5)*.9,.78,nz?nz*(w+.42):(i-n/2+.5)*.9,Math.atan2(-nx,-nz)])});
  // houses at the corners. Some of the village watches from the roofs
  const house=(x,z,w,d,h,c)=>{K.add(bx(w,h,d),c,x,h/2,z).add(bx(w+.3,.16,d+.3),'#d8b08a',x,h+.02,z).add(bx(w+.1,.42,.14),c,x,h+.25,z+d/2*-Math.sign(z)).add(bx(.9,1.9,.1),'#3a6f78',x-w*.2,.95,z-Math.sign(z)*(d/2+.02)).add(bx(.8,.7,.1),'#ffcf7a',x+w*.24,1.6,z-Math.sign(z)*(d/2+.02));for(let i=0;i<5;i++)top.push([x-w*.36+i*w*.18,h-.02,z-Math.sign(z)*(d*.34),Math.atan2(-x,-z)])};
  house(17.5,-18.5,6.4,4.6,3.3,'#c98d62');house(-18,-19,5.6,4.4,2.9,'#d9a878');house(-17.5,19,6.2,4.6,3.2,'#b97a55');
  const hut=(x,z,s)=>K.add(cy(1.9*s,2*s,1.9*s,14),'#b98256',x,.95*s,z).add(new THREE.ConeGeometry(2.75*s,1.9*s,14),'#8c6a34',x,2.75*s,z).add(new THREE.ConeGeometry(2.2*s,1.5*s,14),'#a07c40',x,3.15*s,z).add(bx(.9*s,1.4*s,.2),'#4a2a1c',x-Math.sign(x)*1.9*s,.7*s,z,Math.PI/2);hut(21.5,7,1);hut(-21,-5,1.1);hut(18.5,19.5,.95);
  // hay, trees, a banyan
  for(const[x,z,s]of[[20.5,-8,1.2],[-20.5,8.5,1.25],[14.2,21.5,1],[-13,-22.5,1.1],[23,0,1]])K.add(new THREE.ConeGeometry(1.25*s,2.3*s,12),'#c99a3d',x,1.35*s,z).add(cy(1.22*s,1.12*s,.5*s,12),'#b58632',x,.25*s,z);
  const tree=(x,z,h,r,c)=>{K.add(cy(.16,.3,h,7),'#5b3a26',x,h/2,z);for(let i=0;i<(hi?8:6);i++){const a=i*2.4,q=i?r*.62:0;K.add(ball,i%2?c:'#4d6b2c',x+Math.cos(a)*q,h+r*.35+(i%3)*r*.32,z+Math.sin(a)*q,i,sc(r*(.62+(i%3)*.1),r*.5,r*(.62+(i%2)*.12)),true)}};
  for(const[x,z,h,r]of[[24,-14,4.2,2.9],[-25,-12,4.6,3.1],[26,13,4.4,3],[-26,3,4,2.7],[8,-26,4.4,2.9],[-4,-28,4.8,3.2],[3,27,4.5,3],[-11,27,4.1,2.8],[27,-3,4.7,3],[-25,16,4.4,3]])tree(x,z,h,r,'#5f7f34');
  {const x=-15.2,z=-14.4;K.add(cy(.7,1.05,4.4,9),'#5b3a26',x-3,2.2,z-3);for(let i=0;i<9;i++)K.add(cy(.05,.07,3.4,5),'#6b4a32',x-3+Math.cos(i*.7)*2.7,2.4,z-3+Math.sin(i*.7)*2.7);for(let i=0;i<13;i++){const a=i*2.4,q=i?1.2+i*.2:0;K.add(ball,i%2?'#55752f':'#476327',x-3+Math.cos(a)*q,5.2+(i%3)*.75,z-3+Math.sin(a)*q,i,sc(2,1.35,2),true)}}
  // a tractor with a trolley full of people
  {const x=15.6,z=14.6,a=-.75,g=new THREE.Group(),T=(s,c,px,py,pz,r=0)=>{const q=new THREE.Vector3(px,py,pz).applyAxisAngle(new THREE.Vector3(0,1,0),a);const e=r.isEuler?E(r.x,r.y+a,r.z):a+r;K.add(s,c,x+q.x,q.y,z+q.z,e)},wh=(px,pz,r,w)=>{const q=cy(r,r,w,18);q.rotateZ(Math.PI/2);T(q,'#1d1a1c',px,r,pz);const u=cy(r*.5,r*.5,w+.04,14);u.rotateZ(Math.PI/2);T(u,'#e8c23a',px,r,pz)};
   T(bx(.72,.72,1.7),'#c8321f',0,1.06,1.05);T(bx(.78,.1,1.75),'#8f1f14',0,1.46,1.05);T(bx(.6,.5,.06),'#2a2226',0,1.02,1.93);T(bx(.9,.5,1),'#3a3236',0,.9,-.3);T(bx(.6,.1,.5),'#1d1a1c',0,1.3,-.55);T(bx(.6,.5,.08),'#1d1a1c',0,1.55,-.82);T(cy(.05,.05,.9,6),'#55494c',.24,1.85,1.3);for(const s of[-1,1]){wh(s*.78,-.45,.82,.34);wh(s*.56,1.55,.42,.2);T(bx(.4,.08,1.1),'#c8321f',s*.78,1.7,-.45)}T(bx(.06,.06,.5),'#2a2226',0,1.75,.15);
   T(bx(2,.14,3.4),'#3b6ea5',0,1.05,-3.6);for(const s of[-1,1]){T(bx(.08,.5,3.4),'#4d86c4',s*1,1.35,-3.6);wh(s*.92,-3.9,.46,.22)}T(bx(2,.5,.08),'#4d86c4',0,1.35,-5.3);T(bx(.1,.1,1.4),'#2a2226',0,.9,-1.5);
   for(let i=0;i<9;i++){const q=new THREE.Vector3((i%3-1)*.6,0,-4.7+(i/3|0)*.95).applyAxisAngle(new THREE.Vector3(0,1,0),a);top.push([x+q.x,1.14,z+q.z,Math.atan2(-x,-z)])}}
  // poles with lamps, loudspeakers, and strings of bulbs and little flags between them
  const PO=[[-10.3,-11.6],[10.3,-11.6],[10.3,11.6],[-10.3,11.6]],bulbs=[],Fg=new Kit(),fc=['#ff6a13','#ffc53d','#0f8b8d','#e2472f','#f4efe4','#2f8f4e'];PO.forEach(([x,z],i)=>{K.add(cy(.07,.1,6.6,7),'#6b4a30',x,3.3,z);for(const s of[-1,1]){K.add(bx(.5,.34,.14),'#2a2226',x+s*.34,6.3,z,Math.atan2(-x,-z));bulbs.push([x+s*.34-Math.sign(x)*.1,6.26,z-Math.sign(z)*.1,2.6])}if(i%2)K.add(new THREE.ConeGeometry(.3,.6,12,1,true),'#8f969c',x,5.5,z,E(Math.PI/2*-Math.sign(z),0,0))});
  const cord=(a,b,y,sag,n,fl)=>{let q=null;for(let i=0;i<=n;i++){const u=i/n,p=[a[0]+(b[0]-a[0])*u,y-sag*4*u*(1-u),a[1]+(b[1]-a[1])*u];if(i&&i<n&&!fl)bulbs.push([...p,1]);if(q){const dx=p[0]-q[0],dy=p[1]-q[1],dz=p[2]-q[2],l=Math.hypot(dx,dy,dz);K.add(bx(.018,.018,l),'#2a1a20',(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,E(-Math.asin(dy/l),Math.atan2(dx,dz),0,'YXZ'));if(fl){const w=new THREE.BufferGeometry();w.setAttribute('position',new THREE.Float32BufferAttribute([...q,...p,(p[0]+q[0])/2,(p[1]+q[1])/2-.46,(p[2]+q[2])/2],3));w.computeVertexNormals();Fg.add(w,fc[i%6])}}q=p}};
  for(let i=0;i<4;i++){const a=PO[i],b=PO[(i+1)%4];cord(a,b,6,.9,hi?24:16);cord(a,b,5.1,.7,hi?34:22,true)}
  // the scoreboard: a painted board on two posts at each end
  for(const s of[-1,1]){const z=s*17.9;K.add(bx(6.5,3.35,.16),'#4a2f1e',0,4.5,z).add(cy(.1,.12,6.2,7),'#6b4a30',-2.9,3.1,z+s*.16).add(cy(.1,.12,6.2,7),'#6b4a30',2.9,3.1,z+s*.16);const m=new THREE.MeshBasicMaterial({map:this.st,toneMapped:false,fog:false});m.color.setScalar(.82);const p=new THREE.Mesh(new THREE.PlaneGeometry(6.1,2.95),m);p.position.set(0,4.5,z-s*.1);p.rotation.y=s>0?Math.PI:0;V.add(p)}
  V.add(K.mesh(new THREE.MeshLambertMaterial({vertexColors:true})));V.add(Fg.mesh(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
  // the bulbs glow
  {const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.055,6,5),new THREE.MeshBasicMaterial({color:'#ffe3a6',toneMapped:false,fog:false}),bulbs.length),o=new THREE.Object3D(),p=[],z=[];bulbs.forEach((b,i)=>{o.position.set(b[0],b[1]-.05,b[2]);o.scale.setScalar(b[3]>1?2.2:1);o.updateMatrix();im.setMatrixAt(i,o.matrix);p.push(b[0],b[1]-.05,b[2]);z.push(b[3])});im.frustumCulled=false;V.add(im);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('z',new THREE.Float32BufferAttribute(z,1));const q=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute float z;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(190.,300.*z/-m.z);gl_Position=projectionMatrix*m;}',fragmentShader:'void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.72,.36)*smoothstep(.5,0.,d)*smoothstep(.5,0.,d)*.42,1.);}'}));q.frustumCulled=false;V.add(q)}
  // the people: first those on the ground with crossed legs, then those behind the wall, on the roofs and on the trolley. Mixed, so the light picture thins them out evenly
  for(let i=P.length-1;i>0;i--){const j=R()*(i+1)|0;[P[i],P[j]]=[P[j],P[i]]}const L=P.concat(top),n=this.vn=L.length;this.vs=L;const g=new THREE.InstancedBufferGeometry(),[a,b,c]=this.pg,io=new Float32Array(n*4),ir=new Float32Array(n*2);L.forEach((s,i)=>{io.set([s[0],s[1]-(i<P.length?.02:0),s[2],s[3]],i*4);ir[i*2]=R();ir[i*2+1]=R()});
  g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('normal',new THREE.BufferAttribute(b,3));g.setAttribute('aP',new THREE.BufferAttribute(c,1));g.setAttribute('iO',new THREE.InstancedBufferAttribute(io,4));this.va=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);g.setAttribute('iC',this.va);g.setAttribute('iR',new THREE.InstancedBufferAttribute(ir,2));g.instanceCount=this.li?Math.floor(n*.6):n;this.vc=new THREE.Mesh(g,this.crowdM);this.vc.frustumCulled=false;V.add(this.vc);
  const lg=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,5),new THREE.MeshLambertMaterial({color:'#ffffff'}),P.length),o=new THREE.Object3D();P.forEach((s,i)=>{o.position.set(s[0]+Math.sin(s[3])*.13,s[1]+.07,s[2]+Math.cos(s[3])*.13);o.rotation.y=s[3];o.scale.set(.27,.085,.2);o.updateMatrix();lg.setMatrixAt(i,o.matrix)});lg.frustumCulled=false;this.vl=lg;V.add(lg)}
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
