import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'قياس الامتثال',
  description: 'دليل المستخدم الشامل - نظام قياس الامتثال',
  lang: 'ar',
  dir: 'rtl',
  head: [
    ['link', { rel: 'icon', href: '/img/logo.svg' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap', rel: 'stylesheet' }],
  ],
  themeConfig: {
    logo: '/img/logo.svg',
    siteTitle: 'قياس الامتثال',
    outline: {
      label: 'محتويات الصفحة',
      level: [2, 3],
    },
    nav: [
      { text: 'الرئيسية', link: '/' },
      { text: 'الأدلة', link: '/intro' },
      {
        text: 'الأدوار',
        items: [
          { text: 'المشرف الرئيسي', link: '/main-supervisor/' },
          { text: 'المشرف العادي', link: '/regular-supervisor/' },
          { text: 'مدير القسم', link: '/department-manager/' },
          { text: 'المدقق', link: '/auditor/' },
          { text: 'الموظف', link: '/employee/' },
        ],
      },
    ],
    sidebar: {
      '/main-supervisor/': [
        {
          text: 'المشرف الرئيسي',
          items: [
            { text: 'نظرة عامة', link: '/main-supervisor/' },
            { text: 'الدخول إلى النظام', link: '/main-supervisor/login' },
            { text: 'لوحة التحكم', link: '/main-supervisor/dashboard' },
            { text: 'المعايير', link: '/main-supervisor/standards' },
            { text: 'الموظفون', link: '/main-supervisor/employees' },
            { text: 'المدققون', link: '/main-supervisor/auditors' },
            { text: 'مدراء الأقسام', link: '/main-supervisor/department-managers' },
            { text: 'الأقسام', link: '/main-supervisor/departments' },
            { text: 'التكليفات', link: '/main-supervisor/assignments' },
            { text: 'المشرفون', link: '/main-supervisor/supervisors' },
            { text: 'الإعدادات', link: '/main-supervisor/settings' },
          ],
        },
      ],
      '/regular-supervisor/': [
        {
          text: 'المشرف العادي',
          items: [
            { text: 'نظرة عامة', link: '/regular-supervisor/' },
            { text: 'الدخول إلى النظام', link: '/regular-supervisor/login' },
            { text: 'لوحة التحكم', link: '/regular-supervisor/dashboard' },
            { text: 'المعايير', link: '/regular-supervisor/standards' },
            { text: 'الموظفون', link: '/regular-supervisor/employees' },
            { text: 'المدققون', link: '/regular-supervisor/auditors' },
            { text: 'مدراء الأقسام', link: '/regular-supervisor/department-managers' },
            { text: 'الأقسام', link: '/regular-supervisor/departments' },
            { text: 'التكليفات', link: '/regular-supervisor/assignments' },
          ],
        },
      ],
      '/department-manager/': [
        {
          text: 'مدير القسم',
          items: [
            { text: 'نظرة عامة', link: '/department-manager/' },
            { text: 'الدخول إلى النظام', link: '/department-manager/login' },
            { text: 'لوحة التحكم', link: '/department-manager/dashboard' },
            { text: 'الأقسام', link: '/department-manager/departments' },
            { text: 'الموظفون', link: '/department-manager/employees' },
            { text: 'التكليفات', link: '/department-manager/assignments' },
          ],
        },
      ],
      '/auditor/': [
        {
          text: 'المدقق',
          items: [
            { text: 'نظرة عامة', link: '/auditor/' },
            { text: 'الدخول إلى النظام', link: '/auditor/login' },
            { text: 'لوحة التحكم', link: '/auditor/dashboard' },
            { text: 'المهام', link: '/auditor/tasks' },
          ],
        },
      ],
      '/employee/': [
        {
          text: 'الموظف',
          items: [
            { text: 'نظرة عامة', link: '/employee/' },
            { text: 'الدخول إلى النظام', link: '/employee/login' },
            { text: 'لوحة التحكم', link: '/employee/dashboard' },
            { text: 'المهام', link: '/employee/tasks' },
          ],
        },
      ],
      '/': [
        {
          text: 'مقدمة',
          items: [
            { text: 'عن النظام', link: '/intro' },
          ],
        },
        {
          text: 'أدلة المستخدمين',
          items: [
            { text: 'المشرف الرئيسي', link: '/main-supervisor/' },
            { text: 'المشرف العادي', link: '/regular-supervisor/' },
            { text: 'مدير القسم', link: '/department-manager/' },
            { text: 'المدقق', link: '/auditor/' },
            { text: 'الموظف', link: '/employee/' },
          ],
        },
      ],
    },
    socialLinks: [],
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'بحث', buttonAriaLabel: 'بحث' },
          modal: {
            displayDetails: 'عرض التفاصيل',
            noResultsText: 'لا توجد نتائج',
            resetButtonTitle: 'مسح',
            footer: { selectText: 'للاختيار', navigateText: 'للتنقل', closeText: 'للإغلاق' },
          },
        },
      },
    },
    docFooter: {
      prev: 'الصفحة السابقة',
      next: 'الصفحة التالية',
    },
    darkModeSwitchLabel: 'المظهر',
    sidebarMenuLabel: 'القائمة',
    returnToTopLabel: 'العودة للأعلى',
    lastUpdated: {
      text: 'آخر تحديث',
    },
  },
})
