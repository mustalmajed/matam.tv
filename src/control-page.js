// مركز تحكم matam-tv الموحد — صفحة وحدة للجوال والكمبيوتر.
// جوال: تحكم سريع بأزرار كبيرة أولًا. كمبيوتر: إعدادات كاملة بقائمة جانبية.
export const remotePage = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>مركز تحكم شاشة المأتم</title>
<style>
:root{--teal:#1b4b49;--panel:#173633;--line:#2a5550;--mustard:#d6a62a;--mustard-l:#f0d27a;--ink:#13211f;--muted:#9fc0ba}
*{box-sizing:border-box}body{margin:0;font-family:'IBM Plex Sans Arabic',system-ui,sans-serif;background:#0f2422;color:#fff}
header{padding:18px 20px 6px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
h1{font-size:26px;margin:0}h2{font-size:20px;margin:0 0 14px;color:var(--mustard-l)}
.layout{display:flex;gap:18px;padding:14px 20px 40px;align-items:flex-start}
nav{display:flex;flex-direction:column;gap:8px;min-width:180px;position:sticky;top:14px}
nav button{text-align:right}
main{flex:1;min-width:0;max-width:980px}
section{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:18px;margin:0 0 16px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:end}.row>*{flex:1;min-width:150px}
button{background:var(--teal);color:#fff;border:2px solid var(--line);border-radius:14px;padding:14px 12px;font-size:17px;font-weight:700;cursor:pointer;font-family:inherit}
button.on{background:var(--mustard);color:var(--ink);border-color:var(--mustard)}
button.danger{background:#7f1d1d}button.small{padding:8px 12px;font-size:15px}
input,textarea,select{width:100%;padding:12px;border-radius:12px;border:1px solid var(--line);background:#0d2b29;color:#fff;font-size:16px;font-family:inherit;margin:5px 0 12px}
input[type=color]{height:48px;padding:4px}input[type=checkbox]{width:auto;transform:scale(1.4);margin-inline-end:8px}
label{font-size:15px;color:#cfe3df;display:block}
.status{font-size:18px;line-height:1.7}.muted{color:var(--muted);font-size:14px;line-height:1.8}
.slide-row{border:1px solid var(--line);border-radius:14px;padding:14px;margin:0 0 12px;background:#122e2b}
.toast{position:fixed;bottom:18px;right:50%;transform:translateX(50%);background:var(--mustard);color:var(--ink);font-weight:700;padding:12px 26px;border-radius:999px;display:none;z-index:99}
.dropzone{border:2px dashed var(--line);border-radius:18px;padding:28px;text-align:center;color:var(--muted);cursor:pointer;margin:0 0 14px;background:#122e2b}
.dropzone.over{border-color:var(--mustard);color:var(--mustard-l)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
.card{border:1px solid var(--line);border-radius:16px;background:#122e2b;overflow:hidden}
.card img{width:100%;height:140px;object-fit:cover;background:#0d2b29;display:block}
.card .pad{padding:12px}.card input{margin:4px 0 8px}
.thumb-empty{height:140px;display:grid;place-items:center;color:var(--muted);background:#0d2b29;font-size:34px}
.mini{width:100%;aspect-ratio:16/9;border:1px solid var(--line);border-radius:14px;background:#000}
.hidden{display:none!important}a{color:var(--mustard-l)}li{margin:6px 0}
@media(max-width:820px){.layout{flex-direction:column;padding:10px 12px 40px}
 nav{flex-direction:row;overflow-x:auto;min-width:0;width:100%;position:static;padding-bottom:6px}
 nav button{white-space:nowrap;padding:12px 16px}main{width:100%}button{padding:16px 10px;font-size:18px}}
</style></head><body>
<header><h1>مركز تحكم شاشة المأتم</h1><div class="muted" id="conn"></div></header>
<div class="layout">
<nav id="tabs"></nav>
<main>
<div data-tab="control">
<section><h2>الحالة الآن</h2><div class="status" id="status">جارٍ التحميل…</div><div class="muted" id="screensNow"></div></section>
<section><h2>معاينة الشاشة الآن</h2><iframe class="mini" src="/?screen=preview" title="معاينة"></iframe></section>
<section><h2>الأوضاع</h2><div class="grid" id="modes"></div></section>
<section><h2>الشرائح</h2><div class="grid">
<button data-nav="prev">السابق</button><button data-nav="next">التالي</button>
<button data-nav="pause">إيقاف مؤقت</button><button data-nav="resume">استئناف</button></div>
<label>تثبيت شريحة</label><select id="pin"></select><button id="pinBtn" style="width:100%">تطبيق التثبيت</button>
<label>الشاشة المستهدفة (فارغ = الكل)</label><input id="target" placeholder="hall">
<button id="targetBtn" style="width:100%">تطبيق الاستهداف</button></section>
<section><h2>إعلان عاجل</h2><textarea id="emergency" rows="3" maxlength="280" placeholder="نص الإعلان"></textarea>
<div class="grid"><button class="danger" id="emgBtn">نشر العاجل</button><button id="emgClear">إنهاء العاجل</button></div></section>
<section><h2>البث — الخطيب والمجلس</h2>
<label>اسم الخطيب</label><input id="speaker"><label>عنوان المجلس</label><input id="majlis">
<div class="grid"><button id="speakerBtn">حفظ</button><button id="overlayBtn">إظهار/إخفاء القالب</button></div></section>
<section><h2>الدعاء</h2><label>اختيار الدعاء</label><select id="dua"></select>
<div class="status" id="duaNow"></div>
<div class="grid"><button id="duaPrev">السطر السابق</button><button id="duaNext">السطر التالي</button>
<button id="duaShowBtn">إظهار/إخفاء الكابشن</button></div></section>
<section><h2>إعدادات سريعة من الجوال</h2>
<label>لون التمييز</label><div class="grid" id="accentQuick"></div>
<label>حجم كابشن الدعاء: <span id="capSizeVal"></span></label>
<input type="range" id="capSize" min="28" max="96" step="2">
<label>مدة الشريحة الافتراضية (ثواني)</label><input type="number" id="durDefault" min="3" max="300">
<div class="grid"><button id="quickSave">حفظ السريع</button>
<button onclick="showTab('slides')">كل الإعدادات ⚙</button></div></section>
<section><h2>روابط سريعة</h2><div class="grid">
<button onclick="location.href='/'">معاينة الشاشة</button>
<button onclick="location.href='/overlay'">قالب البث</button>
<button onclick="window.open('https://broadcasttoolsstudio.github.io/','_blank')">دليل PTZ</button>
</div><p class="muted">في vMix: الشاشة Web Browser على / وقالب البث على /overlay بمقاس 1920×1080.</p></section>
</div>

<div data-tab="slides" class="hidden">
<section><h2>الشرائح الأساسية — ترتيب وتفعيل ومدة</h2><div id="builtinRows"></div>
<button id="builtinSave" style="width:100%">حفظ الشرائح الأساسية</button></section>
<section><h2>شرائح مخصصة (تصاميم وإعلانات)</h2>
<div class="dropzone" id="dropzone">📷 اسحب الصور هنا أو اضغط للاختيار — أكثر من صورة مرة وحدة<br><span class="muted">تنضغط تلقائيًا قبل الرفع، وكل صورة تصير شريحة</span></div>
<input type="file" id="dropFiles" accept="image/*" multiple class="hidden">
<div class="row"><div style="flex:3"><input id="pasteUrl" placeholder="أو الصق رابط صورة هنا"></div>
<div><button id="pasteAdd" style="width:100%">إضافة من رابط</button></div></div>
<div id="uploadProgress" class="muted"></div>
<div id="customRows" class="cards"></div>
<button id="customAdd" style="width:100%;margin-top:12px">+ شريحة نصية بدون صورة</button>
<button id="customSave" style="width:100%;margin-top:10px" class="on">حفظ الشرائح المخصصة</button>
<p class="muted">الصورة: ارفعها من جهازك (تروح R2) أو حط رابط صورة. المجموعة: اسم شاشة أو مجموعة مثل hall/women، فارغ = كل الشاشات.</p></section>
<section><h2>جدولة شريحة أساسية</h2><label>الشريحة</label><select id="schedSlide"></select>
<div class="row"><div><label>من</label><input type="datetime-local" id="schedFrom"></div>
<div><label>إلى</label><input type="datetime-local" id="schedTo"></div>
<div><label>المدة (ثواني)</label><input type="number" id="schedSec" value="14" min="3" max="300"></div></div>
<div class="grid"><button id="schedBtn">حفظ الجدولة</button><button id="schedClear">مسح جدولة الشريحة</button></div></section>
</div>


<div data-tab="news" class="hidden">
<section><h2>إضافة خبر / إعلان سريع</h2>
<label>العنوان</label><input id="newsTitle" placeholder="مثال: مجلس الليلة بعد صلاة المغرب">
<label>النص (اختياري)</label><textarea id="newsText" rows="3"></textarea>
<div class="row"><div><label>يظهر في</label><select id="newsShowAs"><option value="both">شريحة + شريط</option><option value="slide">شريحة بس</option><option value="ticker">شريط بس</option></select></div>
<div><label>ينتهي في (اختياري)</label><input type="datetime-local" id="newsExpires"></div>
<div><label>صورة (اختياري)</label><input type="file" id="newsImage" accept="image/*"></div></div>
<button id="newsAdd" class="on" style="width:100%">نشر الخبر</button></section>
<section><h2>الأخبار الحالية</h2><div id="newsRows" class="cards"></div>
<button id="newsSave" style="width:100%;margin-top:12px">حفظ تعديلات الأخبار</button></section>
</div>
<div data-tab="media" class="hidden">
<section><h2>مكتبة الصور</h2>
<div class="dropzone" id="mediaDrop">📷 اسحب صور للمكتبة أو اضغط للاختيار</div>
<input type="file" id="mediaFiles" accept="image/*" multiple class="hidden">
<div class="row"><div style="flex:3"><input id="mediaSearch" placeholder="بحث في المكتبة…"></div>
<div><button id="mediaRefresh" style="width:100%">تحديث</button></div></div>
<div id="mediaGrid" class="cards"></div></section>
</div>

<div data-tab="ticker" class="hidden">
<section><h2>الشريط المتحرك</h2>
<div class="row"><div style="flex:3"><input id="tickerQuick" placeholder="إضافة سريعة للشريط…"></div>
<div><button id="tickerQuickBtn" style="width:100%">+ أضف وانشر</button></div></div>
<label>نصوص الشريط (سطر في كل سطر)</label><textarea id="ticker" rows="6"></textarea>
<label>سرعة الحركة (ثواني للدورة — أقل = أسرع)</label><input type="number" id="tickerSpeed" min="10" max="180">
<div class="grid"><button id="tickerBtn">حفظ وتشغيل</button><button id="tickerOff">إيقاف الشريط</button></div></section>
</div>

<div data-tab="theme" class="hidden">
<section><h2>هوية المأتم — مكان واحد لكل الشاشات</h2>
<p class="muted">الاسم والشعار والموقع وإنستغرام والشعار النصي وروابط التبرع والتقويم. أي تغيير هنا ينعكس فورًا على شاشة القاعة وقالب البث والشريط.</p>
<label>اسم المأتم</label><input id="idName" placeholder="مثال: مأتم شباب …">
<label>رابط الشعار (Logo URL — فارغ = الاسم نصًا)</label><input id="idLogo" placeholder="https://…/logo.svg">
<div class="row"><div><label>الموقع</label><input id="idWebsite" placeholder="example.org"></div>
<div><label>إنستغرام (بدون @)</label><input id="idInstagram" placeholder="example"></div></div>
<label>الشعار النصي (يظهر في الشريط ورسالة اليوم)</label><input id="idSlogan">
<div class="row"><div><label>رابط التبرع</label><input id="idDonate" placeholder="example.org/donate"></div>
<div><label>رابط التقويم</label><input id="idCalendar" placeholder="example.org/calendar"></div></div>
<button id="identitySave" style="width:100%">حفظ الهوية</button></section>
<section><h2>المظهر</h2><div class="row">
<div><label>اللون الأساسي</label><input type="color" id="thPrimary"></div>
<div><label>لون التمييز</label><input type="color" id="thAccent"></div>
<div><label>الخلفية</label><input type="color" id="thBg"></div></div>
<label>حجم الخط العام: <span id="fontScaleVal"></span></label>
<input type="range" id="thFont" min="0.7" max="1.6" step="0.05">
<label>رابط صورة خلفية (فارغ = تدرّج افتراضي)</label><input id="thBgImg" placeholder="https://…">
<button id="themeSave" style="width:100%">حفظ المظهر</button></section>
</div>

<div data-tab="content" class="hidden">
<section><h2>تجاوزات اليوم</h2>
<label>المناسبة (فارغ = تلقائي)</label><input id="ovOcc">
<label>شريك اليوم</label><input id="ovPartner">
<label>رسالة اليوم</label><input id="ovMsg">
<button id="ovBtn" style="width:100%">حفظ التجاوزات</button></section>
<section><h2>حملة الوقف على الشاشة</h2>
<label>عنوان الحملة</label><input id="campTitle">
<label>الهدف / النسبة (نص حر)</label><input id="campGoal" placeholder="مثال: 1,000 من 10,000 د.ب">
<label>رابط التبرع المعروض</label><input id="campUrl">
<label>نص/رابط QR المعروض</label><input id="campQr">
<div class="row"><div><label>الخطيب الافتراضي</label><input id="spkDef"></div>
<div><label>المجلس الافتراضي</label><input id="majDef"></div></div>
<button id="contentSave" style="width:100%">حفظ المحتوى</button></section>
</div>

<div data-tab="prayer" class="hidden">
<section><h2>الصلاة</h2>
<label><input type="checkbox" id="prShow"> إظهار شريحة أوقات الصلاة</label>
<label><input type="checkbox" id="prCount"> إظهار العدّاد للصلاة الجاية</label>
<p class="muted">تعديل الدقائق على أوقات الموقع (+/-) لكل صلاة:</p>
<div class="row">
<div><label>الفجر</label><input type="number" id="offFajr" min="-60" max="60"></div>
<div><label>الشروق</label><input type="number" id="offSunrise" min="-60" max="60"></div>
<div><label>الظهر</label><input type="number" id="offDhuhr" min="-60" max="60"></div>
<div><label>المغرب</label><input type="number" id="offMaghrib" min="-60" max="60"></div></div>
<button id="prayerSave" style="width:100%">حفظ الصلاة</button></section>
</div>

<div data-tab="dua" class="hidden">
<section><h2>إعدادات الدعاء والكابشن</h2>
<label>الدعاء الافتراضي</label><select id="duaDefault"></select>
<label>حجم الكابشن: <span id="capSizeVal2"></span></label>
<input type="range" id="capSize2" min="28" max="96" step="2">
<label>موضع الكابشن</label><select id="capPos"><option value="bottom">أسفل الشاشة</option><option value="top">أعلى الشاشة</option></select>
<label><input type="checkbox" id="duaShowDef"> الكابشن ظاهر افتراضيًا</label>
<button id="duaSave" style="width:100%">حفظ الدعاء</button></section>
</div>


<div data-tab="ptz" class="hidden">
<section><h2>تحريك الكاميرات PTZ</h2>
<div class="status" id="ptzStatus">حالة الجسر: …</div>
<label>الكاميرا</label><div class="grid" id="ptzCams"></div>
<div class="row" style="margin-top:12px"><div><label>سرعة الحركة: <span id="ptzSpeedVal"></span></label>
<input type="range" id="ptzSpeed" min="1" max="24" step="1"></div></div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:420px;margin:14px auto">
<span></span><button data-ptz-move="0,1">▲ فوق</button><span></span>
<button data-ptz-move="-1,0">◀ يسار</button><button id="ptzHome">⌂ الرئيسية</button><button data-ptz-move="1,0">يمين ▶</button>
<span></span><button data-ptz-move="0,-1">▼ تحت</button><span></span></div>
<p class="muted" style="text-align:center">اضغط مطولًا للتحريك، وارفع إصبعك للإيقاف.</p>
<div class="grid">
<button data-ptz-zoom="1">زوم +</button><button data-ptz-zoom="-1">زوم −</button>
<button data-ptz-focus="1">فوكس بعيد</button><button data-ptz-focus="-1">فوكس قريب</button>
<button id="ptzAutoFocus">فوكس تلقائي</button></div></section>
<section><h2>المواضع المحفوظة Presets</h2>
<label><input type="checkbox" id="ptzPresetSave"> وضع الحفظ (اللمسة الجاية تحفظ الموضع الحالي)</label>
<div class="grid" id="ptzPresets" style="margin-top:10px"></div></section>
<section><h2>حماية الهواء</h2>
<label>الكاميرا على الهواء الآن (LIVE)</label><select id="ptzLive"></select>
<label><input type="checkbox" id="ptzOverride"> تجاوز الحماية — حرّك حتى لو على الهواء</label>
<button id="ptzLiveSave" style="width:100%">حفظ علامة LIVE</button>
<p class="muted">نفس فكرة PTZ Controller: الكاميرا المعلّمة LIVE ما تتحرك إلا بتجاوز صريح.</p></section>
<section><h2>أسماء الكاميرات والجسر</h2><div id="ptzNames"></div>
<button id="ptzNamesSave" style="width:100%">حفظ الأسماء</button>
<p class="muted">التحريك يوصل للكاميرات عبر جسر محلي على كمبيوتر البث (السحابة ما توصل شبكة المأتم):
شغّل <b>node tools/ptz-bridge.mjs</b> بعد ضبط IPs الكاميرات والتوكن — التفاصيل في docs/PTZ-CONTROLLER.md.
التطبيق الكامل للكمبيوتر: <a href="https://github.com/BroadcastToolsStudio/PTZ-Camera-Pro-Controller/releases" target="_blank">PTZ Camera Pro Controller — الإصدارات الرسمية</a>.</p></section>
</div>

<div data-tab="screens" class="hidden">
<section><h2>الشاشات المعروفة</h2><div id="screenRows" class="muted">لا شاشات بعد</div>
<button id="screensSave" style="width:100%">حفظ أسماء ومجموعات الشاشات</button>
<p class="muted">كل شاشة تفتح الرابط مع ?screen=hall مثلًا. المجموعة تُستخدم لاستهداف الشرائح المخصصة.</p></section>
<section><h2>مصدر البيانات</h2>
<label>رابط Feed الموقع (فارغ = وضع الديمو بلا بيانات حية)</label><input id="feedUrl" placeholder="https://example.org/api/screen/feed">
<label>التحديث كل (ثواني)</label><input type="number" id="feedRefresh" min="30" max="86400">
<button id="feedSave" style="width:100%">حفظ المصدر</button></section>
</div>

<div data-tab="system" class="hidden">
<section><h2>النظام</h2><div class="status" id="modeInfo">الوضع: …</div>
<div class="grid"><button id="exportBtn">تصدير الإعدادات JSON</button>
<button id="importBtn">استيراد من ملف</button>
<button class="danger" id="resetBtn">إعادة الإعدادات للافتراضي</button></div>
<input type="file" id="importFile" accept="application/json" class="hidden">
<p class="muted">التصدير نسخة احتياطية كاملة للإعدادات. الاستيراد يستبدل الحالية. إعادة الافتراضي ما تمسح الشرائح المخصصة؟ لا — ترجع كل شي، خذ نسخة قبلها.</p></section>
<section><h2>سجل آخر التغييرات</h2><ul id="audit" class="muted"></ul></section>
</div>
</main></div>
<div class="toast" id="toast">انحفظ ✓</div>
<script>
const $=id=>document.getElementById(id);let S=null,SET=null,SCREENS=[],filled=false,ptzCam=1;
const TABS=[['control','التحكم'],['slides','الشرائح'],['news','الأخبار'],['media','المكتبة'],['ticker','الشريط'],['theme','الهوية والمظهر'],['content','المحتوى'],['prayer','الصلاة'],['dua','الدعاء'],['ptz','كاميرات PTZ'],['screens','الشاشات'],['system','النظام']];
$('tabs').innerHTML=TABS.map(([k,l])=>'<button data-tabbtn="'+k+'">'+l+'</button>').join('');
function showTab(k){document.querySelectorAll('[data-tab]').forEach(d=>d.classList.toggle('hidden',d.dataset.tab!==k));
 document.querySelectorAll('[data-tabbtn]').forEach(b=>b.classList.toggle('on',b.dataset.tabbtn===k));
 history.replaceState(null,'','#'+(k==='control'?'':k));window.scrollTo(0,0)}
document.querySelectorAll('[data-tabbtn]').forEach(b=>b.onclick=()=>showTab(b.dataset.tabbtn));
function toast(m){const t=$('toast');t.textContent=m||'انحفظ ✓';t.style.display='block';setTimeout(()=>t.style.display='none',2200)}
async function cmd(c,quiet){const r=await fetch('/api/command',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(c)});
 if(r.ok&&!quiet)toast();await pull(true);return r.ok}
const saveSettings=patch=>cmd({type:'settings',settings:patch});
async function pull(force){try{const r=await fetch('/api/state',{cache:'no-store'});const b=await r.json();S=b.state;SET=S.settings||{};SCREENS=b.screens||[];
 $('status').textContent=b.description;$('conn').textContent=b.configured?'متصل بقاعدة D1':'وضع محلي — D1 غير مربوطة';
 const pz=b.ptz||{};const seen=pz.bridgeLastSeen?Math.round((Date.now()-new Date(pz.bridgeLastSeen))/1000):null;
 $('ptzStatus').textContent='حالة الجسر: '+(!pz.bridgeConfigured?'توكن الجسر غير مضبوط في الـWorker بعد':seen===null?'ما اتصل بعد — شغّل ptz-bridge على كمبيوتر البث':seen<20?'متصل ✓ (قبل '+seen+' ث)':'آخر اتصال قبل '+seen+' ث')+' · أوامر بالطابور: '+(pz.queuePending||0);
 $('screensNow').textContent=SCREENS.length?'الشاشات المتصلة: '+SCREENS.map(x=>((SET.screensMeta||{})[x.screen_id]?.label||x.screen_id)+' · آخر نبض '+x.last_seen).join(' | '):'لا شاشات متصلة بعد';
 document.querySelectorAll('#modes button').forEach(btn=>btn.classList.toggle('on',btn.dataset.mode===S.mode));
 $('duaNow').textContent=S.duaName?S.duaName+' · سطر '+(S.duaIndex+1)+'/'+S.duaTotal+': '+(S.duaLine||''):'';
 if(!filled||force&&document.activeElement.tagName==='BODY')fillForms();
 const a=await(await fetch('/api/audit')).json();
 $('audit').innerHTML=(a.items||[]).map(x=>'<li>'+x.at+' — '+x.command+' — '+x.by_user+'</li>').join('')||'<li>لا تغييرات بعد</li>';
}catch(e){$('status').textContent='تعذّر الاتصال'}}
const MODES=[['normal','عرض عادي'],['live','بث مباشر'],['dua','دعاء'],['emergency','إعلان عاجل'],['off','إيقاف']];
$('modes').innerHTML=MODES.map(([m,l])=>'<button data-mode="'+m+'">'+l+'</button>').join('');
document.querySelectorAll('#modes button').forEach(b=>b.onclick=()=>cmd({type:'mode',mode:b.dataset.mode},true));
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>cmd({type:'nav',nav:b.dataset.nav},true));
const BUILTIN={occasion:'المناسبة واليوم',prayer:'أوقات الصلاة',donate:'ساهم في الوقف',partner:'شريك اليوم',message:'رسالة اليوم'};
function fillPin(){const opts=[['','بدون تثبيت']].concat(Object.entries(BUILTIN)).concat((SET.customSlides||[]).map(c=>['custom:'+c.id,c.title||c.id]));
 $('pin').innerHTML=opts.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('');$('pin').value=S.pinnedSlide||'';
 $('schedSlide').innerHTML=Object.entries(BUILTIN).map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('')}
function builtinRows(){ $('builtinRows').innerHTML=(SET.builtinSlides||[]).map((b,i)=>
 '<div class="slide-row"><div class="row"><div style="flex:2"><label><input type="checkbox" data-b-en="'+i+'" '+(b.enabled!==false?'checked':'')+'> '+BUILTIN[b.id]+'</label></div>'+
 '<div><label>المدة (ثواني)</label><input type="number" data-b-dur="'+i+'" value="'+b.duration+'" min="3" max="300"></div>'+
 '<div style="flex:0"><button class="small" data-b-up="'+i+'">↑</button> <button class="small" data-b-down="'+i+'">↓</button></div></div></div>').join('');
 document.querySelectorAll('[data-b-up],[data-b-down]').forEach(btn=>btn.onclick=()=>{const list=readBuiltin();const i=Number(btn.dataset.bUp??btn.dataset.bDown);const j=btn.dataset.bUp!==undefined?i-1:i+1;
  if(j<0||j>=list.length)return;[list[i],list[j]]=[list[j],list[i]];SET.builtinSlides=list;builtinRows()})}
function readBuiltin(){return (SET.builtinSlides||[]).map((b,i)=>({id:b.id,
 enabled:document.querySelector('[data-b-en="'+i+'"]').checked,
 duration:Number(document.querySelector('[data-b-dur="'+i+'"]').value)||14}))}
function customRow(c,i){return '<div class="slide-row" data-custom="'+i+'">'+
 '<div class="row"><div style="flex:2"><label>العنوان</label><input data-c="title" value="'+(c.title||'').replace(/"/g,'&quot;')+'"></div>'+
 '<div><label>المجموعة/الشاشة</label><input data-c="group" value="'+(c.group||'')+'" placeholder="الكل"></div>'+
 '<div><label>المدة</label><input type="number" data-c="duration" value="'+(c.duration||14)+'" min="3" max="300"></div></div>'+
 '<label>رابط الصورة</label><input data-c="imageUrl" value="'+(c.imageUrl||'').replace(/"/g,'&quot;')+'" placeholder="https://…">'+
 '<input type="hidden" data-c="r2Key" value="'+(c.r2Key||'')+'"><input type="hidden" data-c="id" value="'+c.id+'">'+
 '<div class="row"><div><label>رفع صورة من الجهاز</label><input type="file" accept="image/*" data-c-upload="'+i+'"></div>'+
 '<div><label>من</label><input type="datetime-local" data-c="from" value="'+(c.from||'')+'"></div>'+
 '<div><label>إلى</label><input type="datetime-local" data-c="to" value="'+(c.to||'')+'"></div></div>'+
 '<label><input type="checkbox" data-c="enabled" '+(c.enabled!==false?'checked':'')+'> مفعّلة</label> '+
 '<button class="small danger" data-c-del="'+i+'">حذف الشريحة</button></div>'}
function customRows(){ $('customRows').innerHTML=(SET.customSlides||[]).map(customRow).join('')||'<p class="muted">لا شرائح مخصصة بعد</p>';
 document.querySelectorAll('[data-c-del]').forEach(b=>b.onclick=()=>{SET.customSlides=readCustom();SET.customSlides.splice(Number(b.dataset.cDel),1);customRows()});
 document.querySelectorAll('[data-c-upload]').forEach(inp=>inp.onchange=async()=>{const f=inp.files[0];if(!f)return;toast('جارٍ الرفع…');
  const fd=new FormData();fd.append('file',f);const r=await fetch('/api/upload',{method:'POST',body:fd});const d=await r.json().catch(()=>({}));
  if(d.ok){const row=inp.closest('[data-custom]');row.querySelector('[data-c="r2Key"]').value=d.key;row.querySelector('[data-c="imageUrl"]').value='';toast('انرفعت الصورة — اضغط حفظ الشرائح')}else toast(d.error||'فشل الرفع')})}
function readCustom(){return [...document.querySelectorAll('[data-custom]')].map(row=>{const g=k=>row.querySelector('[data-c="'+k+'"]');
 return{id:g('id').value,title:g('title').value,imageUrl:g('imageUrl').value,r2Key:g('r2Key').value,group:g('group').value,
 duration:Number(g('duration').value)||14,from:g('from').value,to:g('to').value,enabled:g('enabled').checked}})}
function screenRows(){const meta=SET.screensMeta||{};const ids=[...new Set(SCREENS.map(x=>x.screen_id).concat(Object.keys(meta)))];
 $('screenRows').innerHTML=ids.length?ids.map(id=>{const sc=SCREENS.find(x=>x.screen_id===id);
  return '<div class="slide-row"><b>'+id+'</b> <span class="muted">'+(sc?'آخر نبض '+sc.last_seen:'غير متصلة')+'</span>'+
  '<div class="row"><div><label>الاسم المعروض</label><input data-s-label="'+id+'" value="'+((meta[id]||{}).label||'').replace(/"/g,'&quot;')+'"></div>'+
  '<div><label>المجموعة</label><input data-s-group="'+id+'" value="'+((meta[id]||{}).group||'')+'" placeholder="hall / women"></div></div></div>'}).join(''):'لا شاشات بعد — افتح الشاشة مرة وحدة وبتظهر هنا'}
function fillForms(){filled=true;fillPin();builtinRows();customRows();screenRows();renderNews();
 $('target').value=S.targetScreen||'';$('speaker').value=S.speakerName||SET.content?.speakerDefault||'';
 $('majlis').value=S.majlisTitle||SET.content?.majlisDefault||'';
 $('ticker').value=S.tickerCustom||'';$('tickerSpeed').value=SET.tickerSpeed||40;
 $('ovOcc').value=S.overrideOccasion||'';$('ovPartner').value=S.overridePartner||'';$('ovMsg').value=S.overrideMessage||'';
 const th=SET.theme||{};$('thPrimary').value=th.primary||'#1b4b49';$('thAccent').value=th.accent||'#d6a62a';$('thBg').value=th.background||'#0d2b29';
 $('thFont').value=th.fontScale||1;$('fontScaleVal').textContent=th.fontScale||1;
 $('thBgImg').value=th.bgImage||'';
 const idn=SET.identity||{};$('idName').value=idn.name||'';$('idLogo').value=idn.logoUrl||'';
 $('idWebsite').value=idn.website||'';$('idInstagram').value=idn.instagram||'';$('idSlogan').value=idn.slogan||'';
 $('idDonate').value=idn.donateUrl||'';$('idCalendar').value=idn.calendarUrl||'';
 const ct=SET.content||{};$('campTitle').value=ct.campaignTitle||'';$('campGoal').value=ct.campaignGoal||'';
 $('campUrl').value=ct.campaignUrl||'';$('campQr').value=ct.qrLink||'';$('spkDef').value=ct.speakerDefault||'';$('majDef').value=ct.majlisDefault||'';
 const pr=SET.prayer||{};$('prShow').checked=pr.show!==false;$('prCount').checked=pr.countdown!==false;
 $('offFajr').value=pr.offsets?.fajr||0;$('offSunrise').value=pr.offsets?.sunrise||0;$('offDhuhr').value=pr.offsets?.dhuhr||0;$('offMaghrib').value=pr.offsets?.maghrib||0;
 const du=SET.dua||{};$('capSize').value=du.captionSize||54;$('capSize2').value=du.captionSize||54;
 $('capSizeVal').textContent=du.captionSize||54;$('capSizeVal2').textContent=du.captionSize||54;
 $('capPos').value=du.captionPosition||'bottom';$('duaShowDef').checked=!!du.showDefault;
 $('durDefault').value=SET.slideDurationDefault||14;
 $('feedUrl').value=SET.feed?.url||'';$('feedRefresh').value=SET.feed?.refreshSeconds||300;
 if($('duaDefault').options.length)$('duaDefault').value=du.defaultDua||'kumayl';
 const pz=SET.ptz||{};$('ptzSpeed').value=pz.speed||12;$('ptzSpeedVal').textContent=pz.speed||12;
 $('ptzCams').innerHTML=(pz.cameras||[]).map((n,i)=>'<button data-ptz-cam="'+(i+1)+'" class="'+(ptzCam===i+1?'on':'')+'">'+n+((pz.liveCamera===i+1)?' 🔴LIVE':'')+'</button>').join('');
 document.querySelectorAll('[data-ptz-cam]').forEach(b=>b.onclick=()=>{ptzCam=Number(b.dataset.ptzCam);fillForms()});
 $('ptzLive').innerHTML='<option value="0">لا وحدة</option>'+(pz.cameras||[]).map((n,i)=>'<option value="'+(i+1)+'">'+n+'</option>').join('');
 $('ptzLive').value=pz.liveCamera||0;
 $('ptzNames').innerHTML=(pz.cameras||[]).map((n,i)=>'<label>كاميرا '+(i+1)+'</label><input data-ptz-name="'+i+'" value="'+n.replace(/"/g,'&quot;')+'">').join('')}
fetch('/api/duas').then(r=>r.json()).then(d=>{const opts=d.duas.map(x=>'<option value="'+x.id+'">'+x.name+' ('+x.lines+')</option>').join('');
 $('dua').innerHTML=opts;$('duaDefault').innerHTML=opts;if(SET?.dua)$('duaDefault').value=SET.dua.defaultDua});
const ACCENTS=[['#d6a62a','ذهبي'],['#0ea5e9','سماوي'],['#22c55e','أخضر'],['#ef4444','أحمر'],['#a855f7','بنفسجي'],['#f97316','برتقالي']];
$('accentQuick').innerHTML=ACCENTS.map(([c,l])=>'<button data-accent="'+c+'" style="background:'+c+';color:#111">'+l+'</button>').join('');
document.querySelectorAll('[data-accent]').forEach(b=>b.onclick=()=>saveSettings({theme:{accent:b.dataset.accent}}));
$('pinBtn').onclick=()=>cmd($('pin').value?{type:'pin',slide:$('pin').value}:{type:'unpin'},true);
$('targetBtn').onclick=()=>cmd({type:'target',screen:$('target').value},true);
$('schedBtn').onclick=()=>cmd({type:'schedule',slide:$('schedSlide').value,from:$('schedFrom').value,to:$('schedTo').value,seconds:Number($('schedSec').value)});
$('schedClear').onclick=()=>cmd({type:'schedule',slide:$('schedSlide').value,clear:true});
$('emgBtn').onclick=()=>cmd({type:'emergency',text:$('emergency').value},true);
$('emgClear').onclick=()=>cmd({type:'clear-emergency'},true);
$('speakerBtn').onclick=()=>cmd({type:'speaker',name:$('speaker').value,title:$('majlis').value});
$('overlayBtn').onclick=()=>cmd({type:'overlay',show:!S?.overlayShow},true);
$('dua').onchange=()=>cmd({type:'dua-select',duaId:$('dua').value},true);
$('duaNext').onclick=()=>cmd({type:'dua-nav',step:1},true);
$('duaPrev').onclick=()=>cmd({type:'dua-nav',step:-1},true);
$('duaShowBtn').onclick=()=>cmd({type:'dua-show',show:!S?.duaShow},true);
$('tickerBtn').onclick=async()=>{await cmd({type:'ticker',lines:$('ticker').value,on:true},true);saveSettings({tickerSpeed:Number($('tickerSpeed').value)})};
$('tickerOff').onclick=()=>cmd({type:'ticker',lines:$('ticker').value,on:false});
$('ovBtn').onclick=()=>cmd({type:'overrides',occasion:$('ovOcc').value,partner:$('ovPartner').value,message:$('ovMsg').value});
$('builtinSave').onclick=()=>saveSettings({builtinSlides:readBuiltin()});
$('customAdd').onclick=()=>{SET.customSlides=readCustom();SET.customSlides.push({id:'custom-'+Date.now().toString(36),title:'',imageUrl:'',r2Key:'',enabled:true,duration:SET.slideDurationDefault||14,from:'',to:'',group:''});customRows()};
$('customSave').onclick=()=>saveSettings({customSlides:readCustom()});
$('themeSave').onclick=()=>saveSettings({theme:{primary:$('thPrimary').value,accent:$('thAccent').value,background:$('thBg').value,
 fontScale:Number($('thFont').value),bgImage:$('thBgImg').value}});
$('identitySave').onclick=()=>saveSettings({identity:{name:$('idName').value,logoUrl:$('idLogo').value,
 website:$('idWebsite').value,instagram:$('idInstagram').value,slogan:$('idSlogan').value,
 donateUrl:$('idDonate').value,calendarUrl:$('idCalendar').value}});
$('thFont').oninput=()=>$('fontScaleVal').textContent=$('thFont').value;
$('contentSave').onclick=()=>saveSettings({content:{campaignTitle:$('campTitle').value,campaignGoal:$('campGoal').value,
 campaignUrl:$('campUrl').value,qrLink:$('campQr').value,speakerDefault:$('spkDef').value,majlisDefault:$('majDef').value}});
$('prayerSave').onclick=()=>saveSettings({prayer:{show:$('prShow').checked,countdown:$('prCount').checked,
 offsets:{fajr:Number($('offFajr').value),sunrise:Number($('offSunrise').value),dhuhr:Number($('offDhuhr').value),maghrib:Number($('offMaghrib').value)}}});
$('duaSave').onclick=()=>saveSettings({dua:{defaultDua:$('duaDefault').value,captionSize:Number($('capSize2').value),
 captionPosition:$('capPos').value,showDefault:$('duaShowDef').checked}});
$('capSize').oninput=()=>$('capSizeVal').textContent=$('capSize').value;
$('capSize2').oninput=()=>$('capSizeVal2').textContent=$('capSize2').value;
$('quickSave').onclick=()=>saveSettings({dua:{captionSize:Number($('capSize').value)},slideDurationDefault:Number($('durDefault').value)});
$('screensSave').onclick=()=>{const meta={};document.querySelectorAll('[data-s-label]').forEach(inp=>{const id=inp.dataset.sLabel;
 meta[id]={label:inp.value,group:document.querySelector('[data-s-group="'+id+'"]').value}});saveSettings({screensMeta:meta})};
$('feedSave').onclick=()=>saveSettings({feed:{url:$('feedUrl').value,refreshSeconds:Number($('feedRefresh').value)}});
$('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(SET,null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='matam-tv-settings.json';a.click()};
$('importBtn').onclick=()=>$('importFile').click();
$('importFile').onchange=async()=>{const f=$('importFile').files[0];if(!f)return;
 try{const data=JSON.parse(await f.text());if(confirm('استيراد الإعدادات واستبدال الحالية؟')){await cmd({type:'settings-replace',settings:data});filled=false;pull(true)}}
 catch(e){toast('ملف غير صالح')}};
$('resetBtn').onclick=async()=>{if(confirm('إعادة كل الإعدادات للافتراضي؟')){await cmd({type:'settings-reset'});filled=false;pull(true)}};
async function ptzCmd(action,extra){const r=await fetch('/api/command',{method:'POST',headers:{'content-type':'application/json'},
 body:JSON.stringify({type:'ptz',camera:ptzCam,action,speed:Number($('ptzSpeed').value),override:$('ptzOverride').checked,...extra})});
 if(!r.ok){const d=await r.json().catch(()=>({}));toast(d.error||'انرفض الأمر')} }
function hold(btn,action,extra){const start=e=>{e.preventDefault();ptzCmd(action,extra)};
 const stop=()=>ptzCmd(action==='zoom'||action==='focus'?action:'stop',action==='zoom'||action==='focus'?{dir:0}:undefined);
 btn.addEventListener('pointerdown',start);btn.addEventListener('pointerup',stop);btn.addEventListener('pointerleave',stop)}
document.querySelectorAll('[data-ptz-move]').forEach(b=>{const[pan,tilt]=b.dataset.ptzMove.split(',').map(Number);hold(b,'move',{pan,tilt})});
document.querySelectorAll('[data-ptz-zoom]').forEach(b=>hold(b,'zoom',{dir:Number(b.dataset.ptzZoom)}));
document.querySelectorAll('[data-ptz-focus]').forEach(b=>hold(b,'focus',{dir:Number(b.dataset.ptzFocus)}));
$('ptzHome').onclick=()=>ptzCmd('home');
$('ptzAutoFocus').onclick=()=>ptzCmd('autofocus');
$('ptzPresets').innerHTML=Array.from({length:12},(_,i)=>'<button data-ptz-preset="'+(i+1)+'">موضع '+(i+1)+'</button>').join('');
document.querySelectorAll('[data-ptz-preset]').forEach(b=>b.onclick=()=>{
 ptzCmd($('ptzPresetSave').checked?'preset-set':'preset',{preset:Number(b.dataset.ptzPreset)});
 if($('ptzPresetSave').checked){$('ptzPresetSave').checked=false;toast('انحفظ الموضع '+b.dataset.ptzPreset)}});
$('ptzSpeed').oninput=()=>$('ptzSpeedVal').textContent=$('ptzSpeed').value;
$('ptzLiveSave').onclick=()=>saveSettings({ptz:{liveCamera:Number($('ptzLive').value),speed:Number($('ptzSpeed').value)}});
$('ptzNamesSave').onclick=()=>saveSettings({ptz:{cameras:[...document.querySelectorAll('[data-ptz-name]')].map(i=>i.value),speed:Number($('ptzSpeed').value)}});

// ===== إضافة سهلة: رفع صور، بطاقات شرائح، أخبار، مكتبة =====
async function compressImage(file){
  if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size<400*1024)return file;
  try{const bmp=await createImageBitmap(file);const scale=Math.min(1,1920/bmp.width);
    const canvas=document.createElement('canvas');canvas.width=Math.round(bmp.width*scale);canvas.height=Math.round(bmp.height*scale);
    canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);
    const blob=await new Promise(r=>canvas.toBlob(r,'image/webp',0.85));
    return blob&&blob.size<file.size?new File([blob],file.name.replace(/\.\w+$/,'.webp'),{type:'image/webp'}):file;
  }catch(e){return file}}
async function uploadImage(file){
  const f=await compressImage(file);const fd=new FormData();fd.append('file',f);
  const r=await fetch('/api/upload',{method:'POST',body:fd});const d=await r.json().catch(()=>({}));
  if(!d.ok)throw new Error(d.error||'فشل الرفع');return d}
async function uploadMany(files,onEach){
  const out=[];let i=0;
  for(const file of files){i++;$('uploadProgress').textContent='جارٍ رفع '+i+' من '+files.length+': '+file.name;
    try{out.push(await uploadImage(file))}catch(e){toast(file.name+': '+e.message)}}
  $('uploadProgress').textContent=out.length?'انرفع '+out.length+' ✓':'';
  if(onEach)onEach(out);return out}
function wireDrop(zoneId,inputId,handler){
  const zone=$(zoneId),input=$(inputId);if(!zone)return;
  zone.onclick=()=>input.click();
  zone.ondragover=e=>{e.preventDefault();zone.classList.add('over')};
  zone.ondragleave=()=>zone.classList.remove('over');
  zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');handler([...e.dataTransfer.files].filter(f=>f.type.startsWith('image/')))};
  input.onchange=()=>{handler([...input.files]);input.value=''}}
wireDrop('dropzone','dropFiles',async files=>{
  if(!files.length)return;
  const uploaded=await uploadMany(files);
  SET.customSlides=readCustom();
  for(const u of uploaded)SET.customSlides.push({id:'custom-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),
    title:'',imageUrl:'',r2Key:u.key,enabled:true,duration:SET.slideDurationDefault||14,from:'',to:'',group:''});
  customRows();await saveSettings({customSlides:SET.customSlides});toast('انضافت الشرائح واننشرت ✓')});
$('pasteAdd').onclick=async()=>{const url=$('pasteUrl').value.trim();if(!/^https?:\/\//.test(url)){toast('رابط غير صالح');return}
  SET.customSlides=readCustom();
  SET.customSlides.push({id:'custom-'+Date.now().toString(36),title:'',imageUrl:url,r2Key:'',enabled:true,duration:SET.slideDurationDefault||14,from:'',to:'',group:''});
  $('pasteUrl').value='';customRows();await saveSettings({customSlides:SET.customSlides})};
function customRow(c,i){
  const src=c.imageUrl||(c.r2Key?'/media/'+c.r2Key:'');
  return '<div class="card" data-custom="'+i+'" draggable="true">'+
  (src?'<img src="'+src+'" alt="">':'<div class="thumb-empty">🖼</div>')+
  '<div class="pad"><input data-c="title" placeholder="عنوان الشريحة (اختياري)" value="'+(c.title||'').replace(/"/g,'&quot;')+'">'+
  '<div class="row"><div><label>المدة</label><input type="number" data-c="duration" value="'+(c.duration||14)+'" min="3" max="300"></div>'+
  '<div><label>المجموعة</label><input data-c="group" value="'+(c.group||'')+'" placeholder="الكل"></div></div>'+
  '<details><summary class="muted">جدولة ورابط صورة</summary>'+
  '<label>رابط الصورة</label><input data-c="imageUrl" value="'+(c.imageUrl||'').replace(/"/g,'&quot;')+'">'+
  '<div class="row"><div><label>من</label><input type="datetime-local" data-c="from" value="'+(c.from||'')+'"></div>'+
  '<div><label>إلى</label><input type="datetime-local" data-c="to" value="'+(c.to||'')+'"></div></div></details>'+
  '<input type="hidden" data-c="r2Key" value="'+(c.r2Key||'')+'"><input type="hidden" data-c="id" value="'+c.id+'">'+
  '<label><input type="checkbox" data-c="enabled" '+(c.enabled!==false?'checked':'')+'> مفعّلة</label>'+
  '<div class="grid"><button class="small" data-c-dup="'+i+'">نسخ</button>'+
  '<button class="small danger" data-c-del="'+i+'">حذف</button></div>'+
  '<p class="muted">اسحب البطاقة لتغيير الترتيب</p></div></div>'}
function customRows(){
  $('customRows').innerHTML=(SET.customSlides||[]).map(customRow).join('')||'<p class="muted">لا شرائح بعد — اسحب أول صورة فوق 👆</p>';
  document.querySelectorAll('[data-c-del]').forEach(b=>b.onclick=async()=>{SET.customSlides=readCustom();SET.customSlides.splice(Number(b.dataset.cDel),1);customRows();await saveSettings({customSlides:SET.customSlides})});
  document.querySelectorAll('[data-c-dup]').forEach(b=>b.onclick=async()=>{SET.customSlides=readCustom();const copy={...SET.customSlides[Number(b.dataset.cDup)],id:'custom-'+Date.now().toString(36)};SET.customSlides.push(copy);customRows();await saveSettings({customSlides:SET.customSlides})});
  let dragI=null;
  document.querySelectorAll('[data-custom]').forEach(card=>{
    card.ondragstart=()=>dragI=Number(card.dataset.custom);
    card.ondragover=e=>e.preventDefault();
    card.ondrop=async e=>{e.preventDefault();const to=Number(card.dataset.custom);if(dragI===null||dragI===to)return;
      SET.customSlides=readCustom();const[moved]=SET.customSlides.splice(dragI,1);SET.customSlides.splice(to,0,moved);
      customRows();await saveSettings({customSlides:SET.customSlides})}})}
function renderNews(){
  const list=SET?.news||[];
  $('newsRows').innerHTML=list.length?list.map((n,i)=>{
    const src=n.imageUrl||(n.r2Key?'/media/'+n.r2Key:'');
    return '<div class="card" data-news="'+i+'">'+(src?'<img src="'+src+'" alt="">':'')+
    '<div class="pad"><input data-n="title" value="'+(n.title||'').replace(/"/g,'&quot;')+'" placeholder="العنوان">'+
    '<textarea data-n="text" rows="2" placeholder="النص">'+(n.text||'')+'</textarea>'+
    '<div class="row"><div><label>يظهر في</label><select data-n="showAs">'+
    [['both','شريحة + شريط'],['slide','شريحة'],['ticker','شريط']].map(([v,l])=>'<option value="'+v+'"'+(n.showAs===v?' selected':'')+'>'+l+'</option>').join('')+'</select></div>'+
    '<div><label>ينتهي</label><input type="datetime-local" data-n="expires" value="'+(n.expires||'')+'"></div></div>'+
    '<input type="hidden" data-n="id" value="'+n.id+'"><input type="hidden" data-n="imageUrl" value="'+(n.imageUrl||'')+'"><input type="hidden" data-n="r2Key" value="'+(n.r2Key||'')+'">'+
    '<label><input type="checkbox" data-n="enabled" '+(n.enabled!==false?'checked':'')+'> مفعّل</label>'+
    '<button class="small danger" data-n-del="'+i+'" style="width:100%">حذف الخبر</button></div></div>'}).join('')
    :'<p class="muted">لا أخبار بعد — أضف أول خبر من النموذج فوق 👆</p>';
  document.querySelectorAll('[data-n-del]').forEach(b=>b.onclick=async()=>{SET.news=readNews();SET.news.splice(Number(b.dataset.nDel),1);renderNews();await saveSettings({news:SET.news})})}
function readNews(){return [...document.querySelectorAll('[data-news]')].map(row=>{const g=k=>row.querySelector('[data-n="'+k+'"]');
  return{id:g('id').value,title:g('title').value,text:g('text').value,showAs:g('showAs').value,expires:g('expires').value,
  imageUrl:g('imageUrl').value,r2Key:g('r2Key').value,enabled:g('enabled').checked,duration:14}})}
$('newsAdd').onclick=async()=>{
  const title=$('newsTitle').value.trim();if(!title){toast('حط عنوان الخبر');return}
  let imageUrl='',r2Key='';
  const f=$('newsImage').files[0];
  if(f){try{const u=await uploadImage(f);r2Key=u.key}catch(e){toast(e.message);return}}
  SET.news=readNews();
  SET.news.unshift({id:'news-'+Date.now().toString(36),title,text:$('newsText').value.trim(),imageUrl,r2Key,
    enabled:true,expires:$('newsExpires').value,showAs:$('newsShowAs').value,duration:14});
  $('newsTitle').value='';$('newsText').value='';$('newsImage').value='';
  renderNews();await saveSettings({news:SET.news});toast('اننشر الخبر ✓')};
$('newsSave').onclick=()=>saveSettings({news:readNews()});
$('tickerQuickBtn').onclick=async()=>{const line=$('tickerQuick').value.trim();if(!line)return;
  const lines=($('ticker').value?$('ticker').value+'\n':'')+line;$('ticker').value=lines;$('tickerQuick').value='';
  await cmd({type:'ticker',lines,on:true})};
let MEDIA=[];
async function loadMedia(){
  try{const r=await fetch('/api/media');const d=await r.json();MEDIA=d.items||[]}catch(e){MEDIA=[]}
  renderMedia()}
function renderMedia(){
  const q=($('mediaSearch').value||'').toLowerCase();
  const items=MEDIA.filter(m=>m.key.toLowerCase().includes(q));
  $('mediaGrid').innerHTML=items.length?items.map(m=>
    '<div class="card"><img src="/media/'+m.key+'" alt="" loading="lazy"><div class="pad">'+
    '<div class="muted">'+m.key.split('/').pop()+' · '+Math.round((m.size||0)/1024)+'KB</div>'+
    '<div class="grid"><button class="small" data-m-slide="'+m.key+'">+ كشريحة</button>'+
    '<button class="small" data-m-copy="'+m.key+'">نسخ الرابط</button>'+
    '<button class="small danger" data-m-del="'+m.key+'">حذف</button></div></div></div>').join('')
    :'<p class="muted">المكتبة فاضية — اسحب صور فوق 👆</p>';
  document.querySelectorAll('[data-m-slide]').forEach(b=>b.onclick=async()=>{SET.customSlides=readCustom();
    SET.customSlides.push({id:'custom-'+Date.now().toString(36),title:'',imageUrl:'',r2Key:b.dataset.mSlide,enabled:true,duration:SET.slideDurationDefault||14,from:'',to:'',group:''});
    await saveSettings({customSlides:SET.customSlides});toast('انضافت كشريحة ✓')});
  document.querySelectorAll('[data-m-copy]').forEach(b=>b.onclick=()=>{navigator.clipboard?.writeText(location.origin+'/media/'+b.dataset.mCopy);toast('اننسخ الرابط')});
  document.querySelectorAll('[data-m-del]').forEach(b=>b.onclick=async()=>{if(!confirm('حذف الصورة من المكتبة؟'))return;
    await fetch('/api/media?key='+encodeURIComponent(b.dataset.mDel),{method:'DELETE'});loadMedia()})}
$('mediaRefresh').onclick=loadMedia;
$('mediaSearch').oninput=renderMedia;
wireDrop('mediaDrop','mediaFiles',async files=>{if(!files.length)return;await uploadMany(files);loadMedia();toast('انضافت للمكتبة ✓')});
document.querySelector('[data-tabbtn="media"]').addEventListener('click',loadMedia);

const h=location.hash.replace('#','');showTab(h==='settings'?'slides':(TABS.some(([k])=>k===h)?h:'control'));
pull();setInterval(()=>pull(),5000);
</script></body></html>`;
