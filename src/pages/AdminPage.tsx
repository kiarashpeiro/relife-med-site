import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Product, InquiryItem, CategoryType, MainCategoryType } from '../types';
import { AdminSecurityTab } from '../components/admin/AdminSecurityTab';
import { AdminBrandingTab } from '../components/admin/AdminBrandingTab';
import { AdminInventoryTable } from '../components/admin/AdminInventoryTable';
import { ProductEditModal } from '../components/admin/ProductEditModal';
import { AdminContentTab } from '../components/admin/AdminContentTab';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Package,
  Sliders,
  FileText,
  BarChart3,
  LogOut,
  Eye,
  EyeOff,
  Lock,
  ArrowRight,
  CheckCircle,
  Plus,
  Trash2,
  Phone,
  Mail,
  Building,
  User,
  Clock,
  Search,
  Activity,
  Layers,
  HeartHandshake,
  Cpu,
  LayoutTemplate
} from 'lucide-react';

interface AdminPageProps {
  onNavigateTab: (tab: 'home' | 'products' | 'about' | 'contact') => void;
  onOpenSpec: (product: Product) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigateTab, onOpenSpec }) => {
  const {
    products,
    addProduct,
    updateProduct,
    inquiries,
    updateInquiryStatus,
    deleteInquiry,
    isAdminAuthenticated,
    loginAdmin,
    logoutAdmin,
    failedAttempts,
    isRateLimited,
    rateLimitCountdown,
    toastMessage,
    showToast,
    saveStatus,
  } = useApp();

  // Login Gate State
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Active Admin Tab
  const [activeTab, setActiveTab] = useState<'branding' | 'content' | 'products' | 'inquiries' | 'security' | 'stats'>('branding');

  // Inquiries filter states
  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<'all' | InquiryItem['status']>('all');
  const [viewingInquiry, setViewingInquiry] = useState<InquiryItem | null>(null);

  // Product Full Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Handle Admin Login with Rate Limiting and Asynchronous Salt Hashing
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);

    try {
      const res = await loginAdmin(passwordInput.trim());
      setIsLoggingIn(false);
      if (res.success) {
        setPasswordInput('');
        showToast('احراز هویت با موفقیت انجام شد. به پنل مدیریت خوش آمدید.');
      } else {
        setLoginError(res.error || 'رمز عبور وارد شده نادرست است. لطفاً مجدداً بررسی فرمایید.');
      }
    } catch {
      setIsLoggingIn(false);
      setLoginError('خطا در احراز هویت امنیتی.');
    }
  };

  const handleLogout = () => {
    logoutAdmin();
    onNavigateTab('products');
  };

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (p: Product) => {
    setEditingProduct(p);
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (payload: Omit<Product, 'id'>) => {
    if (editingProduct) {
      updateProduct(editingProduct.id, payload);
      showToast(`محصول ${payload.title} و کاتالوگ/ویدیوی آن در پایگاه داده ویرایش شد.`);
    } else {
      addProduct(payload);
      showToast(`محصول جدید ${payload.title} با تمام مشخصات، کاتالوگ و ویدیو افزوده شد.`);
    }
    setIsProductModalOpen(false);
    setEditingProduct(null);
  };

  // Filter Inquiries
  const filteredInquiries = inquiries.filter((inq) => {
    const matchesSearch =
      inq.fullName.toLowerCase().includes(inquirySearch.toLowerCase()) ||
      inq.organization?.toLowerCase().includes(inquirySearch.toLowerCase()) ||
      inq.trackingCode.toLowerCase().includes(inquirySearch.toLowerCase()) ||
      inq.phone.includes(inquirySearch);

    const matchesStatus = inquiryStatusFilter === 'all' || inq.status === inquiryStatusFilter;

    return matchesSearch && matchesStatus;
  });

  // Login Gate if not authenticated
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 py-16" dir="rtl">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mx-auto text-[var(--color-primary,#3F51B5)] shadow-sm">
              <ShieldCheck className="w-9 h-9" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              ورود به پورتال مدیریت مرکزی
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
              ورود با نشست سمت سرور؛ پس از ۵ تلاش ناموفق، ورود موقتاً قفل می‌شود
            </p>
          </div>

          {/* Rate Limiter Alert */}
          {isRateLimited && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 space-y-1">
              <div className="flex items-center gap-2 font-bold">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>حساب موقتاً به دلیل تلاش‌های ناموفق مکرر قفل شد!</span>
              </div>
              <p>لطفاً {rateLimitCountdown} ثانیه دیگر جهت ورود مجدد منتظر بمانید.</p>
            </div>
          )}

          {loginError && !isRateLimited && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                کلمه عبور مدیر ارشد سیستم
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  disabled={isRateLimited || isLoggingIn}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="رمز عبور (در اولین ورود، رمز جدید تعیین می‌شود)"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white transition-all font-mono disabled:opacity-50"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {failedAttempts > 0 && !isRateLimited && (
                <span className="text-[11px] text-amber-600 block mt-1">
                  تعداد تلاش ناموفق: {failedAttempts} از ۵
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={isRateLimited || isLoggingIn}
              className="w-full py-3.5 bg-[var(--color-primary,#3F51B5)] hover:bg-[#303F9F] active:scale-98 text-white rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-4 h-4" />
              <span>{isLoggingIn ? 'در حال تایید اعتبار...' : 'ورود امن به پنل'}</span>
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={() => onNavigateTab('products')}
              className="hover:text-slate-900 transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <span>بازگشت به سایت</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded">کلید میانبر: Ctrl + A</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 py-8 sm:py-12" dir="rtl">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white border border-indigo-400 px-6 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-fade-in text-sm font-medium">
          <CheckCircle className="w-5 h-5 text-indigo-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Header Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-[var(--color-primary,#3F51B5)] flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    سامانه مدیریت مرکزی و امنیت سایبری
                  </h1>
                  <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs px-2.5 py-0.5 rounded-full font-mono font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                    احراز هویت فعال
                  </span>
                  {saveStatus !== 'idle' && (
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                        saveStatus === 'saving'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : saveStatus === 'saved'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      {saveStatus === 'saving'
                        ? 'در حال ذخیره روی سرور…'
                        : saveStatus === 'saved'
                        ? 'ذخیره شد ✓'
                        : 'خطا در ذخیره!'}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  پایش یکپارچه متون، تصاویر، رنگ‌ها، انبار مرکزی کالا، استعلام‌ها و آزمون‌های نفوذپذیری
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => onNavigateTab('products')}
                className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-700 transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Eye className="w-4 h-4 text-[var(--color-primary,#3F51B5)]" />
                <span>مشاهده سایت عمومی</span>
              </button>

              <button
                onClick={handleLogout}
                className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-xl text-xs sm:text-sm font-bold transition-colors flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>خروج از پنل</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 mt-8 pt-6 border-t border-slate-100">
            <button
              onClick={() => setActiveTab('branding')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'branding'
                  ? 'bg-[var(--color-primary,#3F51B5)] text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>هویت برند، متن‌ها، پالت رنگ و عکس‌ها (CMS)</span>
            </button>

            <button
              onClick={() => setActiveTab('content')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'content'
                  ? 'bg-[var(--color-primary,#3F51B5)] text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <LayoutTemplate className="w-4 h-4" />
              <span>صفحه اصلی و محتوای سایت</span>
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'products'
                  ? 'bg-[var(--color-primary,#3F51B5)] text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>پایگاه محصولات، کاتالوگ و ویدیوها ({products.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('inquiries')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'inquiries'
                  ? 'bg-[var(--color-primary,#3F51B5)] text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>پیام‌ها و استعلام‌ها ({inquiries.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('security')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'security'
                  ? 'bg-[var(--color-primary,#3F51B5)] text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span>تست نفوذ و پایش امنیت (Pentest)</span>
            </button>

            <button
              onClick={() => setActiveTab('stats')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'stats'
                  ? 'bg-[var(--color-primary,#3F51B5)] text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>تحلیل و آمار</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Global Brand & CMS */}
        {activeTab === 'branding' && <AdminBrandingTab />}

        {/* Tab 1.5: Homepage sections & site content (v3) */}
        {activeTab === 'content' && <AdminContentTab />}

        {/* Tab 2: Central Database for Products, Inventory and Pricing */}
        {activeTab === 'products' && (
          <AdminInventoryTable
            onEditProduct={handleOpenEditProduct}
            onAddNewProduct={handleOpenAddProduct}
          />
        )}

        {/* Tab 3: Inquiries and Leads */}
        {activeTab === 'inquiries' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  درخواست‌های مشاوره، سفارش و استعلام قیمت همکار
                </h3>
                <p className="text-xs text-slate-500">
                  ثبت پیام‌های ورودی از فرم‌های تماس و پنجره استعلام با کدهای پیگیری یکتا
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 absolute right-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="جستجو در پیام‌ها..."
                    value={inquirySearch}
                    onChange={(e) => setInquirySearch(e.target.value)}
                    className="pr-9 pl-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>

                <select
                  value={inquiryStatusFilter}
                  onChange={(e) => setInquiryStatusFilter(e.target.value as any)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                >
                  <option value="all">همه وضعیت‌ها</option>
                  <option value="new">جدید</option>
                  <option value="in_review">در حال بررسی</option>
                  <option value="contacted">پاسخ داده شده</option>
                  <option value="closed">بسته شده</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                    <th className="py-3 px-4">کد پیگیری</th>
                    <th className="py-3 px-4">نام متقاضی</th>
                    <th className="py-3 px-4">مرکز / سازمان</th>
                    <th className="py-3 px-4">تماس</th>
                    <th className="py-3 px-4">وضعیت</th>
                    <th className="py-3 px-4">تاریخ</th>
                    <th className="py-3 px-4 text-center">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInquiries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                        هیچ استعلامی با این مشخصات یافت نگردید.
                      </td>
                    </tr>
                  ) : (
                    filteredInquiries.map((inq) => (
                      <tr key={inq.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-slate-800">{inq.trackingCode}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">{inq.fullName}</td>
                        <td className="py-3 px-4 text-slate-600">{inq.organization || '-'}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">{inq.phone}</td>
                        <td className="py-3 px-4">
                          <select
                            value={inq.status}
                            onChange={(e) => updateInquiryStatus(inq.id, e.target.value as any)}
                            className={`px-2 py-1 rounded-md text-[11px] font-bold border ${
                              inq.status === 'new'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : inq.status === 'in_review'
                                ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                : inq.status === 'contacted'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            <option value="new">جدید</option>
                            <option value="in_review">در حال بررسی</option>
                            <option value="contacted">پاسخ داده شده</option>
                            <option value="closed">بسته شده</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                          {new Date(inq.date).toLocaleDateString('fa-IR')}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => setViewingInquiry(inq)}
                              className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-[var(--color-primary,#3F51B5)] rounded text-xs font-bold"
                            >
                              مشاهده متن
                            </button>
                            <button
                              onClick={() => deleteInquiry(inq.id)}
                              className="p-1 text-slate-400 hover:text-rose-600"
                              title="حذف"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* View Inquiry Modal */}
            {viewingInquiry && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
                <div className="bg-white rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-xl border border-slate-200">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h4 className="text-base font-bold text-slate-900">
                      جزئیات استعلام #{viewingInquiry.trackingCode}
                    </h4>
                    <button onClick={() => setViewingInquiry(null)} className="text-slate-400 hover:text-slate-600">
                      ✕
                    </button>
                  </div>
                  <div className="space-y-2 text-xs text-slate-700">
                    <p><strong>متقاضی:</strong> {viewingInquiry.fullName}</p>
                    <p><strong>سازمان/کلینیک:</strong> {viewingInquiry.organization || '-'}</p>
                    <p><strong>تلفن تماس:</strong> <span className="font-mono">{viewingInquiry.phone}</span></p>
                    <p><strong>ایمیل:</strong> <span className="font-mono">{viewingInquiry.email || '-'}</span></p>
                    <div className="pt-2">
                      <strong className="block mb-1">متن پیام یا درخواست:</strong>
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 leading-relaxed">
                        {viewingInquiry.message}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setViewingInquiry(null)}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700"
                  >
                    بستن پنجره
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Security & Penetration Testing */}
        {activeTab === 'security' && <AdminSecurityTab />}

        {/* Tab 5: Analytics and Stats */}
        {activeTab === 'stats' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-2">
                <span className="text-xs font-semibold text-slate-500">تنوع کاتالوگ بالینی</span>
                <span className="text-3xl font-extrabold text-slate-900 block">{products.length} کالا</span>
                <p className="text-xs text-slate-400">ثبت شده در ۳ دپارتمان اصلی</p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-2">
                <span className="text-xs font-semibold text-slate-500">استعلام‌های دریافتی</span>
                <span className="text-3xl font-extrabold text-indigo-600 block">{inquiries.length} پیام</span>
                <p className="text-xs text-slate-400">پاسخگویی با کد پیگیری اختصاصی</p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-2">
                <span className="text-xs font-semibold text-slate-500">انطباق استانداردهای بالینی</span>
                <span className="text-3xl font-extrabold text-emerald-600 block">ISO 13485</span>
                <p className="text-xs text-slate-400">تجهیزات پزشکی و کنترل کیفی</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[var(--color-primary,#3F51B5)]" />
                <span>تفکیک تجهیزات در شاخه‌های اصلی کاتالوگ</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-[var(--color-primary,#3F51B5)]" />
                      <span>خانواده آتل‌ها</span>
                    </span>
                    <span className="text-xl font-bold font-mono text-[var(--color-primary,#3F51B5)]">
                      {products.filter((p) => !p.mainCategory || p.mainCategory === 'آتل‌ها').length}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-slate-500">
                    <div>دست: {products.filter((p) => p.category === 'دست').length}</div>
                    <div>پا: {products.filter((p) => p.category === 'پا').length}</div>
                    <div>انگشت: {products.filter((p) => p.category === 'انگشت').length}</div>
                    <div>گردن: {products.filter((p) => p.category === 'گردن').length}</div>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <HeartHandshake className="w-4 h-4 text-emerald-600" />
                      <span>زخم‌تراپی</span>
                    </span>
                    <span className="text-xl font-bold font-mono text-emerald-600">
                      {products.filter((p) => p.mainCategory === 'زخم‌تراپی').length}
                    </span>
                  </div>
                  <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">
                    سیستم‌های پانسمان پیشرفته بیواکتیو و وکیوم‌تراپی فشار منفی (NPWT)
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-cyan-600" />
                      <span>ربات فیزیوتراپی</span>
                    </span>
                    <span className="text-xl font-bold font-mono text-cyan-600">
                      {products.filter((p) => p.mainCategory === 'ربات فیزیوتراپی').length}
                    </span>
                  </div>
                  <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">
                    اسکلت بیرونی هوشمند و تمرین‌دهنده‌های گام‌برداری و مفاصل رباتیک
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Full Product Add / Edit Modal with Catalog, Video, Specs, and Inventory */}
      <ProductEditModal
        key={editingProduct?.id ?? 'new'}
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProduct(null);
        }}
        product={editingProduct}
        onSave={handleSaveProduct}
        allProductsCount={products.length}
      />
    </div>
  );
};
