'use strict';
/* ---------- layers ---------- */
let tab='workout';const tabSeg={progress:'ov',lib:{q:'',g:'all',eq:[],fav:false},nut:{off:0}};
const layers=[];
function navbar(title,o){o=o||{};return `<div class="nbar"><div style="min-width:60px;display:flex">${o.left||''}</div><div class="ttl">${esc(title||'')}</div><div style="min-width:60px;display:flex;justify-content:flex-end;gap:6px">${o.right||''}</div></div>`}
const backBtn=(lbl)=>`<button class="nbtn" data-a="back">${ic('back')}<span>${lbl||''}</span></button>`;
function chipsSave(root){return [...root.querySelectorAll('.chips')].map(c=>c.scrollLeft)}
function chipsRestore(root,sv){root.querySelectorAll('.chips').forEach((c,i)=>{if(sv[i]!=null)c.scrollLeft=sv[i];const on=c.querySelector('.chip.on:not([data-a=libfav])')||c.querySelector('.chip.on');if(on){const a=c.getBoundingClientRect(),b=on.getBoundingClientRect();if(b.left<a.left+8)c.scrollLeft-=(a.left+8-b.left);else if(b.right>a.right-8)c.scrollLeft+=(b.right-a.right+8)}})}
function draw(l){const el=l.el;const p=el.querySelector('.page');const st=p?p.scrollTop:0;const cs=chipsSave(el);el.innerHTML=l.fn();const np=el.querySelector('.page');if(np)np.scrollTop=st;chipsRestore(el,cs)}
function pushLayer(fn,kind){const el=document.createElement('div');el.className='layer'+(kind==='sheet'?' sheet':'');const l={el,fn,kind};layers.push(l);$('#layers').appendChild(el);draw(l);renderMini();return l}
function popLayer(){const l=layers.pop();if(l){l.el.style.transition='transform .25s';l.el.style.transform=kindOut(l);setTimeout(()=>l.el.remove(),230)}renderMini();return !!l}
const kindOut=l=>l.kind==='sheet'?'translateY(100%)':(AR()?'translateX(-100%)':'translateX(100%)');
function refresh(){renderTab();layers.forEach(draw);renderMini()}
function topPage(){const l=layers[layers.length-1];return l?l.el:$('#tabs-root')}
window.__back=function(){const sh=[...document.querySelectorAll('#layers>.layer')].pop();if(sh&&sh.querySelector('.sheetc')){sh.remove();return true}
  if(layers.length){popLayer();return true}return false};
/* ---------- tabs ---------- */
const TABS=[['workout','dumb',['Workout','التمرين']],['lib','list',['Exercises','التمارين']],['prog','folder',['Programs','برامجي']],['nut','flame',['Nutrition','التغذية']],['progress','chart',['Progress','التقدم']]];
function renderTabbar(){$('#tabbar').innerHTML=TABS.map(t=>`<button class="${tab===t[0]?'on':''}" data-a="tab" data-i="${t[0]}">${ic(t[1])}<span>${t[2][AR()?1:0]}</span></button>`).join('')}
const tabScroll={};
function renderTab(){const r=$('#tabs-root');const old=r.firstElementChild;if(old)tabScroll[r.dataset.tab]=old.scrollTop;const cs=r.dataset.tab===tab?chipsSave(r):[];
  const fn={workout:vHome,lib:vLib,prog:vPrograms,nut:vNutrition,progress:vProgress,settings:vSettings}[tab];r.innerHTML=fn();r.dataset.tab=tab;const n=r.firstElementChild;if(n)n.scrollTop=tabScroll[tab]||0;chipsRestore(r,cs);renderTabbar()}
function setTab(t){if(t===tab){const n=$('#tabs-root').firstElementChild;n&&n.scrollTo({top:0,behavior:'smooth'});return}tab=t;layers.length=0;$('#layers').innerHTML='';renderTab();renderMini()}
/* ---------- rows ---------- */
function row(o){const ico=o.icon?`<div class="ic" style="background:${o.color||'var(--ac)'}">${ic(o.icon)}</div>`:(o.html||'');
  return `<button class="row" ${o.a?`data-a="${o.a}"`:''} ${o.i!=null?`data-i="${o.i}"`:''} ${o.j!=null?`data-j="${o.j}"`:''} ${o.k!=null?`data-k="${o.k}"`:''}>${ico}<div class="g"><div class="t" style="${o.tc?'color:'+o.tc:''}">${o.t}</div>${o.st?`<div class="st">${o.st}</div>`:''}</div>${o.val!=null?`<span class="val">${o.val}</span>`:''}${o.chev?`<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="${P.chev}"/></svg>`:''}${o.end||''}</button>`}
const sec=t=>`<div class="sec">${t}</div>`;
/* ---------- HOME (dashboard) ---------- */
function weekStatsAt(off){const from=weekStartMs(off),to=from+WEEKMS;const ws=S.workouts.filter(w=>w.start>=from&&w.start<to);
  return{n:ws.length,vol:ws.reduce((a,w)=>a+wVol(w),0),dur:ws.reduce((a,w)=>a+(w.end-w.start)/1000,0)}}
function weekStats(){return weekStatsAt(0)}
function dlAbs(cur,prev){if(!prev)return cur?`<em class="dl up">${_('new','جديد')}</em>`:`<em class="dl">—</em>`;
  const d=cur-prev;if(!d)return `<em class="dl">—</em>`;return `<em class="dl ${d>0?'up':''}"><bdi dir="ltr">${d>0?'▲ +'+d:'▼ '+d}</bdi></em>`}
function dlPct(cur,prev){if(!prev)return cur?`<em class="dl up">${_('new','جديد')}</em>`:`<em class="dl">—</em>`;
  const d=Math.round((cur-prev)/prev*100);if(!d)return `<em class="dl">—</em>`;return `<em class="dl ${d>0?'up':''}"><bdi dir="ltr">${d>0?'▲ '+d+'%':'▼ '+(-d)+'%'}</bdi></em>`}
