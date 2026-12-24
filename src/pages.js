// صفحات الشاشة والأوفرلاي — HTML عربي RTL، بلا إطار عمل.
// الهوية (الاسم، الشعار، الموقع، إنستغرام، الشعار النصي، التبرع) تأتي كلها
// من settings.identity التي تُضبط من مركز التحكم؛ لا معلومات حية هنا.
const sharedCss = `
:root{--teal:#1b4b49;--teal-d:#0d2b29;--mustard:#d6a62a;--mustard-l:#f0d27a;--ink:#13211f}
*{box-sizing:border-box}body{margin:0;font-family:'IBM Plex Sans Arabic',system-ui,sans-serif}
`;

export const screenPage = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>شاشة المأتم</title>
<style>${sharedCss}
html,body{height:100%;background:#0d1c1b;color:#fff;overflow:hidden}
#stage{position:absolute;left:50%;top:50%;width:1920px;height:1080px;transform-origin:50% 50%;overflow:hidden;background:var(--teal-d)}
.bg{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transition:opacity 1.6s}
.bg.on{opacity:1}.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,54,52,.15),rgba(18,54,52,.88) 80%)}
.top{position:absolute;top:48px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:flex-start}
.top img{height:110px}.clock{direction:ltr;font-size:88px;font-weight:700;line-height:1;text-align:left}
.clock small{display:block;direction:rtl;text-align:left;font-size:28px;color:var(--mustard-l);margin-top:10px}
.box{position:absolute;right:72px;bottom:150px;width:880px;padding:38px 46px;background:rgba(18,54,52,.92);border:2px solid var(--mustard);border-radius:28px}
.day{font-size:52px;font-weight:700;color:var(--mustard-l)}.date,.hijri{margin-top:8px;font-size:34px}.hijri{color:var(--mustard)}
.occ{margin-top:24px;padding-top:20px;border-top:1px solid rgba(255,255,255,.22);font-size:46px;font-weight:700;line-height:1.35}
.partner{margin-top:20px;font-size:27px;color:rgba(255,255,255,.88)}
.donate{position:absolute;left:72px;bottom:150px;width:470px;padding:30px;background:rgba(255,255,255,.96);color:var(--ink);text-align:center;border-radius:30px;border:3px solid var(--mustard)}
.donate b{font-size:34px;color:var(--teal)}.donate p{font-size:26px;margin:14px 0 0}
.prayer{font-size:36px;line-height:1.9}.prayer b{color:var(--mustard-l)}
.ticker{position:absolute;left:0;right:0;bottom:0;height:84px;background:rgba(13,43,41,.95);display:flex;align-items:center;overflow:hidden;border-top:3px solid var(--mustard)}
.ticker .label{background:var(--mustard);color:var(--ink);font-weight:700;font-size:28px;padding:0 28px;height:100%;display:flex;align-items:center}
.ticker .move{white-space:nowrap;font-size:30px;animation:tick 40s linear infinite;padding-inline-start:40px}
@keyframes tick{from{transform:translateX(0)}to{transform:translateX(50%)}}
.emergency{position:absolute;inset:0;background:rgba(120,10,10,.93);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:80px;z-index:30}
.emergency strong{font-size:64px;color:#ffd7d7}.emergency p{font-size:72px;font-weight:700;line-height:1.4}
.badge{position:absolute;top:48px;left:50%;transform:translateX(-50%);background:#b91c1c;color:#fff;font-size:30px;font-weight:700;padding:10px 34px;border-radius:999px;z-index:20}
.badge.dua{background:var(--teal)}
.lower{position:absolute;right:72px;bottom:170px;z-index:15;background:linear-gradient(90deg,transparent,rgba(13,43,41,.94) 18%);border-inline-start:8px solid var(--mustard);padding:22px 36px;border-radius:16px}
.lower b{font-size:52px;display:block}.lower span{font-size:32px;color:var(--mustard-l)}
.duacap{position:absolute;left:50%;transform:translateX(-50%);bottom:130px;width:1500px;text-align:center;z-index:16;background:rgba(0,0,0,.72);border-radius:22px;padding:30px 48px}
.duacap small{color:var(--mustard-l);font-size:26px}.duacap p{font-size:54px;font-weight:700;line-height:1.6;margin:8px 0 0}
.blackout{position:fixed;inset:0;background:#000;z-index:50}
.hidden{display:none!important}
</style></head><body>
<div id="stage">
  <div class="bg on" style="background:radial-gradient(1200px 700px at 80% 20%,#1b4b49,#0d2b29)"></div>
  <div class="shade"></div>
  <div class="top"><div style="display:flex;align-items:center;gap:24px"><img id="logo" alt="" style="display:none"><div id="brandName" style="font-size:44px;font-weight:700"></div></div><div class="clock" id="clock">--:--<small id="clockDay"></small></div></div>
  <div class="badge hidden" id="badge"></div>
  <section class="box" id="box"></section>
  <section class="donate" id="donate"><b id="campTitle">ساهم في الوقف</b><p id="campGoal"></p><p id="campUrl"></p><p id="campQr">امسح رمز التبرع من موقع المأتم</p></section>
  <section class="box hidden" id="customBox" style="width:1200px;text-align:center"><img id="customImg" style="max-width:100%;max-height:640px;border-radius:18px"><div class="occ" id="customTitle"></div><div class="partner" id="customText" style="font-size:34px;line-height:1.6"></div></section>
  <div class="lower hidden" id="lower"><b id="speaker"></b><span id="majlis"></span></div>
  <div class="duacap hidden" id="duacap"><small id="duaName"></small><p id="duaLine"></p></div>
  <footer class="ticker" id="ticker"><div class="label" id="tickerLabel"></div><div class="move" id="tickerMove"></div></footer>
  <div class="emergency hidden" id="emergency"><strong>إعلان عاجل</strong><p id="emergencyText"></p></div>
</div>
<div class="blackout hidden" id="blackout"></div>
<script>
const screenId=new URLSearchParams(location.search).get('screen')||'hall';
const $=id=>document.getElementById(id);
let feed=null,state=null,idx=0,paused=false,lastNav=0,bgI=0,lastFeedPull=0;
const SET=()=>state?.settings||{};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tvSlides(){const tv=feed?.tv;if(!tv?.playlist?.length)return null;
 return tv.playlist.map(x=>x.kind==='design'
  ?{id:'tvdesign:'+x.id,duration:x.seconds||14,custom:{title:x.label,text:x.caption||'',imageUrl:x.image}}
  :{id:'tv:'+(x.key||x.kind),duration:x.seconds||14,tvKey:x.key||x.kind,label:x.label})}
function slideList(){const fromFeed=tvSlides();if(fromFeed)return fromFeed;const st=SET();let list=(st.builtinSlides||[{id:'occasion'},{id:'prayer'},{id:'donate'},{id:'partner'},{id:'message'}]).filter(b=>b.enabled!==false&&!(b.id==='prayer'&&st.prayer?.show===false)).map(b=>({id:b.id,duration:b.duration||st.slideDurationDefault||14}));
 const grp=st.screensMeta?.[screenId]?.group||'';const now=new Date().toISOString();
 for(const c of st.customSlides||[]){if(c.enabled===false)continue;if(c.group&&c.group!==screenId&&c.group!==grp)continue;if(c.from&&now<c.from)continue;if(c.to&&now>c.to)continue;list.push({id:'custom:'+c.id,duration:c.duration||14,custom:c})}
 for(const n of st.news||[]){if(n.enabled===false||n.showAs==='ticker')continue;if(n.expires&&now>n.expires)continue;
  list.push({id:'news:'+n.id,duration:n.duration||14,custom:{title:n.title,text:n.text,imageUrl:n.imageUrl,r2Key:n.r2Key}})}
 return list.length?list:[{id:'occasion',duration:14}]}
function applySettings(){const st=SET(),th=st.theme||{};const r=document.documentElement.style;
 if(th.primary)r.setProperty('--teal',th.primary);if(th.accent)r.setProperty('--mustard',th.accent);if(th.background)r.setProperty('--teal-d',th.background);
 const idn=st.identity||{};document.title='شاشة '+(idn.name||'المأتم');$('brandName').textContent=idn.name||'';
 $('tickerLabel').textContent=idn.name||'';const lg=$('logo');
 if(idn.logoUrl){lg.src=idn.logoUrl;lg.style.display=''}else lg.style.display='none';
 if(th.bgImage)document.querySelectorAll('.bg').forEach(b=>{b.style.background='';b.style.backgroundImage='url('+th.bgImage+')'});
 $('stage').style.zoom=th.fontScale||1;
 $('tickerMove').style.animationDuration=(st.tickerSpeed||40)+'s';
 const cap=$('duacap');cap.querySelector('p').style.fontSize=(st.dua?.captionSize||54)+'px';
 cap.style.bottom=st.dua?.captionPosition==='top'?'auto':'130px';cap.style.top=st.dua?.captionPosition==='top'?'150px':'auto';
 const ct=st.content||{};if(ct.campaignTitle)$('campTitle').textContent=ct.campaignTitle;
 $('campGoal').textContent=ct.campaignGoal||'';$('campUrl').textContent=ct.campaignUrl||idn.donateUrl||idn.website||'';
 $('campQr').textContent=ct.qrLink||'امسح رمز التبرع من موقع المأتم';}
try{feed=JSON.parse(localStorage.getItem('matam-feed')||'null')}catch(e){}
async function pullFeed(){lastFeedPull=Date.now();const u=SET().feed?.url;if(!u)return;try{const r=await fetch(u);if(r.ok){feed=await r.json();localStorage.setItem('matam-feed',JSON.stringify(feed))}}catch(e){}}
function today(){if(!feed?.days)return null;const d=new Date(Date.now()+3*3600e3).toISOString().slice(0,10);return feed.days.find(x=>x.date>=d)||feed.days[0]}
function adjPrayer(t,k){const off=SET().prayer?.offsets?.[k]||0;const[h,m]=t.prayer[k].split(':').map(Number);const tot=(h*60+m+off+1440)%1440;return String(Math.floor(tot/60)).padStart(2,'0')+':'+String(tot%60).padStart(2,'0')}
function prayerCountdown(t){if(!t?.prayer||SET().prayer?.countdown===false)return'';const now=new Date(Date.now()+3*3600e3);const mins=now.getUTCHours()*60+now.getUTCMinutes();
 for(const[k,label]of[['fajr','الفجر'],['sunrise','الشروق'],['dhuhr','الظهر'],['maghrib','المغرب']]){const[h,m]=adjPrayer(t,k).split(':').map(Number);const diff=h*60+m-mins;if(diff>0)return 'باقي على '+label+' '+Math.floor(diff/60)+' ساعة و'+(diff%60)+' دقيقة'}return''}
function tvSlideHtml(key,t,s){const tv=feed?.tv||{};const d=tv.dashboard||{};
 const money=v=>v==null?'—':Number(v).toLocaleString('ar-BH');
 const head=(title,sub='')=>'<div class="day">'+esc(title)+'</div>'+(sub?'<div class="date">'+esc(sub)+'</div>':'');
 const list=(items,fn)=>items?.length?items.map(fn).join(''):'<div class="occ">—</div>';
 switch(key){
  case 'occasion':return head(tv.occasion?.text||t?.occasions?.[0]?.title||'مناسبة اليوم',tv.occasion?.hijri||t?.hijri?.text||'')+(tv.occasion?.line?'<div class="occ">'+esc(tv.occasion.line)+'</div>':'')+(tv.occasion?.program?'<div class="partner">'+esc(tv.occasion.program)+'</div>':'');
  case 'intro':return head(tv.campaign?.title||'الحملة',tv.campaign?.description||'')+'<div class="occ">المجموع '+money(d.total?.raised)+' من '+money(d.total?.target)+' د.ب</div>'+(d.total?.percent!=null?'<div class="partner">أُنجز '+esc(d.total.percent)+'٪</div>':'');
  case 'stage':return head(d.stage?.title||'المرحلة الحالية')+'<div class="occ">المحصّل '+money(d.stage?.raised)+' · الهدف '+money(d.stage?.target)+' · المتبقي '+money(d.stage?.remaining)+' د.ب</div>'+(tv.activeScope?'<div class="partner">'+esc([].concat(tv.activeScope).join(' · '))+'</div>':'');
  case 'stages':return head('مراحل الحملة')+list(d.segments,x=>'<div class="partner">'+esc(x.title||x.name||'')+' — '+esc(x.percent??'')+'٪</div>');
  case 'project':return head('المشروع',tv.campaign?.description||'')+(tv.license?'<div class="partner">ترخيص: '+esc(tv.license)+'</div>':'');
  case 'donate':return head(tv.payment?.label||'ساهم الآن')+(tv.payment?.iban?'<div class="occ" dir="ltr">'+esc(tv.payment.iban)+'</div>':'')+'<div class="partner">'+esc(SET().identity?.donateUrl||SET().identity?.website||'')+'</div>';
  case 'prayer':return t?head('أوقات الصلاة')+'<div class="prayer">الفجر <b>'+adjPrayer(t,'fajr')+'</b> · الشروق <b>'+adjPrayer(t,'sunrise')+'</b><br>الظهر <b>'+adjPrayer(t,'dhuhr')+'</b> · المغرب <b>'+adjPrayer(t,'maghrib')+'</b></div><div class="occ">'+prayerCountdown(t)+'</div>':head('أوقات الصلاة');
  case 'calendar':return head('تقويم المأتم',t?t.weekday+' · '+t.hijri.text:'')+list(tv.calendar?.upcoming||tv.calendar?.next,x=>'<div class="partner">'+esc(x.title||'')+' — '+esc(x.date||x.iso||'')+'</div>');
  case 'calendar_get':return head('خذ التقويم معك')+'<div class="occ">'+esc(SET().identity?.calendarUrl||SET().identity?.website||'')+'</div>';
  case 'matams':return head('المآتم المشاركة')+list(tv.participation?.items,x=>'<div class="partner">'+esc(x.name||x.title||'')+'</div>');
  case 'programs':return head('البرامج القادمة')+list(tv.programs,x=>'<div class="partner">'+esc(x.title)+(x.speaker?' — '+esc(x.speaker):'')+'</div>');
  case 'news':return head('الأخبار')+list(tv.news,x=>'<div class="partner">'+esc(x.title)+'</div>');
  case 'videos':return head('المكتبة المرئية')+list(tv.videos,x=>'<div class="partner">'+esc(x.title)+'</div>');
  case 'contacts':return head('تواصل معنا')+list(tv.contacts,x=>'<div class="partner">'+esc(x.label||x.name||'')+' '+esc(x.value||x.phone||'')+'</div>')+(tv.phone?'<div class="partner" dir="ltr">'+esc(tv.phone)+'</div>':'')+(tv.instagram?'<div class="partner">@'+esc(tv.instagram)+'</div>':'');
  case 'journey':return head('رحلة البناء','من الأعمدة إلى التكسية');
  case 'numbers':return head('الأرقام الكبيرة')+'<div class="occ">المجموع '+money(d.total?.raised)+' · المتبقي '+money(d.total?.remaining)+' د.ب</div>';
  default:return head(key);
 }}

function render(){
 const t=today(),s=state||{};
 $('blackout').classList.toggle('hidden',s.mode!=='off');
 $('emergency').classList.toggle('hidden',!(s.mode==='emergency'&&s.emergencyText));
 $('emergencyText').textContent=s.emergencyText||'';
 const badge=$('badge');badge.classList.toggle('hidden',!['live','dua'].includes(s.mode));
 badge.textContent=s.mode==='live'?'بث مباشر':'دعاء';badge.className='badge'+(s.mode==='dua'?' dua':'')+( ['live','dua'].includes(s.mode)?'':' hidden');
 $('lower').classList.toggle('hidden',!(s.overlayShow&&s.speakerName));
 $('speaker').textContent=s.speakerName||'';$('majlis').textContent=s.majlisTitle||'';
 const showDua=s.duaShow&&s.duaLine;
 $('duacap').classList.toggle('hidden',!showDua);
 if(showDua){$('duaName').textContent=s.duaName+' · '+(s.duaIndex+1)+'/'+s.duaTotal;$('duaLine').textContent=s.duaLine}
 applySettings();
 const list=slideList().filter(x=>{const sch=s.slideSchedule?.[x.id];if(!sch)return true;const now=new Date().toISOString();return(!sch.from||now>=sch.from)&&(!sch.to||now<=sch.to)});
 const curObj=(s.pinnedSlide&&list.find(x=>x.id===s.pinnedSlide))||list[idx%list.length]||{id:'occasion'};
 const cur=curObj.id;window.__curDuration=curObj.duration||14;
 $('customBox').classList.toggle('hidden',!curObj.custom);
 if(curObj.custom){const c=curObj.custom;$('customImg').src=c.imageUrl||(c.r2Key?'/media/'+c.r2Key:'');$('customImg').style.display=(c.imageUrl||c.r2Key)?'':'none';$('customTitle').textContent=c.title||'';$('customText').textContent=c.text||''}
 $('donate').classList.toggle('hidden',cur!=='donate');
 let html='';
 if(curObj.tvKey)html=tvSlideHtml(curObj.tvKey,t,s);
 else if(t){
  if(cur==='prayer')html='<div class="day">أوقات الصلاة</div><div class="prayer">الفجر <b>'+adjPrayer(t,'fajr')+'</b> · الشروق <b>'+adjPrayer(t,'sunrise')+'</b><br>الظهر <b>'+adjPrayer(t,'dhuhr')+'</b> · المغرب <b>'+adjPrayer(t,'maghrib')+'</b></div><div class="occ">'+prayerCountdown(t)+'</div>';
  else if(cur==='partner')html='<div class="day">شريك اليوم</div><div class="occ">'+(s.overridePartner||t.partner?.name||'—')+'</div>';
  else if(cur==='message')html='<div class="day">رسالة اليوم</div><div class="occ">'+(s.overrideMessage||SET().identity?.slogan||'')+'</div>';
  else html='<div class="day">'+t.weekday+'</div><div class="date">'+t.gregorian+'</div><div class="hijri">'+t.hijri.text+'</div><div class="occ">'+(s.overrideOccasion||t.occasions?.map(o=>o.title).join(' · ')||'')+'</div>'+(s.overridePartner||t.partner?'<div class="partner">شريك اليوم: '+(s.overridePartner||t.partner.name)+'</div>':'');
 }
 const idn=SET().identity||{};
 if(!t&&!curObj.custom&&!curObj.tvKey){ // وضع الديمو: بلا Feed تظهر الهوية المضبوطة
  if(cur==='partner')html='<div class="day">تواصل معنا</div><div class="occ">'+esc(idn.website||'')+'</div>'+(idn.instagram?'<div class="partner">@'+esc(idn.instagram)+'</div>':'');
  else if(cur==='message')html='<div class="day">رسالة اليوم</div><div class="occ">'+esc(s.overrideMessage||idn.slogan||'')+'</div>';
  else if(cur==='prayer')html='<div class="day">أوقات الصلاة</div><div class="occ">اربط رابط Feed من مركز التحكم لعرض الأوقات الحية</div>';
  else html='<div class="day">'+esc(idn.name||'المأتم')+'</div><div class="occ">'+esc(s.overrideOccasion||idn.slogan||'')+'</div>'+(idn.website?'<div class="partner">'+esc(idn.website)+'</div>':'');}
 $('box').innerHTML=html;$('box').classList.toggle('hidden',cur==='donate'||!!curObj.custom);
 const lines=[...(s.tickerCustom?s.tickerCustom.split('\\n').filter(Boolean):[]),s.overrideMessage,t?.occasions?.[0]?.title,idn.slogan,idn.website,idn.instagram?'@'+idn.instagram:''].filter(Boolean);
 const st=s.settings||{},th=st.theme||{};const r=document.documentElement.style;
 if(th.primary)r.setProperty('--teal',th.primary);if(th.accent)r.setProperty('--mustard',th.accent);
 $('tickerMove').style.animationDuration=(st.tickerSpeed||40)+'s';
 const cap=$('duacap');cap.querySelector('p').style.fontSize=(st.dua?.captionSize||52)+'px';
 cap.style.bottom=st.dua?.captionPosition==='top'?'auto':'120px';cap.style.top=st.dua?.captionPosition==='top'?'130px':'auto';
 $('ticker').classList.toggle('hidden',s.tickerOn===false);
 $('tickerMove').textContent=lines.join('  ✦  ')+'  ✦  '+lines.join('  ✦  ');
}
async function pullState(){try{const r=await fetch('/api/state?screen='+encodeURIComponent(screenId),{cache:'no-store'});if(r.ok){const b=await r.json();state=b.state;
 if(state.nav&&state.navSeq>lastNav){lastNav=state.navSeq;if(state.nav==='next')idx++;if(state.nav==='prev')idx=Math.max(0,idx-1);paused=state.nav==='pause'?true:state.nav==='resume'?false:paused}
 render()}}catch(e){}}
async function heartbeat(){try{await fetch('/api/heartbeat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({screen:screenId,label:screenId})})}catch(e){}}
function tickClock(){const d=new Date(Date.now()+3*3600e3);$('clock').firstChild.textContent=String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0');
 $('clockDay').textContent=today()?today().weekday+' · '+today().hijri.text:''}
function fit(){const k=Math.min(innerWidth/1920,innerHeight/1080);$('stage').style.transform='translate(-50%,-50%) scale('+k+')'}
addEventListener('resize',fit);fit();pullFeed().then(render);pullState();heartbeat();tickClock();
setInterval(pullState,2000);setInterval(heartbeat,15000);setInterval(tickClock,15000);
setInterval(()=>{if(Date.now()-lastFeedPull>(SET().feed?.refreshSeconds||300)*1000)pullFeed().then(render)},30000);
(function advance(){setTimeout(()=>{if(!paused&&!state?.pinnedSlide)idx++;render();advance()},(window.__curDuration||14)*1000)})();
setInterval(()=>{const bgs=document.querySelectorAll('.bg');bgs[bgI%bgs.length].classList.remove('on');bgI++;bgs[bgI%bgs.length].classList.add('on')},9000);
</script></body></html>`;

export const overlayPage = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<title>قالب بث المأتم</title><style>${sharedCss}
html,body{background:transparent;color:#fff;overflow:hidden;height:100%}
.logo{position:absolute;top:36px;right:48px;height:96px;filter:drop-shadow(0 4px 14px rgba(0,0,0,.6))}
.badge{position:absolute;top:44px;left:48px;background:#b91c1c;font-size:28px;font-weight:700;padding:8px 30px;border-radius:999px}
.lower{position:absolute;right:64px;bottom:150px;background:linear-gradient(90deg,transparent,rgba(13,43,41,.94) 16%);border-inline-start:8px solid var(--mustard);padding:20px 38px;border-radius:16px;min-width:560px}
.lower b{font-size:54px;display:block}.lower span{font-size:32px;color:var(--mustard-l)}
.duacap{position:absolute;left:50%;transform:translateX(-50%);bottom:120px;width:min(1500px,92vw);text-align:center;background:rgba(0,0,0,.72);border-radius:22px;padding:26px 44px}
.duacap small{color:var(--mustard-l);font-size:25px}.duacap p{font-size:52px;font-weight:700;line-height:1.6;margin:6px 0 0}
.ticker{position:absolute;left:0;right:0;bottom:0;height:76px;background:rgba(13,43,41,.94);display:flex;align-items:center;overflow:hidden;border-top:3px solid var(--mustard);font-size:29px}
.ticker .label{background:var(--mustard);color:var(--ink);font-weight:700;padding:0 26px;height:100%;display:flex;align-items:center}
.ticker .move{white-space:nowrap;animation:tick 40s linear infinite;padding-inline-start:36px}
@keyframes tick{from{transform:translateX(0)}to{transform:translateX(50%)}}
.emergency{position:absolute;left:50%;transform:translateX(-50%);top:120px;background:rgba(120,10,10,.94);border-radius:20px;padding:26px 48px;font-size:44px;font-weight:700;text-align:center;max-width:85vw}
.hidden{display:none!important}
</style></head><body>
<img class="logo" id="logo" alt="" style="display:none">
<div class="badge hidden" id="badge">بث مباشر</div>
<div class="emergency hidden" id="emergency"></div>
<div class="lower hidden" id="lower"><b id="speaker"></b><span id="majlis"></span></div>
<div class="duacap hidden" id="duacap"><small id="duaName"></small><p id="duaLine"></p></div>
<footer class="ticker" id="ticker"><div class="label" id="tickerLabel"></div><div class="move" id="tickerMove"></div></footer>
<script>
const $=id=>document.getElementById(id);
async function pull(){try{const r=await fetch('/api/state',{cache:'no-store'});if(!r.ok)return;const s=(await r.json()).state;
 $('badge').classList.toggle('hidden',s.mode!=='live');
 $('emergency').classList.toggle('hidden',!(s.mode==='emergency'&&s.emergencyText));
 $('emergency').textContent=s.emergencyText||'';
 $('lower').classList.toggle('hidden',!(s.overlayShow&&s.speakerName));
 $('speaker').textContent=s.speakerName||'';$('majlis').textContent=s.majlisTitle||'';
 const showDua=s.duaShow&&s.duaLine;$('duacap').classList.toggle('hidden',!showDua);
 if(showDua){$('duaName').textContent=s.duaName+' · '+(s.duaIndex+1)+'/'+s.duaTotal;$('duaLine').textContent=s.duaLine}
 const idn=s.settings?.identity||{};
 const lines=[...(s.tickerCustom?s.tickerCustom.split('\\n').filter(Boolean):[]),s.overrideMessage,s.overrideOccasion,idn.slogan,idn.website,idn.instagram?'@'+idn.instagram:''].filter(Boolean);
 const st=s.settings||{},th=st.theme||{};const rs=document.documentElement.style;
 if(th.primary)rs.setProperty('--teal',th.primary);if(th.accent)rs.setProperty('--mustard',th.accent);
 document.title='قالب بث '+(idn.name||'المأتم');$('tickerLabel').textContent=idn.name||'';
 const lg=$('logo');if(idn.logoUrl){lg.src=idn.logoUrl;lg.style.display=''}else lg.style.display='none';
 $('tickerMove').style.animationDuration=(st.tickerSpeed||40)+'s';
 const cap=$('duacap');cap.querySelector('p').style.fontSize=(st.dua?.captionSize||52)+'px';
 cap.style.bottom=st.dua?.captionPosition==='top'?'auto':'120px';cap.style.top=st.dua?.captionPosition==='top'?'130px':'auto';
 $('ticker').classList.toggle('hidden',s.tickerOn===false);
 $('tickerMove').textContent=lines.join('  ✦  ')+'  ✦  '+lines.join('  ✦  ');
}catch(e){}}
pull();setInterval(pull,2000);
</script></body></html>`;
