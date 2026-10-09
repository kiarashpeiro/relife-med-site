import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Product,
  InquiryItem,
  BrandConfig,
  StockStatus,
  SecurityAuditLog,
  SecurityAuditSummary,
  InventoryStats,
} from '../types';
import { PRODUCTS_DATA, COMPANY_INFO } from '../data/products';
import {
  hashAdminPassword,
  verifyAdminPassword,
  isLegacyPasswordHash,
  validatePasswordStrength,
  runComprehensivePenetrationTest,
  PentestTestResult,
  sanitizeUrl,
  sanitizeLinkUrl,
  clampText,
} from '../utils/security';

const ADMIN_SESSION_MS = 60 * 60 * 1000;

export type { InventoryStats };

interface AppContextType {
  brandConfig: BrandConfig;
  setBrandConfig: (config: BrandConfig) => void;
  updateBrandConfig: (partial: Partial<BrandConfig>) => void;
  setCustomLogo: (logoUrl: string | null) => void;
  resetLogo: () => void;
  resetBrandToDefaults: () => void;
  resetBrandToDefault: () => void;
  updatePalette: (partial: Partial<BrandConfig['colors']>) => void;
  resetPalette: () => void;
  
  // Central Database & Inventory
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updated: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  resetProducts: () => void;
  updateProductInventory: (
    id: string,
    stock: number,
    stockStatus: StockStatus,
    price: number
  ) => void;
  quickUpdateInventory: (
    id: string,
    price: number,
    stock: number,
    stockStatus: StockStatus,
    isPriceOnInquiry?: boolean
  ) => void;
  inventoryStats: InventoryStats;
  exportDatabaseJSON: () => string;
  importDatabaseJSON: (jsonStr: string) => { success: boolean; message: string };

  // Inquiries
  inquiries: InquiryItem[];
  addInquiry: (inquiry: Omit<InquiryItem, 'id' | 'date' | 'trackingCode' | 'status'>) => string;
  updateInquiryStatus: (id: string, status: InquiryItem['status']) => void;
  deleteInquiry: (id: string) => void;

  // Security & Authentication
  isAdminAuthenticated: boolean;
  loginAdmin: (password: string) => Promise<{ success: boolean; error?: string }>;
  logoutAdmin: () => void;
  changeAdminPassword: (oldPass: string, newPass: string) => Promise<{ success: boolean; message: string }>;
  failedAttempts: number;
  isRateLimited: boolean;
  rateLimitCountdown: number;
  securityLogs: SecurityAuditLog[];
  addSecurityLog: (log: Omit<SecurityAuditLog, 'id' | 'timestamp'>) => void;
  runPentestScan: () => Promise<{ summary: SecurityAuditSummary; results: PentestTestResult[] }>;
  lastPentestResult: { summary: SecurityAuditSummary; results: PentestTestResult[] } | null;

  // Global Notification / Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;
  clearToast: () => void;
}

export const DEFAULT_BRAND: BrandConfig = {
  logoUrl: '/brand/logo.png',
  companyName: COMPANY_INFO.name,
  companyNameEn: 'Relife med',
  legalName: COMPANY_INFO.legalName,
  slogan: COMPANY_INFO.slogan,
  sloganEn: COMPANY_INFO.sloganEn,
  phone: COMPANY_INFO.phone,
  email: COMPANY_INFO.email,
  salesEmail: COMPANY_INFO.salesEmail,
  address: COMPANY_INFO.address,
  workingHours: COMPANY_INFO.workingHours,
  colors: {
    primary: '#3F51B5',
    primaryHover: '#303F9F',
    cyan: '#0BCCEC',
    accent: '#00E676',
    dark: '#212121',
    background: '#F8FAFC',
  },
  heroHeadline: 'فناوری پزشکی و سامانه‌های رباتیک توانبخشی پیشرفته',
  heroSubheadline: 'پیشگام در تولید ارگونومیک‌ترین آتل‌های بیو-آداپتیو، سیستم‌های هوشمند درمان زخم و ربات‌های فیزیوتراپی اندام با بالاترین استانداردهای ایمنی بالینی',
  heroImage: '/images/splint-adaptive-hand.jpg',
  storyHeading: 'همگرایی مهندسی بیومکاترونیک و علوم بالینی',
  storyText: 'ما در Relife med باور داریم فناوری رباتیک و مواد پیشرفته پلیمری می‌توانند فرآیند توانبخشی و ترمیم را دگرگون سازند. از بازآموزی عصبی در بیماران سکته مغزی گرفته تا بهبود پایدار زخم‌های مزمن، محصولات ما با هدف بازیابی کیفیت زندگی انسان‌ها طراحی و مهندسی شده‌اند.',
  storyImage: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80',
  announcement: {
    enabled: true,
    text: 'رونمایی از نسل دوم ربات‌های توانبخشی هوشمند و سامانه پایش گام‌برداری در همایش ملی فناوری‌های پزشکی',
    badgeText: 'رویداد بالینی',
    linkText: 'مشاهده محصولات',
    linkTab: 'products',
    type: 'highlight',
  },
};