function vHome(){const a=S.active;const w1=weekStatsAt(0),w0=weekStatsAt(1);const rec=sortedW().slice(0,3);
  const need=S.workouts.length&&Date.now()-S.set.lastBackup>14*864e5;
  const wl=fDate(weekStartMs(0),{day:'numeric',month:'short'})+' – '+fDate(weekStartMs(0)+WEEKMS-1,{day:'numeric',month:'short'});
  const anyProg=S.programs.some(p=>p.days.length);
  return `<div class="page"><div style="display:flex;align-items:center;justify-content:space-between"><div class="large">${_('Workout','التمرين')}</div><button class="ib" data-a="setpage" style="margin-top:14px">${ic('gear')}</button></div>
  <div class="hero"><h3>${a?_('Workout in progress','في تمرين شغال'):_('Ready to train?','جاهز تتمرن؟')}</h3><p>${a?esc(a.name)+' · '+a.entries.length+' '+_('exercises','تمرين'):_('Start empty or pick a day from your programs.','ابدأ تمرين فاضي أو اختار يوم من برامجك.')}</p><button class="btn" data-a="${a?'openw':'startempty'}">${ic(a?'play':'plus')}${a?_('Resume','كمّل'):_('Start empty workout','ابدأ تمرين')}</button></div>
  ${need?`<button class="card" data-a="setpage" style="width:100%;margin-top:12px;display:flex;gap:10px;align-items:center;text-align:start;background:var(--warn-bg)"><span style="color:var(--ic-warm)">${ic('ul',22)}</span><span style="flex:1;font-size:14px">${_('No backup for 2+ weeks. Tap to back up your data.','مفيش نسخة احتياطية بقالك أسبوعين. دوس وخد نسخة.')}</span></button>`:''}
  ${planCards()}
  ${sec(_('This week','الأسبوع ده')+' · '+wl)}
  <div class="stats"><div class="stat"><b class="num">${w1.n}</b><span>${_('Workouts','تمارين')}</span>${dlAbs(w1.n,w0.n)}</div><div class="stat"><b class="num">${volFmt(w1.vol)}</b><span>${_('Volume','الحجم')} ${uW()}</span>${dlPct(w1.vol,w0.vol)}</div><div class="stat"><b class="num">${fmtMinShort(w1.dur)}</b><span>${_('Time','الوقت')}</span>${dlPct(w1.dur,w0.dur)}</div></div>
  <div class="muted" style="margin:8px 4px 0;font-size:12.5px">${_('Compared with last week','مقارنة بالأسبوع اللي فات')}</div>
  ${homeNutCard()}
  ${anyProg?`<div class="grp" style="margin-top:12px">${row({icon:'folder',color:'var(--ic-cool)',t:_('My programs','برامجي'),st:S.programs.length+' '+_('programs','برنامج')+' · '+S.programs.reduce((p,x)=>p+x.days.length,0)+' '+_('days','يوم'),a:'tab',i:'prog',chev:1})}</div>`:`<div class="grp" style="margin-top:12px">${row({icon:'folder',t:_('Create your first program','اعمل أول برنامج ليك'),st:_('Pick exercises per muscle and save them','اختار تمارين لكل عضلة واحفظهم'),a:'tab',i:'prog',chev:1})}</div>`}
  ${rec.length?sec(_('Recent workouts','آخر التمارين'))+`<div class="grp">${rec.map(w=>row({t:esc(w.name),st:fDate(w.start)+' · '+fmtMin((w.end-w.start)/1000)+' · '+wSets(w)+' '+_('sets','سيت'),a:'wdet',i:w.id,chev:1})).join('')}</div>`:''}
  </div>`}
/* ---------- LIBRARY ---------- */
function filtered(q,g,eq,fav){q=(q||'').trim().toLowerCase();return allEx().filter(e=>{
  if(g&&g!=='all'){if(g==='custom'){if(!e.custom)return false}else{const gr=GROUPS.find(x=>x.k===g);if(!gr.keys.includes(e.p))return false}}
  if(eq&&eq.length&&!eq.includes(e.eq))return false;if(fav&&!S.favs.includes(e.id))return false;
  if(q&&!((e.en+' '+(e.ar||'')).toLowerCase().includes(q)))return false;return true})}
function exRow(e,o){o=o||{};const sel=o.sel;return `<button class="row ex" data-a="${o.a||'exd'}" data-i="${e.id}"><div class="ex-img">${bodySVG(e,1)}</div><div class="g"><div class="t">${esc(exName(e))}</div><div class="st">${AR()?esc(exSub(e))+' · ':''}${mname(e.p)} · ${eqname(e.eq)}</div></div>${o.check?`<div class="chk" style="${sel?'background:var(--ac);color:#fff':''}">${sel?ic('check'):''}</div>`:`${S.favs.includes(e.id)?`<span style="color:var(--ic-warm);width:16px">${ic('star',16,1)}</span>`:''}<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="${P.chev}"/></svg>`}</button>`}
function chipsHtml(cur,a,extra){return `<div class="chips"><button class="chip ${cur==='all'?'on':''}" data-a="${a}" data-i="all">${_('All','الكل')}</button>${(extra||'')}${GROUPS.map(g=>`<button class="chip ${cur===g.k?'on':''}" data-a="${a}" data-i="${g.k}">${g[AR()?'ar':'en']}</button>`).join('')}</div>`}
function libList(st){const l=filtered(st.q,st.g,st.eq,st.fav);return l.length?`<div class="grp">${l.map(e=>exRow(e)).join('')}</div>`:`<div class="empty">${ic('search')}<br>${_('No exercises found','مفيش تمارين')}</div>`}
function vLib(){const st=tabSeg.lib;const n=allEx().length;
  return `<div class="page"><div style="display:flex;align-items:center;justify-content:space-between"><div class="large">${_('Exercises','التمارين')}</div><div style="display:flex;gap:8px"><button class="ib" data-a="eqfilter" style="${st.eq.length?'background:var(--ac);color:#fff':''}">${ic('filter')}</button><button class="ib" data-a="newex">${ic('plus')}</button></div></div>
  <div class="search">${ic('search')}<input id="libq" value="${esc(st.q)}" placeholder="${_('Search '+n+' exercises','دوّر في '+n+' تمرين')}" autocomplete="off"></div>
  ${chipsHtml(st.g,'libg',`<button class="chip ${st.fav?'on':''}" data-a="libfav">★ ${_('Favorites','المفضلة')}</button>${S.custom.length?`<button class="chip ${st.g==='custom'?'on':''}" data-a="libg" data-i="custom">${_('Mine','بتاعتي')}</button>`:''}`)}
  <div id="liblist" style="margin-top:8px">${libList(st)}</div></div>`}
