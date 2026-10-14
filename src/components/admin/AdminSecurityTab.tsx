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

  // Password change state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Filter logs
  const [logFilter, setLogFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [expandedTestIdx, setExpandedTestIdx] = useState<number | null>(null);

  const handleStartPentest = async () => {
    setIsScanning(true);
    try {
      await runPentestScan();
      showToast('بررسی‌های امنیتی پایان یافت.');
    } finally {
      setIsScanning(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: 'error', text: 'رمز عبور جدید با تکرار آن یکسان نیست.' });
      return;
    }
    if (newPassword.length < 10) {
      setPasswordFeedback({ type: 'error', text: 'کلمه عبور جدید باید حداقل ۱۰ کاراکتر باشد.' });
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
    hashAlgorithm: 'scrypt (server)',
    failedAttemptsCount: failedAttempts,
    isRateLimited: isRateLimited,
    rateLimitRemainingSeconds: rateLimitCountdown,
    testsPassed: 0,
    totalTests: 0,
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
              بررسی‌های امنیتی خودکار
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              چند بررسی خودکار روی سرور و مرورگر. این بررسی‌ها جایگزین تست نفوذ مستقل نیستند.
            </p>
          </div>
        </div>

        <button
          onClick={handleStartPentest}
          disabled={isScanning}
          className="w-full md:w-auto px-6 py-3 bg-[var(--color-primary,#3F51B5)] hover:bg-[#303F9F] active:scale-98 text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
          <span>{isScanning ? 'در حال بررسی...' : 'اجرای بررسی‌های امنیتی'}</span>
        </button>
      </div>

      {/* Security Overview Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Score Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">بررسی‌های پاس‌شده</span>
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
            <span className="text-xs font-semibold text-slate-500 block">ذخیرهٔ رمز مدیر (سرور)</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-sm font-bold text-slate-800 font-mono">scrypt + salt</span>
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
                  فعال (قفل پس از ۵ تلاش ناموفق)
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
            <span className="text-xs font-semibold text-slate-500 block">نتایج بررسی‌ها</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-extrabold text-slate-900">
                {currentSummary.testsPassed} از {currentSummary.totalTests}
              </span>
              <span className="text-xs text-slate-500 font-medium">بررسی پاس شد</span>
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
                <span>جزئیات بررسی‌ها</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                بررسی‌های «سرور» روی دادهٔ واقعی بک‌اند اجرا می‌شوند؛ بررسی‌های «محلی» فقط کد همین مرورگر را می‌سنجند.
              </p>
            </div>
            <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg">
              {currentSummary.testsPassed} از {currentSummary.totalTests}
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
                        <span
                          className={`inline-block mr-2 px-2 py-0.5 text-[11px] rounded-md font-bold ${
                            t.scope === 'server' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {t.scope === 'server' ? 'سرور' : 'محلی (فقط این مرورگر)'}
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
                        <strong className="text-emerald-950">توضیح:</strong> {t.remediationFa}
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
              <p className="text-xs text-slate-500">رمز جدید روی سرور با scrypt و سالت تصادفی هش می‌شود</p>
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
                placeholder="حداقل ۱۰ کاراکتر، ترکیب حروف و عدد"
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
              <span>{isChangingPassword ? 'در حال ثبت...' : 'تغییر کلمه عبور'}</span>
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
                <h3 className="text-base font-bold text-slate-900">گزارش رخدادهای امنیتی (سرور)</h3>
                <p className="text-xs text-slate-500">رخدادها را خود سرور ثبت می‌کند و از مرورگر قابل ویرایش یا حذف نیستند.</p>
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
                بحرانی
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
                            : log.severity === 'high' || log.severity === 'medium'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {log.type.toUpperCase()}
                      </span>
                      <span className="font-bold text-slate-800">{log.details}</span>
                    </div>
                    {log.ip && <p className="text-[11px] text-slate-500 font-mono mr-1">IP: {log.ip}</p>}
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono shrink-0">
                    {new Date(log.timestamp).toLocaleString('fa-IR')}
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
