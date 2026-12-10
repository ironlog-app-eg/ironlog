'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
/* ---------- state ---------- */
const KEY='gymapp.v1';
let S;
function defState(){return{v:2,set:{lang:'ar',theme:'auto',unit:'kg',rest:90,keepOn:true,sound:true,vib:true,lastBackup:0},programs:[],workouts:[],bw:[],meas:[],favs:[],custom:[],active:null,prof:null,food:{custom:[],log:{}}}}
function load(){try{S=JSON.parse(localStorage.getItem(KEY))||defState()}catch(e){S=defState()}
  const d=defState();S.set=Object.assign(d.set,S.set);for(const k in d)if(S[k]===undefined)S[k]=d[k]
  if(!S.food||typeof S.food!=='object')S.food={custom:[],log:{}};if(!Array.isArray(S.food.custom))S.food.custom=[];if(!S.food.log||typeof S.food.log!=='object')S.food.log={}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast(_('Storage full','المساحة ممتلئة'))}}
load();
(function migrate(){if(S.v>=2)return;S.programs.forEach(p=>{if(p.days&&p.days.length&&!p.cycle)p.cycle={on:3,off:1,start:dayStartMs()}});S.v=2;save()})();
const AR=()=>S.set.lang==='ar';
const _=(en,ar)=>AR()?ar:en;
/* ---------- native bridge ---------- */
const N=window.AndroidApp||null;
function vib(ms){if(!S.set.vib)return;try{N?N.vibrate(String(ms)):navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
function beep(){if(!S.set.sound)return;try{N&&N.beep()}catch(e){}}
/* ---------- icons ---------- */
const P={dumb:'M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11',list:'M8 6h12M8 12h12M8 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01',folder:'M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z',chart:'M3 3v18h18M7 15l4-4 3 3 5-6',gear:'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',plus:'M12 5v14M5 12h14',chev:'M9 6l6 6-6 6',back:'M15 6l-6 6 6 6',down:'M6 9l6 6 6-6',search:'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',check:'M5 12.5l4.5 4.5L19 7.5',x:'M6 6l12 12M18 6L6 18',timer:'M12 8v5l3 2M12 4a8 8 0 100 16 8 8 0 000-16zM9 2h6',trash:'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',drag:'M8 7h8M8 12h8M8 17h8',note:'M5 4h14v16H5zM8 9h8M8 13h8M8 17h4',dots:'M5 12h.01M12 12h.01M19 12h.01',dl:'M12 3v12M7 11l5 5 5-5M4 21h16',ul:'M12 15V3M7 7l5-5 5 5M4 21h16',trophy:'M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3',up:'M12 19V5M6 11l6-6 6 6',filter:'M4 6h16M7 12h10M10 18h4',body:'M12 3a2 2 0 100 4 2 2 0 000-4zM6 9h12M12 9v6M9 21l3-6 3 6',scale:'M5 4h14l2 16H3zM9 9a3 3 0 006 0',ruler:'M3 17L17 3l4 4L7 21zM8 12l2 2M11 9l2 2M14 6l2 2',flame:'M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z',repeat:'M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3',play:'M7 4l13 8-13 8z',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',copy:'M8 8h12v12H8zM4 4h12v3M4 4v12h3',edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',pause:'M8 5v14M16 5v14'};
function ic(n,sz,fill){return `<svg viewBox="0 0 24 24" ${sz?`style="width:${sz}px;height:${sz}px"`:''} fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${P[n]}"/>${n==='gear'?'':''}</svg>`}
/* ---------- exercises ---------- */
const GROUPS=[
 {k:'chest',keys:['chest'],en:'Chest',ar:'الصدر'},
 {k:'back',keys:['lats','midback','lowerback'],en:'Back',ar:'الضهر'},
 {k:'shoulders',keys:['shoulders','reardelts'],en:'Shoulders',ar:'الكتف'},
 {k:'traps',keys:['traps'],en:'Traps',ar:'الترابس'},
 {k:'biceps',keys:['biceps'],en:'Biceps',ar:'الباي'},
 {k:'triceps',keys:['triceps'],en:'Triceps',ar:'التراي'},
 {k:'forearms',keys:['forearms'],en:'Forearms',ar:'الساعد'},
 {k:'abs',keys:['abs','obliques'],en:'Abs',ar:'البطن'},
 {k:'quads',keys:['quads'],en:'Quads',ar:'الفخذ الأمامي'},
 {k:'hamstrings',keys:['hamstrings'],en:'Hamstrings',ar:'الفخذ الخلفي'},
 {k:'glutes',keys:['glutes'],en:'Glutes',ar:'الجلوتس'},
 {k:'calves',keys:['calves'],en:'Calves',ar:'السمانة'},
 {k:'hips',keys:['adductors','abductors'],en:'Hips & Inner thigh',ar:'الحوض والفخذ الداخلي'},
 {k:'cardio',keys:['cardio'],en:'Cardio',ar:'كارديو'},
 {k:'fullbody',keys:['fullbody'],en:'Full Body',ar:'الجسم كله'}];
const MN={chest:['Chest','الصدر'],lats:['Lats','اللاتس'],midback:['Mid back','منتصف الضهر'],lowerback:['Lower back','أسفل الضهر'],shoulders:['Shoulders','الكتف'],reardelts:['Rear delts','الكتف الخلفي'],traps:['Traps','الترابس'],biceps:['Biceps','الباي'],triceps:['Triceps','التراي'],forearms:['Forearms','الساعد'],abs:['Abs','البطن'],obliques:['Obliques','جوانب البطن'],quads:['Quads','الفخذ الأمامي'],hamstrings:['Hamstrings','الفخذ الخلفي'],glutes:['Glutes','الجلوتس'],calves:['Calves','السمانة'],adductors:['Inner thigh','الفخذ الداخلي'],abductors:['Outer hip','الحوض الخارجي'],cardio:['Cardio','كارديو'],fullbody:['Full body','الجسم كله']};
const mname=k=>(MN[k]||[k,k])[AR()?1:0];
const EQ={barbell:['Barbell','بار'],dumbbell:['Dumbbell','دامبل'],machine:['Machine','ماكينة'],cable:['Cable','كابل'],bodyweight:['Bodyweight','وزن الجسم'],kettlebell:['Kettlebell','كيتل بيل'],band:['Band','أستك'],smith:['Smith','سميث'],other:['Other','أخرى']};
const eqname=k=>(EQ[k]||[k,k])[AR()?1:0];
const LV={B:['Beginner','مبتدئ'],I:['Intermediate','متوسط'],A:['Advanced','متقدم']};
let EX=[];
(function(){RAW.split('\n').filter(l=>l.trim()).forEach((l,i)=>{const f=l.split('|');
  EX.push({id:'e'+(i+1),en:f[0],ar:f[1],p:f[2],s:f[3]?f[3].split(','):[],eq:f[4],lv:f[5],log:f[6],se:(f[7]||'').split(';').filter(Boolean),sa:(f[8]||'').split(';').filter(Boolean)})})})();
function allEx(){return EX.concat(S.custom.map(c=>Object.assign({custom:1},c)))}
const exById=id=>allEx().find(e=>e.id===id);
const exName=e=>e?(AR()?e.ar||e.en:e.en):'?';
const exSub=e=>AR()?e.en:'';
function groupOf(k){return GROUPS.find(g=>g.keys.includes(k))||GROUPS[0]}
/* ---------- units/format ---------- */
const lb=()=>S.set.unit==='lb';
const dW=w=>{if(w===''||w==null||isNaN(w))return '';const v=lb()?w*2.20462:+w;return String(Math.round(v*10)/10)};
const iW=v=>{if(v===''||v==null)return '';const n=parseFloat(String(v).replace(',','.'));if(isNaN(n))return '';return lb()?n/2.20462:n};
const uW=()=>lb()?'lb':_('kg','كجم');
const nf=n=>Math.round(n).toLocaleString('en-US');
function fmtDur(s){s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(x).padStart(2,'0')}`:`${m}:${String(x).padStart(2,'0')}`}
function fmtMinShort(s){const m=Math.round(s/60);if(m<60)return m+' '+_('min','د');const h=Math.floor(m/60),r=m%60;return AR()?h+'س '+String(r).padStart(2,'0')+'د':h+'h '+String(r).padStart(2,'0')+'m'}
function fmtMin(s){const m=Math.round(s/60);return m>=60?`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')} h`:`${m} ${_('min','د')}`}
const fShort=t=>{const d=new Date(t);return d.getDate()+'/'+(d.getMonth()+1)}
const loc=()=>AR()?'ar-EG-u-nu-latn':'en-GB';
const fDate=(t,o)=>new Date(t).toLocaleDateString(loc(),o||{day:'numeric',month:'short'});
const fDateL=t=>new Date(t).toLocaleDateString(loc(),{weekday:'short',day:'numeric',month:'short',year:'numeric'});
const fTime=t=>new Date(t).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'});
const dayKey=t=>{const d=new Date(t);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const e1rm=(w,r)=>r<=0?0:(r===1?w:w*(1+r/30));
/* ---------- history/stats ---------- */
function doneSets(entry){return entry.sets.filter(s=>s.done&&!s.warm)}
function setVol(ex,s){if(ex&&ex.log==='w')return (s.w||0)*(s.r||0);if(ex&&ex.log==='b')return (s.w||0)*(s.r||0);return 0}
function wVol(w){let v=0;w.entries.forEach(en=>{const ex=exById(en.ex);doneSets(en).forEach(s=>v+=setVol(ex,s))});return v}
function wSets(w){let n=0;w.entries.forEach(en=>n+=doneSets(en).length);return n}
function sortedW(){return S.workouts.slice().sort((a,b)=>b.start-a.start)}
function lastEntry(exId,before){for(const w of sortedW()){if(before&&w.start>=before)continue;const en=w.entries.find(e=>e.ex===exId&&doneSets(e).length);if(en)return{w,en}}return null}
function exHistory(exId){const out=[];for(const w of sortedW()){const en=w.entries.find(e=>e.ex===exId&&doneSets(e).length);if(en)out.push({w,en})}return out}
function bests(exId,excludeId){const ex=exById(exId),b={w:0,e:0,v:0,r:0,t:0,d:0,m:0};
  S.workouts.forEach(w=>{if(w.id===excludeId)return;w.entries.forEach(en=>{if(en.ex!==exId)return;doneSets(en).forEach(s=>sb(b,ex,s))})});return b}
function sb(b,ex,s){const w=s.w||0,r=s.r||0;
  if(ex.log==='w'){b.w=Math.max(b.w,w);b.e=Math.max(b.e,e1rm(w,r));b.v=Math.max(b.v,w*r)}
  else if(ex.log==='b'){b.r=Math.max(b.r,r);b.w=Math.max(b.w,w);b.e=Math.max(b.e,e1rm(w,r))}
  else if(ex.log==='t'){b.t=Math.max(b.t,r)}else{b.m=Math.max(b.m,w);b.d=Math.max(b.d,r)}}
function prFlags(exId,entry,idx,wid){const ex=exById(exId),s=entry.sets[idx];if(!ex||!s.done||s.warm)return[];
  const hist=bests(exId,wid);const hasHist=S.workouts.some(w=>w.id!==wid&&w.entries.some(e=>e.ex===exId&&doneSets(e).length));if(!hasHist)return[];
  const b=Object.assign({},hist);entry.sets.forEach((o,i)=>{if(i!==idx&&o.done&&!o.warm)sb(b,ex,o)});
  const f=[],w=s.w||0,r=s.r||0;
  if(ex.log==='w'){if(w>b.w&&r>0)f.push('w');if(e1rm(w,r)>b.e+.01&&!f.length)f.push('e')}
  else if(ex.log==='b'){if(r>b.r)f.push('r')}else if(ex.log==='t'){if(r>b.t)f.push('t')}else{if(r>b.d&&r>0)f.push('d')}
  return f}
function fmtSet(ex,s){if(!ex)return'';const w=dW(s.w),r=s.r;
  if(ex.log==='w')return `${w||0}×${r||0}`;if(ex.log==='b')return (s.w?`+${w}×`:'')+`${r||0}`;if(ex.log==='t')return `${r||0}s`;return `${s.w||0}${_('min','د')} ${r||0}${_('km','كم')}`}
/* ---------- body svg ---------- */
const FR={shoulders:'<ellipse cx="57" cy="84" rx="13" ry="17"/>',traps:'<path d="M92 56L72 68 84 78 99 70z"/>',chest:'<path d="M99 74Q80 66 66 80 64 104 80 112 96 114 99 106z"/>',biceps:'<ellipse cx="46" cy="118" rx="8.5" ry="20" transform="rotate(8 46 118)"/>',forearms:'<ellipse cx="41" cy="166" rx="7.5" ry="21" transform="rotate(4 41 166)"/>',abs:'<rect x="90" y="116" width="9" height="15" rx="3"/><rect x="90" y="133" width="9" height="15" rx="3"/><rect x="90" y="150" width="9" height="15" rx="3"/><rect x="90" y="167" width="9" height="15" rx="3"/>',obliques:'<path d="M78 116L88 118V182L74 176Q73 140 78 116z"/>',abductors:'<ellipse cx="65" cy="198" rx="6" ry="10"/>',quads:'<path d="M72 192Q62 238 68 278H88Q92 238 88 194z"/>',adductors:'<path d="M89 194L99 198Q97 240 92 278H89Q92 238 89 194z"/>',calves:'<path d="M69 288Q66 330 73 372H87Q92 330 88 288z"/>'};
const BK={traps:'<path d="M99 52L78 66 84 88 99 108z"/>',reardelts:'<ellipse cx="57" cy="84" rx="13" ry="17"/>',midback:'<path d="M99 98L86 92 84 118 99 126z"/>',lats:'<path d="M83 112Q68 116 72 142 78 156 99 150V126z"/>',lowerback:'<rect x="86" y="152" width="13" height="36" rx="5"/>',triceps:'<ellipse cx="46" cy="118" rx="8.5" ry="20" transform="rotate(8 46 118)"/>',forearms:'<ellipse cx="41" cy="166" rx="7.5" ry="21" transform="rotate(4 41 166)"/>',glutes:'<ellipse cx="85" cy="206" rx="15" ry="17"/>',abductors:'<ellipse cx="66" cy="196" rx="6" ry="9"/>',hamstrings:'<path d="M70 226Q64 252 70 284H89Q93 252 90 226z"/>',calves:'<path d="M70 292Q64 328 74 368H88Q94 328 90 292z"/>'};
const BASE='<circle cx="100" cy="30" r="17"/><rect x="90" y="44" width="20" height="16" rx="6"/><path d="M64 70Q100 56 136 70L132 192Q100 202 68 192z"/><path d="M62 74Q42 80 40 120L36 172Q36 190 46 190Q54 188 54 172L58 128Q66 104 66 84z"/><path d="M70 188Q60 232 66 282 64 332 72 382H90Q94 332 92 282 100 232 100 192z"/>';
function side(map,cls,off){let h='';for(const k in map){h+=`<g class="m ${cls(k)}">${map[k]}</g>`}
  return `<g transform="translate(${off} 0)"><g class="o">${BASE}</g>${h}<g transform="translate(200 0) scale(-1 1)"><g class="o">${BASE}</g>${h}</g></g>`}
function clsFn(ex){return k=>{if(ex.p==='fullbody'||ex.p==='cardio')return 's';if(k===ex.p||(ex.p==='shoulders'&&0))return 'p';if(ex.s.includes(k))return 's';return ''}}
function bodySVG(ex,small){const c=clsFn(ex);
  if(small){let f=0,b=0;for(const k in FR)if(c(k))f++;for(const k in BK)if(c(k))b++;
    const back=(BK[ex.p]&&!FR[ex.p])||b>f;const map=back?BK:FR;
    const vb=({quads:'48 172 104 222',hamstrings:'48 172 104 222',calves:'48 200 104 190',glutes:'48 150 104 200',adductors:'48 172 104 222',abductors:'48 150 104 200',biceps:'20 62 100 140',triceps:'20 62 100 140',forearms:'20 100 100 120',chest:'44 40 112 120',shoulders:'30 40 100 100',reardelts:'30 40 100 100',traps:'44 30 112 110',lats:'44 60 112 130',midback:'44 60 112 130',lowerback:'44 90 112 120',abs:'48 90 104 130',obliques:'48 90 104 130'})[ex.p]||'30 10 140 380';return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${side(map,c,0)}</svg>`}
  return `<svg class="body-svg" viewBox="0 8 400 384"><g class="o"></g>${side(FR,c,0).replace('translate(0 0)','translate(0 0)')}${side(BK,c,200)}</svg>`}
/* ---------- toast & sheets ---------- */
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2200)}
function sheetBox(html){const el=document.createElement('div');el.className='layer';el.style.cssText='background:none;animation:none';el.innerHTML=`<div class="scrim" data-a="sheetclose"></div><div class="sheetc"><div class="grab"></div>${html}</div>`;$('#layers').appendChild(el);return el}
function closeSheet(){const l=[...document.querySelectorAll('#layers>.layer')].pop();if(l&&l.querySelector('.sheetc'))l.remove()}
let ACTCB=[];
function cbReg(f){ACTCB.push(f);return ACTCB.length-1}
function actionSheet(title,items){ACTCB=ACTCB.slice(-60);
  const h=`${title?`<h4>${esc(title)}</h4>`:''}<div class="grp">${items.map(it=>`<button class="row" data-a="cb" data-i="${cbReg(it.cb)}" style="justify-content:center;${it.danger?'color:var(--red)':'color:var(--ac)'}">${esc(it.label)}</button>`).join('')}</div><div class="grp" style="margin-top:10px"><button class="row" data-a="sheetclose" style="justify-content:center;font-weight:600;color:var(--ac)">${_('Cancel','إلغاء')}</button></div>`;sheetBox(h)}
function confirmSheet(title,msg,ok,cb,danger){ACTCB=ACTCB.slice(-60);sheetBox(`<h4>${esc(title)}</h4>${msg?`<p class="muted" style="text-align:center;margin:-4px 8px 14px">${esc(msg)}</p>`:''}<div class="grp"><button class="row" data-a="cb" data-i="${cbReg(cb)}" style="justify-content:center;font-weight:600;color:${danger?'var(--red)':'var(--ac)'}">${esc(ok)}</button></div><div class="grp" style="margin-top:10px"><button class="row" data-a="sheetclose" style="justify-content:center;font-weight:600;color:var(--ac)">${_('Cancel','إلغاء')}</button></div>`)}
function promptSheet(title,val,ph,cb,numeric){ACTCB=ACTCB.slice(-60);const el=sheetBox(`<h4>${esc(title)}</h4><div class="grp"><div class="field"><input id="pi" value="${esc(val||'')}" placeholder="${esc(ph||'')}" ${numeric?'inputmode="decimal"':''} style="text-align:start"></div></div><button class="btn" style="margin-top:12px" data-a="promptok" data-i="${cbReg(cb)}">${_('Save','حفظ')}</button>`);setTimeout(()=>{const i=el.querySelector('#pi');if(i){i.focus();i.select()}},320)}
/* ---------- charts ---------- */
const CH={};
function lineChart(id,pts,o){o=o||{};const W=340,H=o.h||170,pl=34,pr=8,pt=12,pb=22;
  if(!pts.length)return `<div class="empty" style="padding:24px">${_('No data yet','لسه مفيش بيانات')}</div>`;
  CH[id]={pts,o};let mn=Math.min(...pts.map(p=>p.y)),mx=Math.max(...pts.map(p=>p.y));if(mn===mx){mn-=1;mx+=1}const pad=(mx-mn)*.15;mn-=pad;mx+=pad;
  const x0=pts[0].x,x1=pts[pts.length-1].x;const X=p=>pts.length===1?(pl+W-pr)/2:pl+(p.x-x0)/(x1-x0||1)*(W-pl-pr);const Y=p=>pt+(1-(p.y-mn)/(mx-mn))*(H-pt-pb);
  let g='';for(let i=0;i<4;i++){const v=mn+(mx-mn)*i/3,y=pt+(1-i/3)*(H-pt-pb);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="var(--sep)" stroke-width=".6"/><text x="${pl-5}" y="${y+3.5}" text-anchor="end" font-size="10" fill="var(--tx2)">${Math.round(v*10)/10}</text>`}
  const d=pts.map((p,i)=>(i?'L':'M')+X(p).toFixed(1)+' '+Y(p).toFixed(1)).join('');
  const area=pts.length>1?`<path d="${d}L${X(pts[pts.length-1]).toFixed(1)} ${H-pb}L${X(pts[0]).toFixed(1)} ${H-pb}Z" fill="url(#gr${id})"/>`:'';
  const dots=pts.map(p=>`<circle cx="${X(p).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="${pts.length>30?0:3}" fill="var(--card)" stroke="var(--ac)" stroke-width="2"/>`).join('');
  const xl=`<text x="${pl}" y="${H-5}" font-size="10" fill="var(--tx2)">${fShort(x0)}</text><text x="${W-pr}" y="${H-5}" font-size="10" text-anchor="end" fill="var(--tx2)">${fShort(x1)}</text>`;
  const last=pts[pts.length-1];
  return `<div style="direction:ltr"><div class="num" id="ro${id}" style="font-size:13px;color:var(--tx2);margin:0 0 4px 4px"><b style="font-size:22px;color:var(--tx)">${last.y}</b> ${o.unit||''} · ${fShort(last.x)}</div><svg viewBox="0 0 ${W} ${H}" data-chart="${id}" style="width:100%;touch-action:none"><defs><linearGradient id="gr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ac)" stop-opacity=".3"/><stop offset="1" stop-color="var(--ac)" stop-opacity="0"/></linearGradient></defs>${g}${area}<path d="${d}" fill="none" stroke="var(--ac)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>${dots}${xl}<line id="mk${id}" y1="${pt}" y2="${H-pb}" stroke="var(--ac)" stroke-width="1" opacity="0"/></svg></div>`}
function chartTouch(e){const sv=e.target.closest('svg[data-chart]');if(!sv)return;const id=sv.dataset.chart,c=CH[id];if(!c)return;const r=sv.getBoundingClientRect(),W=340,pl=34,pr=8;
  const fx=(e.clientX-r.left)/r.width*W;const pts=c.pts;const x0=pts[0].x,x1=pts[pts.length-1].x;let bi=0,bd=1e9;pts.forEach((p,i)=>{const px=pts.length===1?(pl+W-pr)/2:pl+(p.x-x0)/(x1-x0||1)*(W-pl-pr);const d=Math.abs(px-fx);if(d<bd){bd=d;bi=i}});
  const p=pts[bi],px=pts.length===1?(pl+W-pr)/2:pl+(p.x-x0)/(x1-x0||1)*(W-pl-pr);const mk=document.getElementById('mk'+id);mk.setAttribute('x1',px);mk.setAttribute('x2',px);mk.setAttribute('opacity','.6');
  document.getElementById('ro'+id).innerHTML=`<b style="font-size:22px;color:var(--tx)">${p.y}</b> ${c.o.unit||''} · ${fShort(p.x)}`}
document.addEventListener('pointerdown',chartTouch);document.addEventListener('pointermove',e=>{if(e.buttons)chartTouch(e)});
function barChart(vals,labels){const mx=Math.max(1,...vals);return `<div style="display:flex;align-items:flex-end;gap:8px;height:110px;direction:ltr">${vals.map((v,i)=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px"><div style="width:100%;height:${Math.max(3,v/mx*84)}px;background:${v?'var(--ac)':'var(--fill)'};border-radius:5px 5px 2px 2px"></div><span style="font-size:10.5px;color:var(--tx2)">${labels[i]}</span></div>`).join('')}</div>`}

/* ---------- plan: 3+1 cycle, weekly sets, deload ---------- */
const DAYMS=864e5, WEEKMS=7*864e5;
function dayStartMs(t){const d=new Date(t||Date.now());d.setHours(0,0,0,0);return d.getTime()}
function progStart(p){if(p.cycle&&p.cycle.start)return p.cycle.start;let t=0;S.workouts.forEach(w=>{if(w.prog===p.id&&(!t||w.start<t))t=w.start});return t||dayStartMs()}
function cycleOn(p){return !!(p.cycle&&+p.cycle.on>0)}
function progWorkouts(p){return S.workouts.filter(w=>w.prog===p.id&&w.start>=progStart(p))}
function cycleInfo(p){const on=Math.max(1,(p.cycle&&+p.cycle.on)||3),off=Math.max(0,p.cycle?+p.cycle.off:1),len=on+off;
  const ws=progWorkouts(p),n=ws.length,t0=dayStartMs(),trainedToday=ws.some(w=>w.start>=t0),pos=n%len;
  const isRest=k=>(k%len)>=on,dayAt=k=>p.days.length?p.days[(k%len)%p.days.length]:null;
  const base=trainedToday?t0+DAYMS:t0;let k=pos,step=0;
  while(isRest(k)&&step<len*2){k++;step++}
  const nextDay=dayAt(k),nextAt=base+step*DAYMS;
  const restToday=!trainedToday&&isRest(pos),todayDay=(!trainedToday&&!isRest(pos))?dayAt(pos):null;
  return{on,off,len,n,pos,trainedToday,restToday,todayDay,nextDay,nextAt,dayAt,isRest,weeks:Math.floor((Date.now()-progStart(p))/WEEKMS)}}
function relDay(ts){const d=Math.round((dayStartMs(ts)-dayStartMs())/DAYMS);
  return d<=0?_('today','النهاردة'):d===1?_('tomorrow','بكره'):d===2?_('the day after tomorrow','بعد بكره'):fDateL(ts)}
function deloadAnchor(p){return p.deloadAt||progStart(p)}
function deloadDue(p){return Date.now()-deloadAnchor(p)>=42*DAYMS}
function deloadWeeks(p){return Math.floor((Date.now()-deloadAnchor(p))/WEEKMS)}
function weekStartMs(off){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7)-(off||0)*7);return d.getTime()}
function muscleSets(from,to){const m={};S.workouts.filter(w=>w.start>=from&&w.start<to).forEach(w=>w.entries.forEach(en=>{const e=exById(en.ex);if(!e)return;const g=groupOf(e.p).k;if(g==='cardio')return;m[g]=(m[g]||0)+doneSets(en).length}));return m}

/* ---------- calories burned: MET estimate ---------- */
const MET={strength:6,isolation:3.5,bodyweight:5,cardio:7};
const BIGG=['chest','back','quads','hamstrings','glutes','shoulders','fullbody'];
function exKind(e){if(!e)return 'strength';if(e.p==='cardio'||e.log==='c')return 'cardio';if(e.eq==='bodyweight'||e.log==='b')return 'bodyweight';return BIGG.indexOf(groupOf(e.p).k)>=0?'strength':'isolation'}
function bodyKg(){const p=S.prof?+S.prof.w:0;if(p>0)return p;const b=S.bw.slice().sort((a,b)=>b.d-a.d)[0];return b&&+b.v>0?+b.v:0}
function burnKcal(w){const kg=bodyKg();if(!kg)return null;const mins=Math.max(0,(w.end-w.start)/60000);if(mins<1)return null;
  const byK={};let tot=0;
  (w.entries||[]).forEach(en=>{const n=doneSets(en).length;if(!n)return;const k=exKind(exById(en.ex));byK[k]=(byK[k]||0)+n;tot+=n});
  if(!tot)return null;
  let kc=0;for(const k in byK)kc+=MET[k]*kg*(mins/60)*(byK[k]/tot);
  return kc}
const r5=n=>Math.max(5,Math.round(n/5)*5);
function burnRange(list){const ws=(list||[]).filter(w=>w&&(w.entries||[]).some(en=>doneSets(en).length));if(!ws.length)return null;
  const kg=bodyKg();if(!kg)return{noWeight:1};
  let kc=0,n=0;ws.forEach(w=>{const v=burnKcal(w);if(v!=null&&v>0){kc+=v;n++}});if(!n)return null;
  return{lo:r5(kc*.85),hi:r5(kc*1.15),mid:r5(kc),kg:Math.round(kg*10)/10}}
function volFmt(v){const x=dW(v);return x>=10000?Math.round(x/100)/10+'k':nf(x)}
function weeksWord(n){if(AR()){if(n===1)return 'أسبوع';if(n===2)return 'أسبوعين';return n+' أسابيع'}return n===1?'1 week':n+' weeks'}