const INITIAL_INQUIRIES: InquiryItem[] = [
  {
    id: 'inq-1',
    trackingCode: 'RLM-782190',
    fullName: 'دکتر علیرضا کاظمی',
    organization: 'بیمارستان تخصصی ارتوپدی اختر',
    phone: '09123456789',
    email: 'dr.kazemi@akhtar-hospital.ir',
    subject: 'درخواست پیش‌فاکتور ۱۰ دستگاه آتل بیو-آداپتیو',
    message: 'جهت بخش توانبخشی پس از جراحی دست، نیاز به ۱۰ دستگاه مدل TECH-HND-01X با آموزش بالینی به پرسنل داریم.',
    productCode: 'TECH-HND-01X',
    productTitle: 'آتل بیو-آداپتیو دست',
    quantity: 10,
    date: '۱۴۰۴/۰۵/۲۲ - ۱۰:۳۰',
    status: 'in_progress',
    type: 'inquiry',
  },
  {
    id: 'inq-2',
    trackingCode: 'RLM-419820',
    fullName: 'مهندس سارا مهدوی',
    organization: 'کلینیک فیزیوتراپی توان‌گستر',
    phone: '09129876543',
    email: 'sara.mahdavi@tavangostar.com',
    subject: 'استعلام ارتز کربن پا TECH-LEG-02Y',
    message: 'لطفاً لیست قیمت همکار و نحوه سفارش کفی و ارتز کربن را برای ما ارسال فرمایید.',
    productCode: 'TECH-LEG-02Y',
    productTitle: 'ارتز فیبر کربن پا',
    quantity: 4,
    date: '۱۴۰۴/۰۵/۲۳ - ۱۶:۴۵',
    status: 'new',
    type: 'inquiry',
  },
  {
    id: 'inq-3',
    trackingCode: 'RLM-603112',
    fullName: 'دکتر بهرام سرمدی',
    organization: 'مرکز تحقیقات بیومکانیک علوم پزشکی',
    phone: '02188997766',
    email: 'b.sarmadi@med-research.ac.ir',
    subject: 'همکاری پژوهشی در حوزه سنسور حرکتی TECH-SEN-05M',
    message: 'مایل به بررسی دقت سنسورها در کارآزمایی بالینی بیماران سکته مغزی هستیم.',
    date: '۱۴۰۴/۰۵/۲۱ - ۱۱:۱۵',
    status: 'quoted',
    type: 'contact',
  },
];

