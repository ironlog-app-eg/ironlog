'use strict';
function applyLook(){const s=S.set;document.documentElement.lang=s.lang;document.documentElement.dir=s.lang==='ar'?'rtl':'ltr';
  const iron=s.theme==='iron';const pink=s.theme==='pink';const dark=iron||s.theme==='dark'||(s.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark',dark);document.documentElement.classList.toggle('iron',iron);document.documentElement.classList.toggle('pink',pink);
  try{N&&N.bars(dark)}catch(e){}}
matchMedia('(prefers-color-scheme: dark)').addEventListener&&matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{applyLook()});
const A=()=>S.active;
const getDay=(pid,did)=>{const p=progById(pid);return p&&p.days.find(d=>d.id===did)};
function startDay(pid,did){const p=progById(pid),d=getDay(pid,did);if(!d||!d.items.length)return toast(_('Add exercises to this day first','ضيف تمارين لليوم ده الأول'));
  if(S.active)return confirmSheet(_('A workout is in progress','في تمرين شغال'),_('Resume it or cancel it first.','كمّله أو الغيه الأول.'),_('Resume','كمّل'),()=>{closeSheet();openWorkout()});
  confirmSheet(_('Start '+d.name+'?','تبدأ '+d.name+'؟'),d.items.length+' '+_('exercises','تمرين')+' · '+p.name,_('Start','ابدأ'),()=>{closeSheet();startWorkout(d.name,d.items,pid,did)})}
