const $=s=>document.querySelector(s), key='mgc-v1', names=['equipment','exercises','rules','swaps','plans','language']
let db={version:1,ar:0,history:[],gear:{}},volatile=false
try{db=JSON.parse(localStorage.getItem(key))||db}catch{volatile=true}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{volatile=true}}
let E,X,R,S,P,L,page='home',chosen=0,w,idx=0,rest=0,mode='',notice='',excluded=[],pending
const t=(e,a)=>db.ar?a:e,l=a=>a[db.ar],word=k=>l(L[k]),name=id=>l(X[id].name)
const b=(txt,act,c='')=>'<button class="'+c+'" data-act="'+act+'">'+txt+'</button>'
const row=(n,title,sub,act)=>b('<i>'+n+'</i><span>'+title+'<small>'+sub+'</small></span>'+(db.ar?'‹':'›'),act,'line')
const pic=(m)=>'<svg viewBox="0 0 180 130" fill="none" stroke="#256455" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="'+({leg:'M20 110H160M40 105L30 60M40 90H70M68 100L138 60M130 37L147 80',push:'M20 110H160M46 108V24H130V65H110M60 47V90H98M76 90V110',pull:'M20 110H160M35 90H76M54 90V110M101 110V55M92 46V72M150 110V30M150 59H123',mill:'M12 104H160L150 92H20ZM129 92L147 35H101M147 35L159 21',walk:'M19 102Q87 130 90 70T163 22'}[m])+'"/><circle class="pulse" fill="#ffb479" stroke="white" stroke-width="3" cx="'+({leg:48,push:72,pull:98,mill:143,walk:90}[m])+'" cy="'+({leg:90,push:90,pull:57,mill:35,walk:70}[m])+'" r="12"/></svg>'
const art='<svg viewBox="0 0 160 160"><circle cx="90" cy="83" r="65" fill="#2c574c"/><g transform="rotate(30 80 80)"><rect x="52" y="23" width="58" height="61" rx="22" fill="none" stroke="#d4f495" stroke-width="12"/><rect x="31" y="61" width="100" height="79" rx="36" fill="#d4f495"/><path d="M49 101Q51 82 66 80" stroke="white" stroke-width="6" fill="none" stroke-linecap="round"/></g><path fill="#ffb479" d="M29 23l5 15 15 5-15 5-5 15-5-15-15-5 15-5z"/></svg>'
const status=m=>m==='walk'?t('No machine','بدون جهاز'):[t('Unconfirmed','غير مؤكد'),t('Available','متاح'),t('Unavailable','غير متاح')][db.gear[m]||0]
const plan=i=>P[i].slice(2), title=i=>l(P[i]), unit=x=>x.minutes?t('min','دقائق'):t('reps','تكرارات')
const dose=x=>x.sets+' × '+(x.minutes||x.reps)+' '+unit(x)
function home(){
let i=chosen
return '<div class="hero">'+art+'<small>'+t('YOUR SESSION','جلستك')+' · 0'+(i+1)+'</small><h1>'+title(i)+'</h1><p>'+plan(i).length+t(' steps · Easy',' خطوات · سهل')+'</p>'+b(w?t('Resume session','متابعة الجلسة'):t('Start workout','ابدئي التمرين'),w?'work':'check','lime')+'</div>'+b(t('Choose another session','اختاري جلسة أخرى'),'week')+'<h2>'+t('In this session','في هذه الجلسة')+'</h2>'+plan(i).map((id,j)=>row(j+1,name(id),dose(X[id]),'detail:'+id)).join('')}
const warning=()=>'<p class="warn">'+word('stop')+'</p>'
function check(){return '<h1>'+t('How do you feel?','كيف تشعرين؟')+'</h1><article>'+t('Any pain or discomfort today?','هل تشعرين بأي ألم أو انزعاج اليوم؟')+b(t('Yes · stop here','نعم · توقفي هنا'),'halt')+b(t('No · continue','لا · متابعة'),'review','primary')+'</article>'+warning()+b(t('Practice only · no exercise or history','تجربة فقط · دون تمرين أو تسجيل'),'demo')}
function review(){return '<h1>'+t('Before you start','قبل البداية')+'</h1><p>'+t('Get a qualified professional to assess past injuries, settings and each movement first. Only continue with clearance for this session. Exclude any restricted areas below.','استشيري مختصًا لتقييم الإصابات السابقة وضبط الأجهزة وكل حركة أولاً. تابعي فقط بعد الموافقة على هذه الجلسة. حددي المناطق الممنوعة.')+'</p>'+['knee','back','shoulder'].map((k,i)=>b((excluded.includes(k)?'✓ ':'')+t(['Knee','Back','Shoulder'][i],['الركبة','الظهر','الكتف'][i]),'limit:'+k,excluded.includes(k)?'active':'')).join('')+b(t('Cleared for remaining exercises','حصلت على موافقة للتمارين المتبقية'),'begin','primary')+b(t('No clearance · practice only','بدون موافقة · تجربة فقط'),'demo')}
function eligible(id){let x=X[id];return x.level<=R.maxLevel&&x.goal===R.goal&&!R.blocked.includes(id)&&!R.limits[x.pattern].some(k=>excluded.includes(k))}
function options(id){return (S[id]||[]).filter(a=>eligible(a)&&X[a].pattern===X[id].pattern&&X[a].target===X[id].target&&X[a].level<=X[id].level&&(X[a].machine==='walk'||db.gear[X[a].machine]===1)&&!w.busy.includes(X[a].machine))}
function guide(id){
let x=X[id],m=x.machine,e=E[m]
return '<div class="visual">'+pic(m)+'<small>'+t('Illustration only · no verified demo','رسم توضيحي فقط · لا يوجد عرض معتمد')+'</small></div><h2>'+e[db.ar]+'</h2><span class="pill">'+status(m)+'</span><p>'+e[2+db.ar]+'</p>'+dose(x)+'<p>'+ (x.minutes?t('Easy pace. Keep breathing comfortably.','بسرعة خفيفة مع تنفس مريح.'):t('Warm up first. Use only a light, approved load and range. Move slowly and breathe freely.','قومي بالإحماء أولاً. استخدمي وزنًا خفيفًا ومدى حركة يحدده المختص. تحركي ببطء وتنفس طبيعي.'))+'</p>'}
function work(){
let item=w.items[idx],id=item.id,x=X[id],m=x.machine,unavailable=db.gear[m]===2||!eligible(id)
let h='<small>'+(w.demo?t('PRACTICE','تجربة'):title(w.plan))+' · '+(idx+1)+' / '+w.items.length+'</small><progress value="'+w.items.filter(done).length+'" max="'+w.items.length+'"></progress><h1>'+name(id)+'</h1>'
if(mode==='swap'||unavailable){
let a=options(id)
h+='<article>'+t('Only choose an alternative cleared for you and available now.','اختاري فقط بديلًا متاحًا وافق عليه المختص.')+(a.length?a.map(k=>b(name(k)+' · '+dose(X[k]),'use:'+k,'primary')).join(''):'<p>'+t('No suitable alternative confirmed.','لا يوجد بديل مناسب مؤكد.')+'</p>')+(!unavailable?b(word('back'),'work'):'')+'</article>'
}else if(done(item))h+='<article>'+t('Step closed','انتهت الخطوة')+b(t('Next','التالي'),'next','primary')+'</article>'
else{
h+=(m!=='walk'?b(word('busy'),'swap','lime'):'')+guide(id)+warning()
if(rest>Date.now())h+=b(t('Rest','راحة')+' <span id="timer">'+Math.ceil((rest-Date.now())/1000)+'</span> s · '+t('End rest','إنهاء الراحة'),'endrest')
else h+='<div class="row"><label>'+unit(x)+'<input id="amount" type="number" min="1" max="999" value="'+(x.minutes||x.reps)+'"></label>'+(!x.minutes?'<label>'+t('Load (kg, optional)','الوزن (كجم، اختياري)')+'<input type="number" step="0.1" min="0" max="999" id="load"></label>':'')+'</div>'+b(t('Complete set ','إتمام المجموعة ')+(item.sets.length+1)+' / '+x.sets,'set','primary')
}
return h+(!done(item)?'<div class="row">'+b(word('later'),'later')+b(word('skip'),'skip')+'</div>':'')+(idx?b(t('Previous','السابق'),'prev'):'')+b(t('End session early','إنهاء الجلسة مبكرًا'),'exit')}
function done(i){return i.skip||i.sets.length>=X[i.id].sets}
function next(){mode='';let n=w.items.findIndex((v,j)=>j>idx&&!done(v));idx=n<0?w.items.findIndex(v=>!done(v)):n;if(idx<0)finish();else page='work'}
function finish(){
let count=w.items.filter(v=>v.sets.length).length
if(!w.demo&&count){db.history.unshift({date:Date.now(),plan:w.plan,items:w.items});save()}
notice=w.demo?t('Practice finished · nothing saved','انتهت التجربة دون تسجيل'):count?t('Session saved','تم حفظ الجلسة'):t('No sets recorded','لم تسجلي مجموعات')
w=null;rest=0;page='log';excluded=[]}

