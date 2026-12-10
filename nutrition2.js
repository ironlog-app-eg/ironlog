'use strict';
/* ---------- nutrition & profile ---------- */
const MEALS=[['b','Breakfast','الفطار'],['l','Lunch','الغدا'],['d','Dinner','العشا'],['s','Snacks','سناكس']];
const FCATS=[['b','Bread & grains','عيش وحبوب'],['r','Rice & pasta','رز ومكرونة'],['m','Meat & chicken','لحوم وفراخ'],['f','Fish','سمك'],['d','Dairy & eggs','ألبان وبيض'],['v','Veg & legumes','خضار وبقوليات'],['fr','Fruit','فاكهة'],['s','Sweets & snacks','حلويات وسناكس'],['k','Drinks','مشروبات'],['p','Nuts & supplements','مكسرات ومكملات']];
const ACTS=[[1.2,'Sedentary','قاعد أغلب اليوم','Office work, little exercise','شغل مكتبي ومفيش رياضة'],
 [1.375,'Light','خفيف','1-2 workouts a week','تمرين أو اتنين في الأسبوع'],
 [1.55,'Moderate','متوسط','3-4 workouts a week','3-4 تمارين في الأسبوع'],
 [1.725,'Active','نشيط','5-6 workouts a week','5-6 تمارين في الأسبوع'],
 [1.9,'Very active','نشيط جدا','Hard training or a physical job','تمرين قوي أو شغل بدني']];
const fdName=f=>AR()?(f.ar||f.en):(f.en||f.ar);
const fdServ=f=>AR()?(f.sa||f.se||''):(f.se||f.sa||'');
const catName=c=>{const x=FCATS.find(y=>y[0]===c);return x?(AR()?x[2]:x[1]):''};
function dkey(ts){const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function dayDate(off){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(off||0));return d}
function dayLog(off){return S.food.log[dkey(dayDate(off).getTime())]||[]}
function dayLogRef(off){const k=dkey(dayDate(off).getTime());if(!S.food.log[k])S.food.log[k]=[];return S.food.log[k]}
function nutSum(l){let k=0,p=0;(l||[]).forEach(x=>{k+=(x.kcal||0)*(x.q||0);p+=(x.pro||0)*(x.q||0)});return{kcal:Math.round(k),pro:Math.round(p)}}
function allFoods(){return FOODS.concat(S.food.custom)}
function foodById(id){return allFoods().find(f=>f.id===id)}
function recentFoods(){const seen={},out=[];Object.keys(S.food.log).sort().reverse().forEach(k=>{(S.food.log[k]||[]).forEach(e=>{const key=(e.en||'')+'|'+(e.kcal||0);if(!seen[key]&&out.length<10){seen[key]=1;out.push(e)}})});return out}
const qtyStr=q=>String(Math.round((q||0)*100)/100);
function goalLabel(g){g=g||(S.prof&&S.prof.goal);return g==='bulk'?_('Gain weight','تخين'):g==='maintain'?_('Maintain','ثبات'):_('Lose fat','تنشيف')}
function profCalc(p){p=p||S.prof;if(!p)return null;const w=+p.w,h=+p.h,a=+p.age;if(!(w>0&&h>0&&a>0))return null;
  const bmr=10*w+6.25*h-5*a+(p.sex==='f'?-161:5);const act=+p.act||1.375;const tdee=bmr*act;
  let adj=0;if(p.goal==='bulk')adj=p.pace==='standard'?400:250;else if(p.goal==='cut')adj=p.pace==='standard'?-500:-300;
  const floor=p.sex==='f'?1200:1500;let target=Math.round((tdee+adj)/10)*10;if(target<floor)target=floor;
  if(p.kcal>0)target=Math.round(p.kcal);
  const pro=Math.round(w*(p.goal==='bulk'?2:p.goal==='cut'?2.2:1.8));
  return{bmr:Math.round(bmr),tdee:Math.round(tdee),target,pro,adj:Math.round(target-tdee)}}