/* ---------- EXERCISE DETAIL ---------- */
function vExercise(id){const e=exById(id);if(!e)return '';const fav=S.favs.includes(id);const hist=exHistory(id);const b=bests(id);
  const steps=(AR()?e.sa:e.se);const steps2=steps.length?steps:(e.se||[]);
  let pr='';if(hist.length){pr=`<div class="stats" style="margin-top:10px">${e.log==='w'?`<div class="stat"><b class="num">${dW(b.w)}</b><span>${_('Max weight','أقصى وزن')} (${uW()})</span></div><div class="stat"><b class="num">${dW(Math.round(b.e*10)/10)}</b><span>${_('Est. 1RM','1RM تقديري')}</span></div><div class="stat"><b class="num">${hist.length}</b><span>${_('Sessions','مرات')}</span></div>`:e.log==='b'?`<div class="stat"><b class="num">${b.r}</b><span>${_('Max reps','أكتر عدّات')}</span></div><div class="stat"><b class="num">${dW(b.w)}</b><span>${_('Max +weight','أقصى وزن إضافي')}</span></div><div class="stat"><b class="num">${hist.length}</b><span>${_('Sessions','مرات')}</span></div>`:e.log==='t'?`<div class="stat"><b class="num">${fmtDur(b.t)}</b><span>${_('Best time','أحسن وقت')}</span></div><div class="stat"><b class="num">${hist.length}</b><span>${_('Sessions','مرات')}</span></div>`:`<div class="stat"><b class="num">${b.d}</b><span>${_('Best distance','أطول مسافة')}</span></div><div class="stat"><b class="num">${hist.length}</b><span>${_('Sessions','مرات')}</span></div>`}</div>`}
  return `<div class="page">${navbar('',{left:backBtn(_('Back','رجوع')),right:`<button class="nbtn" data-a="favtoggle" data-i="${id}" style="color:var(--ic-warm)">${ic('star',24,fav)}</button>`})}
  <div class="large" style="font-size:28px;margin-bottom:2px">${esc(exName(e))}</div><div class="muted" style="margin:0 2px 12px">${esc(exSub(e))}</div>
  <div class="card" style="padding:8px 12px">${bodySVG(e)}<div class="legend"><span><i style="background:var(--p)"></i>${_('Primary','أساسية')}</span><span><i style="background:var(--s)"></i>${_('Secondary','مساعدة')}</span><span style="direction:ltr">${_('Front · Back','أمام · خلف')}</span></div></div>
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 2px"><span class="tag o">${mname(e.p)}</span>${e.s.map(s=>`<span class="tag">${mname(s)}</span>`).join('')}<span class="tag" style="background:var(--fill);color:var(--tx2)">${eqname(e.eq)}</span>${e.lv?`<span class="tag" style="background:var(--fill);color:var(--tx2)">${LV[e.lv][AR()?1:0]}</span>`:''}</div>
  ${steps2.length?sec(_('How to','طريقة الأداء'))+`<div class="grp">${steps2.map((s,i)=>`<div class="row" style="align-items:flex-start"><div class="no" style="width:26px;height:26px;border-radius:50%;background:var(--ac);color:#fff;display:grid;place-items:center;font-size:13px;font-weight:700;flex:none">${i+1}</div><div class="g" style="white-space:normal;line-height:1.45;font-size:16px">${esc(s)}</div></div>`).join('')}</div>`:''}
  ${hist.length?sec(_('Your records','أرقامك'))+pr:''}
  ${hist.length?`<div class="grp" style="margin-top:10px">${row({icon:'chart',color:'var(--ic-cool)',t:_('Progress chart & history','الشارت والسجل'),a:'exprog',i:id,chev:1})}</div>`:`<div class="muted" style="margin:14px 4px">${_('No sets logged for this exercise yet.','لسه مسجلتش أي سيت للتمرين ده.')}</div>`}
  ${e.custom?`<div class="grp" style="margin-top:14px">${row({t:_('Delete exercise','احذف التمرين'),tc:'var(--red)',a:'delcustom',i:id})}</div>`:''}
  <div style="height:70px"></div></div><div class="sticky-b"><button class="btn sec2" data-a="addto" data-i="${id}">${ic('folder')}${_('Add to program','ضيف لبرنامج')}</button>${S.active?`<button class="btn" data-a="addtoactive" data-i="${id}">${ic('plus')}${_('Add to workout','ضيف للتمرين')}</button>`:''}</div>`}
/* ---------- PICKER ---------- */
let PK=null;
function openPicker(title,onDone,pre){PK={q:'',g:'all',sel:pre?pre.slice():[],onDone,title,eq:[]};pushLayer(vPicker,'sheet')}
function pkList(){const l=filtered(PK.q,PK.g,PK.eq,false);return l.length?`<div class="grp">${l.map(e=>exRow(e,{a:'pktoggle',check:1,sel:PK.sel.includes(e.id)})).join('')}</div>`:`<div class="empty">${_('No exercises found','مفيش تمارين')}</div>`}
function vPicker(){return `<div class="page nopad" style="padding:8px 16px 150px">${navbar(PK.title,{left:`<button class="nbtn" data-a="back">${_('Cancel','إلغاء')}</button>`,right:`<button class="nbtn b" data-a="pkdone">${_('Add','إضافة')}${PK.sel.length?' ('+PK.sel.length+')':''}</button>`})}
  <div style="height:8px"></div><div class="search">${ic('search')}<input id="pkq" value="${esc(PK.q)}" placeholder="${_('Search','بحث')}" autocomplete="off"></div>${chipsHtml(PK.g,'pkg')}<div id="pklist" style="margin-top:8px">${pkList()}</div></div>`}
/* ---------- PROGRAMS ---------- */
function vPrograms(){return `<div class="page"><div style="display:flex;align-items:center;justify-content:space-between"><div class="large">${_('My programs','برامجي')}</div><button class="ib" data-a="newprog">${ic('plus')}</button></div>
  ${S.programs.length?S.programs.map(p=>`<div class="grp" style="margin-bottom:12px">${row({icon:'folder',color:'var(--ic-warm)',t:esc(p.name),st:p.days.length+' '+_('days','أيام')+' · '+p.days.reduce((a,d)=>a+d.items.length,0)+' '+_('exercises','تمرين'),a:'prog',i:p.id,chev:1})}</div>`).join(''):`<div class="empty">${ic('folder')}<br><b style="color:var(--tx);font-size:18px">${_('No programs yet','لسه مفيش برامج')}</b><br>${_('Build a program with days like Push / Pull / Legs and pick exercises for each muscle.','اعمل برنامج بأيام زي Push / Pull / Legs واختار تمارين لكل عضلة.')}<br><br><button class="btn" data-a="newprog" style="width:auto;display:inline-flex;padding:12px 24px">${_('New program','برنامج جديد')}</button></div>`}</div>`}
const progById=id=>S.programs.find(p=>p.id===id);
function vProg(pid){const p=progById(pid);if(!p)return `<div class="page">${navbar('',{left:backBtn()})}</div>`;
  return `<div class="page">${navbar('',{left:backBtn(_('Programs','برامجي')),right:`<button class="nbtn" data-a="progmenu" data-i="${pid}">${ic('dots')}</button>`})}<div class="large" style="font-size:28px">${esc(p.name)}</div>
  ${cycleBlock(p)}
  ${p.days.length?`<div class="grp">${p.days.map((d,i)=>row({t:esc(d.name),st:d.items.length?d.items.slice(0,3).map(it=>esc(exName(exById(it.ex)))).join('، ')+(d.items.length>3?'…':''):_('No exercises yet','لسه مفيش تمارين'),a:'day',i:pid,j:d.id,chev:1,val:d.items.length})).join('')}</div>`:''}
  <button class="btn sec2" style="margin-top:14px" data-a="newday" data-i="${pid}">${ic('plus')}${_('Add day','ضيف يوم')}</button></div>`}
