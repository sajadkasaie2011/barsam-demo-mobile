(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let currentUser=null, currentPage='overview', selectedProject=null;
let projects=[];
try{projects=JSON.parse(localStorage.getItem('barsam-demo-projects')||'null')}catch(e){}
if(!Array.isArray(projects)) projects=[];
const legacySampleIds = new Set(['BS-1042','BS-1041','BS-1039','BS-1038']);
const cleanProjects = projects.filter(p => !legacySampleIds.has(String(p.id)));
if (cleanProjects.length !== projects.length) {
  projects = cleanProjects;
  try { localStorage.setItem('barsam-demo-projects', JSON.stringify(projects)); } catch(e) {}
}
const tasksDefault = {};
let taskState={};
try{taskState=JSON.parse(localStorage.getItem('barsam-dev-tasks')||'{}')}catch(e){}
const toast=m=>{const t=$('#devToast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2500)};
function refreshProjects(){
 try { const latest=JSON.parse(localStorage.getItem('barsam-demo-projects')||'null'); if(Array.isArray(latest)) projects=latest; } catch(e) {}
}
const myProjects=()=>projects.filter(p=>p.developerUsername
  ? String(p.developerUsername).toLowerCase()===String(currentUser.username).toLowerCase()
  : p.developer===currentUser.name);
const isCompleted=p=>String(p.status||'').includes('تکمیل');
const isRejected=p=>String(p.status||'')==='ردشده';
const activeMyProjects=()=>myProjects().filter(p=>!isCompleted(p)&&!isRejected(p));
const completedMyProjects=()=>myProjects().filter(isCompleted);
const titleMap={overview:'نمای کلی',projects:'پروژه‌های من',completed:'پروژه‌های انجام‌شده',tasks:'وظایف',files:'فایل‌های پروژه',profile:'پروفایل'};
function login(user){currentUser=user;$('#devLogin').hidden=true;$('#devShell').hidden=false;$('#devName').textContent=user.name;$('#devSpecialty').textContent=user.specialty;$('#devAvatar').textContent=user.initial;render();}
const portalSession = window.BARSAM_PORTAL_SESSION;
if (!portalSession || portalSession.role !== 'developer') {
  window.location.replace('auth.html');
} else {
  const configuredDevelopers = Array.isArray(window.BARSAM_DEVELOPER_ACCOUNTS)
    ? window.BARSAM_DEVELOPER_ACCOUNTS
    : [];
  const matched = configuredDevelopers.find(x =>
    String(x.username || '').toLowerCase() === String(portalSession.username || '').toLowerCase()
    && x.role === 'developer'
  );
  if (!matched) {
    window.location.replace('auth.html');
  } else {
    login({
      username: matched.username,
      name: portalSession.name || matched.name || matched.username,
      specialty: portalSession.specialty || matched.specialty || 'Developer',
      initial: matched.initial || (matched.name || matched.username).slice(0, 1)
    });
  }
}
$('#devLoginForm').addEventListener('submit',e=>{e.preventDefault();window.location.href='auth.html'});
function projectCard(p){return `<article class="dev-project-row"><div class="dev-project-mark">◫</div><div class="dev-project-info"><b>${esc(p.name)}</b><small>${esc(p.id)} · ${esc(p.type||'وب‌سایت')} · ${esc(p.client||'')}</small><div class="dev-progress"><span style="width:${Number(p.progress)||25}%"></span></div></div><span class="dev-status">${esc(p.status||'در حال اجرا')}</span><button class="dev-action" data-detail="${esc(p.id)}">جزئیات</button></article>`}
function render(){
 refreshProjects();
 $('#devPageTitle').textContent=titleMap[currentPage];
 $$('.dev-nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===currentPage));
 const mine=myProjects();const active=activeMyProjects();const completed=completedMyProjects();let out='';
 if(currentPage==='overview'){
  const done=completed.length;
  out=`<div class="dev-welcome"><div><h2>سلام ${esc(currentUser.name)}، خوش آمدی</h2><p>اینجا می‌توانی پروژه‌ها و فعالیت‌های اختصاص‌یافته به خودت را پیگیری کنی.</p></div><button class="dev-primary" data-page-go="projects">مشاهده پروژه‌ها</button></div>
  <div class="dev-stats">${[['پروژه‌های فعال',active.length,'نیازمند پیگیری'],['در حال اجرا',active.filter(p=>String(p.status||'').includes('اجرا')).length,'در حال انجام'],['تکمیل‌شده',done,'پروژه نهایی'],['وظایف ثبت‌شده',mine.reduce((n,p)=>n+(tasksDefault[p.id]||[]).length,0),'وظایف نمونه']].map(x=>`<article class="dev-card"><div class="dev-stat-label">${x[0]}</div><div class="dev-stat-value">${x[1]}</div><div class="dev-stat-note">${x[2]}</div></article>`).join('')}</div>
  <div class="dev-grid"><section class="dev-panel"><div class="dev-panel-head"><h3>پروژه‌های اخیر</h3><button class="dev-text-link" data-page-go="projects">مشاهده همه</button></div><div class="dev-project-list">${active.length?active.map(projectCard).join(''):'<div class="dev-empty">پروژه فعال و ناتمامی برای این حساب وجود ندارد.</div>'}</div></section>
  <section class="dev-panel"><div class="dev-panel-head"><h3>وظایف پیش‌رو</h3><button class="dev-text-link" data-page-go="tasks">همه وظایف</button></div>${taskPreview(mine)}</section></div>`;
 }
 if(currentPage==='projects'){
  out=`<div class="dev-welcome"><div><h2>پروژه‌های من</h2><p>در این بخش فقط پروژه‌های تخصیص‌یافته‌ای را می‌بینی که هنوز تکمیل یا رد نشده‌اند.</p></div></div><div class="dev-toolbar"><input class="dev-input" id="projectSearch" placeholder="جست‌وجوی نام یا شناسه پروژه…"></div><div id="projectRows" class="dev-project-list">${active.length?active.map(projectCard).join(''):'<div class="dev-panel dev-empty">پروژه فعال و ناتمامی وجود ندارد.</div>'}</div>`;
 }
 if(currentPage==='completed'){
  out=`<div class="dev-welcome"><div><h2>پروژه‌های انجام‌شده من</h2><p>پروژه‌هایی که تکمیل آن‌ها توسط ادمین تأیید شده است، در این فهرست نگهداری می‌شوند.</p></div></div><div class="dev-toolbar"><input class="dev-input" id="completedSearch" placeholder="جست‌وجوی پروژه‌های انجام‌شده…"></div><div id="completedRows" class="dev-project-list">${completed.length?completed.map(projectCard).join(''):'<div class="dev-panel dev-empty">هنوز پروژه انجام‌شده‌ای برای این حساب ثبت نشده است.</div>'}</div>`;
 }
 if(currentPage==='tasks'){
  out=`<div class="dev-welcome"><div><h2>وظایف پروژه‌ها</h2><p>وضعیت انجام وظایف را در این محیط آزمایشی علامت بزن.</p></div></div>${active.length?active.map(p=>`<section class="dev-panel" style="margin-bottom:1rem"><div class="dev-panel-head"><h3>${esc(p.name)}</h3><span class="dev-status">${esc(p.id)}</span></div>${(tasksDefault[p.id]||['بررسی اولیه پروژه','آماده‌سازی ساختار','پیاده‌سازی','بازبینی نهایی']).map((t,i)=>`<label class="dev-task"><input type="checkbox" data-task="${esc(p.id)}:${i}" ${taskState[p.id]?.[i]?'checked':''}><span>${esc(t)}</span></label>`).join('')}</section>`).join(''):'<div class="dev-panel dev-empty">برای این حساب پروژه‌ای تخصیص داده نشده است.</div>'}`;
 }
 if(currentPage==='files'){
  out=`<div class="dev-welcome"><div><h2>فایل‌های پروژه</h2><p>فهرست نمونه فایل‌ها و پیوست‌های مرتبط با پروژه‌ها.</p></div></div><div class="dev-panel">${active.length?`<div class="dev-table-wrap"><table class="dev-table"><thead><tr><th>نام فایل</th><th>پروژه</th><th>نوع</th><th>وضعیت</th></tr></thead><tbody>${active.flatMap(p=>[{n:'شرح نیازمندی‌های پروژه',t:'DOC',s:'نمونه'},{n:'راهنمای هویت بصری',t:'PDF',s:'نمونه'}].map(f=>`<tr><td>${f.n}</td><td>${esc(p.name)}</td><td>${f.t}</td><td><span class="dev-status">${f.s}</span></td></tr>`)).join('')}</tbody></table></div>`:'<div class="dev-empty">فایلی برای پروژه‌های این حساب وجود ندارد.</div>'}</div>`;
 }
 if(currentPage==='profile'){
  out=`<div class="dev-welcome"><div><h2>پروفایل دولوپر</h2><p>اطلاعات حساب نمایشی فعلی.</p></div></div><section class="dev-panel"><div class="dev-detail-grid"><div class="dev-detail"><small>نام و نام خانوادگی</small><b>${esc(currentUser.name)}</b></div><div class="dev-detail"><small>نام کاربری</small><b dir="ltr">${esc(currentUser.username)}</b></div><div class="dev-detail"><small>تخصص</small><b dir="ltr">${esc(currentUser.specialty)}</b></div><div class="dev-detail"><small>تعداد پروژه‌های اختصاص‌یافته</small><b>${active.length}</b></div><div class="dev-detail"><small>پروژه‌های انجام‌شده</small><b>${completed.length}</b></div></div><p class="muted" style="margin-top:1rem">ویرایش اطلاعات حساب و تغییر رمز پس از پیاده‌سازی احراز هویت و بک‌اند واقعی فعال خواهد شد.</p></section>`;
 }
 $('#devContent').innerHTML=out;
 bind();
}
function taskPreview(mine){const arr=mine.flatMap(p=>(tasksDefault[p.id]||[]).slice(0,2).map(t=>({p,t})));return arr.length?arr.slice(0,5).map(x=>`<div class="dev-task"><span>○</span><span>${esc(x.t)}<small style="display:block;color:var(--text-muted)">${esc(x.p.name)}</small></span></div>`).join(''):'<div class="dev-empty">وظیفه‌ای وجود ندارد.</div>'}
function showDetail(id){const p=projects.find(x=>x.id===id&&(x.developerUsername ? String(x.developerUsername).toLowerCase()===String(currentUser.username).toLowerCase() : x.developer===currentUser.name));if(!p)return;selectedProject=p;const feats=Array.isArray(p.features)?p.features:['طراحی واکنش‌گرا','پیاده‌سازی صفحات'];const pages=Array.isArray(p.pages)?p.pages:['خانه','درباره ما','خدمات'];$('#devContent').innerHTML=`<div class="dev-welcome"><div><h2>${esc(p.name)}</h2><p>${esc(p.id)} · جزئیات پروژه اختصاص‌یافته</p></div><button class="dev-secondary" id="backProjects">بازگشت به پروژه‌ها</button></div><section class="dev-panel"><div class="dev-panel-head"><h3>اطلاعات پروژه</h3><span class="dev-status">${esc(p.status||'در حال اجرا')}</span></div><div class="dev-detail-grid"><div class="dev-detail"><small>نام پروژه</small><b>${esc(p.name)}</b></div><div class="dev-detail"><small>شناسه پروژه</small><b>${esc(p.id)}</b></div><div class="dev-detail"><small>مشتری</small><b>${esc(p.client||'ثبت نشده')}</b></div><div class="dev-detail"><small>نوع وب‌سایت</small><b>${esc(p.type||'وب‌سایت')}</b></div></div><h3 style="margin:1.3rem 0 .5rem;font-size:.9rem">شرح پروژه</h3><p class="dev-description">${esc(p.description||'شرح تکمیلی در داده‌های نمونه ثبت نشده است.')}</p><h3 style="margin:1.2rem 0 .6rem;font-size:.9rem">هدف پروژه</h3><p class="dev-description">${esc(p.goal||'هدف پروژه در اطلاعات نمونه موجود نیست.')}</p><div class="dev-detail-grid"><div class="dev-detail"><small>امکانات موردنیاز</small><b>${feats.map(esc).join('، ')}</b></div><div class="dev-detail"><small>صفحات موردنیاز</small><b>${pages.map(esc).join('، ')}</b></div></div><div class="dev-panel-head" style="margin-top:1.4rem"><h3>پیشرفت پروژه</h3><b id="progressLabel">${Number(p.progress)||25}%</b></div><input id="progressSlider" type="range" min="0" max="100" step="5" value="${Number(p.progress)||25}" style="width:100%;accent-color:var(--accent-primary)"><p class="muted">درصد پیشرفت در داده‌های محلی این مرورگر ذخیره می‌شود.</p><button class="dev-primary" id="saveProgress" style="margin-top:1rem">ذخیره پیشرفت</button>${!isCompleted(p)&&!isRejected(p)?`<div class="dev-completion-box"><b>پروژه به پایان رسیده؟</b><p>با ارسال درخواست تکمیل، ادمین پروژه را بررسی می‌کند. پس از تأیید ادمین، پروژه به بخش پروژه‌های انجام‌شده منتقل می‌شود.</p><button class="dev-secondary" id="requestCompletion" ${p.status==='در انتظار تأیید نهایی'?'disabled':''}>${p.status==='در انتظار تأیید نهایی'?'در انتظار تأیید ادمین':'درخواست تأیید تکمیل پروژه'}</button></div>`:`<p class="dev-completion-note">${isCompleted(p)?'این پروژه تکمیل شده و در فهرست پروژه‌های انجام‌شده قرار دارد.':'این پروژه توسط ادمین رد شده است.'}</p>`}</section>`;$('#backProjects').onclick=()=>{currentPage=isCompleted(p)?'completed':'projects';render()};$('#progressSlider').oninput=e=>$('#progressLabel').textContent=e.target.value+'%';$('#saveProgress').onclick=()=>{p.progress=Number($('#progressSlider').value);try{localStorage.setItem('barsam-demo-projects',JSON.stringify(projects))}catch(e){}toast('پیشرفت پروژه ذخیره شد.');showDetail(id)};$('#requestCompletion')?.addEventListener('click',()=>{p.progress=100;p.status='در انتظار تأیید نهایی';p.completionRequestedAt=new Date().toISOString();try{localStorage.setItem('barsam-demo-projects',JSON.stringify(projects));toast('درخواست تکمیل برای ادمین ارسال شد.');currentPage='projects';render()}catch(e){toast('ذخیره درخواست انجام نشد.')}})}
function bind(){
 $$('[data-page-go]').forEach(b=>b.onclick=()=>go(b.dataset.pageGo));
 $$('[data-detail]').forEach(b=>b.onclick=()=>showDetail(b.dataset.detail));
 const search=$('#projectSearch');if(search)search.oninput=()=>{const q=search.value.toLowerCase();const arr=activeMyProjects().filter(p=>(p.name+p.id+p.client).toLowerCase().includes(q));$('#projectRows').innerHTML=arr.length?arr.map(projectCard).join(''):'<div class="dev-empty">نتیجه‌ای پیدا نشد.</div>';bind()};
 const completedSearch=$('#completedSearch');if(completedSearch)completedSearch.oninput=()=>{const q=completedSearch.value.toLowerCase();const arr=completedMyProjects().filter(p=>(p.name+p.id+p.client).toLowerCase().includes(q));$('#completedRows').innerHTML=arr.length?arr.map(projectCard).join(''):'<div class="dev-empty">نتیجه‌ای پیدا نشد.</div>';bind()};
 $$('[data-task]').forEach(c=>c.onchange=()=>{const [id,i]=c.dataset.task.split(':');taskState[id]=taskState[id]||{};taskState[id][i]=c.checked;try{localStorage.setItem('barsam-dev-tasks',JSON.stringify(taskState))}catch(e){}toast('وضعیت وظیفه ذخیره شد.')});
}
function go(page){currentPage=page;render();$('#devSidebar').classList.remove('open')}
window.addEventListener('storage',e=>{if(e.key==='barsam-demo-projects'){refreshProjects();render()}});
window.addEventListener('focus',()=>{refreshProjects();render()});
$$('.dev-nav button').forEach(b=>b.onclick=()=>go(b.dataset.page));
$('#devMenu').onclick=()=>$('#devSidebar').classList.toggle('open');
$('#devLogout').onclick=()=>window.BARSAM_PORTAL_LOGOUT?.();
})();