/* ---------- nutrition tab ---------- */
function vNutrition(){const off=tabSeg.nut.off||0,pc=profCalc(),logs=dayLog(off),t=nutSum(logs),d=dayDate(off);
  const lbl=off===0?_('Today','النهاردة'):off===1?_('Yesterday','امبارح'):fDate(d.getTime(),{weekday:'long',day:'numeric',month:'short'});
  const pI=AR()?ic('chev'):ic('back'),nI=AR()?ic('back'):ic('chev');
  const nav=`<div class="daynav"><button class="ib" data-a="nutday" data-j="1">${pI}</button><b>${lbl}</b><button class="ib" data-a="nutday" data-j="-1" style="${off<=0?'opacity:.25':''}">${nI}</button></div>`;
  let card='';
  if(!pc){card=`<div class="card" style="text-align:center;padding:18px 16px"><div style="color:var(--ac);display:flex;justify-content:center;margin-bottom:8px">${ic('flame',30)}</div><b style="font-size:17px">${_('Set up your profile','ظبط بياناتك')}</b><p class="muted" style="margin:6px 0 14px;line-height:1.5">${_('Weight, height, age and goal, so the app can work out your calories.','الوزن والطول والسن والهدف، عشان التطبيق يحسبلك الكالوري.')}</p><button class="btn" data-a="profpage">${_('Set up profile','ظبط البيانات')}</button></div>`}
  else{const left=pc.target-t.kcal,over=left<0;
    const line=over?_('<b>'+nf(-left)+'</b> kcal over your target','زيادة <b>'+nf(-left)+'</b> كالوري عن هدفك'):_('<b>'+nf(left)+'</b> kcal left to eat','فاضل لك <b>'+nf(left)+'</b> كالوري لازم تاكلهم');
    const p1=Math.min(100,t.kcal/pc.target*100),p2=Math.min(100,t.pro/pc.pro*100);
    card=`<div class="card nutcard"><div class="nutline${over?' over':''}">${line}</div><div class="muted" style="font-size:13.5px;margin-top:3px">${_('Eaten','أكلت')} <span class="num">${nf(t.kcal)}</span> ${_('of','من')} <span class="num">${nf(pc.target)}</span> ${_('kcal','كالوري')}</div>
    <div class="bar"><div class="fill${over?' over':''}" style="width:${p1}%"></div></div>
    <div class="nutp"><span>${_('Protein','بروتين')}</span><span class="num">${t.pro} ${_('of','من')} ${pc.pro} ${_('g','جم')}</span></div><div class="bar sm"><div class="fill" style="width:${p2}%"></div></div></div>`}
  const burn=burnCard(S.workouts.filter(w=>dkey(w.start)===dkey(d.getTime())));
  const meals=MEALS.map(m=>{const its=logs.map((x,i)=>({x,i})).filter(o=>o.x.meal===m[0]);
    const mk=Math.round(its.reduce((a,o)=>a+o.x.kcal*o.x.q,0));
    return sec((AR()?m[2]:m[1])+(its.length?' · <span class="num">'+nf(mk)+'</span> '+_('kcal','كالوري'):''))+
    `<div class="grp">${its.map(o=>row({t:esc(fdName(o.x)),st:(o.x.q===1?'':qtyStr(o.x.q)+' × ')+esc(fdServ(o.x))+' · <span class="num">'+nf(o.x.kcal*o.x.q)+'</span> '+_('kcal','كالوري'),a:'fitem',i:o.i,chev:1})).join('')}
    <button class="row addf" data-a="fadd" data-i="${m[0]}"><span class="ic">${ic('plus')}</span><div class="g"><div class="t" style="color:var(--ac)">${_('Add food','ضيف أكل')}</div></div></button></div>`}).join('');
  const foot=pc?sec(_('Your target','هدفك'))+`<div class="grp">${row({icon:'flame',color:'var(--ic-warm)',t:goalLabel(),st:nf(pc.target)+' '+_('kcal','كالوري')+' · '+pc.pro+' '+_('g protein','جم بروتين'),a:'profpage',chev:1})}</div>`:'';
  return `<div class="page"><div class="tbar col"><div class="large">${_('Nutrition','التغذية')}</div>${nav}</div>${card}${burn}${meals}${foot}
  <div class="muted" style="margin:16px 8px 0;line-height:1.5;font-size:12.5px">${_('Calories are estimates from your profile, not medical advice.','الأرقام تقديرية من بياناتك، مش نصيحة طبية.')}</div></div>`}