function vDay(pid,did){const p=progById(pid);const d=p&&p.days.find(x=>x.id===did);if(!d)return `<div class="page">${navbar('',{left:backBtn()})}</div>`;
  const groups={};d.items.forEach(it=>{const e=exById(it.ex);if(e){const g=groupOf(e.p).k;groups[g]=(groups[g]||0)+1}});
  return `<div class="page">${navbar('',{left:backBtn(esc(p.name)),right:`<button class="nbtn" data-a="daymenu" data-i="${pid}" data-j="${did}">${ic('dots')}</button>`})}<div class="large" style="font-size:28px">${esc(d.name)}</div>
  ${d.items.length?`<div class="muted" style="margin:-6px 2px 10px">${Object.keys(groups).map(g=>GROUPS.find(x=>x.k===g)[AR()?'ar':'en']+' '+groups[g]).join(' · ')}</div>`:''}
  ${d.items.length?`<div class="grp">${d.items.map((it,i)=>{const e=exById(it.ex);return `<div class="row ex"><div class="ex-img" data-a="exd" data-i="${it.ex}">${bodySVG(e,1)}</div><div class="g" data-a="exd" data-i="${it.ex}"><div class="t">${esc(exName(e))}</div><div class="st">${mname(e.p)}</div></div><button class="pill" data-a="itemedit" data-i="${pid}" data-j="${did}" data-k="${i}" style="direction:ltr">${it.sets}×${it.reps}</button><div style="display:flex;flex-direction:column;gap:2px"><button data-a="itemup" data-i="${pid}" data-j="${did}" data-k="${i}" style="color:var(--tx2);opacity:${i?1:.25}">${ic('up',16)}</button><button data-a="itemdn" data-i="${pid}" data-j="${did}" data-k="${i}" style="color:var(--tx2);opacity:${i<d.items.length-1?1:.25};transform:rotate(180deg)">${ic('up',16)}</button></div><button data-a="itemdel" data-i="${pid}" data-j="${did}" data-k="${i}" style="color:var(--red);padding:4px">${ic('x',18)}</button></div>`}).join('')}</div>`:`<div class="empty">${ic('list')}<br>${_('Add exercises by muscle','ضيف تمارين لكل عضلة')}</div>`}
  <button class="btn" style="margin-top:14px" data-a="dayadd" data-i="${pid}" data-j="${did}">${ic('plus')}${_('Add exercises','ضيف تمارين')}</button>
  ${d.items.length?`<button class="btn sec2" style="margin-top:10px" data-a="daystart" data-i="${pid}" data-j="${did}">${ic('play')}${_('Start this workout','ابدأ التمرين ده')}</button>`:''}</div>`}
const TPL=[
 {n:['Push / Pull / Legs','Push / Pull / Legs'],d:[['Push',['Barbell Bench Press','Incline Dumbbell Press','Barbell Overhead Press','Dumbbell Lateral Raise','Triceps Pushdown (Rope)','Overhead Triceps Extension (Dumbbell)']],['Pull',['Pull-Up','Barbell Row','Seated Cable Row','Face Pull','Barbell Curl','Hammer Curl']],['Legs',['Back Squat','Romanian Deadlift','Leg Press','Lying Leg Curl','Standing Calf Raise','Hanging Leg Raise']]]},
 {n:['Upper / Lower','أبر / لوَر'],d:[['Upper',['Barbell Bench Press','Barbell Row','Seated Dumbbell Shoulder Press','Lat Pulldown','Dumbbell Curl','Triceps Pushdown (Rope)']],['Lower',['Back Squat','Romanian Deadlift','Leg Press','Lying Leg Curl','Standing Calf Raise','Plank']]]},
 {n:['Full Body','فول بودي'],d:[['Full Body A',['Back Squat','Barbell Bench Press','Barbell Row','Dumbbell Lateral Raise','Plank']],['Full Body B',['Deadlift','Barbell Overhead Press','Lat Pulldown','Walking Lunge','Dumbbell Curl']]]},
 {n:['Empty program','برنامج فاضي'],d:[]}];
/* ---------- PROGRESS ---------- */
function vProgress(){const sg=tabSeg.progress;
  return `<div class="page"><div style="display:flex;align-items:center;justify-content:space-between"><div class="large">${_('Progress','التقدم')}</div><button class="ib" data-a="setpage" style="margin-top:14px">${ic('gear')}</button></div><div class="seg"><button class="${sg==='ov'?'on':''}" data-a="pseg" data-i="ov">${_('Summary','ملخص')}</button><button class="${sg==='ex'?'on':''}" data-a="pseg" data-i="ex">${_('Exercises','التمارين')}</button><button class="${sg==='body'?'on':''}" data-a="pseg" data-i="body">${_('Body','الجسم')}</button><button class="${sg==='year'?'on':''}" data-a="pseg" data-i="year">${_('Year','سنة')}</button></div><div style="height:6px"></div>
  ${sg==='ov'?vOverview():sg==='ex'?vExList():sg==='year'?vYear():vBody()}</div>`}
function monthCal(){const now=new Date(),y=now.getFullYear(),m=now.getMonth();const first=new Date(y,m,1),dim=new Date(y,m+1,0).getDate();const days=new Set(S.workouts.map(w=>dayKey(w.start)));
  const wd=AR()?['س','ح','ن','ث','ر','خ','ج']:['M','T','W','T','F','S','S'];const off=AR()?(first.getDay()+1)%7:(first.getDay()+6)%7;let h=wd.map(x=>`<div class="hd">${x}</div>`).join('');
  const order=AR()?[...Array(7).keys()]:[...Array(7).keys()];
  for(let i=0;i<off;i++)h+='<div class="em"></div>';for(let d=1;d<=dim;d++){const k=y*10000+(m+1)*100+d;h+=`<div class="${days.has(k)?'on':''} ${d===now.getDate()?'today':''} num">${d}</div>`}
  return `<div class="cal">${h}</div>`}
