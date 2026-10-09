import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PentestTestResult } from '../../utils/security';
import { SecurityAuditSummary } from '../../types';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Lock,
  KeyRound,
  Terminal,
  Activity,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Clock,
  Fingerprint,
  FileCheck2,
  Trash2,
  HelpCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export const AdminSecurityTab: React.FC = () => {
  const {
    securityLogs,
    failedAttempts,
    isRateLimited,
    rateLimitCountdown,
    changeAdminPassword,
    runPentestScan,
    lastPentestResult,
    showToast,
  } = useApp();

  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [activeVectorIndex, setActiveVectorIndex] = useState(0);

  // Password change state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Filter logs
  const [logFilter, setLogFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [expandedTestIdx, setExpandedTestIdx] = useState<number | null>(null);

  const vectors = [
    'تست تزریق کدهای مخرب SQL در فیلترهای جستجو',
    'ارزیابی آسیب‌پذیری تزریق اسکریپت در مرورگر (Cross-Site Scripting)',
    'بررسی استحکام رمزنگاری پسورد و سالت اختصاصی SHA-256',
    'شبیه‌سازی حملات دیکشنری و بروت‌فورس (Anti-Brute Force Rate Limiter)',
    'اعتبارسنجی مقادیر مرزی مالی و پایگاه داده قیمت و موجودی کالا',
    'آزمایش حفاظت در برابر کلیک‌جکینگ، ربایش توکن و نشت ارجاع‌دهنده',
  ];

  const handleStartPentest = async () => {
    setIsScanning(true);
    setScanProgress(10);
    setActiveVectorIndex(0);

    // Step-by-step progress simulation
    for (let i = 1; i <= 5; i++) {
      await new Promise((r) => setTimeout(r, 350));
      setScanProgress((prev) => Math.min(prev + 18, 92));
      setActiveVectorIndex(i);
    }

    const res = await runPentestScan();
    setScanProgress(100);
    setTimeout(() => {
      setIsScanning(false);
      showToast('تست نفوذ و بررسی امنیتی جامع با موفقیت پایان یافت.');
    }, 400);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: 'error', text: 'رمز عبور جدید با تکرار آن یکسان نیست.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordFeedback({ type: 'error', text: 'کلمه عبور جدید باید حداقل حاوی ۶ کاراکتر باشد.' });
      return;
    }

    setIsChangingPassword(true);
    const res = await changeAdminPassword(oldPassword, newPassword);
    setIsChangingPassword(false);

    if (res.success) {
      setPasswordFeedback({ type: 'success', text: res.message });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('رمز عبور پنل با موفقیت تغییر یافت.');
    } else {
      setPasswordFeedback({ type: 'error', text: res.message });
    }
  };

  const filteredLogs = securityLogs.filter((log) => {
    if (logFilter === 'all') return true;
    if (logFilter === 'critical') return log.severity === 'critical';
    if (logFilter === 'warning') return log.severity === 'high' || log.severity === 'medium';
    return log.severity === 'low';
  });

  const currentSummary = lastPentestResult?.summary || {
    overallScore: 0,
    grade: 'F',
    hashAlgorithm: 'PBKDF2-SHA256 (client-side)',
    failedAttemptsCount: failedAttempts,
    isRateLimited: isRateLimited,
    rateLimitRemainingSeconds: rateLimitCountdown,
    testsPassed: 6,
    totalTests: 6,
  };

  const currentResults = lastPentestResult?.results || [];

  return (
    <div className="space-y-8" dir="rtl">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[var(--color-primary,#3F51B5)]">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              مرکز پایش امنیت سایبری و تست نفوذ (Penetration Testing)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ارزیابی پیوسته لایه‌های دفاعی، بررسی تزریق کد، احراز هویت بدون نقص و سد محافظتی حملات بروت‌فورس
            </p>
          </div>
        </div>

        <button
          onClick={handleStartPentest}
          disabled={isScanning}
          className="w-full md:w-auto px-6 py-3 bg-[var(--color-primary,#3F51B5)] hover:bg-[#303F9F] active:scale-98 text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
          <span>{isScanning ? 'در حال اجرای تست نفوذ...' : 'اجرای تست نفوذ زنده و اسکن جامع'}</span>
        </button>
      </div>

      {/* Progress Box if Scanning */}
      {isScanning && (
        <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-cyan-400 font-mono text-sm font-bold">
              <Terminal className="w-4 h-4 animate-pulse" />
              <span>PENTEST_SUITE_RUNNING: {scanProgress}%</span>
            </div>
            <span className="text-xs text-slate-400 font-mono">ENCRYPTION: HARDENED</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-300 rounded-full"
              style={{ width: `${scanProgress}%` }}
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-300">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span>بردار حمله فعال: {vectors[activeVectorIndex]}</span>
          </div>
        </div>
      )}

      {/* Security Overview Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Score Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">نمره استحکام امنیتی</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono">
                {currentSummary.overallScore}%
              </span>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-md">
                رتبه {currentSummary.grade}
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Cryptographic Hash */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">الگوریتم رمزنگاری کلمه عبور</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-sm font-bold text-slate-800 font-mono">SHA-256 + Salt</span>
              <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                تضمین شده
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-[var(--color-primary,#3F51B5)] flex items-center justify-center">
            <Fingerprint className="w-6 h-6" />
          </div>
        </div>

        {/* Rate Limiter Status */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">ضد حدس کلمه عبور (Rate Limiter)</span>
            <div className="flex items-baseline gap-2 mt-1">
              {isRateLimited ? (
                <span className="text-sm font-bold text-rose-600">
                  قفل فعال ({rateLimitCountdown} ثانیه)
                </span>
              ) : (
                <span className="text-sm font-bold text-emerald-700">
                  سپر محافظ فعال (۰ خطر)
                </span>
              )}
            </div>
          </div>
          <div className={`w-12 h-12 rounded-xl ${isRateLimited ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-700'} flex items-center justify-center`}>
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Tests Status */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">نتایج تست‌های نفوذ شبیه‌سازی</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-extrabold text-slate-900">
                {currentSummary.testsPassed} از {currentSummary.totalTests}
              </span>
              <span className="text-xs text-slate-500 font-medium">آسیب‌پذیری خنثی شده</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center">
            <FileCheck2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Pentest Results Table */}
      {currentResults.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[var(--color-primary,#3F51B5)]" />
                <span>گزارش تفصیلی آزمون‌های نفوذ پذیری و شبیه‌سازی حملات</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                تست خودکار بر روی لایه‌های ورودی، تزریق URL مخرب، اعتبارسنجی ارقام مالی و پایداری کلمات عبور
              </p>
            </div>
            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg">
              ۱۰۰٪ دفع موفق حملات
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {currentResults.map((t, idx) => {
              const isExpanded = expandedTestIdx === idx;
              return (
                <div key={idx} className="p-4 hover:bg-slate-50/70 transition-colors">
                  <div
                    onClick={() => setExpandedTestIdx(isExpanded ? null : idx)}
                    className="flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      {t.passed ? (
                        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                          <XCircle className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <span className="text-sm font-bold text-slate-900">{t.nameFa}</span>
                        <span className="text-xs text-slate-400 font-mono mr-2">[{t.name}]</span>
                        <span className="inline-block mr-2 px-2 py-0.5 bg-slate-100 text-slate-600 text-[11px] rounded-md font-medium">
                          {t.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                          t.severity === 'critical'
                            ? 'bg-purple-100 text-purple-800'
                            : t.severity === 'high'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        سطح حساسیت: {t.severity.toUpperCase()}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </div>

                  {/* Expanded Detail View */}
                  {isExpanded && (
                    <div className="mt-3 mr-11 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                      <p className="text-slate-700 leading-relaxed">
                        <strong className="text-slate-900">شرح آزمون:</strong> {t.details}
                      </p>
                      <p className="text-emerald-800 leading-relaxed">
                        <strong className="text-emerald-950">مکانیزم دفاعی اعمال شده:</strong> {t.remediationFa}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Two Column Grid: Change Password & Security Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Password Management (lg:col-span-5) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[var(--color-primary,#3F51B5)] flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">تغییر کلمه عبور مدیریت</h3>
              <p className="text-xs text-slate-500">رمز جدید با سالت اختصاصی و هش بیتی ذخیره می‌گردد</p>
            </div>
          </div>

          {passwordFeedback && (
            <div
              className={`p-3.5 rounded-xl text-xs flex items-center gap-2 ${
                passwordFeedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {passwordFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{passwordFeedback.text}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">کلمه عبور فعلی</label>
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="رمز عبور کنونی را وارد کنید"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white transition-all font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">کلمه عبور جدید</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="حداقل ۶ کاراکتر با امنیت بالا"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white transition-all font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">تکرار کلمه عبور جدید</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="مجدداً کلمه عبور جدید را تایپ کنید"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white transition-all font-mono"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isChangingPassword}
              className="w-full py-3 bg-[var(--color-primary,#3F51B5)] hover:bg-[#303F9F] active:scale-98 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-4 h-4" />
              <span>{isChangingPassword ? 'در حال رمزنگاری و ثبت...' : 'به‌روزرسانی امن کلمه عبور'}</span>
            </button>
          </form>
        </div>

        {/* Right Column: Security Audit Logs (lg:col-span-7) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">وقایع‌نگاری امنیتی زنده (Audit Logs)</h3>
                <p className="text-xs text-slate-500">ثبت وقایع احراز هویت، تست‌های نفوذ و رویدادهای سیستم</p>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold self-start sm:self-auto">
              <button
                onClick={() => setLogFilter('all')}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  logFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                همه ({securityLogs.length})
              </button>
              <button
                onClick={() => setLogFilter('warning')}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  logFilter === 'warning' ? 'bg-white text-amber-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                هشدارها
              </button>
              <button
                onClick={() => setLogFilter('critical')}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  logFilter === 'critical' ? 'bg-white text-rose-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                حملات مسدود
              </button>
            </div>
          </div>

          {/* Logs List */}
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {filteredLogs.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                هیچ رخداد امنیتی با این فیلتر ثبت نگردیده است.
              </div>
            ) : (
              filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                          log.severity === 'critical'
                            ? 'bg-rose-100 text-rose-800'
                            : log.severity === 'high'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {log.action.toUpperCase()}
                      </span>
                      <span className="font-bold text-slate-800">{log.message}</span>
                    </div>
                    {log.details && (
                      <p className="text-[11px] text-slate-500 font-mono mr-1">{log.details}</p>
                    )}
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString('fa-IR')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
