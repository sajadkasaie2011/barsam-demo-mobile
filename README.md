# BARSAM | برسام — Official Website (Dark Mode First)

«ایده‌ها را به تجربه‌های دیجیتال تبدیل می‌کنیم.»
*BARSAM — Build Beyond Expectations.*

## 1. Project Overview
This repository contains the complete, multi-page, fully Persian (RTL) official website for **BARSAM**, built with pure **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** — without any external frontend frameworks.

### Key Features
- **Dark Mode First Design System**: Built strictly with the official BARSAM palette (`#0B100E`, `#B7F52A`, `#183B2A`, `#10251B`, `#FFFFFF`) using CSS Custom Properties in `css/variables.css` so a future Light Mode can be added cleanly.
- **Full Persian RTL Support**: Uses `<html lang="fa" dir="rtl">`, **Vazirmatn** for Persian typography, **Inter** for isolated LTR English terms, and responsive mobile-first compositions.
- **Consistent Navigation & Unified Footer**: Sticky header containing only **خانه**, **خدمات**, **درباره ما**, and **ورود / ثبت‌نام** (no Projects or Contact in the header). Unified classic footer across all pages.
- **Complete Multi-Page Structure**:
  - `index.html` — Homepage
  - `services.html` — Services
  - `about.html` — About & integrated Contact section
  - `projects.html` — Concept Projects with category filtering
  - `project-detail.html` — Reusable dynamic project detail template
  - `auth.html` — Unified Login / Register page with tab switching & validation
  - `start-project.html` — 5-step project inquiry wizard

## 2. Folder Structure
```text
BARSAM/
├── index.html
├── services.html
├── about.html
├── projects.html
├── project-detail.html
├── auth.html
├── start-project.html
├── README.md
├── assets/
│   ├── icons/barsam-logo.svg
│   ├── images/
│   └── fonts/
├── css/
│   ├── variables.css
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   ├── pages.css
│   └── responsive.css
└── js/
    ├── main.js
    ├── navigation.js
    ├── animations.js
    ├── projects.js
    ├── authentication.js
    └── forms.js
```

## 3. Running Locally
1. Extract `BARSAM-Website.zip`.
2. Open the `BARSAM` folder.
3. Double-click `index.html` to open it in any modern browser, or run a lightweight local server:
   ```bash
   python -m http.server 8000
   ```
   and visit `http://localhost:8000`.

## 4. Backend Integration Notes
This deliverable is frontend-only. The following items are prepared for future backend integration:
- `auth.html` (`js/authentication.js`): Connect `#loginForm`, `#registerForm`, and password reset to your server API. No passwords are stored in `localStorage`.
- `start-project.html` (`js/forms.js`): Connect `#startProjectForm` submission to your backend endpoint or email service.
- Replace placeholder email (`hello@barsam.example`), phone (`+98 21 0000 0000`), and social links in `about.html` and the footer with official brand details.

## 5. Light Mode & Theme System (Updated)
- **Dual-Theme Architecture**: Dark Mode remains the default (`:root`), while Light Mode is implemented via `[data-theme="light"]` in `css/variables.css`.
- **Official Light Mode Palette**:
  - Main background: `#F4F7F2`
  - Card background: `#FFFFFF`
  - Secondary background: `#E9EFE7`
  - Primary buttons: `#183B2A`
  - Accent green: `#79B91F`
  - Main text: `#10251B`
  - Secondary text: `#647268`
  - Borders: `#DCE5DA`
- **Persistence & Anti-FOUC**: `js/theme.js` and an inline head script detect `prefers-color-scheme` on first visit, persist manual choices in `localStorage` (`barsam-theme`), synchronize desktop/mobile toggles and browser tabs, and prevent flash of unstyled/wrong theme on load.


## BARSAM Developer Workspace (Demo)

- Open `developer.html` to access the developer workspace.
- Demo usernames: `arman.dev`, `mehdi.dev`, `taraneh.dev`
- Demo password for all sample accounts: `demo123`
- The workspace only displays projects assigned to the signed-in demo developer.
- In `admin.html`, use **تخصیص پروژه** to assign a project. The assignment is written to browser `localStorage` under `barsam-demo-projects` and becomes visible in the matching developer account in the same browser.
- Task checkmarks and progress updates are local demo data only.
- This is not secure authentication and does not provide server-side storage, authorization, file upload, or real notifications. A production backend and secure authentication are required before real customer data is used.


## Centralized Demo Login (Updated)
- Open `auth.html` to sign in to the staff portals.
- Admin demo account: `admin` / `admin123`.
- Developer demo accounts: `arman.dev`, `mehdi.dev`, `taraneh.dev` / `demo123`.
- Successful login routes the user to the correct panel based on the account role.
- Opening `admin.html` without an admin session, or `developer.html` without a developer session, redirects to `auth.html`.
- Both panels provide sign-out back to the login page.
- This is demo-only client-side role routing using localStorage. It is not secure authentication; production must validate credentials and enforce roles on the server.