function vOverview(){const ws=sortedW();const tot=ws.length;const vol=ws.reduce((a,w)=>a+wVol(w),0);
  const weeks=[],labs=[];const now=new Date();const mon=new Date(now);mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
  for(let i=7;i>=0;i--){const s=mon.getTime()-i*7*864e5,e=s+7*864e5;weeks.push(Math.round(S.workouts.filter(w=>w.start>=s&&w.start<e).length));labs.push(fShort(s))}
  const from=Date.now()-30*864e5,mus={};S.workouts.filter(w=>w.start>=from).forEach(w=>w.entries.forEach(en=>{const e=exById(en.ex);if(!e)return;const g=groupOf(e.p).k;mus[g]=(mus[g]||0)+doneSets(en).length}));
  const mk=Object.keys(mus).sort((a,b)=>mus[b]-mus[a]);const mm=Math.max(1,...Object.values(mus));
  const prs=[];ws.slice(0,15).forEach(w=>w.entries.forEach(en=>{en.sets.forEach(s=>{if(s.pr&&s.pr.length&&!prs.find(p=>p.ex===en.ex))prs.push({ex:en.ex,s,w})})}));
  return `<div class="stats" style="margin-top:6px"><div class="stat"><b class="num">${tot}</b><span>${_('Workouts','تمارين')}</span></div><div class="stat"><b class="num">${volFmt(vol)}</b><span>${_('Volume','الحجم')} (${uW()})</span></div><div class="stat"><b class="num">${streak()}</b><span>${_('Week streak','أسابيع متتالية')}</span></div></div>
  ${vWeekSets()}
  ${sec(new Date().toLocaleDateString(loc(),{month:'long',year:'numeric'}))}<div class="card">${monthCal()}</div>
  ${sec(_('Workouts per week','تمارين في الأسبوع'))}<div class="card">${barChart(weeks,labs)}</div>
  ${prs.length?sec(_('Recent records','آخر أرقام قياسية'))+`<div class="grp">${prs.slice(0,5).map(p=>row({icon:'trophy',color:'var(--ic-warm)',t:esc(exName(exById(p.ex))),st:fmtSet(exById(p.ex),p.s)+' · '+fDate(p.w.start),a:'exprog',i:p.ex,chev:1})).join('')}</div>`:''}
  ${tot?`<div class="grp" style="margin-top:18px">${row({icon:'cal',color:'var(--ic-cool)',t:_('Workout history','سجل التمارين'),val:tot,a:'history',chev:1})}</div>`:`<div class="empty">${ic('chart')}<br>${_('Your progress will show here after your first workout.','تقدمك هيظهر هنا بعد أول تمرين.')}</div>`}`}
function streak(){let n=0;const now=new Date();const mon=new Date(now);mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));let s=mon.getTime();
  const has=(a)=>S.workouts.some(w=>w.start>=a&&w.start<a+7*864e5);if(!has(s))s-=7*864e5;while(has(s)){n++;s-=7*864e5}return n}
function vExList(){const ids={};S.workouts.forEach(w=>w.entries.forEach(en=>{if(doneSets(en).length)ids[en.ex]=(ids[en.ex]||0)+1}));const l=Object.keys(ids).map(exById).filter(Boolean).sort((a,b)=>ids[b.id]-ids[a.id]);
  return l.length?`<div class="grp" style="margin-top:8px">${l.map(e=>row({html:`<div class="ex-img">${bodySVG(e,1)}</div>`,t:esc(exName(e)),st:ids[e.id]+' '+_('sessions','مرات'),a:'exprog',i:e.id,chev:1})).join('')}</div>`:`<div class="empty">${ic('chart')}<br>${_('Log a workout to see exercise progress.','سجّل تمرين عشان تشوف تقدم كل تمرين.')}</div>`}
let EXM='e';
function vExProg(id){const e=exById(id),h=exHistory(id).reverse();const m=EXM;
  const pts=h.map(x=>{const ds=doneSets(x.en);let y=0;
    if(e.log==='w'){y=m==='e'?Math.max(...ds.map(s=>e1rm(s.w||0,s.r||0))):m==='w'?Math.max(...ds.map(s=>s.w||0)):ds.reduce((a,s)=>a+(s.w||0)*(s.r||0),0);y=dW(Math.round(y*10)/10)}
    else if(e.log==='b'){y=m==='v'?ds.reduce((a,s)=>a+(s.r||0),0):Math.max(...ds.map(s=>s.r||0))}
    else if(e.log==='t'){y=m==='v'?ds.reduce((a,s)=>a+(s.r||0),0):Math.max(...ds.map(s=>s.r||0))}
    else{y=m==='v'?ds.reduce((a,s)=>a+(s.r||0),0):ds.reduce((a,s)=>a+(s.w||0),0)}
    return{x:x.w.start,y:+y}});
  const tabs=e.log==='w'?[['e',_('Est. 1RM','1RM')],['w',_('Max weight','أقصى وزن')],['v',_('Volume','الحجم')]]:e.log==='b'?[['r',_('Max reps','عدّات')],['v',_('Total reps','إجمالي')]]:e.log==='t'?[['r',_('Best','أحسن')],['v',_('Total','إجمالي')]]:[['m',_('Minutes','دقايق')],['v',_('Distance','مسافة')]];
  const mm=tabs.find(t=>t[0]===m)?m:tabs[0][0];
  const unit=e.log==='w'?(mm==='v'?uW():uW()):e.log==='t'?'s':e.log==='b'?_('reps','عدّة'):'';
  return `<div class="page">${navbar('',{left:backBtn()})}<div class="large" style="font-size:26px">${esc(exName(e))}</div>
  <div class="seg">${tabs.map(t=>`<button class="${t[0]===mm?'on':''}" data-a="exm" data-i="${t[0]}" data-j="${id}">${t[1]}</button>`).join('')}</div><div class="card" style="margin-top:12px">${lineChart('x'+id,pts,{unit})}</div>
  ${sec(_('History','السجل'))}<div class="grp">${h.slice().reverse().map(x=>`<button class="row" data-a="wdet" data-i="${x.w.id}"><div class="g"><div class="t">${fDate(x.w.start,{day:'numeric',month:'short',year:'2-digit'})}</div><div class="st num" style="direction:ltr;text-align:start">${doneSets(x.en).map(s=>fmtSet(e,s)).join('  ·  ')}</div></div></button>`).join('')}</div></div>`}
function vBody(){const bw=S.bw.slice().sort((a,b)=>a.d-b.d);const last=bw[bw.length-1],first=bw[0];
  const pts=bw.map(b=>({x:b.d,y:+dW(b.v)}));const diff=last&&first&&bw.length>1?dW(last.v)-dW(first.v):0;
  const MK=[['chest','Chest','الصدر'],['waist','Waist','الوسط'],['hips','Hips','الحوض'],['arm','Arm','الدراع'],['thigh','Thigh','الفخذ'],['neck','Neck','الرقبة']];
  const lm=k=>{const a=S.meas.filter(m=>m.vals[k]!=null).sort((x,y)=>y.d-x.d);return a[0]};
  return `<div class="card" style="margin-top:8px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b>${_('Body weight','وزن الجسم')}</b>${bw.length>1?`<span class="tag ${diff>0?'':'o'}" style="direction:ltr">${diff>0?'+':''}${Math.round(diff*10)/10} ${uW()}</span>`:''}</div>${lineChart('bw',pts,{unit:uW()})}<button class="btn sec2" style="margin-top:12px;padding:11px" data-a="addbw">${ic('plus')}${_('Log weight','سجّل الوزن')}</button></div>
  ${sec(_('Measurements','المقاسات'))}<div class="grp">${MK.map(m=>{const x=lm(m[0]);return row({t:AR()?m[2]:m[1],val:x?`<span class="num">${x.vals[m[0]]} ${_('cm','سم')}</span>`:'—',a:'addmeas',i:m[0],chev:1})}).join('')}</div>
  ${bw.length?sec(_('Weight log','سجل الوزن'))+`<div class="grp">${bw.slice().reverse().slice(0,12).map(b=>row({t:`<span class="num">${dW(b.v)} ${uW()}</span>`,val:fDate(b.d,{day:'numeric',month:'short',year:'2-digit'}),a:'delbw',i:b.d})).join('')}</div>`:''}`}
