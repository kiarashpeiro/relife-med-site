import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { api, setCsrf, ApiError } from '../utils/api';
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
  validatePasswordStrength,
  runComprehensivePenetrationTest,
  PentestTestResult,
  sanitizeUrl,
} from '../utils/security';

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
  addInquiry: (inquiry: Omit<InquiryItem, 'id' | 'date' | 'trackingCode' | 'status'>) => Promise<string>;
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
  addSecurityLog: (log?: unknown) => void;
  runPentestScan: () => Promise<{ summary: SecurityAuditSummary; results: PentestTestResult[] }>;
  lastPentestResult: { summary: SecurityAuditSummary; results: PentestTestResult[] } | null;

  // Global Notification / Toast
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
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
    primary: '#2F6F8F',
    primaryHover: '#245A75',
    cyan: '#3A7CA5',
    accent: '#2E9E7B',
    dark: '#1E2A32',
    background: '#F7FAFB',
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
  homeSections: [
    { id: 'hero', type: 'hero', enabled: true },
    { id: 'featured', type: 'featured', enabled: true, title: 'محصولات منتخب' },
    { id: 'categories', type: 'categories', enabled: true, title: 'دسته‌بندی محصولات' },
    { id: 'story', type: 'story', enabled: true },
    { id: 'certificates', type: 'certificates', enabled: true, title: 'گواهی‌ها و استانداردها' },
    { id: 'testimonials', type: 'testimonials', enabled: true, title: 'نظر همکاران بالینی' },
    { id: 'faq', type: 'faq', enabled: true, title: 'پرسش‌های متداول' },
    { id: 'cta', type: 'cta', enabled: true, title: 'برای استعلام و مشاوره با ما در تماس باشید' },
  ],
  certificates: [],
  partners: [],
  testimonials: [],
  faqs: [],
  about: {
    heading: 'ریلایف؛ مهندسی برای بازگشت به زندگی',
    intro: 'ریلایف در تقاطع مهندسی پزشکی، رباتیک توانبخشی و طراحی انسان‌محور شکل گرفته است؛ جایی که هر محصول از یک نیاز بالینی واقعی شروع می‌شود و با بازخورد درمانگران و بیماران کامل می‌شود.',
    mission: 'ساختن تجهیزات توانبخشی و ارتوپدی دقیق، ایمن و در دسترس برای مراکز درمانی و بیماران.',
    vision: 'مرجع منطقه‌ای فناوری‌های توانبخشی هوشمند با استانداردهای بین‌المللی.',
    values: [
      { title: 'ایمنی بیمار', text: 'هیچ قابلیتی جلوتر از ایمنی و شواهد بالینی قرار نمی‌گیرد.' },
      { title: 'طراحی انسان‌محور', text: 'محصول با بیمار و درمانگر ساخته می‌شود، نه فقط برای آن‌ها.' },
      { title: 'کیفیت قابل اندازه‌گیری', text: 'هر ادعا با آزمون، داده و مستندسازی پشتیبانی می‌شود.' },
    ],
    stats: [],
  },
  categorySeo: {},
};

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
          about: { ...DEFAULT_BRAND.about, ...(parsed.about || {}) },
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
  const [inquiries, setInquiriesState] = useState<InquiryItem[]>([]);

  // Security audit log lives on the server (admin-only, not editable from the browser)
  const [securityLogs, setSecurityLogs] = useState<SecurityAuditLog[]>([]);

  // Toast message
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }, []);
  const clearToast = useCallback(() => setToastMessage(null), []);

  // Rate Limiting & Anti-Brute-Force state
  // Server is the source of truth for products & branding; admin edits are pushed back.
  const serverLoadedRef = useRef(false);
  useEffect(() => {
    api<{ products: Product[] | null; brandConfig: BrandConfig | null }>('/site')
      .then(data => {
        // Server is authoritative: fall back to built-in defaults, not to a stale browser cache
        setProductsState(Array.isArray(data.products) ? data.products : PRODUCTS_DATA);
        if (!data.brandConfig || typeof data.brandConfig !== 'object') {
          setBrandConfigState(DEFAULT_BRAND);
        } else {
          setBrandConfigState({
            ...DEFAULT_BRAND,
            ...data.brandConfig,
            colors: { ...DEFAULT_BRAND.colors, ...(data.brandConfig.colors || {}) },
            announcement: { ...DEFAULT_BRAND.announcement, ...(data.brandConfig.announcement || {}) },
            about: { ...DEFAULT_BRAND.about, ...(data.brandConfig.about || {}) },
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        serverLoadedRef.current = true;
      });
  }, []);

  const [failedAttempts, setFailedAttempts] = useState<number>(0);
  const [isRateLimited, setIsRateLimited] = useState<boolean>(false);
  const [rateLimitCountdown, setRateLimitCountdown] = useState<number>(0);
  const lockUntilRef = useRef(0);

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

  // Single-flight save queue: one PUT per endpoint at a time; changes made
  // while a save is in flight are coalesced and sent right after with the
  // latest state, so a stale response can never overwrite a newer save.
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const saveQueueRef = useRef<Record<string, { inFlight: boolean; pending: unknown }>>({});
  const enqueueSave = useCallback((path: string, body: unknown, errMsg: string) => {
    const q = (saveQueueRef.current[path] ??= { inFlight: false, pending: undefined });
    q.pending = body;
    if (q.inFlight) return;
    const run = async () => {
      q.inFlight = true;
      setSaveStatus('saving');
      while (q.pending !== undefined) {
        const payload = q.pending;
        q.pending = undefined;
        try {
          await api(path, { method: 'PUT', body: payload });
        } catch {
          setSaveStatus('error');
          showToast(errMsg);
          q.inFlight = false;
          return;
        }
      }
      q.inFlight = false;
      setSaveStatus('saved');
    };
    void run();
  }, [showToast]);

  useEffect(() => {
    if (!isAdminAuthenticated || !serverLoadedRef.current) return;
    const t = setTimeout(() => enqueueSave('/admin/products', products, 'خطا در ذخیره محصولات روی سرور'), 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);

  useEffect(() => {
    if (!isAdminAuthenticated || !serverLoadedRef.current) return;
    const t = setTimeout(() => enqueueSave('/admin/brand', brandConfig, 'خطا در ذخیره تنظیمات برند روی سرور'), 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandConfig]);

  useEffect(() => {
    try {
      localStorage.removeItem('relife_security_logs_v3');
    } catch {}
  }, []);

  // Rate limit timer countdown
  useEffect(() => {
    if (!isRateLimited) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((lockUntilRef.current - Date.now()) / 1000));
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
  const addInquiry = async (inquiryData: Omit<InquiryItem, 'id' | 'date' | 'trackingCode' | 'status'>): Promise<string> => {
    const { trackingCode } = await api<{ trackingCode: string }>('/inquiries', { method: 'POST', body: inquiryData });
    return trackingCode;
  };

  const updateInquiryStatus = (id: string, status: InquiryItem['status']) => {
    api(`/admin/inquiries/${encodeURIComponent(id)}`, { method: 'PATCH', body: { status } })
      .then(() => {
        setInquiriesState(prev => prev.map(inq => (inq.id === id ? { ...inq, status } : inq)));
        showToast('وضعیت استعلام تغییر یافت');
      })
      .catch(() => showToast('خطا در به‌روزرسانی وضعیت استعلام'));
  };

  const deleteInquiry = (id: string) => {
    api(`/admin/inquiries/${encodeURIComponent(id)}`, { method: 'DELETE' })
      .then(() => {
        setInquiriesState(prev => prev.filter(inq => inq.id !== id));
        showToast('استعلام با موفقیت حذف شد');
      })
      .catch(() => showToast('خطا در حذف استعلام'));
  };

  // Security & Admin Authentication (server-side sessions via HttpOnly cookie)
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);

  const loadInquiries = useCallback(() => {
    api<InquiryItem[]>('/admin/inquiries')
      .then(list => setInquiriesState(Array.isArray(list) ? list : []))
      .catch(() => {});
  }, []);

  const loadSecurityLogs = useCallback(() => {
    api<SecurityAuditLog[]>('/admin/audit-log')
      .then(list => setSecurityLogs(Array.isArray(list) ? list : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    api<{ authenticated: boolean; csrf: string | null }>('/admin/session')
      .then(s => {
        setCsrf(s.csrf);
        setIsAdminAuthenticated(s.authenticated);
        if (s.authenticated) {
          loadInquiries();
          loadSecurityLogs();
        }
      })
      .catch(() => {});
  }, [loadInquiries, loadSecurityLogs]);

  // Events are recorded by the server itself; the browser only refreshes the view.
  const addSecurityLog = (_logData?: unknown) => {
    if (isAdminAuthenticated) loadSecurityLogs();
  };

  const startLockCountdown = (seconds: number) => {
    lockUntilRef.current = Date.now() + seconds * 1000;
    setIsRateLimited(true);
    setRateLimitCountdown(seconds);
  };

  const loginAdmin = async (password: string): Promise<{ success: boolean; error?: string }> => {
    if (isRateLimited) {
      return {
        success: false,
        error: `به علت تلاش‌های ناموفق متوالی، ورود موقتاً مسدود است. لطفاً ${rateLimitCountdown} ثانیه شکیبا باشید.`,
      };
    }
    try {
      const res = await api<{ csrf: string }>('/admin/login', { method: 'POST', body: { password } });
      setCsrf(res.csrf);
      setIsAdminAuthenticated(true);
      setFailedAttempts(0);
      loadInquiries();
      loadSecurityLogs();
      addSecurityLog({
        type: 'auth_success',
        details: 'ورود موفق به پنل مدیریت (نشست سمت سرور)',
        severity: 'low',
        status: 'LOGGED',
      });
      showToast('ورود مدیر سیستم با موفقیت تایید شد');
      return { success: true };
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      const body = err instanceof ApiError ? err.body : null;
      if (status === 409) {
        return { success: false, error: 'رمز مدیر هنوز روی سرور تنظیم نشده است (دستور npm run set-password روی سرور).' };
      }
      if (status === 429) {
        startLockCountdown(Number(body?.retryAfter) || 30);
        return { success: false, error: 'تعداد دفعات ورود اشتباه بیش از حد مجاز است. ورود موقتاً قفل گردید.' };
      }
      if (status === 401) {
        const fails = Number(body?.fails) || 0;
        setFailedAttempts(fails);
        addSecurityLog({
          type: 'auth_failed',
          details: 'تلاش ناموفق برای ورود به پنل ادمین',
          severity: 'medium',
          status: 'BLOCKED',
        });
        if (Number(body?.retryAfter) > 0) {
          startLockCountdown(Number(body.retryAfter));
          return { success: false, error: 'تعداد دفعات ورود اشتباه بیش از حد مجاز است. ورود موقتاً قفل گردید.' };
        }
        return { success: false, error: `کلمه عبور نادرست است. (تلاش ناموفق: ${fails} از ۵)` };
      }
      return { success: false, error: 'ارتباط با سرور برقرار نشد.' };
    }
  };

  const logoutAdmin = () => {
    api('/admin/logout', { method: 'POST' }).catch(() => {});
    setCsrf(null);
    setIsAdminAuthenticated(false);
    setInquiriesState([]);
    setSecurityLogs([]);
    showToast('از پنل مدیریت خارج شدید');
  };

  const changeAdminPassword = async (
    oldPass: string,
    newPass: string
  ): Promise<{ success: boolean; message: string }> => {
    const weakness = validatePasswordStrength(newPass);
    if (weakness) return { success: false, message: weakness };
    try {
      const res = await api<{ csrf: string }>('/admin/password', {
        method: 'POST',
        body: { oldPassword: oldPass, newPassword: newPass },
      });
      setCsrf(res.csrf);
      addSecurityLog({
        type: 'password_changed',
        details: 'کلمه عبور مدیر روی سرور تغییر کرد.',
        severity: 'medium',
        status: 'RESOLVED',
      });
      showToast('کلمه عبور پنل مدیریت با موفقیت به‌روزرسانی شد');
      return { success: true, message: 'کلمه عبور با موفقیت تغییر یافت.' };
    } catch (err) {
      const body = err instanceof ApiError ? err.body : null;
      if (body?.error === 'wrong_password') return { success: false, message: 'کلمه عبور فعلی وارد شده نادرست است.' };
      if (body?.message) return { success: false, message: body.message };
      return { success: false, message: 'خطا در تغییر کلمه عبور.' };
    }
  };

  const runPentestScan = async (): Promise<{ summary: SecurityAuditSummary; results: PentestTestResult[] }> => {
    const outcome = await runComprehensivePenetrationTest();
    outcome.summary.failedAttemptsCount = failedAttempts;
    outcome.summary.isRateLimited = isRateLimited;
    outcome.summary.rateLimitRemainingSeconds = rateLimitCountdown;

    setLastPentestResult(outcome);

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
        saveStatus,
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
