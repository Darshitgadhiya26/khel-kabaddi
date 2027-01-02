/* CrazyGames SDK v3 bridge. The game never talks to the SDK directly, and plays normally without it:
   ads off, an ad blocker, no connection to the SDK, or running on another site. */
(function(){
const sdk=()=>window.CrazyGames&&window.CrazyGames.SDK,safe=f=>{try{return f()}catch(e){return undefined}};
const CG=window.CG={env:'none',device:null,locale:'en',muted:false,onMute:null,adOpen:false,
 ok:()=>CG.env==='crazygames'||CG.env==='local',
 async init(){
  const s=sdk();if(!s)return;
  try{await Promise.race([s.init(),new Promise((_,no)=>setTimeout(()=>no(new Error('SDK took too long')),9000))]);CG.env=s.environment}catch(e){CG.env='none'}
  if(!CG.ok())return;
  safe(()=>s.game.loadingStart());
  const i=safe(()=>s.user.systemInfo);if(i){CG.device=i.device&&i.device.type||null;CG.locale=i.locale||'en'}
  const st=x=>{CG.muted=!!(x&&x.muteAudio);CG.onMute&&CG.onMute(CG.muted)};st(safe(()=>s.game.settings));safe(()=>s.game.addSettingsChangeListener(st))},
 /* a challenge travels inside CrazyGames' own invite link */
 invite(){return CG.ok()?safe(()=>sdk().game.getInviteParam('c'))||null:null},
 link(c){return CG.ok()?safe(()=>sdk().game.inviteLink({c}))||null:null},
 loaded(){if(CG.ok())safe(()=>sdk().game.loadingStop())},
 play(on){if(CG.ok())safe(()=>on?sdk().game.gameplayStart():sdk().game.gameplayStop())},
 happy(){if(CG.ok())safe(()=>sdk().game.happytime())},
 /* a video ad at a natural break. Always resolves, so the game can never get stuck behind an ad */
 ad(started){return new Promise(done=>{
  if(!CG.ok())return done(false);let over=false,shown=false;const shut=()=>{const l=over&&CG.adOpen;CG.adOpen=false;if(l)CG.late&&CG.late(false)},end=v=>{if(!over){over=true;CG.adOpen=false;done(v)}};
  setTimeout(()=>{if(!shown)end(false)},10000); // no answer from the ad server
  try{sdk().ad.requestAd('midgame',{adStarted(){shown=true;CG.adOpen=true;started&&started();if(over)CG.late&&CG.late(true)},adFinished(){shut();end(true)},adError(){shut();end(false)}})}catch(e){end(false)}})}
};
/* progress: saved to the player's CrazyGames account when there is one, otherwise in this browser */
window.SAVE={
 get(k){k='dum.'+k;if(CG.ok()){try{const v=sdk().data.getItem(k);if(v!=null)return v}catch(e){}}try{return localStorage.getItem(k)}catch(e){return null}},
 set(k,v){k='dum.'+k;if(CG.ok()){try{sdk().data.setItem(k,v);return true}catch(e){}}const put=()=>{localStorage.setItem(k,v);if(SAVE.full&&k==='dum.career'){SAVE.full=false}return true};
  try{return put()}catch(e){}
  // no room left: the safety copy goes first, the progress itself matters more
  if(k!=='dum.career.bak')try{localStorage.removeItem('dum.career.bak');return put()}catch(e){if(!SAVE.full){SAVE.full=true;try{SAVE.onFull&&SAVE.onFull()}catch(x){}}}
  return false}};
})();