/* ---------- calories burned card ---------- */
function burnCard(list,live){
  const r=burnRange(list);if(!r)return '';
  const icon=`<span class="ic" style="background:var(--ic-warm)">${ic('flame')}</span>`;
  const title=_('Calories burned','حرق السعرات');
  if(r.noWeight)return `<div class="card" style="margin-top:12px"><div style="display:flex;gap:10px;align-items:center">${icon}<b style="flex:1;min-width:0">${title}</b></div><div class="muted" style="margin-top:8px;font-size:12.5px;line-height:1.45">${_('Log your weight first so the app can estimate calories burned.','سجّل وزنك الأول عشان التطبيق يحسب الحرق.')}</div><button class="btn sec2" style="margin-top:10px;padding:10px;font-size:15px" data-a="addbw">${ic('scale',16)}${_('Log weight','سجّل الوزن')}</button></div>`;
  const val=`<div style="text-align:end;flex:none"><b class="num"${live?' id="burnval"':''} style="font-size:20px;white-space:nowrap">≈ <bdi dir="ltr">${r.lo}–${r.hi}</bdi></b><div class="muted" style="font-size:12px">${_('kcal','كالوري')}</div></div>`;
  return `<div class="card" style="margin-top:12px"><div style="display:flex;gap:10px;align-items:center">${icon}<b style="flex:1;min-width:0">${title}</b>${val}</div><div class="muted" style="margin-top:8px;font-size:12.5px;line-height:1.45">${_('Estimate from your weight, session length and exercise type (MET).','تقدير من وزنك ومدة التمرين ونوعه (MET).')}</div></div>`}
/* ---------- WORKOUT DETAIL / HISTORY ---------- */
function vHistory(){const ws=sortedW();return `<div class="page">${navbar(_('History','السجل'),{left:backBtn()})}${ws.length?`<div class="grp" style="margin-top:10px">${ws.map(w=>row({t:esc(w.name),st:fDateL(w.start)+' · '+wSets(w)+' '+_('sets','سيت'),val:fmtMin((w.end-w.start)/1000),a:'wdet',i:w.id,chev:1})).join('')}</div>`:`<div class="empty">${_('No workouts yet','لسه مفيش تمارين')}</div>`}</div>`}
function vWDet(id){const w=S.workouts.find(x=>x.id===id);if(!w)return `<div class="page">${navbar('',{left:backBtn()})}</div>`;
  return `<div class="page">${navbar('',{left:backBtn(),right:`<button class="nbtn" data-a="wmenu" data-i="${id}">${ic('dots')}</button>`})}<div class="large" style="font-size:28px;margin-bottom:2px">${esc(w.name)}</div><div class="muted" style="margin:0 2px 12px">${fDateL(w.start)} · ${fTime(w.start)}</div>
  <div class="stats"><div class="stat"><b class="num">${fmtMin((w.end-w.start)/1000)}</b><span>${_('Time','الوقت')}</span></div><div class="stat"><b class="num">${nf(dW(wVol(w)))}</b><span>${_('Volume','الحجم')} (${uW()})</span></div><div class="stat"><b class="num">${wSets(w)}</b><span>${_('Sets','سيتات')}</span></div></div>
  ${burnCard([w])}
  ${w.entries.map(en=>{const e=exById(en.ex);return `<div class="sec" style="display:flex;justify-content:space-between;text-transform:none;font-size:15px;color:var(--tx);font-weight:600"><span data-a="exd" data-i="${en.ex}" style="color:var(--ac)">${esc(exName(e))}</span></div><div class="grp">${en.sets.filter(s=>s.done).map((s,i)=>`<div class="row" style="min-height:42px"><span class="no" style="width:26px;height:26px;border-radius:7px;background:var(--fill);display:grid;place-items:center;font-size:13px;font-weight:600">${s.warm?'W':i+1}</span><span class="num" style="flex:1;font-weight:600">${fmtSet(e,s)} ${e.log==='w'?uW():''}</span>${s.pr&&s.pr.length?`<span class="pr">${ic('trophy',11)} PR</span>`:''}</div>`).join('')}</div>${en.note?`<div class="muted" style="margin:6px 4px">${esc(en.note)}</div>`:''}`}).join('')}</div>`}
/* ---------- SETTINGS ---------- */
function vSettings(){const s=S.set;const sw=(k)=>`<div class="sw ${s[k]?'on':''}"></div>`;
  const pc=profCalc();
  return `<div class="page">${navbar('',{left:backBtn()})}<div class="large">${_('Settings','الإعدادات')}</div>
  ${sec(_('You','انت'))}<div class="grp">${row({icon:'flame',color:'var(--ic-warm)',t:_('Profile & calorie target','بياناتك وهدف الكالوري'),st:pc?nf(pc.target)+' '+_('kcal','كالوري')+' · '+pc.pro+' '+_('g protein','جم بروتين'):_('Not set up yet','لسه مظبوطش'),a:'profpage',chev:1})}</div>
  <div class="grp"><div class="row"><div class="g t">${_('Language','اللغة')}</div><div class="seg" style="width:160px"><button class="${s.lang==='ar'?'on':''}" data-a="setlang" data-i="ar">العربية</button><button class="${s.lang==='en'?'on':''}" data-a="setlang" data-i="en">English</button></div></div>
  <div class="row" style="flex-direction:column;align-items:stretch;gap:9px;padding-block:12px"><div class="t">${_('Appearance','المظهر')}</div><div class="seg themes" style="width:100%"><button class="${s.theme==='auto'?'on':''}" data-a="settheme" data-i="auto">${_('Auto','تلقائي')}</button><button class="${s.theme==='light'?'on':''}" data-a="settheme" data-i="light">${_('Light','فاتح')}</button><button class="${s.theme==='dark'?'on':''}" data-a="settheme" data-i="dark">${_('Dark','غامق')}</button><button class="${s.theme==='iron'?'on':''}" data-a="settheme" data-i="iron">Iron</button><button class="${s.theme==='pink'?'on':''}" data-a="settheme" data-i="pink">Baby Pink</button></div></div>
  <div class="row"><div class="g t">${_('Weight unit','وحدة الوزن')}</div><div class="seg" style="width:120px"><button class="${s.unit==='kg'?'on':''}" data-a="setunit" data-i="kg">${_('kg','كجم')}</button><button class="${s.unit==='lb'?'on':''}" data-a="setunit" data-i="lb">lb</button></div></div></div>
  ${sec(_('Workout','التمرين'))}<div class="grp">${row({t:_('Default rest timer','وقت الراحة'),val:`<span class="num">${fmtDur(s.rest)}</span>`,a:'setrest',chev:1})}
  ${row({t:_('Keep screen on','خلّي الشاشة منوّرة'),a:'settog',i:'keepOn',end:sw('keepOn')})}${row({t:_('Timer sound','صوت التايمر'),a:'settog',i:'sound',end:sw('sound')})}${row({t:_('Vibration','الاهتزاز'),a:'settog',i:'vib',end:sw('vib')})}</div>
  ${sec(_('Data','البيانات'))}<div class="grp">${row({icon:'dl',color:'var(--ic-blue)',t:_('Export backup','احفظ نسخة احتياطية'),st:s.lastBackup?_('Last: ','آخر نسخة: ')+fDate(s.lastBackup,{day:'numeric',month:'short',year:'numeric'}):_('Never backed up','لسه مفيش نسخة'),a:'export'})}
  ${row({icon:'ul',color:'var(--ic-cool)',t:_('Restore from backup','استرجع من نسخة'),a:'import'})}${row({icon:'trash',color:'var(--ic-red)',t:_('Erase all data','امسح كل البيانات'),a:'erase'})}</div>
  <div class="muted" style="margin:14px 8px;line-height:1.6">${_('Everything is stored on this phone only. Back up before changing phones or clearing app data.','كل بياناتك محفوظة على الموبايل ده بس. خد نسخة احتياطية قبل ما تغيّر الموبايل أو تمسح بيانات التطبيق.')}<br>${_('Exercises: ','التمارين: ')}${EX.length} · ${_('Foods: ','أكلات: ')}${FOODS.length} · v1.6</div>
  <input type="file" id="impf" accept=".json,application/json,text/plain,*/*" style="display:none"></div>`}