## Staff account management (demo)
- Customer registration is the only public registration flow.
- Admin and developer accounts cannot be created through the public registration form.
- For local demo testing, edit `BARSAM_STAFF_ACCOUNTS` near the top of `js/authentication.js`.
- Each entry has `username`, `password`, `role`, and `name`; developer entries may also include `specialty` and `initial`.
- The login form routes `role: 'admin'` to `admin.html` and `role: 'developer'` to `developer.html`.
- This is only a frontend demonstration. Never put real staff passwords in client-side JavaScript for production; use a backend with secure password hashing and server-side role checks.
- Customer registration is currently frontend validation only and does not create a persistent server account.


## Separate staff account files (frontend demo)
Staff accounts are now maintained in two separate files:
- `config/admin-accounts.js` — administrator accounts only.
- `config/developer-accounts.js` — developer accounts only.

The login page loads both files before `js/authentication.js`. Add or remove entries in the relevant array. Admin entries must use `role: 'admin'`; developer entries must use `role: 'developer'`. Customer registration remains a separate public flow and does not create staff accounts.

**Security:** These are frontend demo configuration files. Anyone can inspect their contents in a browser. Do not use real passwords or deploy this as production authentication. A production system must store password hashes on the server and enforce role-based access on every protected request.


## اتصال آزمایشی فرم مشتری به پنل ادمین

- پس از تأیید نهایی فرم `start-project.html`، درخواست در `localStorage` با کلید `barsam-demo-requests` ذخیره می‌شود.
- پنل ادمین درخواست‌ها را از همین کلید می‌خواند؛ جزئیات فیلدهای فرم و نام فایل‌های پیوست در جزئیات درخواست قابل مشاهده است.
- با تأیید درخواست، یک پروژه آزمایشی در `barsam-demo-projects` ساخته می‌شود.
- ادمین می‌تواند پروژه را به یکی از حساب‌های تعریف‌شده در `config/developer-accounts.js` تخصیص دهد. پنل دولوپر همان فهرست پروژه‌ها را می‌خواند و پروژه تخصیص‌یافته را نمایش می‌دهد.
- این جریان فقط در همان مرورگر و همان مبدأ (origin) مشترک است. برای تست، صفحات را از طریق یک وب‌سرور محلی باز کنید؛ باز کردن مستقیم فایل‌ها ممکن است ذخیره‌سازی مشترک قابل اتکا نباشد.
- این نسخه بک‌اند ندارد. داده‌ها و نام فایل‌های پیوست فقط محلی ذخیره می‌شوند و فایل‌های واقعی به سرور منتقل نمی‌شوند. برای استفاده واقعی، API، دیتابیس، احراز هویت و کنترل دسترسی سمت سرور لازم است.


## اصلاح همگام‌سازی تخصیص پروژه (نسخه آزمایشی)
- تخصیص پروژه اکنون نام کاربری دولوپر را نیز ذخیره می‌کند.
- پنل دولوپر با رویداد storage و بازگشت به تب، پروژه‌های جدید را دوباره می‌خواند.
- برای مشاهده تغییرات، هر دو پنل باید با یک مرورگر و یک آدرس/مبدأ محلی اجرا شوند.
- این نسخه همچنان LocalStorage آزمایشی است و بک‌اند ندارد.


## Admin panel functional update (frontend demo)

- The admin dashboard no longer invents example requests or project totals; it reads the records submitted through the project request form and stored under `barsam-demo-requests` and `barsam-demo-projects`.
- The request list supports searching, status filtering, viewing the submitted form fields, marking a request as under review, rejecting it, or approving it to create a project.
- Project management supports changing project status and assigning/reassigning the project to a configured developer account.
- The developer list is read from `config/developer-accounts.js`; accounts are not created by a fake in-panel action.
- The developer workspace no longer seeds sample projects. It only displays projects actually stored and assigned to the signed-in developer.
- Legacy fixed sample projects from earlier prototype versions are filtered out by their known sample IDs.
- All of this remains browser-local demo functionality. Use one browser and one local server origin for the request, admin, and developer pages. No backend, shared multi-device storage, secure server authorization, or real file upload is included.


## بایگانی پروژه‌ها و درخواست‌ها

- پروژه با وضعیت «تکمیل‌شده» یا «ردشده» از فهرست فعال مدیریت پروژه‌ها و تخصیص خارج می‌شود.
- درخواست با وضعیت «ردشده» از فهرست فعال درخواست‌های مشتریان خارج می‌شود.
- سوابق حذف نمی‌شوند و در بخش «بایگانی» پنل ادمین قابل مشاهده‌اند.
- از داخل بایگانی می‌توان جزئیات پروژه را باز کرد و در صورت نیاز با تغییر وضعیت به یکی از وضعیت‌های فعال، آن را دوباره به فهرست فعال برگرداند.
- این رفتار در نسخه فعلی با LocalStorage همین مرورگر کار می‌کند و هنوز به بک‌اند یا دیتابیس متصل نیست.

## Developer completed-project workflow (v3)
- The developer workspace now separates active projects from completed projects.
- A developer can submit a completion request from a project's detail view.
- The project remains active with status `در انتظار تأیید نهایی` until an admin reviews it.
- The admin can approve completion from the project management dialog; approved projects are marked `تکمیل‌شده` and move out of active project lists.
- Each developer's completed-project list is filtered by their assigned developer username.
- This workflow uses the same-browser LocalStorage demo data and is not a production backend workflow.
