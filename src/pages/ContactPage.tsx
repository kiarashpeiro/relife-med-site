import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { InteractiveMap } from '../components/InteractiveMap';
import { Mail, Phone, MapPin, Send, CheckCircle2, Building, User, FileText, Clock } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { brandConfig, addInquiry } = useApp();
  const [formData, setFormData] = useState({
    fullName: '',
    organization: '',
    phone: '',
    email: '',
    subject: 'مشاوره تجهیزات پزشکی',
    message: '',
  });

  const [trackingCode, setTrackingCode] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    let code: string;
    try {
      code = await addInquiry({
        fullName: formData.fullName,
        organization: formData.organization,
        phone: formData.phone,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
        type: 'contact',
      });
    } catch {
      setIsSubmitting(false);
      alert('ارسال پیام ناموفق بود. لطفاً اطلاعات را بررسی کرده و دوباره تلاش کنید.');
      return;
    }

    setTrackingCode(code);
    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#FDFCF8] py-12 px-4 sm:px-6 lg:px-8" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header Section (matching Image 10.png) */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1C1C1C] tracking-tight">
            ارتباط با ما
          </h1>
          <p className="text-sm sm:text-base text-[#5A5752] leading-relaxed">
            برای درخواست اطلاعات بیشتر، مشاوره فنی یا ثبت سفارش، با تیم متخصص {brandConfig.companyName} در ارتباط باشید. ما آماده ارائه راهکارهای نوآورانه بالینی به شما هستیم.
          </p>
        </div>

        {/* Dotted Divider Line (matching Image 10.png) */}
        <div className="border-b border-dashed border-[#DCD6CD] max-w-4xl mx-auto" />

        {/* Main Content: 2 Columns (matching Image 10.png) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column in RTL: Contact Info Card + Map Card (lg:col-span-5) */}
          <div className="lg:col-span-5 space-y-6 order-2 lg:order-1">
            {/* Contact Details Card (matching Image 10.png) */}
            <div className="bg-[#FAF9F5] rounded-2xl border border-[#E5E0D8] shadow-xs p-6 sm:p-7 space-y-6">
              <div className="flex items-center gap-2.5 text-[#1C1C1C] border-b border-[#E8E3DA] pb-4">
                <MapPin className="w-5 h-5 text-[#8C6239] shrink-0" />
                <h3 className="text-lg font-bold">اطلاعات تماس</h3>
              </div>

              <div className="space-y-5">
                {/* Office Address */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F2ECE1] text-[#8C6239] flex items-center justify-center shrink-0 mt-0.5">
                    <Building className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-[#8A857D] font-semibold block">دفتر مرکزی</span>
                    <p className="text-sm font-medium text-[#1C1C1C] leading-relaxed">
                      {brandConfig.address}
                    </p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F2ECE1] text-[#8C6239] flex items-center justify-center shrink-0 mt-0.5">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-[#8A857D] font-semibold block">تلفن تماس (ساعات کاری)</span>
                    <a
                      href={`tel:${brandConfig.phone}`}
                      dir="ltr"
                      className="text-sm font-bold font-mono text-[#1C1C1C] hover:text-[#C19A6B] block text-right transition-colors"
                    >
                      {brandConfig.phone}
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F2ECE1] text-[#8C6239] flex items-center justify-center shrink-0 mt-0.5">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-[#8A857D] font-semibold block">ایمیل پشتیبانی</span>
                    <a
                      href={`mailto:${brandConfig.email}`}
                      dir="ltr"
                      className="text-sm font-bold font-mono text-[#1C1C1C] hover:text-[#C19A6B] block text-right transition-colors"
                    >
                      {brandConfig.email}
                    </a>
                  </div>
                </div>

                {/* Working Hours */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F2ECE1] text-[#8C6239] flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-[#8A857D] font-semibold block">ساعات پاسخگویی</span>
                    <p className="text-sm font-medium text-[#1C1C1C]">
                      {brandConfig.workingHours}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Tehran Map Card (matching Image 10.png) */}
            <div className="bg-[#FAF9F5] rounded-2xl border border-[#E5E0D8] shadow-xs p-4">
              <InteractiveMap />
            </div>
          </div>

          {/* Right Column in RTL: Request Form Card (lg:col-span-7) */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="bg-[#FAF9F5] rounded-2xl border border-[#E5E0D8] shadow-xs p-6 sm:p-8 space-y-6">
              {/* Form Title (matching Image 10.png) */}
              <div className="flex items-center justify-between border-b border-[#E8E3DA] pb-4">
                <div className="flex items-center gap-2.5 text-[#1C1C1C]">
                  <Mail className="w-5 h-5 text-[#8C6239] shrink-0" />
                  <h3 className="text-lg font-bold">فرم درخواست</h3>
                </div>
                <span className="text-xs text-[#8A857D] font-semibold">پاسخگویی در کمتر از ۲ ساعت</span>
              </div>

              {isSubmitted ? (
                <div className="py-12 text-center space-y-4 animate-fade-in">
                  <div className="w-16 h-16 bg-[#F2ECE1] text-[#8C6239] rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h4 className="text-xl font-bold text-[#1C1C1C]">پیام شما با موفقیت ارسال شد</h4>
                  <p className="text-sm text-[#5A5752] max-w-md mx-auto leading-relaxed">
                    کارشناس ارتوپدی فنی {brandConfig.companyName} به زودی جهت هماهنگی جلسه حضوری یا ارسال نمونه با شما تماس خواهد گرفت.
                  </p>
                  <p className="text-xs text-[#8C6239] font-mono font-bold">کد پیگیری: {trackingCode}</p>
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setFormData({
                        fullName: '',
                        organization: '',
                        phone: '',
                        email: '',
                        subject: 'مشاوره تجهیزات پزشکی',
                        message: '',
                      });
                    }}
                    className="mt-4 px-6 py-2.5 bg-[#1C1C1C] hover:bg-[#383430] text-[#FDFCF8] rounded-xl text-sm font-semibold transition-all shadow-xs cursor-pointer"
                  >
                    ارسال پیام جدید
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Row 1: Full Name & Organization (matching Image 10.png) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-[#4A4641] mb-2">
                        نام و نام خانوادگی <span className="text-[var(--color-primary,#3F51B5)]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        placeholder="نام کامل خود را وارد کنید"
                        className="w-full px-4 py-3 bg-[#FDFCF8] border border-[#DCD6CD] rounded-xl text-sm text-[#1C1C1C] placeholder:text-[#8A857D] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary,#3F51B5)] focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#4A4641] mb-2">
                        سازمان / مرکز درمانی
                      </label>
                      <input
                        type="text"
                        value={formData.organization}
                        onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                        placeholder="نام سازمان"
                        className="w-full px-4 py-3 bg-[#FDFCF8] border border-[#DCD6CD] rounded-xl text-sm text-[#1C1C1C] placeholder:text-[#8A857D] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary,#3F51B5)] focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  {/* Row 2: Work Email & Phone Number (matching Image 10.png) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-[#4A4641] mb-2">
                        ایمیل سازمانی
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="example@hospital.com"
                        dir="ltr"
                        className="w-full px-4 py-3 bg-[#FDFCF8] border border-[#DCD6CD] rounded-xl text-sm text-right text-[#1C1C1C] placeholder:text-[#8A857D] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary,#3F51B5)] focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#4A4641] mb-2">
                        شماره تماس <span className="text-[var(--color-primary,#3F51B5)]">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="۰۹۱۲..."
                        dir="ltr"
                        className="w-full px-4 py-3 bg-[#FDFCF8] border border-[#DCD6CD] rounded-xl text-sm text-right text-[#1C1C1C] placeholder:text-[#8A857D] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary,#3F51B5)] focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  {/* Row 3: Subject */}
                  <div>
                    <label className="block text-xs font-semibold text-[#4A4641] mb-2">
                      موضوع درخواست
                    </label>
                    <input
                      type="text"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="مشاوره تجهیزات پزشکی"
                      className="w-full px-4 py-3 bg-[#FDFCF8] border border-[#DCD6CD] rounded-xl text-sm text-[#1C1C1C] placeholder:text-[#8A857D] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary,#3F51B5)] focus:border-transparent transition-all"
                    />
                  </div>

                  {/* Row 4: Message */}
                  <div>
                    <label className="block text-xs font-semibold text-[#4A4641] mb-2">
                      پیام شما <span className="text-[var(--color-primary,#3F51B5)]">*</span>
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="جزئیات درخواست خود را بنویسید..."
                      className="w-full px-4 py-3 bg-[#FDFCF8] border border-[#DCD6CD] rounded-xl text-sm text-[#1C1C1C] placeholder:text-[#8A857D] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary,#3F51B5)] focus:border-transparent transition-all resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-8 py-3 bg-[var(--color-primary,#3F51B5)] hover:bg-[#303F9F] text-white rounded-xl text-sm font-bold transition-all shadow-md flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="w-4 h-4 text-white" />
                      <span>{isSubmitting ? 'در حال ارسال...' : 'ارسال درخواست'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
