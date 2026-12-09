import { User, Employee, CodeItem, Violation, Reward, AppSettings } from '../../src/types';

export const INITIAL_PERSONNEL: Employee[] = [
  { id: 'p1', personnelId: '980123', fullName: 'علی محمدی', department: 'تاسیسات', jobTitle: 'تکنسین فنی', nationalId: '0071234567', hireDate: '1401/01/15', phoneNumber: '09121111111' },
  { id: 'p2', personnelId: '990222', fullName: 'رضا کریمی', department: 'انبار', jobTitle: 'انباردار', nationalId: '0072345678', hireDate: '1401/05/20', phoneNumber: '09122222222' },
  { id: 'p3', personnelId: '990111', fullName: 'حسین جلالی', department: 'تولید', jobTitle: 'اپراتور خط', nationalId: '0073456789', hireDate: '1402/02/10', phoneNumber: '09123333333' },
  { id: 'p4', personnelId: '400555', fullName: 'محمد رضایی', department: 'ایمنی', jobTitle: 'افسر HSE', nationalId: '0074567890', hireDate: '1402/08/01', phoneNumber: '09124444444' }
];

export const INITIAL_VIOLATIONS: Violation[] = [
  {
    id: 'V-1001',
    employeeName: 'علی محمدی',
    personnelId: '980123',
    department: 'تاسیسات',
    departmentSource: 'HSE',
    reporterName: 'محمد رضایی',
    date: '1403/02/10',
    violationType: 'عدم استفاده از کلاه ایمنی',
    violationCode: 10,
    description: 'در سایت بدون کلاه دیده شد.',
    severity: 'MEDIUM' as any,
    score: -5,
    penaltyActions: ['تذکر شفاهی'],
    violationStage: 1,
    status: 'Pending',
    isApproved: true,
    isArchived: false
  },
  {
    id: 'V-2001',
    employeeName: 'رضا کریمی',
    personnelId: '990222',
    department: 'انبار',
    departmentSource: 'SECURITY',
    reporterName: 'نگهبان شیفت',
    date: '1403/02/12',
    violationType: 'خوابیدن در شیفت کاری',
    violationCode: 202,
    description: 'در گشت زنی ساعت 2 بامداد مشاهده شد.',
    severity: 'HIGH' as any,
    score: -30,
    penaltyActions: ['توبیخ کتبی'],
    violationStage: 1,
    status: 'Pending',
    isApproved: true,
    isArchived: false
  }
];

export const INITIAL_REWARDS: Reward[] = [
  {
    id: 'R-1001',
    employeeName: 'حسین جلالی',
    personnelId: '990111',
    department: 'تولید',
    departmentSource: 'HSE',
    reporterName: 'محمد رضایی',
    date: '1403/02/15',
    rewardType: 'PPEUsage',
    rewardCode: 100,
    description: 'رعایت عالی اصول ایمنی و استفاده کامل از وسایل حفاظت فردی',
    score: 5,
    rewardsGiven: ['تشویقی ساعتی'],
    isApproved: true,
    isArchived: false
  }
];

export const INITIAL_CHECKLISTS: any[] = [
  { id: 'chk-1', title: 'چک‌لیست ایمنی روزانه جرثقیل و بالابرها', department: 'تولید', items: ['بررسی سیم بکسل', 'تست ترمز اضطراری', 'چک روغن هیدرولیک'], isActive: true },
  { id: 'chk-2', title: 'بازرسی تجهیزات اطفای حریق کارخانه', department: 'ایمنی', items: ['شارژ کپسول‌ها', 'دسترسی آسان به شیرهای آتش‌نشانی', 'سلامت شلنگ‌ها'], isActive: true }
];

export const INITIAL_INSPECTIONS: any[] = [
  { id: 'insp-1', checklistId: 'chk-1', inspectorName: 'محمد رضایی', department: 'ایمنی', date: '1403/02/18', status: 'PASSED', notes: 'کلیه موارد استاندارد بود.' }
];

export const INITIAL_SETTINGS: Record<string, string> = {
  language: 'fa',
  themeColor: 'blue',
  companyName: 'شرکت دانیال استیل - سامانه جامع HSE',
  companyLogo: '/logo.png',
  defaultLoginDepartment: 'ALL'
};

export const INITIAL_NOTIFICATIONS: any[] = [
  { id: 'notif-1', title: 'خوش آمدید', message: 'سامانه پایش عملکرد و انضباطی فعال شد.', date: '1403/02/01', isRead: false }
];
