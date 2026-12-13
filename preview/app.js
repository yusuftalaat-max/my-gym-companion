'use strict'
const $=s=>document.querySelector(s), key='mgc-preview-2'
let D,E,X,R,S,L,P,M,db,w,page='home',draft,chosen,err='',waiting,offline=!navigator.onLine
const t=(a,b)=>db.ar?b:a,l=a=>a[+db.ar],word=k=>l(L[k]),nameOf=id=>l(X[id].name)
const b=(s,a,c='',disabled=false)=>'<button type="button" data-do="'+a+'" class="'+c+'" '+(disabled?'disabled':'')+'>'+s+'</button>'
const primary=(s,a,d=false)=>b(s,a,'main',d),tag=s=>'<span class="tag">'+s+'</span>'
const row=(n,h,s,a)=>b('<i>'+n+'</i><span>'+h+'<small>'+s+'</small></span>'+(db.ar?'‹':'›'),a,'line')
const day=date=>{let d=new Date(date);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
function recommend(){
 let last=db.history.find(h=>h.plan<3&&h.complete!==false&&h.items.some(i=>i.sets.length))
 let i=last?(last.plan+1)%3:0
 const strength=db.history.find(h=>h.items.some(j=>j.sets.length&&X[j.id].reps))
 if(i!==1&&strength&&day(Date.now())-day(strength.date)<2)return 1
 return i
}
function save(){
 db.active=w
 try{localStorage.setItem(key,JSON.stringify(db))}catch{err=t('Storage full or disabled. Export before leaving.','التخزين ممتلئ أو معطل. صدّري البيانات قبل المغادرة.')}
}
function valid(z){
 return [1,2].includes(z.version)&&Array.isArray(z.history)&&z.history.every(h=>Number.isSafeInteger(h.date)&&Number.isInteger(h.plan)&&P[h.plan]&&Array.isArray(h.items)&&h.items.every(i=>typeof i.id==='string'&&Object.hasOwn(X,i.id)&&Array.isArray(i.sets)&&i.sets.every(v=>Number.isFinite(v.amount)&&(v.kg==null||Number.isFinite(v.kg)))))&&Object.entries(z.gear).every(([k,v])=>Object.hasOwn(E,k)&&[0,1,2].includes(v))
}
const has=(id,areas)=>[...R.limits[X[id].pattern],...(X[id].extra||[])].some(k=>areas.includes(k))
function eligible(id,demo=false){
 let a=X[id]
 return !!a&&a.level<=R.maxLevel&&a.goal===R.goal&&!R.blocked.includes(id)&&!has(id,db.areas)&&(demo||db.allowed.includes(id))
}
const status=id=>db.gear[X[id].machine]||0
const label=n=>[t('Unconfirmed','غير مؤكد'),t('Available','متاح'),t('Unavailable','غير متاح')][n]
const current=()=>w.todo[0]
function options(id){
 let a=X[id]
 return (S[id]||[]).filter(k=>{
 let x=X[k]
 return eligible(id,w.demo)&&eligible(k,w.demo)&&a.pattern===x.pattern&&a.target===x.target&&x.level<=a.level&&x.machine!==a.machine&&status(k)!==2&&!w.busy.includes(x.machine)
 }).sort((a,b)=>status(b)-status(a))
}
function loadFor(id){
 for(let h of db.history)for(let i of h.items)if(i.id===id)for(let v of [...i.sets].reverse())if(v.kg!=null)return v.kg
 return null
}
const kg=()=>t('kg','كجم'),reps=()=>t('reps','تكرارات'),unit=id=>X[id].minutes?t('min','دقائق'):reps()
const dose=id=>(X[id].minutes||X[id].reps)+' '+unit(id)
const loaded=id=>!!X[id].reps&&!['chair','wall'].includes(id)
const clock=seconds=>[Math.floor(seconds/60),seconds%60].map(v=>String(v).padStart(2,'0')).join(':')
const left=()=>Math.max(0,Math.ceil((w.until-Date.now())/1000))
function speak(s){
 if(!db.voice||!window.speechSynthesis||!s)return
 try{
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(s);u.lang=t('en-US','ar-SA')
 const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith(u.lang.slice(0,2))&&v.localService)
 if(v)u.voice=v
 u.onerror=e=>{if(['canceled','interrupted'].includes(e.error))return;let el=$('[data-do=sound]');if(el)el.textContent=t('Voice unavailable','الصوت غير متاح')}
 speechSynthesis.speak(u)
 }catch{}
}
function home(){
 let i=chosen??recommend(),ids=P[i].slice(2)
 return '<section class="hero"><small>'+t('NEXT SESSION','الجلسة التالية')+' · 0'+(i+1)+'</small><h1>'+l(P[i])+'</h1>'+ids.length+t(' steps · Easy pace',' خطوات · إيقاع هادئ')+b(t('Start workout','ابدئي التمرين'),'start','mint')+'</section>'+
 b(t('Practice without exercising','تجربة دون تمرين'),'demo')+'<h2>'+t('Your route','خطواتك')+'</h2>'+ids.map((id,j)=>row(j+1,nameOf(id),(!eligible(id)&&db.assessed?t('Excluded','مستبعد'):dose(id)),'view:'+id)).join('')+b(t('Assessment & restrictions','التقييم والقيود'),'profile','link')+
 '<small>'+t('Preview 2 · Practice until assessed.','نسخة تجريبية ٢ · للتجربة حتى التقييم.')+'</small>'
}
function profile(){
 const box=(k,v,txt,on)=>'<label class="choice"><input type="checkbox" data-group="'+k+'" value="'+v+'" '+(on?'checked':'')+'>'+txt+'</label>'
 return '<h1>'+t('Your limits','حدود الحركة')+'</h1><p>'+t('Get a professional assessment first. Include old injuries until cleared. Changes are saved on this device.','اطلبي تقييمًا من مختص أولاً. أبقي الإصابات السابقة ضمن القيود حتى السماح بالحركة. تُحفظ الخيارات على جهازك.')+'</p><article><b>'+t('Restricted areas','المناطق الممنوعة')+'</b>'+Object.keys(R.areas).map(k=>box('areas',k,l(R.areas[k]),draft.areas.includes(k))).join('')+'</article><article><b>'+t('Only tick exercises individually cleared by a professional, including alternatives.','حددي فقط التمارين التي وافق عليها المختص بشكل فردي، بما فيها البدائل.')+'</b>'+Object.keys(X).filter(id=>!has(id,draft.areas)).map(id=>box('allowed',id,nameOf(id),draft.allowed.includes(id))).join('')+'</article>'+primary(word('save'),'saveProfile')+b(word('back'),'home')
}
function check(){
 return '<h1>'+t('How do you feel today?','كيف تشعرين اليوم؟')+'</h1><article><p>'+t('Pain, unusual symptoms or a change in your restrictions?','هل يوجد ألم أو أعراض غير معتادة أو تغير في القيود؟')+'</p>'+primary(t('Feeling well · continue','بخير · متابعة'),'go')+b(t('Pain or discomfort · stop','ألم أو انزعاج · توقفي'),'pain','danger')+b(t('My limits changed','تغيّرت القيود'),'profile')+'</article><p class="alert">'+word('stop')+'</p>'+b(word('back'),'home')
}
function openSession(demo){
 let plan=chosen??recommend(),todo=[],items=[]
 for(let id of P[plan].slice(2)){
 let it={id,sets:[],skip:false}
 if(eligible(id,demo))todo.push(it)
 else items.push({...it,skip:true})
 }
 if(!todo.length){page='none';return}
 w={plan,demo,todo,items,busy:[],started:Date.now(),phase:'ready'}
 prepare()
}
function prepare(){
 if(!w.todo.length){finish(false);return}
 let i=current()
 w.phase=status(i.id)===2?'swap':'ready'
 w.until=null;w.seconds=w.demo?8:X[i.id].minutes*60||0
 w.kg=loadFor(i.id);w.count=X[i.id].reps||0
 page='work'
}
function finish(partial){
 let count=w.items.filter(i=>i.sets.length).length
 if(!w.demo&&count){
 db.history.unshift({date:Date.now(),plan:w.plan,items:[...w.items,...w.todo.map(i=>({...i,skip:true}))],complete:!partial})
 }
 page=w.demo?'practiced':count?'done':'empty'
 w=null;chosen=null
}
function step(skip){
 const i=w.todo.shift()
 i.skip=skip
 if(!skip)i.sets.push({amount:X[i.id].minutes||w.count,kg:loaded(i.id)?w.kg:null})
 w.items.push(i)
 if(!skip&&w.todo.length){w.phase='rest';w.until=Date.now()+1000*(w.demo?5:R.rest)}
 else prepare()
}
function pause(){
 w.seconds=left();w.until=null;w.phase='paused'
}
const purpose=id=>l({walk:['Easy cardio','مشي خفيف'],legs:['Leg strength','تقوية الساقين'],push:['Chest push','دفع بالصدر'],pull:['Back pull','سحب بالظهر']}[X[id].pattern])
function machineLink(id){
 let p=M[id][2]
 return p?'<a href="https://www.technogym.com/en-SA/product/'+p+'.html" target="_blank" rel="noopener">'+t('Technogym photo ↗','صورة تكنوجيم ↗')+'</a>':''
}
// The publisher retains control over playback. Keep links usable if embeds fail.
let clips={},clipStore
async function initClips(){
 if(!window.indexedDB)return
 const req=indexedDB.open('mgc-local-clips',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('clips')
 req.onsuccess=()=>{
 clipStore=req.result
 let cur=clipStore.transaction('clips').objectStore('clips').openCursor()
 cur.onsuccess=()=>{
 let c=cur.result
 if(c){clips[c.key]=URL.createObjectURL(c.value);c.continue()}
 else if(Object.keys(clips).length)render(false)
 }
 }
}
function changeClip(id,file){
 let tx=clipStore.transaction('clips','readwrite'),s=tx.objectStore('clips')
 if(file)s.put(file,id);else s.delete(id)
 tx.oncomplete=()=>{
 if(clips[id])URL.revokeObjectURL(clips[id])
 if(file)clips[id]=URL.createObjectURL(file);else delete clips[id]
 render(false)
 }
 tx.onabort=()=>alert(t('Video could not be saved','تعذر حفظ المقطع'))
}
function monitorPlayer(){
 const frame=$('iframe')
 if(!frame)return
 let attempts=0
 const origin='https://www.youtube-nocookie.com'
 const receive=e=>{
 if(e.origin!==origin||e.source!==frame.contentWindow)return
 try{
 let packet=JSON.parse(e.data)
 if(['onReady','initialDelivery','infoDelivery'].includes(packet.event)){
 frame.classList.add('visible');frame.previousElementSibling.hidden=true
 }
 if(packet.event==='onError')fallback()
 }catch{}
 }
 const fallback=()=>{
 if(!frame.isConnected)return
 frame.classList.remove('visible')
 frame.previousElementSibling.hidden=false
 frame.previousElementSibling.innerHTML='<b>'+t('Video unavailable here','تعذر عرض المقطع')+'</b><p>'+t('Use the source below or your own saved clip.','استخدمي رابط المصدر أدناه أو مقطعك المحفوظ.')+'</p>'+b(t('Try player','جرّبي المشغل'),'player')
 }
 window.addEventListener('message',receive)
 let pulse=setInterval(()=>{
 if(!frame.isConnected){clearInterval(pulse);window.removeEventListener('message',receive);return}
 if(frame.classList.contains('visible')||attempts>20)return
 frame.contentWindow.postMessage(JSON.stringify({event:'listening',id:1}),origin)
 if(++attempts===21)fallback()
 },250)
}
function visual(id){
 let [video,source,product]=M[id],photo=db.photos[id],external='https://www.youtube.com/watch?v='+video
 let clip=clips[id]?'<video controls playsinline muted autoplay loop src="'+clips[id]+'"></video>':offline?'<p class="note">'+t('Offline · video needs internet','الفيديو يحتاج إلى اتصال بالإنترنت')+'</p>':'<div class="player"><div class="fallback">'+t('Loading demonstration…','جارٍ تحميل العرض…')+'</div><iframe title="'+nameOf(id)+'" src="https://www.youtube-nocookie.com/embed/'+video+'?enablejsapi=1&playsinline=1&loop=1&playlist='+video+'&rel=0&hl='+t('en','ar')+'" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>'
 return '<figure>'+(photo?'<img alt="'+nameOf(id)+'" src="'+photo+'"><details><summary>'+t('Watch demonstration','عرض الحركة')+'</summary>'+clip+'</details>':clip)+'<figcaption class="between"><a href="'+external+'" target="_blank" rel="noopener">'+source+' ↗</a>'+machineLink(id)+'</figcaption></figure>'
}
function guide(id){
 let e=E[X[id].machine]
 return '<p class="compact"><b>'+e[db.ar]+'</b> · '+e[2+db.ar]+' '+M[id][3+db.ar]+'</p>'
}
function view(){
 let id=detail
 return '<h1>'+nameOf(id)+'</h1>'+visual(id)+guide(id)+'<p>'+t('Reference only. Exact model at Al Falah unverified. Follow only assessed settings and range.','للمرجع فقط. الموديل في فرع الفلاح غير مؤكد. التزمي بإعدادات ومدى الحركة حسب التقييم.')+'</p>'+selectGear(id)+'<label class="btn">'+t('Add your machine photo','أضيفي صورة الجهاز')+'<input class="file" type="file" accept="image/*" id="photo"></label><small>'+t('Empty equipment only, where permitted. Saved on this device.','صوّري الجهاز دون أشخاص وحيث يُسمح فقط. تُحفظ الصورة على جهازك.')+'</small>'+(db.photos[id]?b(t('Remove photo','حذف الصورة'),'remove'):'')+(clipStore?'<label class="btn">'+t('Add a private demo video','أضيفي مقطع شرح خاصًا')+'<input class="file" type="file" id="clip" accept="video/mp4,video/webm"></label><small>'+t('Only clips you may use. Check technique with a professional.','استخدمي مقاطع مرخّصة لك وراجعي الحركة مع مختص.')+'</small>'+(clips[id]?b(t('Remove clip','حذف المقطع'),'removeClip'):''):'')+b(word('back'),originPage,'main')
}
function selectGear(id){
 return '<select aria-label="'+nameOf(id)+'" data-gear="'+X[id].machine+'">'+[0,1,2].map(n=>'<option value="'+n+'" '+(status(id)===n?'selected':'')+'>'+label(n)+'</option>').join('')+'</select>'
}
function swap(){
 let id=current().id,a=options(id)
 return '<h1>'+nameOf(id)+'</h1>'+tag(status(id)===2?label(2):t('Busy now','مشغول الآن'))+
 (a.length?'<h2>'+t('Try this instead','جرّبي هذا البديل')+'</h2>'+a.map(k=>'<article><b>'+nameOf(k)+'</b> · '+dose(k)+'<p>'+purpose(k)+' · '+label(status(k))+'</p>'+guide(k)+primary(status(k)?t('Use this alternative','استخدمي البديل'):t('Available here · use it','متاح هنا · استخدميه'),'use:'+k)+(status(k)?'':b(t('Not here','غير موجود'),'absent:'+k))+'</article>').join(''):'<p class="alert">'+t('No eligible option. Check availability and clearance after the session, or skip now.','لا يوجد بديل مناسب. راجعي التوفر والموافقة بعد الجلسة أو تخطي الآن.')+'</p>')+
 b(word('later'),'later')+b(word('skip'),'skip')+
 (status(id)!==2?b(t('Missing at this gym','غير موجود في النادي'),'missing'):'')+b(t('Available now · return','متاح الآن · عودة'),'found')
}
function adjust(id){
 const field=(k,v,title,step,min)=>'<label>'+title+'<input type="number" inputmode="decimal" min="'+min+'" max="999" step="'+step+'" id="'+k+'" value="'+(v??'')+'"></label>'
 return '<details><summary>'+w.count+' '+reps()+' · '+(loaded(id)?w.kg==null?t('Light approved load','وزن خفيف معتمد'):w.kg+' '+kg():t('Body weight','وزن الجسم'))+' ✎</summary><div class="row">'+field('count',w.count,reps(),1,1)+(loaded(id)?field('kg',w.kg,kg(),0.1,0):'')+'</div><small>'+t('Previous load if recorded. Use only your approved range.','آخر وزن مسجل إن وُجد. التزمي بالمدى المسموح.')+'</small></details>'
}
function work(){
 let it=current(),id=it.id,m=X[id].machine,phase=w.phase,rest=phase==='rest',cardio=!!X[id].minutes
 const stop=b(t('Pain · stop','ألم · توقفي'),'pain','danger'),exit=b(t('End session','إنهاء الجلسة'),'end','link')
 let h='<div class="between">'+tag(w.demo?t('Practice · no activity','تجربة · دون تمرين'):l(P[w.plan]))+'<small>'+ (w.items.length+1)+' / '+(w.items.length+w.todo.length)+'</small></div><div class="steps">'+[...w.items,...w.todo].map((v,i)=>'<i class="'+(i<w.items.length?'past':i===w.items.length?'now':'')+'"></i>').join('')+'</div>'
 let actions='',body=''
 if(phase==='swap')body=swap()
 else if(phase==='deferred')body='<h1>'+t('Last step on hold','الخطوة الأخيرة مؤجلة')+'</h1>'+nameOf(id)+primary(t('Check again','تحققي مجددًا'),'retry')+b(word('skip'),'skip')
 else if(rest){
 body='<section class="hero"><small>'+t('Rest · breathe easily','راحة · تنفسي بهدوء')+'</small><div class="timer" id="clock">'+clock(left())+'</div></section><h2>'+t('Next · ','التالي · ')+nameOf(id)+'</h2>'+guide(id)+visual(id)
 actions=b(t('End rest · see next step','إنهاء الراحة وعرض التالي'),'ready')
 }else if(['running','paused','elapsed'].includes(phase)){
 body='<h1>'+nameOf(id)+'</h1><section class="hero"><small>'+({running:t('Time left','الوقت المتبقي'),paused:t('Paused','متوقف مؤقتًا'),elapsed:t('Time is up','انتهى الوقت')})[phase]+'</small><div class="timer" id="clock">'+clock(phase==='running'?left():w.seconds)+'</div>'+M[id][3+db.ar]+'</section>'
 actions=phase==='elapsed'?primary(t('Finished safely · log walk','انتهيت بأمان · سجّلي المشي'),'complete'):phase==='running'?primary(t('Pause','إيقاف مؤقت'),'pause'):primary(t('Resume timer','استئناف المؤقت'),'timer')
 if(phase==='paused')actions+=b(word('skip'),'skip')
 if(phase==='elapsed')actions+=b(t('Did not finish · skip','لم أكمل · تخطي'),'skip')
 }else{
 body='<h1>'+(it.deferred?t('Return · ','عودة · '):'')+nameOf(id)+'</h1>'+visual(id)+guide(id)+(cardio?'':adjust(id))
 let busy=b(m==='walk'?t('Route unavailable','المسار غير متاح'):word('busy'),'busy','mint')
 if(!cardio&&!w.items.some(i=>X[i.id].minutes&&i.sets.length))body+='<small>'+t('Warm up first as advised.','ابدئي بالإحماء حسب إرشادات المختص.')+'</small>'
 let start=cardio?primary(t('Start timer · ','ابدئي المؤقت · ')+clock(w.seconds),'timer'):primary(t('Set complete','أتممت المجموعة'),'complete')
 actions=start+busy+'<div class="row">'+b(word('later'),'later')+b(word('skip'),'skip')+'</div>'
 }
 return h+body+'<div class="dock">'+actions+'<div class="row">'+stop+exit+'</div></div>'
}
function log(){
 return '<h1>'+word('log')+'</h1>'+db.history.map(h=>'<article><b>'+l(P[h.plan])+'</b> · '+new Date(h.date).toLocaleDateString(t('en-GB','ar-EG'))+(h.complete===false?t(' · Partial',' · جزئي'):'')+h.items.map(i=>'<p>'+nameOf(i.id)+' · '+i.sets.map(v=>v.amount+' '+unit(i.id)+(v.kg!=null?' / '+v.kg+' '+kg():'')).join(', ')+(i.skip?' '+word('skip'):'')+'</p>').join('')+'</article>').join('')+(!db.history.length?t('No sessions yet','لا توجد جلسات بعد'):'')+b(t('Export history','تصدير السجل'),'export')+'<label class="btn">'+t('Import backup','استيراد نسخة احتياطية')+'<input class="file" type="file" id="import" accept=".json"></label><small>'+t('History and availability only. Photos and assessment stay here.','السجل والتوفر فقط. الصور والتقييم على الجهاز.')+'</small>'
}
let detail,originPage
const pages={
 home,profile,check,work,log,view,
 week:()=>'<h1>'+word('week')+'</h1>'+t('Separate strength days by a full rest day. The fourth session is optional.','اتركي يوم راحة كاملاً بين تمارين المقاومة. الجلسة الرابعة اختيارية.')+P.map((p,i)=>row(i+1,l(p),p.slice(2).map(nameOf).join(' · '),'choose:'+i)).join(''),
 gym:()=>'<h1>'+word('gym')+'</h1>'+t('Reference models only. Mark what you find at Al Falah. Tap for photos and setup.','موديلات مرجعية فقط. حددي المتاح في الفلاح. اضغطي للصور والضبط.')+Object.keys(X).map(id=>row('›',nameOf(id),label(status(id))+' · '+l(E[X[id].machine]),'view:'+id)).join('')+'<a href="media.md">Media · المصادر</a>',
 halt:()=>'<h1>'+t('Stop and rest','توقفي واستريحي')+'</h1><p class="alert">'+word('stop')+'</p>'+t('Get professional advice before returning. Review your limits again.','استشيري مختصًا قبل العودة وراجعي القيود.')+b(word('home'),'home'),
 none:()=>'<h1>'+t('No cleared steps','لا توجد خطوات مسموحة')+'</h1>'+b(t('Review limits','راجعي القيود'),'profile')+b(word('home'),'home'),
 empty:()=>'<h1>'+t('No sets recorded','لم تُسجّل مجموعات')+'</h1>'+b(word('home'),'home'),
 practiced:()=>'<h1>'+t('Practice finished','انتهت التجربة')+'</h1>'+t('No history saved.','لم تُسجّل الجلسة.')+primary(word('home'),'home'),
 done:()=>'<section class="hero"><small>'+t('Saved on this device','حُفظت على جهازك')+'</small><h1>'+t('Session saved','تم حفظ الجلسة')+'</h1>'+t('Next session · ','الجلسة التالية · ')+l(P[recommend()])+'</section>'+primary(word('log'),'log')+b(word('home'),'home')
}
function render(announce=true){
 document.documentElement.lang=t('en','ar');document.documentElement.dir=t('ltr','rtl')
 $('header').innerHTML='<img src="../icon.svg" alt=""><span>'+t('Gym Companion','رفيقة النادي')+'</span>'+(window.speechSynthesis?b(t('Voice','الصوت')+(db.voice?' ✓':''),'sound'):'')+b(t('العربية','English'),'lang')
 $('main').innerHTML=(err?'<p class="alert">'+err+'</p>':'')+(waiting&&!w?b(t('Update ready · reload','تحديث جاهز · إعادة تحميل'),'update'):'')+pages[page]()
 $('nav').innerHTML=!w&&['home','week','gym','log'].includes(page)?['home','week','gym','log'].map(k=>b(word(k),k,k===page?'mint':'')).join(''):''
 monitorPlayer()
 if(announce){
 scrollTo(0,0)
 let cue=$('h1')?.textContent||t('Voice on','الصوت مفعّل')
 if(w&&w.phase==='ready')cue+=' . '+$('.compact').textContent+' . '+dose(current().id)
 if(w&&w.phase==='rest')cue=t('Rest. Next ','راحة. التالي ')+nameOf(current().id)
 if(w&&w.phase==='elapsed')cue=t('Time is up. Stop safely.','انتهى الوقت. توقفي بأمان.')
 speak(cue)
 }
}
function tick(){
 if(!w||!['running','rest'].includes(w.phase))return
 let n=left()
 if(n){if(w.phase==='running'&&w.seconds!==n){w.seconds=n;save()}if($('#clock'))$('#clock').textContent=clock(n);return}
 if(w.phase==='rest')prepare()
 else{w.phase='elapsed';w.seconds=0}
 save();render()
}
document.onclick=e=>{
 let el=e.target.closest('[data-do]');if(!el)return
 let [a,v]=el.dataset.do.split(':'),it=w&&current()
 err=''
 switch(a){
 case 'player':$('iframe').classList.add('visible');$('.fallback').hidden=true;return
 case 'removeClip':changeClip(detail,null);return
 case 'lang':db.ar=1-db.ar;break
 case 'sound':db.voice=!db.voice;if(!db.voice)speechSynthesis.cancel();break
 case 'start':a=db.assessed?'check':'profile';if(a==='check'){page=a;break}
 case 'profile':draft={areas:[...db.areas],allowed:[...db.allowed]};page='profile';break
 case 'saveProfile':db.areas=draft.areas;db.allowed=draft.allowed.filter(id=>!has(id,draft.areas));db.assessed=db.allowed.length>0;page=db.assessed?'check':'home';break
 case 'choose':chosen=+v;page='home';break
 case 'view':detail=v;originPage=page;page='view';break
 case 'remove':delete db.photos[detail];break
 case 'demo':case 'go':openSession(a==='demo');break
 case 'pain':if(w)finish(true);db.assessed=false;db.allowed=[];page='halt';break
 case 'end':if(!confirm(t('End this session?','إنهاء الجلسة؟')))return;finish(true);break
 case 'busy':w.phase='swap';break
 case 'missing':db.gear[X[it.id].machine]=2;break
 case 'found':db.gear[X[it.id].machine]=1;prepare();break
 case 'absent':db.gear[X[v].machine]=2;break
 case 'use':
 if(!options(it.id).includes(v))return
 db.gear[X[v].machine]=1;w.busy.push(X[it.id].machine);it.id=v;prepare();break
 case 'later':if(w.todo.length===1){w.phase='deferred';break}
 it.deferred=true;w.todo.push(w.todo.shift());prepare();break
 case 'retry':case 'ready':prepare();break
 case 'skip':step(true);break
 case 'timer':w.phase='running';w.until=Date.now()+w.seconds*1000;break
 case 'pause':pause();break
 case 'complete':
 for(let k of ['count','kg'])if($('#'+k)&&!$('#'+k).reportValidity())return
 step(false);break
 case 'export':{
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify({version:2,history:db.history,gear:db.gear})],{type:'application/json'}));link.download='gym-backup-r2.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);return}
 case 'update':waiting.postMessage('activate');return
 default:page=a
 }
 save();render()
}
document.oninput=e=>{
 let el=e.target
 if(w&&['count','kg'].includes(el.id)&&el.validity.valid){w[el.id]=el.value===''?(el.id==='kg'?null:X[current().id].reps):+el.value;save()}
}
document.onchange=async e=>{
 let el=e.target,g=el.dataset.group
 if(g){
 draft[g]=el.checked?[...draft[g],el.value]:draft[g].filter(k=>k!==el.value)
 if(g==='areas'){draft.allowed=draft.allowed.filter(id=>!has(id,draft.areas));render(false)}
 return
 }
 if(el.dataset.gear){db.gear[el.dataset.gear]=+el.value;save();return}
 if(!el.files?.length)return
 try{
 const f=el.files[0]
 if(el.id==='clip'){
 if(!['video/mp4','video/webm'].includes(f.type)||!document.createElement('video').canPlayType(f.type))throw Error()
 changeClip(detail,f);return
 }
 if(el.id==='photo'){
 let id=detail
 if(!/^image\/(png|jpeg|webp)$/.test(f.type))throw Error()
 let im=await createImageBitmap(f),c=document.createElement('canvas'),r=Math.min(1,720/Math.max(im.width,im.height))
 c.width=im.width*r;c.height=im.height*r;c.getContext('2d').drawImage(im,0,0,c.width,c.height)
 db.photos[id]=c.toDataURL('image/jpeg',.74);im.close()
 }else{
 if(f.size>5000000)throw Error()
 let z=JSON.parse(await f.text());if(!valid(z))throw Error()
 if(!confirm(t('Merge history and restore equipment settings?','دمج السجل واستعادة إعدادات الأجهزة؟')))return
 db.history=[...new Map([...z.history,...db.history].map(h=>[h.date,h])).values()].sort((a,b)=>b.date-a.date);db.gear=z.gear
 }
 save();render()
 }catch{alert(t('Cannot read file. Use a valid backup or JPEG, PNG or WebP photo.','تعذر قراءة الملف. اختاري نسخة صالحة أو صورة مناسبة.'))}
}
async function init(){
 D=await fetch('library.json').then(r=>r.json())
 ;({equipment:E,exercises:X,rules:R,swaps:S,language:L,plans:P,media:M}=D)
 db={version:2,history:[],gear:{},ar:0,allowed:[],areas:[],assessed:false,photos:{},voice:false}
 try{
 let saved=JSON.parse(localStorage.getItem(key))
 if(saved&&valid(saved))db=saved
 else{
 let old=JSON.parse(localStorage.getItem('mgc-v1'))
 if(old&&valid(old)){db.history=old.history;db.gear=old.gear;db.ar=+!!old.ar}
 }
 }catch{err='Storage unavailable · التخزين غير متاح'}
 w=db.active||null
 if(w){
 page='work'
 if(w.phase==='running'){w.phase='paused';w.until=null}
 if(w.phase==='paused'&&!w.seconds){w.phase='elapsed';w.seconds=0}
 if(w.phase==='rest'&&!left())prepare()
 }
 save();render(false);initClips();setInterval(tick,250)
 document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&w?.phase==='running'){pause();save();render(false)}
 if(!document.hidden)tick()
 })
 window.addEventListener('pagehide',()=>{if(w?.phase==='running'){pause();save()}})
 window.addEventListener('pageshow',e=>{if(e.persisted)render(false)})
 for(const s of ['online','offline'])window.addEventListener(s,()=>{offline=!navigator.onLine;render(false)})
 if('serviceWorker' in navigator){
 let sw=navigator.serviceWorker
 sw.oncontrollerchange=()=>{if(waiting&&!w)location.reload()}
 let reg=await sw.register('./sw.js',{scope:'./'})
 const check=()=>{if(reg.waiting){waiting=reg.waiting;if(!w)render(false)}}
 check();reg.onupdatefound=()=>{let worker=reg.installing;worker?.addEventListener('statechange',check)}
 window.addEventListener('focus',()=>reg.update().catch(()=>{}))
 }
}
init().catch(e=>{if(!$('main').children.length)$('main').textContent='Reconnect and reload · اتصلي بالإنترنت وأعيدي التحميل';console.error(e)})