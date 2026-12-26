/* ==========================================================================
   BARSAM | Start Project Wizard
   Front-end demo only. No customer data or files are sent to a server.
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('startProjectForm');
  if (!form) return;

  const $ = (id) => document.getElementById(id);
  const panes = Array.from(form.querySelectorAll('[data-step-pane]'));
  const stepButtons = Array.from(document.querySelectorAll('[data-step-target]'));
  const statuses = stepButtons.map((button) => button.querySelector('[data-step-status]'));
  const prevButton = $('spPrevBtn');
  const nextButton = $('spNextBtn');
  const submitButton = $('spFinalSubmitBtn');
  const progressText = $('spProgressText');
  const progressPercent = $('spProgressPercent');
  const progressTrack = $('spProgressBarTrack');
  const progressFill = $('spProgressBarFill');
  const modalBackdrop = $('spConfirmModalBackdrop');
  const modalConfirm = $('spModalConfirmProceedBtn');
  const modalBack = $('spModalEditBackBtn');
  const formError = $('spFormErrorBanner');
  const demoResult = $('spDemoSubmissionResult');
  const noBrandCheckbox = $('spNoBrandCheckbox');
  const brandContainer = $('spBrandFieldsContainer');
  const brandNote = $('spBrandDisabledNote');
  const logoInput = $('spBrandLogo');
  const logoInfo = $('spLogoPreviewInfo');
  const attachmentInput = $('spAttachmentsInput');
  const attachmentList = $('spAttachmentsList');
  const dropzone = $('spDropzone');
  const selectFilesButton = $('spSelectFilesBtn');
  const maxFileSize = 10 * 1024 * 1024;
  const allowedExtensions = new Set(['pdf', 'png', 'jpg', 'jpeg', 'webp', 'svg', 'zip', 'txt', 'md', 'doc', 'docx']);
  let currentStep = 0;
  let selectedFiles = [];
  let pendingSubmission = false;

  const stepTitles = [
    'اطلاعات فردی',
    'برند و کسب‌وکار',
    'اطلاعات وب‌سایت',
    'توضیحات و نیازمندی‌ها',
    'بازبینی و تأیید نهایی'
  ];

  const reviewFields = {
    personal: [
      ['نام و نام خانوادگی', 'spFullName'], ['شماره تماس', 'spPhone'],
      ['ایمیل', 'spEmail'], ['شرکت یا مجموعه', 'spCompany']
    ],
    brand: [
      ['وضعیت برند', null, () => noBrandCheckbox.checked ? 'برند یا کسب‌وکار مشخصی ندارم' : 'دارای برند / کسب‌وکار'],
      ['نام برند', 'spBrandName'], ['حوزه فعالیت', 'spBusinessCategory'],
      ['توضیح کسب‌وکار', 'spBusinessDesc'], ['وب‌سایت فعلی', 'spCurrentWebsite'],
      ['اینستاگرام', 'spInstagramUrl'], ['سایر شبکه‌های اجتماعی', 'spOtherSocials'],
      ['رنگ‌های برند', 'spBrandColors'], ['هویت بصری', 'spVisualIdentityDesc'],
      ['لوگوی برند', null, () => logoInput.files[0] ? logoInput.files[0].name : '—']
    ],
    website: [
      ['نام پروژه', 'spProjectName'], ['دسته‌بندی وب‌سایت', 'spWebsiteCategory'],
      ['هدف اصلی', 'spWebsiteGoal'], ['مخاطب هدف', 'spTargetAudience'],
      ['زبان وب‌سایت', 'spWebsiteLanguage'], ['وب‌سایت‌های مرجع', 'spStep3RefUrls']
    ],
    requirements: [
      ['شرح پروژه', 'spDetailedDesc'], ['امکانات موردنیاز', 'spMainFeatures'],
      ['صفحات موردنیاز', 'spRequiredPages'], ['ترجیحات طراحی', 'spDesignPreferences'],
      ['لینک‌های مرجع', 'spStep4RefLinks'], ['بودجه تقریبی', 'spBudget'],
      ['زمان‌بندی مورد انتظار', 'spTimeline'], ['یادداشت‌های تکمیلی', 'spAdditionalNotes']
    ]
  };

  function valueOf(id) {
    const field = $(id);
    return field ? String(field.value || '').trim() : '';
  }

  function clearFieldError(field) {
    field.classList.remove('is-invalid');
    field.removeAttribute('aria-invalid');
    const error = field.id ? $(`err${field.id.replace(/^sp/, '')}`) : null;
    if (error) error.textContent = '';
  }

  function showFieldError(field, message) {
    field.classList.add('is-invalid');
    field.setAttribute('aria-invalid', 'true');
    const error = field.id ? $(`err${field.id.replace(/^sp/, '')}`) : null;
    if (error) error.textContent = message;
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function isValidPhone(value) {
    const normalized = value
      .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
      .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
      .replace(/[\s()-]/g, '');
    return /^\+?[0-9]{7,15}$/.test(normalized);
  }

  function validateStep(index) {
    const pane = panes[index];
    let valid = true;
    const requiredFields = Array.from(pane.querySelectorAll('[required]')).filter((field) => !field.disabled);

    requiredFields.forEach((field) => {
      clearFieldError(field);
      if (field.type === 'checkbox') {
        if (!field.checked) {
          valid = false;
          showFieldError(field, 'برای ادامه، تأیید این گزینه الزامی است.');
        }
        return;
      }
      if (!String(field.value || '').trim()) {
        valid = false;
        showFieldError(field, 'تکمیل این فیلد الزامی است.');
      } else if (field.type === 'email' && !isValidEmail(field.value.trim())) {
        valid = false;
        showFieldError(field, 'لطفاً یک آدرس ایمیل معتبر وارد کنید.');
      } else if (field.type === 'tel' && !isValidPhone(field.value.trim())) {
        valid = false;
        showFieldError(field, 'لطفاً شماره تماس معتبر وارد کنید.');
      }
    });

    if (!valid) {
      const firstInvalid = pane.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus({ preventScroll: false });
    }
    return valid;
  }

  function updateSubmitAvailability() {
    const allowed = Boolean($('spConfirmAccuracy').checked);
    submitButton.disabled = !allowed;
    submitButton.setAttribute('aria-disabled', String(!allowed));
  }

  function updateWizard() {
    panes.forEach((pane, index) => {
      const active = index === currentStep;
      pane.classList.toggle('is-active', active);
      pane.hidden = !active;
      pane.setAttribute('aria-hidden', String(!active));
    });

    stepButtons.forEach((button, index) => {
      const active = index === currentStep;
      const completed = index < currentStep;
      button.classList.toggle('is-active', active);
      button.classList.toggle('is-completed', completed);
      button.setAttribute('aria-selected', String(active));
      button.setAttribute('tabindex', active ? '0' : '-1');
      if (statuses[index]) statuses[index].textContent = active ? 'در حال تکمیل' : (completed ? 'تکمیل‌شده' : (index === 1 ? 'اختیاری' : 'در انتظار'));
    });

    const percent = Math.round(((currentStep + 1) / panes.length) * 100);
    progressText.textContent = `مرحله ${currentStep + 1} از ${panes.length} — ${stepTitles[currentStep]}`;
    progressPercent.textContent = `${percent}%`;
    progressTrack.setAttribute('aria-valuenow', String(currentStep + 1));
    progressFill.style.width = `${percent}%`;
    prevButton.style.visibility = currentStep === 0 ? 'hidden' : 'visible';
    nextButton.hidden = currentStep === panes.length - 1;
    submitButton.style.display = currentStep === panes.length - 1 ? 'inline-flex' : 'none';

    if (currentStep === panes.length - 1) populateReview();
  }

  function goToStep(index) {
    if (index < 0 || index >= panes.length) return;
    if (index > currentStep) {
      for (let step = currentStep; step < index; step += 1) {
        if (!validateStep(step)) return;
      }
    }
    currentStep = index;
    formError.textContent = '';
    demoResult.style.display = 'none';
    updateWizard();
    const heading = panes[currentStep].querySelector('h2');
    if (heading) heading.setAttribute('tabindex', '-1'), heading.focus({ preventScroll: true });
    $('wizardShell').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function appendReviewRows(targetId, fields) {
    const list = $(targetId);
    list.replaceChildren();
    fields.forEach(([label, fieldId, getter]) => {
      let value = getter ? getter() : valueOf(fieldId);
      if (fieldId === 'spBrandName' && noBrandCheckbox.checked) value = '—';
      if (fieldId === 'spBusinessCategory' && noBrandCheckbox.checked) value = '—';
      if (!value) value = '—';
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = value;
      list.append(term, description);
    });
  }

  function populateReview() {
    appendReviewRows('revSectionPersonal', reviewFields.personal);
    appendReviewRows('revSectionBrand', reviewFields.brand);
    appendReviewRows('revSectionWebsite', reviewFields.website);
    appendReviewRows('revSectionRequirements', reviewFields.requirements);

    const attachments = $('revSectionAttachments');
    attachments.replaceChildren();
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = 'فایل‌های انتخاب‌شده';
    description.textContent = selectedFiles.length
      ? selectedFiles.map((file) => `${file.name} (${formatBytes(file.size)})`).join('، ')
      : 'فایلی انتخاب نشده است';
    attachments.append(term, description);
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} بایت`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} کیلوبایت`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} مگابایت`;
  }

  function syncAttachmentInput() {
    try {
      const transfer = new DataTransfer();
      selectedFiles.forEach((file) => transfer.items.add(file));
      attachmentInput.files = transfer.files;
    } catch (error) {
      // The selectedFiles list remains authoritative if DataTransfer is unavailable.
    }
  }

  function renderAttachments() {
    attachmentList.replaceChildren();
    selectedFiles.forEach((file, index) => {
      const item = document.createElement('div');
      item.className = 'sp-file-item';
      const meta = document.createElement('div');
      meta.className = 'sp-file-meta';
      const name = document.createElement('span');
      name.className = 'sp-file-name';
      name.textContent = file.name;
      const size = document.createElement('span');
      size.className = 'sp-file-size';
      size.textContent = formatBytes(file.size);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'sp-file-remove';
      remove.textContent = 'حذف';
      remove.setAttribute('aria-label', `حذف فایل ${file.name}`);
      remove.addEventListener('click', () => {
        selectedFiles.splice(index, 1);
        syncAttachmentInput();
        renderAttachments();
      });
      meta.append(name, size);
      item.append(meta, remove);
      attachmentList.append(item);
    });
  }

  function addFiles(fileList) {
    const incoming = Array.from(fileList || []);
    const errors = [];
    incoming.forEach((file) => {
      const extension = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
      if (!allowedExtensions.has(extension)) errors.push(`فرمت فایل «${file.name}» مجاز نیست.`);
      else if (file.size > maxFileSize) errors.push(`حجم فایل «${file.name}» بیشتر از ۱۰ مگابایت است.`);
      else if (!selectedFiles.some((existing) => existing.name === file.name && existing.size === file.size && existing.lastModified === file.lastModified)) selectedFiles.push(file);
    });
    $('errAttachments').textContent = errors.join(' ');
    syncAttachmentInput();
    renderAttachments();
  }

  function setBrandState() {
    const disabled = noBrandCheckbox.checked;
    brandContainer.classList.toggle('is-disabled', disabled);
    brandNote.style.display = disabled ? 'block' : 'none';
    brandContainer.querySelectorAll('input, textarea, select').forEach((field) => {
      field.disabled = disabled;
    });
  }

  function openModal() {
    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    modalConfirm.focus();
  }

  function closeModal() {
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    submitButton.focus();
  }

  function saveDemoRequest() {
    const values = {};
    new FormData(form).forEach((value, key) => {
      if (value instanceof File) return;
      if (key === 'confirmAccuracy' || key === 'noBrand') values[key] = true;
      else values[key] = String(value);
    });
    values.attachments = selectedFiles.map(file => ({ name: file.name, size: file.size, type: file.type }));
    const request = {
      id: `REQ-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'جدید',
      values,
      name: values.projectName || 'درخواست جدید',
      client: values.fullName || 'مشتری',
      phone: values.phone || '',
      email: values.email || '',
      type: values.websiteCategory || 'وب‌سایت',
      date: new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date()),
      desc: values.detailedDescription || ''
    };
    try {
      const key = 'barsam-demo-requests';
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      const requests = Array.isArray(stored) ? stored : [];
      requests.unshift(request);
      localStorage.setItem(key, JSON.stringify(requests));
      return true;
    } catch (error) {
      return false;
    }
  }

  function buildDemoResult() {
    const saved = saveDemoRequest();
    demoResult.replaceChildren();
    const heading = document.createElement('h3');
    heading.textContent = 'پیش‌نمایش درخواست آماده شد';
    const message = document.createElement('p');
    message.textContent = saved ? 'درخواست در فضای آزمایشی همین مرورگر ثبت شد و اکنون در پنل ادمین قابل مشاهده است.' : 'ذخیره درخواست در این مرورگر انجام نشد. فضای ذخیره‌سازی مرورگر را بررسی کنید.';
    const detail = document.createElement('p');
    detail.textContent = 'این ثبت فقط محلی و آزمایشی است؛ اطلاعات و فایل‌ها به سرور ارسال نمی‌شوند. فایل‌های پیوست فقط با نام و مشخصاتشان ثبت شده‌اند. برای استفاده واقعی، بک‌اند امن لازم است.';
    demoResult.append(heading, message, detail);
    demoResult.style.display = 'block';
    demoResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  form.addEventListener('input', (event) => {
    if (event.target.matches('input, textarea, select')) clearFieldError(event.target);
    if (event.target.id === 'spBrandColors' && /^#[0-9a-f]{6}$/i.test(event.target.value.trim())) $('spBrandColorPicker').value = event.target.value.trim();
  });

  stepButtons.forEach((button) => {
    button.addEventListener('click', () => goToStep(Number(button.dataset.stepTarget)));
  });
  form.querySelectorAll('[data-edit-step]').forEach((button) => {
    button.addEventListener('click', () => goToStep(Number(button.dataset.editStep)));
  });
  prevButton.addEventListener('click', () => goToStep(currentStep - 1));
  nextButton.addEventListener('click', () => {
    if (validateStep(currentStep)) goToStep(currentStep + 1);
  });

  noBrandCheckbox.addEventListener('change', setBrandState);
  $('spConfirmAccuracy').addEventListener('change', updateSubmitAvailability);
  $('spBrandColorPicker').addEventListener('input', (event) => {
    $('spBrandColors').value = event.target.value.toUpperCase();
  });

  logoInput.addEventListener('change', () => {
    const file = logoInput.files[0];
    if (!file) {
      logoInfo.textContent = '';
      return;
    }
    const extension = file.name.split('.').pop().toLowerCase();
    if (!['png', 'jpg', 'jpeg', 'webp', 'svg'].includes(extension) || file.size > 5 * 1024 * 1024) {
      logoInput.value = '';
      logoInfo.textContent = 'فایل لوگو باید PNG، JPG، WEBP یا SVG و حداکثر ۵ مگابایت باشد.';
      return;
    }
    logoInfo.textContent = `${file.name} — ${formatBytes(file.size)}`;
  });

  selectFilesButton.addEventListener('click', () => attachmentInput.click());
  attachmentInput.addEventListener('change', () => addFiles(attachmentInput.files));
  ['dragenter', 'dragover'].forEach((eventName) => dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add('is-dragover');
  }));
  ['dragleave', 'drop'].forEach((eventName) => dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.remove('is-dragover');
  }));
  dropzone.addEventListener('drop', (event) => addFiles(event.dataTransfer.files));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (currentStep !== panes.length - 1) return;
    if (!validateStep(4)) return;
    formError.textContent = '';
    pendingSubmission = true;
    openModal();
  });

  modalBack.addEventListener('click', () => {
    pendingSubmission = false;
    closeModal();
  });
  modalConfirm.addEventListener('click', () => {
    if (!pendingSubmission) return;
    pendingSubmission = false;
    closeModal();
    buildDemoResult();
  });
  modalBackdrop.addEventListener('click', (event) => {
    if (event.target === modalBackdrop) {
      pendingSubmission = false;
      closeModal();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modalBackdrop.classList.contains('is-open')) {
      pendingSubmission = false;
      closeModal();
    }
  });

  $('spAttachmentLimitsHint').textContent = 'حداکثر حجم هر فایل: ۱۰ مگابایت. فرمت‌های مجاز: PDF، PNG، JPG، WEBP، SVG، ZIP، TXT، MD، DOC و DOCX.';
  setBrandState();
  updateSubmitAvailability();
  updateWizard();
});