/* ---------- plan: home cards ---------- */
function planCards(){
  let h='';
  S.programs.forEach(p=>{if(!p.days.length||!deloadDue(p))return;
    const wk=deloadWeeks(p);
    h+=`<div class="card dlcard" style="margin-top:12px"><div style="display:flex;gap:10px;align-items:flex-start"><span class="ic" style="background:var(--ic-iron)">${ic('down')}</span><div style="flex:1;min-width:0"><b>${_('Deload week','أسبوع تخفيف')}</b><div class="muted" style="margin-top:3px;line-height:1.45">${esc(p.name)} · ${weeksWord(wk)} ${_('on this program','على البرنامج')}. ${_('Lighten the weights 40-50% this week and drop 1-2 sets per exercise.','خفف الأوزان 40–50% الأسبوع ده وقلل سيت أو اتنين لكل تمرين.')}</div></div></div><div style="display:flex;gap:8px;margin-top:12px"><button class="btn sec2" style="padding:10px;font-size:15px" data-a="deloadack" data-i="${p.id}">${_('Done this week','عملته الأسبوع ده')}</button><button class="btn sec2" style="padding:10px;font-size:15px" data-a="deloadsnooze" data-i="${p.id}">${_('Remind me in a week','فاكرني بعد أسبوع')}</button></div></div>`});
  S.programs.filter(p=>p.days.length&&cycleOn(p)).forEach(p=>{h+=todayCard(p)});
  return h}
function todayCard(p){const c=cycleInfo(p);const sub=`${_('Cycle','الدورة')} ${c.on}+${c.off}`+(S.programs.length>1?' · '+esc(p.name):'');
  if(c.trainedToday)return `<div class="card" style="margin-top:12px;display:flex;gap:10px;align-items:center"><span class="ic" style="background:var(--ac)">${ic('check')}</span><div style="flex:1;min-width:0"><b>${_('Done for today','خلصت النهاردة')}</b><div class="muted">${c.nextDay?_('Next: ','الجاي: ')+esc(c.nextDay.name)+' · '+relDay(c.nextAt):_('Rest day','يوم راحة')} · ${sub}</div></div></div>`;
  if(c.restToday)return `<div class="card" style="margin-top:12px;display:flex;gap:10px;align-items:center"><span class="ic" style="background:var(--fill);color:var(--tx2)">${ic('pause')}</span><div style="flex:1;min-width:0"><b>${_('Rest day today','النهاردة يوم راحة')}</b><div class="muted">${_('Next: ','الجاي: ')}<b style="color:var(--ac)">${esc(c.nextDay?c.nextDay.name:'—')}</b> · ${relDay(c.nextAt)} · ${sub}</div></div></div>`;
  const d=c.todayDay;
  return `<div class="card" style="margin-top:12px"><div style="display:flex;gap:10px;align-items:center"><span class="ic" style="background:var(--ac)">${ic('dumb')}</span><div style="flex:1;min-width:0"><b>${_('Today: ','النهاردة: ')}${esc(d?d.name:'')}</b><div class="muted">${sub}${d?' · '+d.items.length+' '+_('exercises','تمرين'):''}</div></div></div>${d?`<button class="btn" style="margin-top:12px;padding:12px" data-a="daystart" data-i="${p.id}" data-j="${d.id}">${ic('play')}${_('Start','ابدأ')}</button>`:''}</div>`}
function cycleBlock(p){
  if(!p.days.length)return '';
  if(!cycleOn(p))return `<div class="grp" style="margin-bottom:12px">${row({icon:'repeat',color:'var(--ic-iron)',t:_('Training cycle','دورة التدريب'),st:_('3 training days + 1 rest day, counted inside the program','٣ أيام تمرين + يوم راحة، محسوبين جوه البرنامج'),a:'cycon',i:p.id,chev:1})}</div>`;
  const c=cycleInfo(p);let slots='';
  for(let k=0;k<c.len;k++){const d=c.dayAt(k),rest=c.isRest(k);
    slots+=`<div class="slot ${rest?'rest':''} ${k===c.pos?'cur':''}">${rest?_('Rest','راحة'):esc(d?d.name:'?')}</div>`}
  const st=c.trainedToday?_('Done today','خلصت النهاردة')+' · '+_('next: ','الجاي: ')+esc(c.nextDay?c.nextDay.name:'—')+' · '+relDay(c.nextAt)
    :c.restToday?_('Rest day today','النهاردة يوم راحة')+' · '+_('next: ','الجاي: ')+esc(c.nextDay?c.nextDay.name:'—')+' · '+relDay(c.nextAt)
    :_('Today: ','النهاردة: ')+esc(c.todayDay?c.todayDay.name:'');
  const dw=deloadDue(p);
  return `<div class="card" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>${_('Training cycle','دورة التدريب')}</b><span class="muted num">${c.on}+${c.off}</span></div><div class="slots">${slots}</div><div class="muted" style="margin-top:8px">${st}</div></div>
  <div class="grp" style="margin-bottom:12px">${row({t:_('Cycle length','طول الدورة'),val:`<span class="num">${c.on}+${c.off}</span>`,a:'cycset',i:p.id,chev:1})}${row({t:_('Start the cycle today','ابدأ الدورة من النهاردة'),st:_('Resets which day comes next','بيظبط إنت فين في الدورة'),a:'cycstart',i:p.id})}${row({t:_('Deload week','أسبوع التخفيف'),st:dw?_('Due now','مستحق دلوقتي'):_('in ','بعد ')+weeksWord(Math.max(0,6-deloadWeeks(p))),a:'deloadrow',i:p.id,chev:1})}${row({t:_('Turn the cycle off','اقفل الدورة'),tc:'var(--red)',a:'cycoff',i:p.id})}</div>`}