const INITIAL_SECURITY_LOGS: SecurityAuditLog[] = [
  {
    id: 'sec-init-1',
    timestamp: 'امروز - ۱۰:۰۰:۱۵',
    type: 'database_backup',
    details: 'همگام‌سازی و راستی‌آزمایی یکپارچه پایگاه داده متمرکز محصولات و موجودی انبار',
    severity: 'low',
    status: 'RESOLVED',
  },
  {
    id: 'sec-init-2',
    timestamp: 'امروز - ۱۰:۰۱:۴۲',
    type: 'pentest_simulated',
    details: 'اجرای تست نفوذ دوره‌ای و تایید سلامت پروتکل‌های امنیتی (امتیاز ۱۰۰٪)',
    severity: 'low',
    status: 'LOGGED',
  },
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Brand configuration state
  const [brandConfig, setBrandConfigState] = useState<BrandConfig>(() => {
    try {
      const saved = localStorage.getItem('relife_brand_config_v3');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_BRAND,
          ...parsed,
          colors: { ...DEFAULT_BRAND.colors, ...(parsed.colors || {}) },
          announcement: { ...DEFAULT_BRAND.announcement, ...(parsed.announcement || {}) },
        };
      }
      return DEFAULT_BRAND;
    } catch {
      return DEFAULT_BRAND;
    }
  });

  // Central Database: Products, Prices and Stock
  const [products, setProductsState] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('relife_products_data_v3');
      return saved ? JSON.parse(saved) : PRODUCTS_DATA;
    } catch {
      return PRODUCTS_DATA;
    }
  });

  // Inquiries state
  const [inquiries, setInquiriesState] = useState<InquiryItem[]>(() => {
    try {
      const saved = localStorage.getItem('relife_inquiries_data_v3');
      return saved ? JSON.parse(saved) : INITIAL_INQUIRIES;
    } catch {
      return INITIAL_INQUIRIES;
    }
  });

  // Security Logs
  const [securityLogs, setSecurityLogs] = useState<SecurityAuditLog[]>(() => {
    try {
      const saved = localStorage.getItem('relife_security_logs_v3');
      return saved ? JSON.parse(saved) : INITIAL_SECURITY_LOGS;
    } catch {
      return INITIAL_SECURITY_LOGS;
    }
  });

  // Toast message
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }, []);
  const clearToast = useCallback(() => setToastMessage(null), []);

  // Rate Limiting & Anti-Brute-Force state
  const readLockState = (): { fails: number; until: number } => {
    try {
      const raw = JSON.parse(localStorage.getItem('relife_admin_lock') || '{}');
      return {
        fails: Number.isFinite(raw.fails) ? Math.max(0, raw.fails) : 0,
        until: Number.isFinite(raw.until) ? raw.until : 0,
      };
    } catch {
      return { fails: 0, until: 0 };
    }
  };
  const writeLockState = (fails: number, until: number) => {
    try {
      localStorage.setItem('relife_admin_lock', JSON.stringify({ fails, until }));
    } catch {}
  };
  const initialLock = readLockState();
  const initialRemaining = Math.max(0, Math.ceil((initialLock.until - Date.now()) / 1000));
  const [failedAttempts, setFailedAttempts] = useState<number>(initialLock.fails);
  const [isRateLimited, setIsRateLimited] = useState<boolean>(initialRemaining > 0);
  const [rateLimitCountdown, setRateLimitCountdown] = useState<number>(initialRemaining);

  // Last pentest result
  const [lastPentestResult, setLastPentestResult] = useState<{
    summary: SecurityAuditSummary;
    results: PentestTestResult[];
  } | null>(null);

  // Apply CSS Variables to Document Root for Instant Site-Wide Styling
  useEffect(() => {
    if (brandConfig?.colors) {
      const root = document.documentElement;
      root.style.setProperty('--color-primary', brandConfig.colors.primary || '#3F51B5');
      root.style.setProperty('--color-primary-hover', brandConfig.colors.primaryHover || '#303F9F');
      root.style.setProperty('--color-cyan', brandConfig.colors.cyan || '#0BCCEC');
      root.style.setProperty('--color-accent', brandConfig.colors.accent || '#00E676');
      root.style.setProperty('--color-dark', brandConfig.colors.dark || '#212121');
      root.style.setProperty('--color-bg', brandConfig.colors.background || '#F8FAFC');
    }
  }, [brandConfig.colors]);

  // Sync to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('relife_brand_config_v3', JSON.stringify(brandConfig));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [brandConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('relife_products_data_v3', JSON.stringify(products));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('relife_inquiries_data_v3', JSON.stringify(inquiries));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [inquiries]);

  useEffect(() => {
    try {
      localStorage.setItem('relife_security_logs_v3', JSON.stringify(securityLogs.slice(0, 50)));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [securityLogs]);

  // Rate limit timer countdown
  useEffect(() => {
    if (!isRateLimited) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((readLockState().until - Date.now()) / 1000));
      setRateLimitCountdown(remaining);
      if (remaining <= 0) setIsRateLimited(false);
    }, 1000);
    return () => clearInterval(timer);
  }, [isRateLimited]);

  // Brand updates
  const setBrandConfig = (config: BrandConfig) => {
    setBrandConfigState(config);
    showToast('تنظیمات برند و ظاهر سایت با موفقیت به‌روزرسانی شد');
  };

  const updateBrandConfig = (partial: Partial<BrandConfig>) => {
    setBrandConfigState(prev => {
      const updated = { ...prev, ...partial };
      if (partial.colors) {
        updated.colors = { ...prev.colors, ...partial.colors };
      }
      if (partial.announcement) {
        updated.announcement = { ...prev.announcement, ...partial.announcement };
      }
      return updated;
    });
  };

  const setCustomLogo = (logoUrl: string | null) => {
    const safeUrl = sanitizeUrl(logoUrl || '', '/brand/logo.png');
    updateBrandConfig({ logoUrl: safeUrl });
    showToast('لوگوی سایت با موفقیت به‌روزرسانی شد');
  };

  const resetLogo = () => {
    updateBrandConfig({ logoUrl: '/brand/logo.png' });
    showToast('لوگو به حالت پیش‌فرض کارخانه بازگردانی شد');
  };

  const resetBrandToDefaults = () => {
    setBrandConfigState(DEFAULT_BRAND);
    showToast('تمامی تنظیمات بصری، متون، بنرها و پالت رنگ به حالت اولیه بازنشانی شد');
  };

  const updatePalette = (partial: Partial<BrandConfig['colors']>) => {
    const safe: Partial<BrandConfig['colors']> = {};
    (Object.keys(partial) as Array<keyof BrandConfig['colors']>).forEach((key) => {
      const value = partial[key];
      if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
        safe[key] = value.trim();
      }
    });
    if (Object.keys(safe).length === 0) return;
    setBrandConfigState(prev => ({ ...prev, colors: { ...prev.colors, ...safe } }));
  };

  const resetPalette = () => {
    setBrandConfigState(prev => ({ ...prev, colors: DEFAULT_BRAND.colors }));
    showToast('پالت رنگی به حالت پیش‌فرض بازگردانی شد');
  };

  // Central Database / Products CRUD & Live Inventory
  const addProduct = (productData: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...productData,
      id: `prod-${Date.now()}`,
      price: Math.max(0, Number(productData.price) || 0),
      stock: Math.max(0, Number(productData.stock) || 0),
      stockStatus: productData.stockStatus || (productData.stock > 0 ? 'in_stock' : 'out_of_stock'),
    };
    setProductsState(prev => [newProduct, ...prev]);
    addSecurityLog({
      type: 'database_backup',
      details: `محصول جدید با کد «${newProduct.code}» با موفقیت در پایگاه داده مرکزی ثبت شد.`,
      severity: 'low',
      status: 'LOGGED',
    });
    showToast(`محصول جدید «${newProduct.title}» اضافه شد`);
  };

  const updateProduct = (id: string, updated: Partial<Product>) => {
    setProductsState(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        const newStock = updated.stock !== undefined ? Math.max(0, Number(updated.stock)) : p.stock;
        let newStockStatus = updated.stockStatus || p.stockStatus;
        if (updated.stock !== undefined && !updated.stockStatus) {
          if (newStock === 0) newStockStatus = 'out_of_stock';
          else if (newStock <= 5) newStockStatus = 'low_stock';
          else newStockStatus = 'in_stock';
        }
        return {
          ...p,
          ...updated,
          stock: newStock,
          stockStatus: newStockStatus,
          price: updated.price !== undefined ? Math.max(0, Number(updated.price)) : p.price,
        };
      })
    );
    showToast('اطلاعات محصول در پایگاه داده مرکزی به‌روز شد');
  };

  const deleteProduct = (id: string) => {
    const prod = products.find(p => p.id === id);
    setProductsState(prev => prev.filter(p => p.id !== id));
    addSecurityLog({
      type: 'database_backup',
      details: `محصول با شناسه ${id} (${prod?.title || 'نامشخص'}) از دیتابیس حذف گردید.`,
      severity: 'medium',
      status: 'RESOLVED',
    });
    showToast('محصول از پایگاه داده حذف شد');
  };

  const resetProducts = () => {
    setProductsState(PRODUCTS_DATA);
    showToast('پایگاه داده محصولات به مقادیر اولیه کارخانه بازگردانی شد');
  };

  // Quick inline inventory updater
  const updateProductInventory = (
    id: string,
    stock: number,
    stockStatus: StockStatus,
    price: number
  ) => {
    updateProduct(id, {
      stock: Math.max(0, stock),
      stockStatus,
      price: Math.max(0, price),
    });
  };

  const quickUpdateInventory = (
    id: string,
    price: number,
    stock: number,
    stockStatus: StockStatus,
    isPriceOnInquiry?: boolean
  ) => {
    updateProduct(id, {
      price: Math.max(0, price),
      stock: Math.max(0, stock),
      stockStatus,
      isPriceOnInquiry: Boolean(isPriceOnInquiry),
    });
  };

  // Calculate live inventory statistics
  const inStockCount = products.filter(
    (p) => p.stockStatus === 'in_stock' || (!p.stockStatus && (p.stock || 0) > 5)
  ).length;
  const lowStockCount = products.filter(
    (p) => p.stockStatus === 'low_stock' || ((p.stock || 0) > 0 && (p.stock || 0) <= 5)
  ).length;
  const outOfStockCount = products.filter(
    (p) => p.stockStatus === 'out_of_stock' || (p.stock || 0) === 0
  ).length;
  const totalStockUnits = products.reduce((acc, p) => acc + (p.stock || 0), 0);
  const totalInventoryValue = products.reduce((acc, p) => acc + (p.price || 0) * (p.stock || 0), 0);

  const inventoryStats: InventoryStats = {
    totalItems: products.length,
    totalSKUs: products.length,
    totalStockUnits,
    inStockCount,
    lowStockCount,
    outOfStockCount,
    totalStockValue: totalInventoryValue,
    totalInventoryValue,
  };

  // JSON Database Export/Import
  const exportDatabaseJSON = (): string => {
    const backup = {
      exportedAt: new Date().toISOString(),
      version: '3.0.0',
      brandConfig,
      products,
      inquiriesCount: inquiries.length,
    };
    return JSON.stringify(backup, null, 2);
  };

  const importDatabaseJSON = (jsonStr: string): { success: boolean; message: string } => {
    try {
      const data = JSON.parse(jsonStr);
      if (Array.isArray(data.products)) {
        setProductsState(data.products);
      }
      if (data.brandConfig) {
        setBrandConfigState(prev => ({ ...prev, ...data.brandConfig }));
      }
      addSecurityLog({
        type: 'database_backup',
        details: 'بازیابی موفق پایگاه داده متمرکز از فایل پشتیبان JSON',
        severity: 'medium',
        status: 'RESOLVED',
      });
      showToast('پایگاه داده با موفقیت از فایل پشتیبان بازیابی شد');
      return { success: true, message: 'پایگاه داده با موفقیت بازیابی شد.' };
    } catch {
      return { success: false, message: 'فایل پشتیبان نامعتبر یا دارای ساختار ناقص است.' };
    }
  };

  // Inquiries
  const addInquiry = (inquiryData: Omit<InquiryItem, 'id' | 'date' | 'trackingCode' | 'status'>): string => {
    const trackingCode = `RLM-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date();
    const formattedDate = `${now.toLocaleDateString('fa-IR')} - ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const newInquiry: InquiryItem = {
      ...inquiryData,
      id: `inq-${Date.now()}`,
      trackingCode,
      date: formattedDate,
      status: 'new',
    };

    setInquiriesState(prev => [newInquiry, ...prev]);
    return trackingCode;
  };

  const updateInquiryStatus = (id: string, status: InquiryItem['status']) => {
    setInquiriesState(prev => prev.map(inq => (inq.id === id ? { ...inq, status } : inq)));
    showToast('وضعیت استعلام تغییر یافت');
  };

  const deleteInquiry = (id: string) => {
    setInquiriesState(prev => prev.filter(inq => inq.id !== id));
    showToast('استعلام با موفقیت حذف شد');
  };

  // Security & Admin Authentication
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      const expiry = Number(sessionStorage.getItem('relife_admin_auth'));
      return Number.isFinite(expiry) && expiry > Date.now() && !!localStorage.getItem('relife_admin_pwd_hash');
    } catch {
      return false;
    }
  });

  // Expire the admin session after inactivity window
  useEffect(() => {
    if (!isAdminAuthenticated) return;
    const timer = setInterval(() => {
      const expiry = Number(sessionStorage.getItem('relife_admin_auth'));
      if (!Number.isFinite(expiry) || expiry <= Date.now()) {
        setIsAdminAuthenticated(false);
        try {
          sessionStorage.removeItem('relife_admin_auth');
        } catch {}
      }
    }, 30_000);
    return () => clearInterval(timer);
  }, [isAdminAuthenticated]);

  const addSecurityLog = (logData: Omit<SecurityAuditLog, 'id' | 'timestamp'>) => {
    const now = new Date();
    const timeStr = `${now.toLocaleTimeString('fa-IR')}`;
    const newLog: SecurityAuditLog = {
      ...logData,
      id: `sec-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: timeStr,
    };
    setSecurityLogs(prev => [newLog, ...prev]);
  };

  const triggerRateLimit = (fails: number) => {
    // Lock grows with repeated failures: 30s, 60s, 120s ... capped at 15 minutes
    const seconds = Math.min(900, 30 * 2 ** Math.max(0, Math.floor(fails / 5) - 1));
    writeLockState(fails, Date.now() + seconds * 1000);
    setIsRateLimited(true);
    setRateLimitCountdown(seconds);
    addSecurityLog({
      type: 'rate_limit_triggered',
      details: `قفل موقت ${seconds} ثانیه‌ای به دلیل تلاش‌های ناموفق پیاپی.`,
      severity: 'high',
      status: 'BLOCKED',
    });
  };

  const loginAdmin = async (password: string): Promise<{ success: boolean; error?: string }> => {
    if (isRateLimited) {
      return {
        success: false,
        error: `به علت تلاش‌های ناموفق متوالی، ورود موقتاً مسدود است. لطفاً ${rateLimitCountdown} ثانیه شکیبا باشید.`,
      };
    }

    let storedHash: string | null = null;
    try {
      storedHash = localStorage.getItem('relife_admin_pwd_hash');
    } catch {}

    // First run: no default password exists; the first login sets a strong one.
    if (!storedHash) {
      const weakness = validatePasswordStrength(password);
      if (weakness) {
        return { success: false, error: `اولین ورود: یک کلمه عبور جدید تعیین کنید. ${weakness}` };
      }
      try {
        localStorage.setItem('relife_admin_pwd_hash', await hashAdminPassword(password));
      } catch {
        return { success: false, error: 'خطا در ذخیره‌سازی کلمه عبور در مرورگر.' };
      }
      addSecurityLog({
        type: 'password_changed',
        details: 'کلمه عبور اولیه مدیر تعیین شد.',
        severity: 'medium',
        status: 'RESOLVED',
      });
    }

    const isValid = storedHash ? await verifyAdminPassword(password, storedHash) : true;

    if (isValid) {
      if (storedHash && isLegacyPasswordHash(storedHash)) {
        try {
          localStorage.setItem('relife_admin_pwd_hash', await hashAdminPassword(password));
        } catch {}
      }
      setIsAdminAuthenticated(true);
      setFailedAttempts(0);
      writeLockState(0, 0);
      try {
        sessionStorage.setItem('relife_admin_auth', String(Date.now() + ADMIN_SESSION_MS));
      } catch {}
      addSecurityLog({
        type: 'auth_success',
        details: 'ورود موفق به پنل مدیریت سیستم با احراز هویت رمزنگاری‌شده',
        severity: 'low',
        status: 'LOGGED',
      });
      showToast('ورود مدیر سیستم با موفقیت تایید شد');
      return { success: true };
    } else {
      const nextFail = readLockState().fails + 1;
      setFailedAttempts(nextFail);
      writeLockState(nextFail, readLockState().until);
      addSecurityLog({
        type: 'auth_failed',
        details: `تلاش ناموفق برای ورود به پنل ادمین (کوشش ${nextFail} از ۵)`,
        severity: nextFail >= 4 ? 'high' : 'medium',
        status: 'BLOCKED',
      });
      if (nextFail % 5 === 0) {
        triggerRateLimit(nextFail);
        return {
          success: false,
          error: 'تعداد دفعات ورود اشتباه بیش از حد مجاز است. ورود موقتاً قفل گردید.',
        };
      }
      return {
        success: false,
        error: `کلمه عبور نادرست است. (تلاش ناموفق: ${nextFail % 5} از ۵)`,
      };
    }
  };

  const logoutAdmin = () => {
    setIsAdminAuthenticated(false);
    try {
      sessionStorage.removeItem('relife_admin_auth');
    } catch {}
    addSecurityLog({
      type: 'auth_success',
      details: 'خروج امن مدیر از نشست پنل مدیریت',
      severity: 'low',
      status: 'LOGGED',
    });
    showToast('از پنل مدیریت خارج شدید');
  };

  const changeAdminPassword = async (
    oldPass: string,
    newPass: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!isAdminAuthenticated) {
      return { success: false, message: 'ابتدا وارد پنل مدیریت شوید.' };
    }
    let storedHash: string | null = null;
    try {
      storedHash = localStorage.getItem('relife_admin_pwd_hash');
    } catch {}

    if (!storedHash || !(await verifyAdminPassword(oldPass, storedHash))) {
      return { success: false, message: 'کلمه عبور فعلی وارد شده نادرست است.' };
    }
    const weakness = validatePasswordStrength(newPass);
    if (weakness) {
      return { success: false, message: weakness };
    }

    const newHashed = await hashAdminPassword(newPass);
    try {
      localStorage.setItem('relife_admin_pwd_hash', newHashed);
      // Clean old plain password if exists
      localStorage.removeItem('relife_admin_pwd');
      addSecurityLog({
        type: 'password_changed',
        details: 'کلمه عبور مدیر با موفقیت تغییر کرد و با الگوریتم SHA-256 ذخیره شد.',
        severity: 'medium',
        status: 'RESOLVED',
      });
      showToast('کلمه عبور پنل مدیریت با موفقیت به‌روزرسانی شد');
      return { success: true, message: 'کلمه عبور با موفقیت تغییر یافت.' };
    } catch {
      return { success: false, message: 'خطا در ذخیره‌سازی کلید رمز در حافظه مرورگر.' };
    }
  };

  const runPentestScan = async (): Promise<{ summary: SecurityAuditSummary; results: PentestTestResult[] }> => {
    const outcome = await runComprehensivePenetrationTest();
    outcome.summary.failedAttemptsCount = failedAttempts;
    outcome.summary.isRateLimited = isRateLimited;
    outcome.summary.rateLimitRemainingSeconds = rateLimitCountdown;

    setLastPentestResult(outcome);
    addSecurityLog({
      type: 'pentest_simulated',
      details: `اجرای شبیه‌سازی تست نفوذ: ${outcome.summary.testsPassed} از ${outcome.summary.totalTests} آزمایش با موفقیت پاس شد. رتبه امنیتی: ${outcome.summary.grade} (${outcome.summary.overallScore}٪)`,
      severity: 'low',
      status: 'RESOLVED',
    });
    showToast(`اسکن تست نفوذ تکمیل شد: رتبه ${outcome.summary.grade} (${outcome.summary.overallScore}٪)`);
    return outcome;
  };

  return (
    <AppContext.Provider
      value={{
        brandConfig,
        setBrandConfig,
        updateBrandConfig,
        setCustomLogo,
        resetLogo,
        resetBrandToDefaults,
        resetBrandToDefault: resetBrandToDefaults,
        updatePalette,
        resetPalette,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        resetProducts,
        updateProductInventory,
        quickUpdateInventory,
        inventoryStats,
        exportDatabaseJSON,
        importDatabaseJSON,
        inquiries,
        addInquiry,
        updateInquiryStatus,
        deleteInquiry,
        isAdminAuthenticated,
        loginAdmin,
        logoutAdmin,
        changeAdminPassword,
        failedAttempts,
        isRateLimited,
        rateLimitCountdown,
        securityLogs,
        addSecurityLog,
        runPentestScan,
        lastPentestResult,
        toastMessage,
        showToast,
        clearToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