let detail
function log(){return '<h1>'+word('log')+'</h1>'+b(t('Export backup','تصدير نسخة احتياطية'),'export')+'<label class="file">'+t('Import backup','استيراد نسخة احتياطية')+'<input hidden type="file" accept=".json" id="import"></label>'+ (db.history.map(s=>'<article><b>'+title(s.plan)+'</b> · '+new Date(s.date).toLocaleDateString(db.ar?'ar-EG':'en-GB')+s.items.map(i=>'<p>'+name(i.id)+' · '+i.sets.map(v=>v.amount+' '+unit(X[i.id])+(v.kg!=null?' / '+v.kg+t(' kg',' كجم'):'')).join(', ')+(i.skip?' '+t('Skipped','تم التخطي'):'')+'</p>').join('')+'</article>').join('')||t('No sessions yet.','لا توجد جلسات بعد.'))}
function gym(){return '<h1>'+word('gym')+'</h1>Technogym · '+t('Check each machine at your gym.','تحققي من كل جهاز في النادي.')+Object.entries(X).map(([id,x])=>{let m=x.machine;return '<article>'+guide(id)+(m==='walk'?'':'<select aria-label="'+name(id)+'" data-m="'+m+'">'+[t('Unconfirmed','غير مؤكد'),t('Available','متاح'),t('Unavailable','غير متاح')].map((s,i)=>'<option value="'+i+'" '+((db.gear[m]||0)===i?'selected':'')+'>'+s+'</option>').join('')+'</select>')+'</article>'}).join('')}
function render(){
document.documentElement.dir=db.ar?'rtl':'ltr';document.documentElement.lang=db.ar?'ar':'en';$('#lang').innerText=t('العربية','English')
$('nav').innerHTML=['home','week','gym','log'].map((k,j)=>b('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="'+['M3 10L12 3L21 10V21H15V14H9V21H3Z','M3 5H21V21H3ZM3 10H21M8 2V8M16 2V8','M2 9V15M6 5V19M6 12H18M18 5V19M22 9V15','M3 12A9 9 0 1 0 5 6L2 9M2 3V9H8M12 6V12L16 15'][j]+'"/></svg>'+word(k),k,page===k?'active':'')).join('')
$('#view').innerHTML=(volatile?'<p class="warn">'+t('Storage unavailable. Export before closing.','التخزين غير متاح. صدّري قبل الإغلاق.')+'</p>':'')+(notice?'<p role="status" class="pill">'+notice+'</p>':'')+({
home,week:()=>'<h1>'+t('Weekly plan','الخطة الأسبوعية')+'</h1>'+t('Three sessions plus one optional. Leave a full day between strength sessions.','ثلاث جلسات وأخرى اختيارية. اتركي يومًا كاملاً بين جلستي المقاومة.')+P.map((p,i)=>row(i+1,title(i),plan(i).map(name).join(' · '),'choose:'+i)).join(''),
check,review,work,gym,log,detail:()=>'<h1>'+name(detail)+'</h1>'+guide(detail)+warning()+b(word('back'),'home'),
halt:()=>'<h1>'+t('Pause today','خذي راحة اليوم')+'</h1>'+t('Get professional advice before resuming.','استشيري مختصًا قبل العودة.')+warning()+b(word('back'),'home')})[page]()+(pending&&!w?b(t('Update ready · reload','تحديث متاح · إعادة التحميل'),'update'):'')
}
document.onclick=e=>{
let target=e.target.closest('button');if(!target)return
let [a,v]=(target.dataset.act||'lang').split(':'),item=w?.items[idx]
notice=''
switch(a){
case 'lang':db.ar=1-db.ar;save();break
case 'choose':if(w){page='work';break}chosen=+v;page='home';break
case 'detail':detail=v;page='detail';break
case 'limit':excluded=excluded.includes(v)?excluded.filter(k=>k!==v):[...excluded,v];break
case 'begin':case 'demo':if(a==='demo')excluded=[]
w={plan:chosen,demo:a==='demo',busy:[],items:plan(chosen).map(id=>({id,sets:[],skip:false}))};idx=0;page='work';mode='';break
case 'swap':mode='swap';break
case 'use':w.busy.push(X[item.id].machine);if(item.sets.length){item.skip=true;w.items.splice(++idx,0,{id:v,sets:[],skip:false})}else item.id=v;mode='';break
case 'prev':idx--;mode='';break
case 'later':if(w.items.filter(i=>!done(i)).length===1){notice=t('Last step. Resume from Today when ready.','آخر خطوة. تابعي من اليوم عندما تكونين جاهزة.');page='home';mode='';break}w.items.splice(idx,1);w.items.push(item);idx--;next();break
case 'skip':item.skip=true;next();break
case 'set':let amount=+$('#amount').value,kg=$('#load')?.value
if(!Number.isInteger(amount)||amount<1||amount>999||$('#load')?.validity.badInput||+kg<0||+kg>999){alert(t('Check your numbers','راجعي الأرقام'));return}
item.sets.push({amount,kg:kg?+kg:null});rest=Date.now()+R.rest*1000;if(done(item))next();break
case 'endrest':rest=0;break
case 'next':next();break
case 'exit':if(confirm(t('End now and keep completed sets?','إنهاء الآن وحفظ المجموعات المكتملة؟')))finish();break
case 'export':let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));link.download='gym-backup.json';link.click();return
case 'update':pending.postMessage('activate');return
default:page=a;mode=''
}
render();if(!['lang','limit','endrest'].includes(a))scrollTo(0,0)}
document.onchange=async e=>{
let el=e.target
if(el.dataset.m){db.gear[el.dataset.m]=+el.value;save();render()}
if(el.id==='import'&&el.files.length)try{
let f=el.files[0];if(f.size>5000000)throw Error()
let z=JSON.parse(await f.text())
if(z.version!==1||!Array.isArray(z.history)||!z.history.every(s=>Number.isFinite(s.date)&&Number.isInteger(s.plan)&&P[s.plan]&&s.items.every(i=>Object.hasOwn(X,i.id)&&typeof i.skip==='boolean'&&i.sets.every(r=>Number.isFinite(r.amount)&&(r.kg===null||Number.isFinite(r.kg)))))||!Object.entries(z.gear).every(([k,v])=>Object.hasOwn(E,k)&&[0,1,2].includes(v)))throw Error()
if(confirm(t('Merge sessions and restore machine settings?','دمج الجلسات واستعادة إعدادات الأجهزة؟'))){db.history=[...new Map([...z.history,...db.history].map(s=>[s.date,s])).values()].sort((a,b)=>b.date-a.date);db.gear=z.gear;save();render()}
}catch{alert(t('Invalid backup','نسخة غير صالحة'))}}
setInterval(()=>{if($('#timer')){let n=Math.ceil((rest-Date.now())/1000);if(n>0)$('#timer').innerText=n;else render()}},500)
async function init(){
;[E,X,R,S,P,L]=window.bundle||await Promise.all(names.map(k=>fetch(k+'.json').then(r=>r.json())))
render()
if(location.protocol!=='file:'&&'serviceWorker' in navigator){
let sw=navigator.serviceWorker,controlled=!!sw.controller
sw.oncontrollerchange=()=>{if(controlled&&!w)location.reload()}
let r=await sw.register('./sw.js')
function ready(){if(r.waiting&&sw.controller){pending=r.waiting;if(!w)render()}}
ready();r.onupdatefound=()=>{r.installing.onstatechange=ready}
window.addEventListener('online',()=>r.update());window.addEventListener('focus',()=>r.update().catch(()=>{}))
}}
init()