function homeNutCard(){const pc=profCalc();if(!pc)return '';
  const t=nutSum(dayLog(0)),left=pc.target-t.kcal,over=left<0,pct=Math.min(100,Math.max(0,Math.round(t.kcal/pc.target*100)));
  return `<button class="card nutmin" data-a="tab" data-i="nut" style="flex-direction:column;align-items:stretch;gap:10px;text-align:start"><div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><div style="min-width:0"><div style="font-weight:600">${_('Calories today','كالوري النهاردة')}</div><div class="muted" style="font-size:13px;margin-top:2px">${over?_('over your target','زيادة عن هدفك'):_('left to eat','فاضل تاكلهم')}</div></div><div style="text-align:end;flex:none"><b class="num" style="font-size:24px;${over?'color:var(--red)':''}">${nf(Math.abs(left))}</b><div class="muted num" style="font-size:12px">${nf(t.kcal)} ${_('of','من')} ${nf(pc.target)} · ${pct}%</div></div></div><div class="bar"><div class="fill${over?' over':''}" style="width:${pct}%"></div></div></button>`}
/* ---------- profile ---------- */
let PROFD=null;
function profDraft(){if(!PROFD){const p=S.prof||{};const last=S.bw.slice().sort((a,b)=>b.d-a.d)[0];
  PROFD={w:p.w?dW(p.w):(last?dW(last.v):''),h:p.h?String(p.h):'',age:p.age?String(p.age):'',sex:p.sex||'m',goal:p.goal||'cut',pace:p.pace||'gentle',act:String(p.act||1.375),kcal:p.kcal?String(p.kcal):''}}return PROFD}
function draftProf(){const d=profDraft();const w=iW(d.w),h=parseFloat(d.h),a=parseFloat(d.age);
  return{w:w?+w:0,h:isNaN(h)?0:h,age:isNaN(a)?0:a,sex:d.sex,goal:d.goal,pace:d.pace,act:parseFloat(d.act)||1.375,kcal:parseFloat(d.kcal)||0}}
function profPrev(){const p=draftProf(),c=profCalc(p);
  if(!c)return `<div class="muted" style="text-align:center;padding:8px 0;line-height:1.5">${_('Fill weight, height and age to see your numbers.','اكتب الوزن والطول والسن عشان تشوف أرقامك.')}</div>`;
  return `<div class="pfrow"><span>${_('BMR (at rest)','حرق الجسم في الراحة')}</span><b class="num">${nf(c.bmr)}</b></div>
  <div class="pfrow"><span>${_('Maintenance (with activity)','حرقك اليومي بالنشاط')}</span><b class="num">${nf(c.tdee)}</b></div>
  <div class="pfrow big"><span>${_('Daily target','هدفك اليومي')} · ${goalLabel(p.goal)}</span><b class="num">${nf(c.target)} ${_('kcal','كالوري')}</b></div>
  <div class="pfrow"><span>${_('Protein','بروتين')}</span><b class="num">${c.pro} ${_('g','جم')}</b></div>`}