/* ---------- weekly sets per muscle ---------- */
function vWeekSets(){
  const off=tabSeg.wk||0,from=weekStartMs(off),to=from+WEEKMS,m=muscleSets(from,to);
  const tot=Object.values(m).reduce((a,b)=>a+b,0),mx=Math.max(20,...Object.values(m));
  const order=Object.keys(m).sort((a,b)=>m[b]-m[a]),inRange=order.filter(k=>m[k]>=10&&m[k]<=20).length;
  const lbl=`${fDate(from,{day:'numeric',month:'short'})} – ${fDate(to-1,{day:'numeric',month:'short'})}`;
  const nav=`<div class="daynav" style="margin:0 0 10px"><button class="ib" data-a="wk" data-j="1">${AR()?ic('chev'):ic('back')}</button><b class="num">${lbl}</b><button class="ib" data-a="wk" data-j="-1" style="${off<=0?'opacity:.25':''}">${AR()?ic('back'):ic('chev')}</button></div>`;
  const bars=order.length?order.map(k=>{const v=m[k],g=GROUPS.find(x=>x.k===k),cls=v<10?'low':v>20?'high':'';
    return `<div class="mrow"><span class="mn">${g?(AR()?g.ar:g.en):k}</span><div class="mtrack"><div class="mzone" style="left:${10/mx*100}%;width:${10/mx*100}%"></div><div class="mbar ${cls}" style="width:${Math.min(100,v/mx*100)}%"></div></div><span class="mnum num">${v}</span></div>`}).join('')
    :`<div class="empty" style="padding:20px">${_('No sets logged this week yet','لسه مفيش سيتات متسجلة الأسبوع ده')}</div>`;
  return `${sec(_('Sets per muscle · this week','سيتات كل عضلة · الأسبوع ده'))}<div class="card">${nav}<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:10px"><span class="muted">${_('Total','الإجمالي')} <b class="num" style="color:var(--tx)">${tot}</b> ${_('sets','سيت')}</span><span class="muted" style="font-size:12.5px;white-space:nowrap">${_('target 10–20 per muscle','المدى 10–20 لكل عضلة')}</span></div>${bars}</div>`}
/* ---------- year progress ---------- */
function yearRecords(from){const map={};
  S.workouts.filter(w=>w.start>=from).forEach(w=>w.entries.forEach(en=>{const e=exById(en.ex);if(!e)return;
    const ds=doneSets(en);if(!ds.length)return;const o=map[en.ex]||(map[en.ex]={ex:en.ex,n:0,best:null});o.n++;
    ds.forEach(s=>{const v=setScore(e,s);if(!o.best||v>o.best.v)o.best={v,s,w}})}));
  return Object.values(map).filter(o=>o.best).sort((a,b)=>b.n-a.n||b.best.v-a.best.v).slice(0,12)}
function setScore(e,s){if(e.log==='t')return s.r||0;if(e.log==='c')return s.r||0;if(e.log==='b')return s.r||0;return e1rm(s.w||0,s.r||0)}
function vYear(){
  const rg=tabSeg.yr||'y',days=rg==='m'?30:rg==='q'?91:365,from=dayStartMs()-days*DAYMS;
  const ws=S.workouts.filter(w=>w.start>=from),vol=ws.reduce((a,w)=>a+wVol(w),0),sets=ws.reduce((a,w)=>a+wSets(w),0);
  const bw=S.bw.filter(b=>b.d>=from).sort((a,b)=>a.d-b.d),pts=bw.map(b=>({x:b.d,y:+dW(b.v)}));
  const d0=bw.length?bw[0]:null,d1=bw.length?bw[bw.length-1]:null;
  const diff=d0&&d1?Math.round((dW(d1.v)-dW(d0.v))*10)/10:0,recs=yearRecords(from);
  const R=[['m',_('Month','شهر')],['q',_('3 months','٣ شهور')],['y',_('Year','سنة')]];
  return `<div class="seg" style="margin:8px 0 4px">${R.map(r=>`<button class="${rg===r[0]?'on':''}" data-a="yr" data-i="${r[0]}">${r[1]}</button>`).join('')}</div>
  <div class="stats" style="margin-top:8px"><div class="stat"><b class="num">${ws.length}</b><span>${_('Workouts','تمارين')}</span></div><div class="stat"><b class="num">${nf(dW(vol))}</b><span>${_('Volume','الحجم')} (${uW()})</span></div><div class="stat"><b class="num">${sets}</b><span>${_('Sets','سيتات')}</span></div></div>
  ${sec(_('Body weight','وزن الجسم'))}<div class="card">${pts.length?`${lineChart('ybw',pts,{unit:uW()})}${bw.length>1?`<div class="muted" style="margin-top:8px;text-align:center">${_('Change: ','التغيير: ')}<b class="num" style="color:${diff>0?'var(--ac)':'var(--tx)'};direction:ltr">${diff>0?'+':''}${diff} ${uW()}</b> · ${fDate(d0.d,{day:'numeric',month:'short'})} → ${fDate(d1.d,{day:'numeric',month:'short'})}</div>`:''}`:`<div class="empty" style="padding:18px">${_('No body weight logged in this range','مفيش وزن جسم متسجل في المدى ده')}</div>`}<button class="btn sec2" style="margin-top:12px;padding:11px" data-a="addbw">${ic('plus')}${_('Log weight','سجّل الوزن')}</button></div>
  ${recs.length?sec(_('Top records','أهم الأرقام القياسية'))+`<div class="grp">${recs.map(o=>{const e=exById(o.ex);return row({t:esc(exName(e)),st:o.n+' '+_('sessions','مرات')+' · '+fDate(o.best.w.start,{day:'numeric',month:'short',year:'2-digit'}),val:`<span class="num">${fmtSet(e,o.best.s)}</span>`,a:'exprog',i:o.ex,chev:1})}).join('')}</div>`:`<div class="empty">${ic('trophy')}<br>${_('Log a workout in this range to see your records.','سجّل تمرين في المدى ده عشان تشوف أرقامك.')}</div>`}
  <div class="grp" style="margin-top:14px">${row({icon:'cal',color:'var(--ic-cool)',t:_('Workout history','سجل التمارين'),val:String(ws.length),a:'history',chev:1})}</div>`}