function addExToActive(ids){ids.forEach(id=>S.active.entries.push(newEntry(id,3)));save();const wl=layers.find(l=>l.fn===vWorkout);if(wl)draw(wl)}
function libRefresh(){const l=$('#liblist');if(l)l.innerHTML=libList(tabSeg.lib)}
const ACT={
 tab:el=>setTab(el.dataset.i),
 setpage:()=>{pushLayer(vSettings)},
 back:()=>{window.__back()},
 sheetclose:()=>closeSheet(),
 cb:el=>{const f=ACTCB[+el.dataset.i];closeSheet();f&&f()},
 promptok:el=>{const v=($('#pi').value||'').trim();const f=ACTCB[+el.dataset.i];if(!v&&!el.dataset.j)return;closeSheet();f&&f(v)},
 startempty:()=>startWorkout(_('Workout','تمرين')+' '+fDate(Date.now()),[]),
 openw:()=>openWorkout(),
 minimize:()=>{popLayer()},
 daystart:el=>startDay(el.dataset.i,el.dataset.j),
 wdet:el=>pushLayer(()=>vWDet(el.dataset.i)),
 history:()=>pushLayer(vHistory),
 /* library */
 libg:el=>{tabSeg.lib.g=el.dataset.i;renderTab()},
 libfav:()=>{tabSeg.lib.fav=!tabSeg.lib.fav;renderTab()},
 eqfilter:()=>{const st=tabSeg.lib;const el=sheetBox(`<h4>${_('Equipment','الأداة')}</h4><div class="grp">${Object.keys(EQ).map(k=>row({t:eqname(k),a:'eqtog',i:k,end:`<span style="color:var(--ac)">${st.eq.includes(k)?ic('check',20):''}</span>`})).join('')}</div><button class="btn sec2" style="margin-top:12px" data-a="eqclear">${_('Clear','مسح')}</button>`)},
 eqtog:el=>{const st=tabSeg.lib,k=el.dataset.i;st.eq=st.eq.includes(k)?st.eq.filter(x=>x!==k):st.eq.concat(k);closeSheet();renderTab();ACT.eqfilter()},
 eqclear:()=>{tabSeg.lib.eq=[];closeSheet();renderTab()},
 exd:el=>{pushLayer(()=>vExercise(el.dataset.i))},
 favtoggle:el=>{const id=el.dataset.i;S.favs=S.favs.includes(id)?S.favs.filter(x=>x!==id):S.favs.concat(id);save();refresh();vib(15)},
 exprog:el=>{EXM=exById(el.dataset.i).log==='w'?'e':exById(el.dataset.i).log==='c'?'m':'r';pushLayer(()=>vExProg(el.dataset.i))},
 exm:el=>{EXM=el.dataset.i;refresh()},
 addto:el=>{const id=el.dataset.i;if(!S.programs.length)return toast(_('Create a program first','اعمل برنامج الأول'));
  const items=[];S.programs.forEach(p=>p.days.forEach(d=>items.push({label:p.name+' · '+d.name,cb:()=>{if(d.items.some(x=>x.ex===id))return toast(_('Already in this day','موجود في اليوم ده'));d.items.push({ex:id,sets:3,reps:'8-12'});save();refresh();toast(_('Added to ','اتضاف لـ ')+d.name)}})));
  if(!items.length)return toast(_('Add a day to a program first','ضيف يوم للبرنامج الأول'));actionSheet(_('Add to…','ضيف إلى…'),items)},
 addtoactive:el=>{addExToActive([el.dataset.i]);toast(_('Added to workout','اتضاف للتمرين'))},
 delcustom:el=>confirmSheet(_('Delete this exercise?','تحذف التمرين ده؟'),'',_('Delete','حذف'),()=>{S.custom=S.custom.filter(c=>c.id!==el.dataset.i);S.programs.forEach(p=>p.days.forEach(d=>d.items=d.items.filter(i=>i.ex!==el.dataset.i)));save();popLayer();refresh()},1),
 newex:()=>{NEWEX={n:'',p:'chest',eq:'barbell',log:'w'};pushLayer(vNewEx,'sheet')},
 nex_p:el=>{NEWEX.n=$('#nexn').value;NEWEX.p=el.dataset.i;refresh()},
 nex_eq:el=>{NEWEX.n=$('#nexn').value;NEWEX.eq=el.dataset.i;refresh()},
 nex_log:el=>{NEWEX.n=$('#nexn').value;NEWEX.log=el.dataset.i;refresh()},
 nex_save:()=>{const n=$('#nexn').value.trim();if(!n)return toast(_('Enter a name','اكتب الاسم'));S.custom.push({id:'c'+uid(),en:n,ar:n,p:NEWEX.p,s:[],eq:NEWEX.eq,lv:'',log:NEWEX.log,se:[],sa:[]});save();popLayer();refresh();toast(_('Exercise added','اتضاف التمرين'))},
 /* picker */
 pkg:el=>{PK.g=el.dataset.i;const l=layers[layers.length-1];draw(l)},
 pktoggle:el=>{const id=el.dataset.i;PK.sel=PK.sel.includes(id)?PK.sel.filter(x=>x!==id):PK.sel.concat(id);vib(10);const l=layers[layers.length-1];draw(l);const q=$('#pkq');if(q)q.value=PK.q},
 pkdone:()=>{const f=PK.onDone,s=PK.sel;popLayer();s.length&&f&&f(s)},
 /* programs */
 newprog:()=>actionSheet(_('Start from a template','ابدأ من قالب'),TPL.map((t,i)=>({label:t.n[AR()?1:0],cb:()=>setTimeout(()=>promptSheet(_('Program name','اسم البرنامج'),t.n[AR()?1:0],'',v=>{
   const p={id:uid(),name:v,days:t.d.map(d=>({id:uid(),name:d[0],items:d[1].map(n=>EX.find(e=>e.en===n)).filter(Boolean).map(e=>({ex:e.id,sets:3,reps:e.log==='t'?'45s':'8-12'}))}))};S.programs.push(p);save();refresh();pushLayer(()=>vProg(p.id))}),250)}))),
 prog:el=>pushLayer(()=>vProg(el.dataset.i)),
 progmenu:el=>{const pid=el.dataset.i;actionSheet('',[{label:_('Rename','تغيير الاسم'),cb:()=>setTimeout(()=>promptSheet(_('Program name','اسم البرنامج'),progById(pid).name,'',v=>{progById(pid).name=v;save();refresh()}),250)},{label:_('Duplicate','نسخ'),cb:()=>{const p=JSON.parse(JSON.stringify(progById(pid)));p.id=uid();p.name+=' (2)';p.days.forEach(d=>d.id=uid());S.programs.push(p);save();refresh();toast(_('Duplicated','اتنسخ'))}},{label:_('Delete program','احذف البرنامج'),danger:1,cb:()=>setTimeout(()=>confirmSheet(_('Delete program?','تحذف البرنامج؟'),_('Your logged workouts stay.','التمارين المسجلة هتفضل.'),_('Delete','حذف'),()=>{S.programs=S.programs.filter(p=>p.id!==pid);save();popLayer();refresh()},1),250)}])},
 newday:el=>{const pid=el.dataset.i;const p=progById(pid);promptSheet(_('Day name','اسم اليوم'),'',_('e.g. Push, Pull, Legs','مثلا: Push / Pull / Legs'),v=>{const d={id:uid(),name:v,items:[]};p.days.push(d);save();refresh();pushLayer(()=>vDay(pid,d.id))})},
 day:el=>pushLayer(()=>vDay(el.dataset.i,el.dataset.j)),
 daymenu:el=>{const{i:pid,j:did}=el.dataset;actionSheet('',[{label:_('Rename day','غيّر اسم اليوم'),cb:()=>setTimeout(()=>promptSheet(_('Day name','اسم اليوم'),getDay(pid,did).name,'',v=>{getDay(pid,did).name=v;save();refresh()}),250)},{label:_('Delete day','احذف اليوم'),danger:1,cb:()=>{const p=progById(pid);p.days=p.days.filter(d=>d.id!==did);save();popLayer();refresh()}}])},
 dayadd:el=>{const{i:pid,j:did}=el.dataset;openPicker(_('Add exercises','ضيف تمارين'),ids=>{const d=getDay(pid,did);ids.forEach(id=>{if(!d.items.some(x=>x.ex===id)){const e=exById(id);d.items.push({ex:id,sets:3,reps:e.log==='t'?'45s':'8-12'})}});save();refresh();toast(ids.length+' '+_('added','اتضافوا'))})},
 itemup:el=>{const{i,j,k}=el.dataset,d=getDay(i,j),n=+k;if(n>0){[d.items[n-1],d.items[n]]=[d.items[n],d.items[n-1]];save();refresh()}},
 itemdn:el=>{const{i,j,k}=el.dataset,d=getDay(i,j),n=+k;if(n<d.items.length-1){[d.items[n+1],d.items[n]]=[d.items[n],d.items[n+1]];save();refresh()}},
 itemdel:el=>{const{i,j,k}=el.dataset;getDay(i,j).items.splice(+k,1);save();refresh()},
 itemedit:el=>{const{i,j,k}=el.dataset,it=getDay(i,j).items[+k];sheetBox(`<h4>${esc(exName(exById(it.ex)))}</h4><div class="grp"><div class="field"><label>${_('Sets','عدد السيتات')}</label><input id="ie_s" inputmode="numeric" value="${it.sets}"></div><div class="field" style="border-top:.5px solid var(--sep)"><label>${_('Reps / target','العدّات')}</label><input id="ie_r" value="${esc(it.reps)}" placeholder="8-12"></div></div><button class="btn" style="margin-top:12px" data-a="itemsave" data-i="${i}" data-j="${j}" data-k="${k}">${_('Save','حفظ')}</button>`)},
 itemsave:el=>{const{i,j,k}=el.dataset,it=getDay(i,j).items[+k];it.sets=Math.max(1,Math.min(20,parseInt($('#ie_s').value)||3));it.reps=($('#ie_r').value||'').trim()||'8-12';closeSheet();save();refresh()},
 /* workout */
 setdone:el=>{const a=A(),en=a.entries[+el.dataset.i],s=en.sets[+el.dataset.j],e=exById(en.ex);
   if(!s.done){const p=ph(en,+el.dataset.j);if(e.log!=='t'&&e.log!=='c'){if(s.r===''&&p&&p.r!=='')s.r=p.r;if(s.w===''){if(p&&p.w!==''&&p.w!=null)s.w=p.w;else if(e.log==='b')s.w=0}}else{if(s.r===''&&p)s.r=p.r;if(s.w===''&&p&&p.w!=null&&e.log==='c')s.w=p.w}
     if(s.r===''||s.r==null||isNaN(s.r)||(s.w===''&&e.log==='w'))return toast(_('Enter weight and reps','اكتب الوزن والعدّات'));
     s.done=true;s.pr=prFlags(en.ex,en,+el.dataset.j,a.id);vib(s.pr.length?[40,40,80]:25);startRest();if(s.pr.length)toast('🏆 '+_('New record!','رقم قياسي جديد!'))}
   else{s.done=false;s.pr=[];en.done=false}
   if(s.done&&en.sets.every(x=>x.done)){en.done=true;en.open=false}
   save();draw(layers.find(l=>l.fn===vWorkout))},
 entdone:el=>{const en=A().entries[+el.dataset.i];en.done=!en.done;en.open=false;vib(20);save();draw(layers.find(l=>l.fn===vWorkout))},
 entopen:el=>{A().entries[+el.dataset.i].open=true;draw(layers.find(l=>l.fn===vWorkout))},
 goent:el=>{const t=document.getElementById('ent'+el.dataset.i);t&&t.scrollIntoView({behavior:'smooth',block:'start'})},
 addset:el=>{const en=A().entries[+el.dataset.i];en.sets.push({w:'',r:'',done:false});save();draw(layers.find(l=>l.fn===vWorkout))},
 setmenu:el=>{const ei=+el.dataset.i,si=+el.dataset.j;const s=A().entries[ei].sets[si];actionSheet(_('Set options','خيارات السيت'),[{label:s.warm?_('Mark as normal set','خليه سيت عادي'):_('Mark as warm-up','سيت إحماء'),cb:()=>{s.warm=!s.warm;save();draw(layers.find(l=>l.fn===vWorkout))}},{label:_('Delete set','احذف السيت'),danger:1,cb:()=>{A().entries[ei].sets.splice(si,1);save();draw(layers.find(l=>l.fn===vWorkout))}}])},
 entmenu:el=>{const ei=+el.dataset.i,a=A();const rd=()=>{save();draw(layers.find(l=>l.fn===vWorkout))};actionSheet('',[{label:_('Add note','ضيف ملاحظة'),cb:()=>setTimeout(()=>promptSheet(_('Note','ملاحظة'),a.entries[ei].note,'',v=>{a.entries[ei].note=v;rd()}),250)},{label:_('Move up','فوق'),cb:()=>{if(ei>0){[a.entries[ei-1],a.entries[ei]]=[a.entries[ei],a.entries[ei-1]];rd()}}},{label:_('Move down','تحت'),cb:()=>{if(ei<a.entries.length-1){[a.entries[ei+1],a.entries[ei]]=[a.entries[ei],a.entries[ei+1]];rd()}}},{label:_('Remove exercise','شيل التمرين'),danger:1,cb:()=>{a.entries.splice(ei,1);rd()}}])},
 wadd:()=>openPicker(_('Add exercise','ضيف تمرين'),ids=>addExToActive(ids)),
 wcancel:()=>confirmSheet(_('Cancel workout?','تلغي التمرين؟'),_('Everything you logged now will be lost.','كل اللي سجلته هيضيع.'),_('Cancel workout','الغي التمرين'),()=>{S.active=null;save();keepOn();while(layers.length&&layers[layers.length-1].fn===vWorkout)popLayer();refresh()},1),
 finish:()=>wFinish(),
 restadd:el=>{const r=A().rest;if(r){r.end+=+el.dataset.i*1000;r.total=Math.max(r.total,(r.end-Date.now())/1000);save();draw(layers.find(l=>l.fn===vWorkout))}},
 restskip:()=>{A().rest=null;save();draw(layers.find(l=>l.fn===vWorkout))},
 wmenu:el=>{const id=el.dataset.i;actionSheet('',[{label:_('Repeat this workout','كرر التمرين ده'),cb:()=>{const w=S.workouts.find(x=>x.id===id);if(S.active)return toast(_('Finish the current workout first','خلّص التمرين الحالي الأول'));popLayer();startWorkout(w.name,w.entries.map(en=>({ex:en.ex,sets:en.sets.filter(s=>!s.warm).length||3,reps:''})))}},{label:_('Delete workout','احذف التمرين'),danger:1,cb:()=>setTimeout(()=>confirmSheet(_('Delete this workout?','تحذف التمرين ده؟'),_('Records will be recalculated.','الأرقام القياسية هتتحسب تاني.'),_('Delete','حذف'),()=>{S.workouts=S.workouts.filter(w=>w.id!==id);save();popLayer();refresh()},1),250)}])},
 /* progress */
 pseg:el=>{tabSeg.progress=el.dataset.i;renderTab()},
 wk:el=>{const n=(tabSeg.wk||0)+(+el.dataset.j);tabSeg.wk=Math.max(0,Math.min(104,n));renderTab()},
 yr:el=>{tabSeg.yr=el.dataset.i;renderTab()},
 /* cycle + deload */
 cycon:el=>{const p=progById(el.dataset.i);p.cycle={on:3,off:1,start:dayStartMs()};save();refresh();toast(_('Cycle on: 3 training days + 1 rest day','الدورة اتشغلت: ٣ تمرين + يوم راحة'))},
 cycoff:el=>confirmSheet(_('Turn the cycle off?','تقفل الدورة؟'),_('Your workouts and days stay as they are.','التمارين والأيام هتفضل زي ما هي.'),_('Turn off','اقفل'),()=>{const p=progById(el.dataset.i);delete p.cycle;save();refresh()},1),
 cycstart:el=>confirmSheet(_('Start the cycle today?','تبدأ الدورة من النهاردة؟'),_('Today becomes the first day of the cycle.','النهاردة يبقى أول يوم في الدورة.'),_('Start','ابدأ'),()=>{const p=progById(el.dataset.i);p.cycle=p.cycle||{on:3,off:1};p.cycle.start=dayStartMs();save();refresh();toast(_('Cycle restarted','الدورة اتبدأت من جديد'))}),
 cycset:el=>{const p=progById(el.dataset.i);const cur=p.cycle||{on:3,off:1};actionSheet(_('Cycle length','طول الدورة'),[[2,1],[3,1],[4,1],[5,1],[6,1]].map(o=>({label:o[0]+' '+_('training','تمرين')+' + '+o[1]+' '+_('rest','راحة'),cb:()=>{p.cycle={on:o[0],off:o[1],start:cur.start||dayStartMs()};save();refresh()}})))},
 deloadack:el=>{const p=progById(el.dataset.i);p.deloadAt=Date.now();save();refresh();toast(_('Logged. Next deload in 6 weeks.','اتسجل. التخفيف الجاي بعد ٦ أسابيع.'))},
 deloadsnooze:el=>{const p=progById(el.dataset.i);p.deloadAt=Date.now()-35*DAYMS;save();refresh();toast(_('Reminder in a week','هفكرك بعد أسبوع'))},
 deloadrow:el=>{const p=progById(el.dataset.i);actionSheet(_('Deload week','أسبوع التخفيف'),[{label:_('Done this week','عملته الأسبوع ده'),cb:()=>{p.deloadAt=Date.now();save();refresh()}},{label:_('Remind me in a week','فاكرني بعد أسبوع'),cb:()=>{p.deloadAt=Date.now()-35*DAYMS;save();refresh()}}])},
 addbw:()=>{const last=S.bw.slice().sort((a,b)=>b.d-a.d)[0];promptSheet(_('Body weight','وزن الجسم')+' ('+uW()+')',last?dW(last.v):'','',v=>{const n=iW(v);if(!n||n<20||n>400)return toast(_('Invalid value','قيمة غلط'));S.bw=S.bw.filter(b=>dayKey(b.d)!==dayKey(Date.now()));S.bw.push({d:Date.now(),v:n});save();refresh()},1)},
 delbw:el=>confirmSheet(_('Delete this entry?','تحذف التسجيل ده؟'),'',_('Delete','حذف'),()=>{S.bw=S.bw.filter(b=>String(b.d)!==el.dataset.i);save();refresh()},1),
 addmeas:el=>{const k=el.dataset.i;const last=S.meas.filter(m=>m.vals[k]!=null).sort((a,b)=>b.d-a.d)[0];promptSheet(_('Measurement (cm)','المقاس (سم)'),last?last.vals[k]:'','',v=>{const n=parseFloat(v);if(!n||n<5||n>300)return toast(_('Invalid value','قيمة غلط'));S.meas.push({d:Date.now(),vals:{[k]:n}});save();refresh()},1)},
 /* settings */
 setlang:el=>{S.set.lang=el.dataset.i;save();applyLook();refresh()},
 settheme:el=>{S.set.theme=el.dataset.i;save();applyLook();refresh()},
 setunit:el=>{S.set.unit=el.dataset.i;save();refresh()},
 settog:el=>{const k=el.dataset.i;S.set[k]=!S.set[k];save();if(k==='keepOn')keepOn();refresh()},
 setrest:()=>actionSheet(_('Rest timer','وقت الراحة'),[0,30,45,60,90,120,150,180,240,300].map(v=>({label:v?fmtDur(v):_('Off','مقفول'),cb:()=>{S.set.rest=v;save();refresh()}}))),
 export:()=>{const j=JSON.stringify(S);const name='gym-backup-'+new Date().toISOString().slice(0,10)+'.json';
   try{if(N){const b=btoa(unescape(encodeURIComponent(j)));const r=N.saveFile(name,'application/json',b);if(r){S.set.lastBackup=Date.now();save();refresh();confirmSheet(_('Backup saved','النسخة اتحفظت'),_('Saved in your Downloads folder: ','اتحفظت في فولدر Downloads: ')+name,'OK',()=>{})}else toast(_('Could not save','معرفتش أحفظ'))}
   else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([j],{type:'application/json'}));a.download=name;a.click();S.set.lastBackup=Date.now();save();refresh()}}catch(e){toast(_('Could not save','معرفتش أحفظ'))}},
 import:()=>{$('#impf').value='';$('#impf').click()},
 erase:()=>confirmSheet(_('Erase all data?','تمسح كل البيانات؟'),_('Workouts, programs and body logs will be deleted. Back up first.','التمارين والبرامج وسجل الجسم هيتمسحوا. خد نسخة الأول.'),_('Erase everything','امسح كله'),()=>{const l=S.set;localStorage.setItem(KEY+'.prev',JSON.stringify(S));S=defState();S.set=l;save();keepOn();refresh()},1)
};
Object.assign(ACT,NACT);
let NEWEX={};
function vNewEx(){const c=(arr,cur,a,lab)=>`<div class="chips" style="margin-top:0">${arr.map(k=>`<button class="chip ${cur===k?'on':''}" data-a="${a}" data-i="${k}">${lab(k)}</button>`).join('')}</div>`;
  return `<div class="page">${navbar(_('New exercise','تمرين جديد'),{left:`<button class="nbtn" data-a="back">${_('Cancel','إلغاء')}</button>`,right:`<button class="nbtn b" data-a="nex_save">${_('Save','حفظ')}</button>`})}<div style="height:10px"></div>
  <div class="grp"><div class="field"><label>${_('Name','الاسم')}</label><input id="nexn" value="${esc(NEWEX.n)}" placeholder="${_('Exercise name','اسم التمرين')}"></div></div>
  ${sec(_('Main muscle','العضلة الأساسية'))}${c(Object.keys(MN).filter(k=>k!=='fullbody'),NEWEX.p,'nex_p',mname)}
  ${sec(_('Equipment','الأداة'))}${c(Object.keys(EQ),NEWEX.eq,'nex_eq',eqname)}
  ${sec(_('Tracking','نوع التسجيل'))}${c(['w','b','t','c'],NEWEX.log,'nex_log',k=>({w:_('Weight × reps','وزن × عدّات'),b:_('Bodyweight reps','عدّات بوزن الجسم'),t:_('Time','وقت'),c:_('Cardio','كارديو')})[k])}</div>`}