function vProfile(){const d=profDraft();
  const chip=(f,v,lab)=>`<button class="chip ${String(d[f])===String(v)?'on':''}" data-a="profchip" data-j="${f}" data-i="${v}">${lab}</button>`;
  return `<div class="page">${navbar(_('Profile','بياناتك'),{left:backBtn(),right:`<button class="nbtn b" data-a="profsave">${_('Save','حفظ')}</button>`})}<div style="height:10px"></div>
  <div class="grp">
   <div class="field"><label>${_('Weight','الوزن')}</label><input data-pf="w" inputmode="decimal" value="${esc(d.w)}"><span class="unit">${uW()}</span></div>
   <div class="field"><label>${_('Height','الطول')}</label><input data-pf="h" inputmode="numeric" value="${esc(d.h)}"><span class="unit">${_('cm','سم')}</span></div>
   <div class="field"><label>${_('Age','السن')}</label><input data-pf="age" inputmode="numeric" value="${esc(d.age)}"><span class="unit">${_('years','سنة')}</span></div>
  </div>
  ${sec(_('Sex','النوع'))}<div class="chips">${chip('sex','m',_('Male','ذكر'))}${chip('sex','f',_('Female','أنثى'))}</div>
  ${sec(_('Goal','هدفك'))}<div class="chips">${chip('goal','cut',_('Lose fat','أخس'))}${chip('goal','bulk',_('Gain weight','أتخن'))}${chip('goal','maintain',_('Maintain','أثبت'))}</div>
  ${d.goal!=='maintain'?sec(_('Pace','السرعة'))+`<div class="chips">${chip('pace','gentle',_('Gentle','هادية'))}${chip('pace','standard',_('Standard','أسرع'))}</div>`:''}
  ${sec(_('Activity','مستوى النشاط'))}<div class="grp">${ACTS.map(a=>row({t:AR()?a[2]:a[1],st:AR()?a[4]:a[3],a:'profact',i:a[0],end:String(d.act)===String(a[0])?`<span style="color:var(--ac)">${ic('check',20)}</span>`:''})).join('')}</div>
  ${sec(_('Your numbers','أرقامك'))}<div class="card" id="pfprev">${profPrev()}</div>
  ${sec(_('Custom target','هدف مخصص'))}<div class="grp"><div class="field"><label>${_('Calories','كالوري')}</label><input data-pf="kcal" inputmode="numeric" value="${esc(d.kcal)}" placeholder="${_('Auto','تلقائي')}"><span class="unit">${_('kcal','كالوري')}</span></div></div>
  <div class="muted" style="margin:14px 8px 0;line-height:1.5;font-size:12.5px">${_('These numbers are estimates and not medical advice. If you have a health condition, ask a doctor.','الأرقام دي تقديرية ومش نصيحة طبية. لو عندك حالة صحية، اسأل دكتور.')}</div></div>`}
/* ---------- food picker ---------- */
let FPK={meal:'b',q:'',cat:'all'};
function foodList(){const q=FPK.q.trim().toLowerCase();let l;
  if(FPK.cat==='recent')l=recentFoods();else if(FPK.cat==='mine')l=S.food.custom.slice();else l=allFoods();
  if(FPK.cat!=='recent'&&FPK.cat!=='mine'&&FPK.cat!=='all')l=l.filter(f=>f.cat===FPK.cat);
  if(q)l=l.filter(f=>((f.en||'')+' '+(f.ar||'')).toLowerCase().includes(q));
  if(!l.length)return `<div class="empty" style="padding:26px 10px">${_('No food found','مفيش أكل بالاسم ده')}</div>`;
  const rec=FPK.cat==='recent';
  return l.map((f,i)=>{const mine=!rec&&S.food.custom.some(c=>c.id===f.id);
    return `<div class="row" data-a="fpick" data-i="${rec?'r'+i:f.id}"><div class="g"><div class="t">${esc(fdName(f))}</div><div class="st">${esc(fdServ(f))} · <span class="num">${nf(f.kcal)}</span> ${_('kcal','كالوري')} · ${f.pro} ${_('g','جم')} ${_('protein','بروتين')}</div></div>${mine?`<button class="ib" data-a="fdelcustom" data-i="${f.id}" style="background:none;color:var(--red)">${ic('trash',18)}</button>`:''}</div>`}).join('')}
function openFoodPicker(meal){FPK={meal,q:'',cat:'all'};const chips=`<div class="chips" style="margin-top:10px"><button class="chip on" data-a="fcat" data-i="all">${_('All','الكل')}</button><button class="chip" data-a="fcat" data-i="recent">${_('Recent','آخر حاجة')}</button><button class="chip" data-a="fcat" data-i="mine">${_('Mine','بتاعتي')}</button>${FCATS.map(c=>`<button class="chip" data-a="fcat" data-i="${c[0]}">${AR()?c[2]:c[1]}</button>`).join('')}</div>`;
  sheetBox(`<h4>${_('Add food','ضيف أكل')} · ${mealName(meal)}</h4><div class="search">${ic('search')}<input id="fq" placeholder="${_('Search food','دوّر على أكل')}" autocomplete="off"></div><div id="fchips">${chips}</div><div id="flist" style="max-height:44vh;overflow:auto;margin-top:8px">${foodList()}</div><button class="btn sec2" style="margin-top:10px" data-a="fnew">${ic('plus')}${_('New food','أكل جديد')}</button>`)}
