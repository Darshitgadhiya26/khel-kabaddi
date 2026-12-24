/* Load order: SDK first (it supplies the device type and the saved progress), then the teams, then the game */
CG.init().then(()=>['teams.js','main.js'].reduce((p,src)=>p.then(()=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.body.append(s)})),Promise.resolve()))
 .catch(()=>{document.getElementById('lt').textContent='The game did not load fully. Please reload the page.'});
