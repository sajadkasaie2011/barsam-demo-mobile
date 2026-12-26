(() => {
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const REQUEST_KEY = 'barsam-demo-requests';
const PROJECT_KEY = 'barsam-demo-projects';
const titles = {overview:'نمای کلی',requests:'درخواست‌های مشتریان',projects:'مدیریت پروژه‌ها',archive:'بایگانی',developers:'مدیریت دولوپرها',assignments:'تخصیص پروژه',settings:'تنظیمات'};
const fieldLabels = {
 fullName:'نام مشتری', phone:'شماره تماس', email:'ایمیل', company:'شرکت / سازمان',
 noBrand:'بدون برند مشخص', brandName:'نام برند', businessCategory:'دسته‌بندی کسب‌وکار',
 businessDesc:'توضیح کسب‌وکار', currentWebsite:'وب‌سایت فعلی', instagramUrl:'اینستاگرام',
 otherSocials:'شبکه‌های اجتماعی دیگر', brandColors:'رنگ‌های برند', visualIdentityDesc:'توضیح هویت بصری',
 projectName:'نام پروژه', websiteCategory:'نوع وب‌سایت', websiteGoal:'هدف وب‌سایت',
 targetAudience:'مخاطبان هدف', websiteLanguage:'زبان وب‌سایت', step3ReferenceUrls:'لینک‌های مرجع',
 detailedDescription:'شرح کامل پروژه', mainFeatures:'امکانات موردنیاز', requiredPages:'صفحات موردنیاز',
 designPreferences:'ترجیحات طراحی', step4ReferenceLinks:'لینک‌های نمونه', approximateBudget:'بودجه تقریبی',
 expectedTimeline:'زمان‌بندی مورد انتظار', additionalNotes:'توضیحات تکمیلی', confirmAccuracy:'تأیید صحت اطلاعات'
};
const readArray = key => { try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : []; } catch (_) { return []; } };
let requests = readArray(REQUEST_KEY);
let projects = readArray(PROJECT_KEY);
// Remove only the fixed example records shipped by earlier prototype versions.
const legacySampleIds = new Set(['BS-1042','BS-1041','BS-1039','BS-1038']);
const beforeCleanup = projects.length;
projects = projects.filter(p => !legacySampleIds.has(String(p.id)));
if (projects.length !== beforeCleanup) { try { localStorage.setItem(PROJECT_KEY, JSON.stringify(projects)); } catch (_) {} }
const configuredDevelopers = Array.isArray(window.BARSAM_DEVELOPER_ACCOUNTS) ? window.BARSAM_DEVELOPER_ACCOUNTS.filter(d => d && d.role === 'developer') : [];
let view = 'overview';
let activeRequestId = null;
let activeProjectId = null;
const toast = message => { const el = $('#adminToast'); if (!el) return; el.textContent = message; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2600); };
const save = () => {
 try { localStorage.setItem(REQUEST_KEY, JSON.stringify(requests)); localStorage.setItem(PROJECT_KEY, JSON.stringify(projects)); return true; }
 catch (_) { toast('ذخیره‌سازی در مرورگر انجام نشد؛ فضای ذخیره‌سازی را بررسی کن.'); return false; }
};
function refreshData() { requests = readArray(REQUEST_KEY); projects = readArray(PROJECT_KEY); }
function devForProject(p) { return configuredDevelopers.find(d => d.username === p.developerUsername) || configuredDevelopers.find(d => d.name === p.developer) || null; }
function developerCounts() { return configuredDevelopers.map(d => ({...d, count:projects.filter(p => p.developerUsername === d.username || (!p.developerUsername && p.developer === d.name)).length})); }
function isArchivedProject(p) { const s=String(p.status||''); return s.includes('تکمیل') || s === 'ردشده'; }
function isArchivedRequest(r) { return String(r.status||'') === 'ردشده'; }
function statusClass(s='') { return String(s).includes('تکمیل') ? 'done' : String(s)==='ردشده' ? 'pending' : (String(s).includes('اجرا') || String(s).includes('بررسی') || String(s).includes('تأیید')) ? 'progress' : 'pending'; }
function table(rows, heads, emptyText) {
 return `<div class="table-wrap"><table><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows || `<tr><td colspan="${heads.length}" class="empty-cell">${esc(emptyText || 'موردی برای نمایش وجود ندارد.')}</td></tr>`}</tbody></table></div>`;
}
function show(nextView) {
 view = nextView;
 $('#pageTitle').textContent = titles[view] || titles.overview;
 $$('.admin-nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === view));
 render();
}
function render() {
 refreshData();
 const counts = developerCounts();
 let out = '';
 if (view === 'overview') {
  const activeRequests = requests.filter(r => !isArchivedRequest(r));
  const activeProjects = projects.filter(p => !isArchivedProject(p));
  const fresh = activeRequests.filter(r => (r.status || 'جدید') === 'جدید').length;
  const active = activeProjects.filter(p => p.status === 'در حال اجرا').length;
  const done = projects.filter(p => String(p.status || '').includes('تکمیل')).length;
  out = `<div class="page-heading"><div><h2>سلام، ${esc(window.BARSAM_PORTAL_SESSION?.name || 'مدیر سیستم')}</h2><p>آمار این صفحه از درخواست‌ها و پروژه‌های ذخیره‌شده در همین مرورگر محاسبه می‌شود.</p></div><button class="admin-btn" data-go="requests">بررسی درخواست‌ها ←</button></div>
  <div class="stats-grid">${[['درخواست‌های جدید',fresh,'▤','در انتظار بررسی'],['کل پروژه‌ها',projects.length,'◫','شامل موارد بایگانی‌شده'],['پروژه‌های فعال',active,'↗','در حال اجرا'],['پروژه‌های تکمیل‌شده',done,'✓','تحویل‌شده']].map(x=>`<article class="stat-card"><div class="stat-top"><span>${x[0]}</span><span class="stat-icon">${x[2]}</span></div><div class="stat-value">${x[1].toLocaleString('fa-IR')}</div><div class="stat-foot">${x[3]}</div></article>`).join('')}</div>
  <div class="content-grid"><section class="panel-card"><div class="panel-head"><h3>آخرین درخواست‌های واقعی ثبت‌شده</h3><button class="text-link" data-go="requests">مشاهده همه</button></div><div class="activity-list">${activeRequests.length ? activeRequests.slice(0,5).map(r=>`<div class="activity-item"><i class="activity-mark"></i><div><b>${esc(r.name || r.values?.projectName || 'درخواست بدون عنوان')}</b><p>${esc(r.client || r.values?.fullName || 'مشتری')} · ${esc(r.type || r.values?.websiteCategory || 'وب‌سایت')}</p></div><time>${esc(r.date || '—')}</time></div>`).join('') : '<div class="empty-state">هنوز درخواستی از فرم مشتری ثبت نشده است.</div>'}</div></section>
  <section class="panel-card"><div class="panel-head"><h3>وضعیت پروژه‌ها</h3><button class="text-link" data-go="projects">مدیریت پروژه‌ها</button></div>${[['در انتظار تخصیص',projects.filter(p=>p.status==='در انتظار تخصیص').length],['در حال اجرا',active],['در انتظار بررسی',projects.filter(p=>p.status==='در انتظار بررسی').length],['تکمیل‌شده',done]].map(([label,n])=>`<div class="progress-row"><span>${label}</span><b>${n.toLocaleString('fa-IR')}</b></div>`).join('')}</section></div>`;
 }
 if (view === 'requests') {
  const visibleRequests = requests.filter(r=>!isArchivedRequest(r));
  const rows = visibleRequests.map(r=>`<tr><td class="table-primary">${esc(r.name || r.values?.projectName || 'بدون عنوان')}</td><td>${esc(r.client || r.values?.fullName || '—')}</td><td>${esc(r.type || r.values?.websiteCategory || '—')}</td><td>${esc(r.date || '—')}</td><td><span class="status ${statusClass(r.status || 'جدید')}">${esc(r.status || 'جدید')}</span></td><td><button class="table-action" data-request="${esc(r.id)}">بررسی درخواست</button></td></tr>`).join('');
  out = `<div class="page-heading"><div><h2>درخواست‌های مشتریان</h2><p>فقط اطلاعاتی نمایش داده می‌شود که از فرم «شروع یک پروژه» در همین مرورگر ثبت شده باشد؛ داده نمونه ساختگی نمایش داده نمی‌شود.</p></div></div><div class="toolbar"><input class="search-input" id="requestSearch" placeholder="جست‌وجوی نام پروژه، مشتری یا شناسه…"><select class="filter-select" id="requestFilter"><option value="">همه وضعیت‌ها</option><option>جدید</option><option>در حال بررسی</option><option>تأییدشده</option></select></div><div id="requestTable">${table(rows,['نام پروژه','مشتری','نوع سایت','تاریخ','وضعیت','عملیات'],'هنوز هیچ درخواست مشتری ثبت نشده است.')}</div>`;
 }
 if (view === 'projects') {
  const visibleProjects = projects.filter(p=>!isArchivedProject(p));
  const rows = visibleProjects.map(p=>`<tr><td class="table-primary">${esc(p.name || 'بدون عنوان')}</td><td>${esc(p.client || '—')}</td><td>${esc(p.type || 'وب‌سایت')}</td><td><span class="status ${statusClass(p.status)}">${esc(p.status || 'در انتظار تخصیص')}</span></td><td>${esc(p.developer || 'تخصیص‌نیافته')}</td><td><button class="table-action" data-project="${esc(p.id)}">مدیریت</button></td></tr>`).join('');
  out = `<div class="page-heading"><div><h2>مدیریت پروژه‌ها</h2><p>پروژه‌ها پس از تأیید درخواست مشتری ساخته می‌شوند. از این بخش وضعیت و مسئول پروژه را مدیریت کن.</p></div></div><div class="toolbar"><input class="search-input" id="projectSearch" placeholder="جست‌وجوی پروژه، مشتری یا شناسه…"></div><div id="projectTable">${table(rows,['پروژه','مشتری','نوع','وضعیت','دولوپر','عملیات'],'هنوز پروژه‌ای ایجاد نشده است. ابتدا یک درخواست مشتری را تأیید کن.')}</div>`;
 }
 if (view === 'archive') {
  const archivedRequests = requests.filter(isArchivedRequest);
  const archivedProjects = projects.filter(isArchivedProject);
  const requestArchiveRows = archivedRequests.map(r=>`<tr><td class="table-primary">${esc(r.name || r.values?.projectName || 'بدون عنوان')}</td><td>${esc(r.client || r.values?.fullName || '—')}</td><td>${esc(r.date || '—')}</td><td><span class="status pending">ردشده</span></td><td><button class="table-action" data-request="${esc(r.id)}">مشاهده</button></td></tr>`).join('');
  const projectArchiveRows = archivedProjects.map(p=>`<tr><td class="table-primary">${esc(p.name || 'بدون عنوان')}</td><td>${esc(p.client || '—')}</td><td>${esc(p.developer || 'تخصیص‌نیافته')}</td><td><span class="status ${statusClass(p.status)}">${esc(p.status)}</span></td><td><button class="table-action" data-project="${esc(p.id)}">مشاهده / مدیریت</button></td></tr>`).join('');
  out = `<div class="page-heading"><div><h2>بایگانی</h2><p>موارد تکمیل‌شده و ردشده از فهرست‌های فعال کنار گذاشته می‌شوند، اما سابقه آن‌ها حفظ می‌شود.</p></div></div><section class="panel-card" style="margin-bottom:1.2rem"><div class="panel-head"><h3>درخواست‌های ردشده (${archivedRequests.length.toLocaleString('fa-IR')})</h3></div>${table(requestArchiveRows,['درخواست','مشتری','تاریخ','وضعیت','عملیات'],'درخواست ردشده‌ای وجود ندارد.')}</section><section class="panel-card"><div class="panel-head"><h3>پروژه‌های تکمیل‌شده یا ردشده (${archivedProjects.length.toLocaleString('fa-IR')})</h3></div>${table(projectArchiveRows,['پروژه','مشتری','دولوپر','وضعیت','عملیات'],'پروژه تکمیل‌شده یا ردشده‌ای وجود ندارد.')}</section>`;
 }
 if (view === 'developers') {
  out = `<div class="page-heading"><div><h2>دولوپرهای برسام</h2><p>این فهرست مستقیماً از فایل config/developer-accounts.js خوانده می‌شود. افزودن حساب جدید از همان فایل انجام می‌شود.</p></div></div><div class="developer-grid">${counts.map(d=>`<article class="developer-card"><div class="developer-top"><div class="avatar">${esc((d.name || d.username || '?').slice(0,1))}</div><div><h3>${esc(d.name || d.username)}</h3><p class="ltr">${esc(d.specialty || 'Developer')}</p></div></div><div class="developer-meta"><span class="ltr">${esc(d.username)}</span><span>${d.count.toLocaleString('fa-IR')} پروژه</span><span class="status done">فعال</span></div></article>`).join('') || '<div class="empty-state">هیچ حساب دولوپری در فایل تنظیمات تعریف نشده است.</div>'}</div>`;
 }
 if (view === 'assignments') {
  const activeProjects = projects.filter(p=>!isArchivedProject(p));
  const unassigned = activeProjects.filter(p => !p.developerUsername && (!p.developer || p.developer === '—' || p.developer === 'تخصیص‌نیافته'));
  const assigned = activeProjects.filter(p => !unassigned.includes(p));
  const rows = [...unassigned,...assigned].map(p=>`<tr><td class="table-primary">${esc(p.name)}</td><td>${esc(p.client || '—')}</td><td>${esc(p.status || '—')}</td><td>${esc(p.developer || 'تخصیص‌نیافته')}</td><td><button class="table-action" data-project="${esc(p.id)}">${unassigned.includes(p)?'تخصیص':'تغییر تخصیص'}</button></td></tr>`).join('');
  out = `<div class="page-heading"><div><h2>تخصیص پروژه</h2><p>پروژه را به حساب واقعی یکی از دولوپرهای تعریف‌شده اختصاص بده.</p></div></div>${table(rows,['پروژه','مشتری','وضعیت','مسئول فعلی','عملیات'],'پروژه‌ای برای تخصیص وجود ندارد. درخواست مشتری را تأیید کن تا پروژه ساخته شود.')}`;
 }
 if (view === 'settings') {
  out = `<div class="page-heading"><div><h2>وضعیت محیط مدیریت</h2><p>شفافیت درباره امکانات فعال و محدودیت‌های نسخه فعلی.</p></div></div><section class="panel-card"><h3>وضعیت فعلی</h3><div class="detail-list"><div class="detail-item"><small>نام سامانه</small><b>BARSAM Admin</b></div><div class="detail-item"><small>ذخیره‌سازی</small><b>LocalStorage همین مرورگر</b></div><div class="detail-item"><small>درخواست‌ها</small><b>${requests.length} مورد</b></div><div class="detail-item"><small>پروژه‌ها</small><b>${projects.length} مورد</b></div><div class="detail-item"><small>دولوپرهای پیکربندی‌شده</small><b>${configuredDevelopers.length} حساب</b></div><div class="detail-item"><small>بک‌اند / دیتابیس</small><b>متصل نیست</b></div></div><p style="margin-top:1rem;font-size:.85rem">این نسخه برای تکمیل فرانت‌اند است. اطلاعات بین مرورگرها یا دستگاه‌های مختلف همگام نمی‌شود و احراز هویت فرانت‌اند امنیت production ندارد.</p></section>`;
 }
 $('#adminContent').innerHTML = out;
 bindView();
}
function requestRows(arr) {
 arr = arr.filter(r=>!isArchivedRequest(r));
 return table(arr.map(r=>`<tr><td class="table-primary">${esc(r.name || r.values?.projectName || 'بدون عنوان')}</td><td>${esc(r.client || r.values?.fullName || '—')}</td><td>${esc(r.type || r.values?.websiteCategory || '—')}</td><td>${esc(r.date || '—')}</td><td><span class="status ${statusClass(r.status || 'جدید')}">${esc(r.status || 'جدید')}</span></td><td><button class="table-action" data-request="${esc(r.id)}">بررسی درخواست</button></td></tr>`).join(''),['نام پروژه','مشتری','نوع سایت','تاریخ','وضعیت','عملیات'],'درخواستی مطابق جست‌وجو پیدا نشد.');
}
function projectRows(arr) {
 arr = arr.filter(p=>!isArchivedProject(p));
 return table(arr.map(p=>`<tr><td class="table-primary">${esc(p.name)}</td><td>${esc(p.client || '—')}</td><td>${esc(p.type || 'وب‌سایت')}</td><td><span class="status ${statusClass(p.status)}">${esc(p.status || 'در انتظار تخصیص')}</span></td><td>${esc(p.developer || 'تخصیص‌نیافته')}</td><td><button class="table-action" data-project="${esc(p.id)}">مدیریت</button></td></tr>`).join(''),['پروژه','مشتری','نوع','وضعیت','دولوپر','عملیات'],'پروژه‌ای مطابق جست‌وجو پیدا نشد.');
}
function openModal(title, body, actions=[]) {
 $('#modalTitle').textContent = title;
 $('#modalBody').innerHTML = body;
 $('#modalActions').innerHTML = actions.map(a=>`<button class="admin-btn ${a.secondary?'secondary':''}" data-modal-action="${a.action}">${a.label}</button>`).join('');
 $('#modalBackdrop').hidden = false;
}
function closeModal() { $('#modalBackdrop').hidden = true; activeRequestId = null; activeProjectId = null; }
function requestDetails(r) {
 const v = r.values || {};
 const entries = Object.entries(v).filter(([k,val]) => k !== 'attachments' && val !== '' && val !== false && val != null);
 const details = entries.map(([key,val])=>`<div class="detail-item"><small>${esc(fieldLabels[key] || key)}</small><b>${esc(Array.isArray(val)?val.join('، '):val === true?'بله':val)}</b></div>`).join('');
 const attachments = Array.isArray(v.attachments) ? v.attachments : [];
 const linkedProject = projects.find(p=>p.sourceRequestId===r.id);
 const status = r.status || 'جدید';
 openModal('بررسی درخواست مشتری', `<div class="detail-list"><div class="detail-item"><small>شناسه درخواست</small><b>${esc(r.id)}</b></div><div class="detail-item"><small>تاریخ ثبت</small><b>${esc(r.date || r.createdAt || '—')}</b></div><div class="detail-item"><small>وضعیت</small><b>${esc(status)}</b></div></div><h3 style="margin:1rem 0 .5rem">اطلاعات ارسالی مشتری</h3><div class="detail-list">${details || '<p>اطلاعات تکمیلی ثبت نشده است.</p>'}</div><h3 style="margin:1rem 0 .5rem">پیوست‌ها</h3><p>${attachments.length ? attachments.map(f=>`${esc(f.name)} (${Math.ceil((f.size||0)/1024)} KB)`).join('، ') : 'فایلی پیوست نشده است.'}</p>${linkedProject?`<p style="margin-top:1rem">این درخواست قبلاً به پروژه <b>${esc(linkedProject.id)}</b> تبدیل شده است.</p>`:''}`, [
  ...(status === 'جدید' ? [{label:'علامت‌گذاری در حال بررسی',action:'review'}] : []),
  ...(!linkedProject && status !== 'ردشده' ? [{label:'تأیید و ساخت پروژه',action:'approve'}] : []),
  ...(status !== 'ردشده' && !linkedProject ? [{label:'رد درخواست',action:'reject',secondary:true}] : []),
  {label:'بستن',action:'close',secondary:true}
 ]);
 activeRequestId = r.id;
}
function openProject(p) {
 activeProjectId = p.id;
 const options = configuredDevelopers.map(d=>`<option value="${esc(d.username)}" ${p.developerUsername===d.username?'selected':''}>${esc(d.name || d.username)} — ${esc(d.specialty || 'Developer')}</option>`).join('');
 const statuses = ['در انتظار تخصیص','در حال اجرا','در انتظار بررسی','در انتظار تأیید نهایی','تکمیل‌شده','ردشده','متوقف‌شده'];
 openModal('مدیریت پروژه', `<div class="detail-list"><div class="detail-item"><small>شناسه</small><b>${esc(p.id)}</b></div><div class="detail-item"><small>نام پروژه</small><b>${esc(p.name)}</b></div><div class="detail-item"><small>مشتری</small><b>${esc(p.client || '—')}</b></div><div class="detail-item"><small>ایمیل</small><b>${esc(p.email || '—')}</b></div><div class="detail-item"><small>تلفن</small><b>${esc(p.phone || '—')}</b></div></div><h3 style="margin:1rem 0 .5rem">شرح پروژه</h3><p>${esc(p.description || 'شرحی ثبت نشده است.')}</p><h3 style="margin:1rem 0 .5rem">تخصیص و وضعیت</h3><label class="field-label">دولوپر<select class="field-input" id="projectDeveloper"><option value="">بدون تخصیص</option>${options}</select></label><label class="field-label" style="margin-top:.8rem">وضعیت پروژه<select class="field-input" id="projectStatus">${statuses.map(s=>`<option ${p.status===s?'selected':''}>${s}</option>`).join('')}</select></label>${p.status==='در انتظار تأیید نهایی'?'<p class="completion-review-note">دولوپر درخواست تکمیل این پروژه را ثبت کرده است. پس از بررسی، می‌توانی تکمیل نهایی را تأیید کنی.</p>':''}`, [...(p.status==='در انتظار تأیید نهایی'?[{label:'تأیید تکمیل پروژه',action:'approve-completion'}]:[]),{label:'ذخیره تغییرات',action:'save-project'},{label:'بستن',action:'close',secondary:true}]);
}
function bindRequestButtons() {
 $$('[data-request]').forEach(b=>b.onclick=()=>{const r=requests.find(x=>String(x.id)===b.dataset.request); if(r) requestDetails(r);});
}
function bindProjectButtons() {
 $$('[data-project]').forEach(b=>b.onclick=()=>{const p=projects.find(x=>String(x.id)===b.dataset.project); if(p) openProject(p);});
}
function bindView() {
 $$('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
 bindRequestButtons();
 bindProjectButtons();
 $('#requestSearch')?.addEventListener('input', filterRequests);
 $('#requestFilter')?.addEventListener('change', filterRequests);
 $('#projectSearch')?.addEventListener('input', filterProjects);
}
function filterRequests() {
 const q = ($('#requestSearch')?.value || '').toLocaleLowerCase();
 const s = $('#requestFilter')?.value || '';
 const filtered = requests.filter(r => !isArchivedRequest(r) && `${r.name||''} ${r.client||''} ${r.id||''} ${r.values?.projectName||''} ${r.values?.fullName||''}`.toLocaleLowerCase().includes(q) && (!s || (r.status||'جدید')===s));
 const target = $('#requestTable'); if (target) { target.innerHTML = requestRows(filtered); bindRequestButtons(); }
}
function filterProjects() {
 const q = ($('#projectSearch')?.value || '').toLocaleLowerCase();
 const filtered = projects.filter(p=>!isArchivedProject(p) && `${p.name||''} ${p.client||''} ${p.id||''}`.toLocaleLowerCase().includes(q));
 const target = $('#projectTable'); if (target) { target.innerHTML = projectRows(filtered); bindProjectButtons(); }
}
$('#modalClose').onclick = closeModal;
$('#modalBackdrop').addEventListener('click', e=>{ if(e.target.id==='modalBackdrop') closeModal(); });
$('#modalActions').addEventListener('click', e=>{
 const action = e.target.dataset.modalAction;
 if (!action) return;
 if (action === 'close') { closeModal(); return; }
 const r = requests.find(x=>String(x.id)===String(activeRequestId));
 if (action === 'review' && r) { r.status='در حال بررسی'; if(save()){closeModal();toast('وضعیت درخواست به‌روزرسانی شد.');show('requests');} }
 if (action === 'reject' && r) { r.status='ردشده'; if(save()){closeModal();toast('درخواست رد شد.');show('requests');} }
 if (action === 'approve' && r) {
  let p = projects.find(x=>x.sourceRequestId===r.id);
  if (!p) {
   const v = r.values || {};
   const splitList = value => String(value || '').split(/[،,\\n؛;]/).map(x=>x.trim()).filter(Boolean);
   p = {
    id:'BS-'+Date.now().toString().slice(-7), sourceRequestId:r.id,
    name:v.projectName || r.name || 'پروژه جدید', client:v.fullName || r.client || 'مشتری',
    phone:v.phone || r.phone || '', email:v.email || r.email || '',
    company:v.company || '', type:v.websiteCategory || r.type || 'وب‌سایت',
    status:'در انتظار تخصیص', developer:'—', developerUsername:'',
    date:r.date || new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium'}).format(new Date()),
    description:v.detailedDescription || r.desc || '', goal:v.websiteGoal || '',
    targetAudience:v.targetAudience || '', language:v.websiteLanguage || '',
    features:splitList(v.mainFeatures), pages:splitList(v.requiredPages),
    references:splitList(v.step3ReferenceUrls).concat(splitList(v.step4ReferenceLinks)),
    budget:v.approximateBudget || '', timeline:v.expectedTimeline || '',
    attachments:Array.isArray(v.attachments)?v.attachments:[], progress:0, requestData:v
   };
   projects.unshift(p);
  }
  r.status='تأییدشده';
  if(save()){closeModal();toast('درخواست تأیید و پروژه ساخته شد. حالا از بخش تخصیص پروژه، دولوپر را انتخاب کن.');show('projects');}
 }
 if (action === 'approve-completion') {
  const p = projects.find(x=>String(x.id)===String(activeProjectId));
  if (!p || p.status !== 'در انتظار تأیید نهایی') return;
  p.status = 'تکمیل‌شده'; p.progress = 100; p.completedAt = new Date().toISOString();
  if(save()){closeModal();toast('تکمیل پروژه تأیید شد و به بایگانی منتقل شد.');show('projects');}
 }
 if (action === 'save-project') {
  const p = projects.find(x=>String(x.id)===String(activeProjectId));
  if (!p) return;
  const username = $('#projectDeveloper').value;
  const d = configuredDevelopers.find(x=>x.username===username);
  p.developerUsername = d ? d.username : '';
  p.developer = d ? (d.name || d.username) : '—';
  p.status = $('#projectStatus').value;
  if (d && p.status === 'در انتظار تخصیص') p.status = 'در حال اجرا';
  if (!d && p.status === 'در حال اجرا') p.status = 'در انتظار تخصیص';
  if(save()){closeModal();toast('اطلاعات پروژه و تخصیص ذخیره شد.');show(view);}
 }
});
$$('.admin-nav-item').forEach(b=>b.addEventListener('click',()=>{show(b.dataset.view);$('#adminSidebar').classList.remove('open');}));
$('#sidebarToggle').onclick=()=>$('#adminSidebar').classList.toggle('open');
$('#todayLabel').textContent=new Intl.DateTimeFormat('fa-IR',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
const portalSession = window.BARSAM_PORTAL_SESSION;
if (!portalSession || portalSession.role !== 'admin') { window.location.replace('auth.html'); return; }
function updateRequestBadge() { const el=$('#requestNavCount'); if(el) el.textContent=requests.filter(r=>!isArchivedRequest(r) && (r.status||'جدید')==='جدید').length.toLocaleString('fa-IR'); }
const originalRender = render;
render = function(){ originalRender(); updateRequestBadge(); };
window.addEventListener('storage', e=>{ if(e.key===REQUEST_KEY || e.key===PROJECT_KEY){ refreshData(); render(); } });
window.addEventListener('focus', ()=>{ refreshData(); render(); });
show('overview');
})();