const mealName=k=>{const m=MEALS.find(x=>x[0]===k);return m?(AR()?m[2]:m[1]):''};
/* ---------- quantity sheet ---------- */
let QTY=null;
function qtyNum(){const f=QTY.f,q=QTY.q;return `<div class="num" style="font-size:36px;font-weight:700;line-height:1.1">${nf(f.kcal*q)}</div><div class="muted" style="margin-top:2px">${_('kcal','كالوري')} · ${Math.round(f.pro*q*10)/10} ${_('g protein','جم بروتين')}</div>`}
function qtyChips(){return [0.5,1,1.5,2,3].map(v=>`<button class="chip ${Math.abs(QTY.q-v)<1e-9?'on':''}" data-a="fqset" data-j="${v}">${v}</button>`).join('')}
function qtyPaint(){const n=document.getElementById('qtynum');if(n)n.innerHTML=qtyNum();const c=document.getElementById('qtychips');if(c)c.innerHTML=qtyChips()}
function qtySheet(f,meal,editIdx){QTY={f,meal,editIdx,q:editIdx==null?1:(dayLog(tabSeg.nut.off)[editIdx]||{q:1}).q};
  sheetBox(`<h4>${esc(fdName(f))}</h4><div style="text-align:center"><div id="qtynum">${qtyNum()}</div></div>
  <div class="grp" style="margin-top:14px"><div class="field"><label>${_('Servings','عدد الحصص')}</label><input id="fqty" inputmode="decimal" value="${qtyStr(QTY.q)}"></div></div>
  <div class="muted" style="text-align:center;margin-top:8px;font-size:13px">${_('1 serving','الحصة')}: ${esc(fdServ(f))} · <span class="num">${nf(f.kcal)}</span> ${_('kcal','كالوري')}</div>
  <div class="chips" id="qtychips" style="margin-top:12px;justify-content:center">${qtyChips()}</div>
  <button class="btn" style="margin-top:16px" data-a="fsave">${_('Save','حفظ')}</button>
  ${editIdx!=null?`<button class="btn red" style="margin-top:8px" data-a="fdel">${_('Delete','حذف')}</button>`:''}`)}
/* ---------- new food ---------- */
let NFD={n:'',s:'',k:'',p:''};
function vNewFood(){return `<div class="page">${navbar(_('New food','أكل جديد'),{left:`<button class="nbtn" data-a="back">${_('Cancel','إلغاء')}</button>`,right:`<button class="nbtn b" data-a="fnewsave">${_('Save','حفظ')}</button>`})}<div style="height:10px"></div>
  <div class="grp"><div class="field"><label>${_('Name','الاسم')}</label><input id="fnn" value="${esc(NFD.n)}" placeholder="${_('e.g. Mom chicken','مثلا: فراخ ماما')}"></div>
  <div class="field"><label>${_('Serving','الحصة')}</label><input id="fns" value="${esc(NFD.s)}" placeholder="${_('e.g. 1 plate','مثلا: طبق')}"></div>
  <div class="field"><label>${_('Calories','كالوري')}</label><input id="fnk" inputmode="numeric" value="${esc(NFD.k)}" placeholder="0"><span class="unit">${_('kcal','كالوري')}</span></div>
  <div class="field"><label>${_('Protein','بروتين')}</label><input id="fnp" inputmode="decimal" value="${esc(NFD.p)}" placeholder="0"><span class="unit">${_('g','جم')}</span></div></div>
  <div class="muted" style="margin:14px 8px;line-height:1.5">${_('Saved in your own list under "Mine".','هيتحفظ في قايمة "بتاعتي".')}</div></div>`}
