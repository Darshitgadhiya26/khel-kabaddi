/* Twelve invented clubs of twelve players: the first seven start, five wait on the bench. And everything needed to rename them.
   Ratings: skl = raiding skill, dfn = defending skill, spd = speed, agi = agility, pow = strength.
   They come from the club and the player's role, and only rise by playing (see career.js). */
(function(){
const T=[
 ['Girnar Lions','GIR','Junagadh','#ff6a13','#3a0d2e',[.86,.74,.8],['Solanki','Vaghela','Jadeja','Gohil','Makwana','Rathod','Chudasama','Chavda','Barad','Dodiya','Solgama','Vadher']],
 ['Thar Scorpions','THR','Jaisalmer','#e8b923','#1c1a17',[.8,.8,.76],['Bhati','Shekhawat','Meena','Gurjar','Panwar','Choudhary','Khichi','Rathi','Godara','Bishnoi','Saini','Jakhar']],
 ['Konkan Sharks','KON','Ratnagiri','#0aa5b5','#062f4f',[.84,.7,.88],['Sawant','Jadhav','Kadam','Parab','Naik','Mhatre','Gawas','Shinde','More','Tandel','Koli','Chavan']],
 ['Kaveri Tuskers','KAV','Tiruchirappalli','#8d1f3d','#f2e3c6',[.72,.92,.68],['Selvam','Murugan','Prabhu','Arumugam','Kannan','Velu','Raja','Pandian','Subbu','Elango','Mani','Bala']],
 ['Himalaya Leopards','HIM','Kullu','#eef3f7','#c4122f',[.78,.76,.9],['Thakur','Negi','Rana','Katoch','Bisht','Chauhan','Verma','Rawat','Pathania','Guleria','Kaundal','Chandel']],
 ['Malwa Rhinos','MAL','Patiala','#2f6b3a','#f4d35e',[.74,.95,.66],['Gill','Sandhu','Brar','Dhillon','Sidhu','Mann','Grewal','Dhaliwal','Cheema','Bajwa','Toor','Virk']],
 ['Deccan Falcons','DEC','Bijapur','#6a2bc2','#ffd9f0',[.9,.68,.86],['Patil','Gowda','Kulkarni','Hegde','Shetty','Naidu','Reddy','Biradar','Hiremath','Angadi','Kamble','Pujari']],
 ['Yamuna Cobras','YAM','Panipat','#111318','#38e07b',[.88,.86,.78],['Hooda','Malik','Dahiya','Narwal','Kadian','Sangwan','Phogat','Deswal','Ahlawat','Kundu','Lather','Tomar']],
 ['Satpura Wolves','SAT','Betul','#5b6b7a','#f7f2ea',[.8,.82,.8],['Uikey','Pawar','Dhurve','Verma','Yadav','Kushwaha','Lodhi','Kumre','Dhakad','Rajput','Bisen','Patle']],
 ['Sabarmati Kites','SAB','Ahmedabad','#ff3d7f','#1f2a6b',[.88,.66,.92],['Patel','Desai','Parmar','Thakor','Barot','Chauhan','Raval','Rabari','Gohel','Modi','Thakkar','Prajapati']],
 ['Brahmaputra Storm','BRA','Guwahati','#1748c9','#ffe14d',[.76,.84,.84],['Bora','Das','Kalita','Gogoi','Saikia','Deka','Baruah','Nath','Medhi','Rabha','Pegu','Konwar']],
 ['Malabar Anchors','MLB','Kozhikode','#0d6e5b','#ffb14a',[.78,.88,.72],['Nair','Menon','Pillai','Kurup','Varma','Nambiar','Panicker','Thampi','Nambisan','Kaimal','Unni','Shenoy']]
];
/* each team's star: [shirt position in the squad, star move, what it is called] */
const STARS=[[0,'leap','Lion leap'],[0,'sting','Scorpion kick'],[1,'net','Shark net'],[0,'drive','Tusker charge'],[0,'pounce','Leopard pounce'],[1,'wall','Rhino wall'],[0,'blur','Falcon swoop'],[1,'snap','Cobra strike'],[1,'net','Wolf pack'],[0,'leap','Kite glide'],[3,'blur','Storm step'],[1,'wall','Anchor lock']];
const COACH=['Vala','Rathore','Salunkhe','Palanisamy','Dogra','Sodhi','Nimbalkar','Rathee','Markam','Zala','Hazarika','Warrier'];
const ROLES=['raider','corner','cover','raider','cover','corner','allround','raider','cover','corner','allround','raider'],NUMS=[7,4,11,10,5,3,8,9,6,2,1,12],MARKS=['GIR','THR','KON','KAV','HIM','MAL','DEC','YAM','SAT','SAB','BRA','MLB'];
const PATS=['','stripes','hoops','halves','sash','chevron'];const hex=(c,d)=>/^#[0-9a-f]{6}$/i.test(c||'')?c.toLowerCase():d,txt=(s,n,d)=>{s=String(s??'').replace(/[|\n\r]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);return s||d},num=(v,a,b,d)=>{v=parseFloat(v);return isFinite(v)?Math.max(a,Math.min(b,v)):d};
const plain=k=>{const[name,tag,city,a,b,r,s]=T[k];return{name,tag,city,a,b,em:tag,coach:COACH[k],raid:r[0],def:r[1],pace:r[2],squad:s.map((n,i)=>({name:n,num:NUMS[i]+(k*i)%3*11,role:ROLES[i]}))}};
/* a man's own look: [hair, beard, skin, height, headband]. Anything else means the look he was born with */
const LKN=[7,5,8,5,6],look=l=>Array.isArray(l)&&l.length===5&&l.every((v,i)=>Number.isInteger(v)&&v>=-1&&v<LKN[i])&&l.some(v=>v>=0)?[...l]:null;
/* clean anything typed, pasted or loaded, filling gaps from the original team */
function tidy(t,k){const d=plain(k);t=t||{};const used=new Set();return{name:txt(t.name,22,d.name),tag:txt(t.tag,4,t.name&&t.name!==d.name&&txt(t.name,22,d.name).replace(/[^A-Za-z]/g,'').slice(0,3)||d.tag).toUpperCase(),city:txt(t.city,20,t.name?'':d.city),a:hex(t.a,d.a),b:hex(t.b,d.b),pat:PATS.includes(t.pat)?t.pat:'',em:MARKS.includes(t.em)||t.em==='ABC'||window.LOGO&&LOGO.ok(t.em)?t.em:(t.name&&t.name!==d.name?'ABC':d.em),coach:txt(t.coach,18,d.coach),raid:d.raid,def:d.def,pace:d.pace,
 squad:d.squad.map((p,i)=>{const q=(t.squad||[])[i]||{};let n=Math.round(num(q.num,0,99,p.num));while(used.has(n))n=(n+1)%100;used.add(n);const lk=look(q.lk);return{name:txt(q.name,18,p.name),num:n,role:ROLES.includes(q.role)?q.role:p.role,...(lk?{lk}:{})}})}}
/* ratings follow the team's strengths and each player's role */
function build(t,k){const df=.82+(t.def-.82)*.62,v=i=>((k*7+i*13)%10)/10-.45,w=i=>((k*3+i*7+4)%10)/10-.45,ag=(i,x)=>q(t.pace*.6+.36-t.def*.18+x+w(i)*.2),q=x=>Math.max(.2,Math.min(1,x));
 const Z=STARS[k],lo=i=>i>6?.055:0;return{...t,id:k,star:{i:Z[0],k:Z[1],n:Z[2]},squad:t.squad.map((p,i)=>{const r=p.role,rd=r==='raider',ar=r==='allround',st=i===Z[0],rs=KE.STAR[Z[1]].raid;if(st)return{i,name:p.name,num:p.num,role:r,lk:p.lk||null,star:Z[1],sn:Z[2],skl:q(t.raid+(rs?.14:-.1)),dfn:q(df+(rs?-.1:.16)),pow:q(df+(rs?0:.14)),spd:q(t.pace+.1),agi:ag(i,rs?.16:.06)};return{i,name:p.name,num:p.num,role:r,lk:p.lk||null,dfn:q(df+(rd?-.2:ar?-.02:.06)-v(i)*.12-lo(i)),skl:q(t.raid+(rd?.08:ar?-.02:-.25)+v(i)*.12-lo(i)),pow:q(df+(rd?-.12:.05)+v(i)*.15-lo(i)),spd:q(t.pace+(rd?.06:-.05)-v(i)*.14),agi:ag(i,rd?.1:ar?.04:r==='corner'?0:-.07)}})}}
/* free agents: stars anyone can sign with coins. Ratings as shown in the game: skill raiding, skill defending, speed, agility, strength */
const X=v=>(v-30)/58;window.MARKET=[
 ['Veeru Toofan',21,'raider','pounce','Storm pounce',86,66,86,84,70,900],
 ['Kalu Bhima',44,'cover','wall','Bhima wall',60,88,70,68,90,1000],
 ['Bijli Rana',77,'raider','blur','Lightning step',87,64,95,88,64,1200],
 ['Shera Pahad',50,'corner','snap','Tiger snap',66,91,82,84,80,1300],
 ['Arjun Baaz',18,'raider','leap','Hawk leap',91,68,86,92,72,1600],
 ['Dev Trishul',33,'cover','net','Trident net',64,92,80,78,88,1700],
 ['Sikandar',90,'allround','drive','Conqueror run',88,82,78,74,92,2000],
 ['Raka Bichhu',13,'raider','sting','Venom kick',94,70,86,86,76,2200],
 ['Suraj Vayu',55,'raider','blur','Wind step',94,70,97,93,74,2600],
 ['Jagga Loha',66,'corner','wall','Iron gate',70,96,80,80,94,2800],
 ['Balwan',99,'allround','drive','Elephant run',92,88,80,78,97,3400],
 ['Maharaja',1,'raider','leap','Royal leap',97,78,94,95,88,4200]
].map(([name,num,role,star,sn,a,b,c,d,e,cost],id)=>({id,name,num,role,star,sn,skl:X(a),dfn:X(b),spd:X(c),agi:X(d),pow:X(e),cost}));
window.TEAMS=[];
const D=window.TeamBook={LKN,PATS,MARKS,ROLES,plain,raw:[],
 load(){let s=null;try{s=JSON.parse(SAVE.get('teams'))}catch(e){}D.raw=T.map((_,k)=>tidy(s&&s[k],k));D.apply()},
 apply(){TEAMS.length=0;D.raw.forEach((t,k)=>TEAMS.push(build(t,k)))},
 save(){D.apply();return SAVE.set('teams',JSON.stringify(D.raw))},
 set(k,t){D.raw[k]=tidy(t,k);return D.save()},
 reset(k){if(k==null)D.raw=T.map((_,i)=>plain(i));else D.raw[k]=plain(k);return D.save()},
 /* squad text:  # Team | TAG | City | #colour | #colour   then one line per player:  Name, number, role */
 text(){return D.raw.map(t=>`# ${t.name} | ${t.tag} | ${t.city} | ${t.a} | ${t.b} | ${t.em} | ${t.coach} | ${t.pat||'plain'}\n`+t.squad.map(p=>`${p.name}, ${p.num}, ${p.role}`).join('\n')).join('\n\n')+'\n'},
 parse(s){const out=[];let c=null;for(let l of String(s).slice(0,60000).split(/\r?\n/)){l=l.trim();if(!l||l.startsWith('//'))continue;
   if(/^#(?![0-9a-f]{6}\b)/i.test(l)||/^team\s*:/i.test(l)){const f=l.replace(/^#+\s*|^team\s*:\s*/i,'').split('|').map(x=>x.trim());c={name:f[0],tag:f[1],city:f[2],a:f[3],b:f[4],em:/^x\d-/i.test(f[5]||'')?f[5].replace(/^x/,'X'):(f[5]||'').toUpperCase(),pat:f[7],coach:f[6],squad:[]};out.push(c);continue}
   if(!c)continue;const f=l.split(/\s*[,;\t]\s*/),p={name:f[0]};for(const x of f.slice(1)){if(/^\d{1,2}$/.test(x))p.num=+x;else{const r=x.toLowerCase().replace(/[^a-z]/g,'');p.role=/raid/.test(r)?'raider':/corner/.test(r)?'corner':/cover|defen/.test(r)?'cover':/all/.test(r)?'allround':p.role}}if(c.squad.length<12)c.squad.push(p)}
  return out.filter(t=>t.name).slice(0,T.length)},
 bring(s){const L=D.parse(s);L.forEach((t,k)=>{t.squad.forEach((p,i)=>{if(!p.role)p.role=ROLES[i];p.lk=D.raw[k].squad[i].lk});D.raw[k]=tidy(t,k)});if(L.length)D.save();return L.length}
};
D.load();
})();
