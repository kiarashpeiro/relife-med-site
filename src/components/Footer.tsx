import React, { useEffect, useState } from 'react';
import { ShieldCheck, Award, FileText, LifeBuoy, X, Shield, Lock, Unlock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PrivacyPolicyContent } from './PrivacyNotice';
import { PageTab } from '../types';

interface FooterProps {
  onNavigateTab?: (tab: PageTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateTab }) => {
  const [activeModal, setActiveModal] = useState<string | null>(null);

  useEffect(() => {
    const open = () => setActiveModal('privacy');
    window.addEventListener('relife:open-privacy', open);
    return () => window.removeEventListener('relife:open-privacy', open);
  }, []);
  
  let brandName = 'Relife Med';
  let isAdminAuthenticated = false;
  let phone = '+98 21 8877 6655';
  try {
    const app = useApp();
    brandName = app.brandConfig?.companyName || 'Relife Med';
    isAdminAuthenticated = app.isAdminAuthenticated;
    phone = app.brandConfig?.phone || phone;
  } catch {}

  return (
    <>
      <footer className="bg-slate-50 text-slate-700 border-t border-slate-200 py-12" dir="rtl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            {/* Left in RTL: Legal and Technical Links (matching screenshot) */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 sm:gap-8 text-sm font-semibold text-slate-600">
              <button
                onClick={() => setActiveModal('support')}
                className="hover:text-[var(--color-primary)] transition-colors focus:outline-none cursor-pointer"
              >
                Technical Support
              </button>
              <button
                onClick={() => setActiveModal('iso')}
                className="hover:text-[#3F51B5] transition-colors focus:outline-none cursor-pointer"
              >
                ISO Certification
              </button>
              <button
                onClick={() => setActiveModal('terms')}
                className="hover:text-[#3F51B5] transition-colors focus:outline-none cursor-pointer"
              >
                Terms of Service
              </button>
              <button
                onClick={() => setActiveModal('privacy')}
                className="hover:text-[#3F51B5] transition-colors focus:outline-none cursor-pointer"
              >
                Privacy Policy
              </button>
            </div>

            {/* Right in RTL: Big Brand Heading & Copyright (matching screenshot) */}
            <div className="text-center md:text-left flex flex-col items-center md:items-end" dir="ltr">
              <h2 className="font-brand font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-1">
                {brandName}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 font-medium font-brand">
                {brandName}. Clinical 2024 © .Innovation for Better Recovery
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Info Popups for Footer Links */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1C1C]/60 backdrop-blur-xs animate-fade-in" dir="rtl">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FDFCF8] rounded-2xl p-6 shadow-2xl border border-[#DCD6CD] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8E3DA] pb-3">
              <h3 className="font-bold text-lg text-[#1C1C1C] flex items-center gap-2 font-fa">
                {activeModal === 'iso' && <Award className="w-5 h-5 text-[#C19A6B]" />}
                {activeModal === 'support' && <LifeBuoy className="w-5 h-5 text-[#C19A6B]" />}
                {activeModal === 'terms' && <FileText className="w-5 h-5 text-[#C19A6B]" />}
                {activeModal === 'privacy' && <ShieldCheck className="w-5 h-5 text-emerald-700" />}
                <span>
                  {activeModal === 'iso' && 'گواهینامه‌های استاندارد ISO 13485'}
                  {activeModal === 'support' && 'پشتیبانی فنی و خدمات پس از فروش'}
                  {activeModal === 'terms' && 'قوانین و شرایط استفاده بالینی'}
                  {activeModal === 'privacy' && 'سیاست حریم خصوصی'}
                </span>
              </h3>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1.5 text-[#7A756D] hover:text-[#1C1C1C] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-sm text-[#4A4641] leading-relaxed space-y-2">
              {activeModal === 'iso' && (
                <>
                  <p>تمامی تجهیزات ارتوپدی و توانبخشی شرکت Relife Med دارای استانداردهای بین‌المللی زیر می‌باشند:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs text-[#2B2927] bg-[#F4EFEA] p-3 rounded-lg font-mono border border-[#E5E0D8]">
                    <li>ISO 13485:2016 (Medical Devices Quality Management)</li>
                    <li>ISO 10993 (Biological Evaluation of Medical Devices)</li>
                    <li>CE Class IIa Medical Device Certification</li>
                    <li>تاییدیه رسمی وزارت بهداشت و سازمان غذا و دارو</li>
                  </ul>
                </>
              )}

              {activeModal === 'support' && (
                <>
                  <p>تیم مهندسی پزشکی Relife Med در تمام روزهای هفته آماده ارائه پشتیبانی، کالیبراسیون و آموزش بالینی به مراکز درمانی است.</p>
                  <p className="font-semibold text-[#1C1C1C]">تلفن پشتیبانی: <a href={`tel:${phone}`} dir="ltr" className="font-mono text-[#C19A6B]">{phone}</a></p>
                </>
              )}

              {activeModal === 'terms' && (
                <p>تجهیزات و پروتکل‌های ارائه شده در این پلتفرم تحت لیسانس و مقررات ایمنی بالینی تجهیزات پزشکی عرضه می‌گردند و استفاده از آنها مطابق دستورالعمل فیزیوتراپیست یا پزشک معالج توصیه می‌شود.</p>
              )}

              {activeModal === 'privacy' && (
                <PrivacyPolicyContent phone={phone} />
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 bg-[#1C1C1C] hover:bg-[#383430] text-[#FDFCF8] rounded-lg text-xs font-bold cursor-pointer transition-colors"
              >
                متوجه شدم
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