/* ---------- actions ---------- */
const NACT={
 profpage:()=>{PROFD=null;pushLayer(vProfile)},
 profchip:el=>{const f=el.dataset.j,v=el.dataset.i;const d=profDraft();d[f]=v;const l=layers[layers.length-1];if(l)draw(l)},
 profact:el=>{const d=profDraft();d.act=el.dataset.i;const l=layers[layers.length-1];if(l)draw(l)},
 profsave:()=>{const p=draftProf();
   if(!(p.w>=30&&p.w<=250))return toast(_('Weight must be 30-250 kg','الوزن لازم يكون بين 30 و 250 كجم'));
   if(!(p.h>=120&&p.h<=230))return toast(_('Height must be 120-230 cm','الطول لازم يكون بين 120 و 230 سم'));
   if(!(p.age>=14&&p.age<=80))return toast(_('Age must be 14-80','السن لازم يكون بين 14 و 80'));
   S.prof={w:Math.round(p.w*10)/10,h:Math.round(p.h),age:Math.round(p.age),sex:p.sex,goal:p.goal,pace:p.pace,act:p.act,kcal:p.kcal>0?Math.round(p.kcal):0};
   PROFD=null;save();popLayer();refresh();toast(_('Profile saved','البيانات اتحفظت'))},
 nutday:el=>{const n=(tabSeg.nut.off||0)+(+el.dataset.j);tabSeg.nut.off=Math.max(0,Math.min(365,n));renderTab()},
 fadd:el=>openFoodPicker(el.dataset.i),
 fcat:el=>{FPK.cat=el.dataset.i;const c=document.getElementById('fchips');if(c)c.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x.dataset.i===FPK.cat));const l=document.getElementById('flist');if(l)l.innerHTML=foodList()},
 fpick:el=>{const id=el.dataset.i;const f=id[0]==='r'?recentFoods()[+id.slice(1)]:foodById(id);if(!f)return;qtySheet(f,FPK.meal,null)},
 fitem:el=>{const i=+el.dataset.i;const e=dayLog(tabSeg.nut.off)[i];if(!e)return;qtySheet(e,e.meal,i)},
 fqset:el=>{QTY.q=+el.dataset.j;const inp=document.getElementById('fqty');if(inp)inp.value=qtyStr(QTY.q);qtyPaint()},
 fsave:()=>{if(!(QTY.q>0))return toast(_('Enter a quantity','اكتب الكمية'));
   const log=dayLogRef(tabSeg.nut.off);
   if(QTY.editIdx==null){const f=QTY.f;log.push({id:uid(),meal:QTY.meal,fid:f.id||'',en:f.en||'',ar:f.ar||'',se:f.se||'',sa:f.sa||'',kcal:+f.kcal||0,pro:+f.pro||0,q:QTY.q})}
   else{const e=log[QTY.editIdx];if(e)e.q=QTY.q}
   QTY=null;closeSheet();save();refresh()},
 fdel:()=>{const log=dayLog(tabSeg.nut.off);if(QTY&&QTY.editIdx!=null)log.splice(QTY.editIdx,1);QTY=null;closeSheet();save();refresh()},
 fnew:()=>{NFD={n:'',s:'',k:'',p:''};pushLayer(vNewFood)},
 fnewsave:()=>{const n=$('#fnn').value.trim(),s=$('#fns').value.trim(),k=parseFloat($('#fnk').value),p=parseFloat($('#fnp').value)||0;
   if(!n)return toast(_('Enter a name','اكتب الاسم'));
   if(!(k>=0)||isNaN(k))return toast(_('Enter the calories','اكتب الكالوري'));
   const f={id:'c'+uid(),en:n,ar:n,se:s||'1',sa:s||'1',kcal:Math.round(k),pro:Math.round(p*10)/10,cat:'x',custom:1};
   S.food.custom.push(f);NFD={n:'',s:'',k:'',p:''};save();popLayer();
   const l=document.getElementById('flist');if(l)l.innerHTML=foodList();
   qtySheet(f,FPK.meal,null)},
 fdelcustom:el=>{const id=el.dataset.i;confirmSheet(_('Delete this food?','تحذف الأكل ده؟'),_('Logged days stay as they are.','اللي سجلته هيفضل زي ما هو.'),_('Delete','حذف'),()=>{closeSheet();S.food.custom=S.food.custom.filter(c=>c.id!==id);save();const l=document.getElementById('flist');if(l)l.innerHTML=foodList()},1)}
};
