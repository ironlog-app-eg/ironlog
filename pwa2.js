(function(){
// iOS/PWA overrides. Android build does not load this file.
var actx=null;
function unlock(){try{if(!actx){var C=window.AudioContext||window.webkitAudioContext;if(C)actx=new C()}if(actx&&actx.state==='suspended')actx.resume()}catch(e){}}
['touchstart','click'].forEach(function(ev){document.addEventListener(ev,unlock,{passive:true})});
window.beep=function(){if(!S.set.sound)return;try{unlock();if(!actx)return;var t=actx.currentTime;[0,.22,.44].forEach(function(d,i){var o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.value=i==2?1180:880;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.5,t+d+.01);g.gain.exponentialRampToValueAtTime(.001,t+d+.18);o.connect(g);g.connect(actx.destination);o.start(t+d);o.stop(t+d+.2)})}catch(e){}};
var wl=null;
window.keepOn=function(){try{if(!navigator.wakeLock)return;var want=!!(S.active&&S.set.keepOn);if(want&&!wl){navigator.wakeLock.request('screen').then(function(l){wl=l;l.addEventListener('release',function(){wl=null})}).catch(function(){})}else if(!want&&wl){wl.release();wl=null}}catch(e){}};
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')keepOn()});
var oldExport=ACT.export;
ACT.export=function(){var j=JSON.stringify(S),name='gym-backup-'+new Date().toISOString().slice(0,10)+'.json';
 function ok(){S.set.lastBackup=Date.now();save();refresh()}
 try{var f=new File([j],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:name}).then(ok).catch(function(e){if(e&&e.name!=='AbortError')oldExport()});return}}catch(e){}
 oldExport()};
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
if('serviceWorker' in navigator)window.addEventListener('load',function(){navigator.serviceWorker.register('sw2.js').catch(function(){})});
})();
