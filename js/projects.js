/* ==========================================================================
   BARSAM | برسام — Concept Projects Data, Filtering & Detail Loader
   ========================================================================== */
const BARSAM_PROJECTS = [
  {
    id: 'kherad-dashboard',
    title: 'داشبورد تحلیلی خرد (پروژه مفهومی)',
    category: 'digital-products',
    categoryLabel: 'محصولات دیجیتال',
    summary: 'مفهوم رابط کاربری یک سامانه مدیریت داده و گزارش‌گیری بلادرنگ با تمرکز بر خوانایی و کنتراست تیره.',
    overview: 'این پروژه مفهومی برای نمایش توانایی استودیو برسام در طراحی و پیاده‌سازی پنل‌های مدیریتی پیچیده با ساختار ماژولار و واکنش‌گرا طراحی شده است.',
    objectives: [
      'ساده‌سازی نمایش داده‌های چندلایه در حالت تیره',
      'طراحی معماری اطلاعات شفاف برای کاربران حرفه‌ای',
      'پیاده‌سازی کامپوننت‌های سبک بدون وابستگی به فریم‌ورک‌های سنگین'
    ],
    services: ['طراحی رابط کاربری', 'توسعه فرانت‌اند', 'پیاده‌سازی واکنش‌گرا'],
    tags: ['HTML5', 'CSS3', 'JavaScript', 'UI/UX']
  },
  {
    id: 'vira-studio-web',
    title: 'وب‌سایت استودیو ویرا (پروژه مفهومی)',
    category: 'website-design',
    categoryLabel: 'طراحی وب‌سایت',
    summary: 'کانسپت یک وب‌سایت معرفی برند با تایپوگرافی فارسی مدرن، چیدمان نامتقارن و تجربه‌ی پیمایش روان.',
    overview: 'ویرا یک طرح مفهومی برای کسب‌وکارهای خلاق است که می‌خواهند هویت بصری متمایزی در وب داشته باشند.',
    objectives: [
      'ایجاد هویت بصری یکپارچه و ماندگار',
      'بهینه‌سازی سرعت بارگذاری و دسترسی‌پذیری',
      'تجربه کاربری استاندارد در موبایل و دسکتاپ'
    ],
    services: ['طراحی وب‌سایت', 'توسعه فرانت‌اند'],
    tags: ['RTL', 'Design System', 'Responsive']
  },
  {
    id: 'nova-commerce-ui',
    title: 'واسط کاربری فروشگاه نوا (پروژه مفهومی)',
    category: 'frontend',
    categoryLabel: 'توسعه فرانت‌اند',
    summary: 'پیاده‌سازی مفهومی صفحات محصول، فیلترگذاری پویا و سبد خرید سریع با جاوااسکریپت خالص.',
    overview: 'تمرکز اصلی این کانسپت بر سرعت تعامل کاربر، کاهش اصطکاک در فرآیند بررسی محصول و سازگاری کامل با نمایشگرهای لمسی است.',
    objectives: [
      'ساخت تجربه فیلتر و جستجوی سریع در سمت کلاینت',
      'طراحی کارت‌های محصول واضح و مدرن',
      'حفظ استانداردهای دسترسی‌پذیری و ناوبری با کیبورد'
    ],
    services: ['توسعه فرانت‌اند', 'پیاده‌سازی UI/UX'],
    tags: ['ES6+', 'CSS Grid', 'Accessibility']
  }
];

document.addEventListener('DOMContentLoaded', () => {
  // Filtering on projects.html
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('[data-category]');

  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        projectCards.forEach(card => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }

  // Detail hydration on project-detail.html
  const detailTitle = document.getElementById('detailTitle');
  if (detailTitle) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || 'kherad-dashboard';
    const project = BARSAM_PROJECTS.find(p => p.id === id) || BARSAM_PROJECTS[0];

    detailTitle.textContent = project.title;
    document.getElementById('detailCategory').textContent = project.categoryLabel;
    document.getElementById('detailOverview').textContent = project.overview;

    const objList = document.getElementById('detailObjectives');
    objList.innerHTML = project.objectives.map(o => `<li>${o}</li>`).join('');

    const srvList = document.getElementById('detailServices');
    srvList.innerHTML = project.services.map(s => `<span class="tag">${s}</span>`).join('');

    const tagList = document.getElementById('detailTags');
    tagList.innerHTML = project.tags.map(t => `<span class="tag ltr">${t}</span>`).join('');
  }
});