/* ---------- events ---------- */
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const f=ACT[el.dataset.a];if(f){e.stopPropagation();f(el,e)}});
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='libq'){tabSeg.lib.q=t.value;libRefresh();return}
  if(t.id==='pkq'){PK.q=t.value;$('#pklist').innerHTML=pkList();return}
  if(t.dataset&&t.dataset.pf){PROFD[t.dataset.pf]=t.value;const pv=document.getElementById('pfprev');if(pv)pv.innerHTML=profPrev();return}
  if(t.id==='fq'){FPK.q=t.value;const fl=$('#flist');if(fl)fl.innerHTML=foodList();return}
  if(t.id==='fqty'){if(QTY){const v=parseFloat(String(t.value).replace(',','.'));QTY.q=isNaN(v)?0:v;qtyPaint()}return}
  if(t.dataset&&t.dataset.f&&S.active){const s=S.active.entries[+t.dataset.i].sets[+t.dataset.j];const f=t.dataset.f;let v=t.value.replace(',','.');
    if(f==='w'){const n=iW(v);s.w=v===''?'':(isNaN(n)?'':n)}else{const n=parseFloat(v);s.r=v===''?'':(isNaN(n)?'':n)}
    if(s.done){s.done=false;s.pr=[];t.closest('.set').classList.remove('done')}save()}});
document.addEventListener('change',e=>{if(e.target.id==='impf'){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||!Array.isArray(d.workouts)||!d.set)throw 0;
  confirmSheet(_('Restore this backup?','تسترجع النسخة دي؟'),d.workouts.length+' '+_('workouts · replaces current data','تمرين · هتحل محل البيانات الحالية'),_('Restore','استرجاع'),()=>{localStorage.setItem(KEY+'.prev',JSON.stringify(S));S=d;load2();save();applyLook();keepOn();refresh();toast(_('Restored','اتسترجعت'))})}catch(x){toast(_('Not a valid backup file','الملف مش نسخة صالحة'))}};r.readAsText(f)}});
function load2(){const d=defState();S.set=Object.assign(d.set,S.set);for(const k in d)if(S[k]===undefined)S[k]=d[k]}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){const wl=layers.find(l=>l.fn===vWorkout);if(wl&&S.active)draw(wl)}});
/* ---------- init ---------- */
applyLook();renderTab();renderMini();keepOn();
if(S.active&&!S.active.rest)0;
