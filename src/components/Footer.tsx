import React, { useEffect, useState } from 'react';
import { ShieldCheck, Award, FileText, LifeBuoy, X, Phone, Mail, MapPin, Clock } from 'lucide-react';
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
  
  const { brandConfig } = useApp();
  const brandName = brandConfig?.companyName || 'Relife Med';
  const phone = brandConfig?.phone || '+98 21 8877 6655';
  const email = brandConfig?.salesEmail || brandConfig?.email;
  const certificates = brandConfig?.certificates ?? [];
  const navItems: { tab: PageTab; label: string }[] = [
    { tab: 'home', label: 'خانه' },
    { tab: 'products', label: 'محصولات' },
    { tab: 'about', label: 'درباره ما' },
    { tab: 'contact', label: 'ارتباط با ما' },
  ];

  return (
    <>
      <footer className="text-[#c7dce6] mt-auto" dir="rtl"
        style={{ background: 'linear-gradient(180deg, var(--color-dark,#1e2a32), #12252f)' }}>
        <div className="rl-container py-12 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              {brandConfig?.logoUrl && (
                <img src={brandConfig.logoUrl} alt={brandName} loading="lazy" decoding="async"
                  className="h-11 w-11 object-contain rounded-xl bg-white/95 p-1" />
              )}
              <div>
                <h2 className="font-brand font-bold text-2xl text-white tracking-tight">{brandName}</h2>
                {brandConfig?.slogan && <p className="text-xs text-[#9fb8c4]">{brandConfig.slogan}</p>}
              </div>
            </div>
            {certificates.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {certificates.slice(0, 4).map(cert => (
                  <li key={cert.id} className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/10 border border-white/15 rounded-full px-2.5 py-1">
                    <Award className="w-3.5 h-3.5 text-[var(--color-accent,#2e9e7b)]" />{cert.title}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav className="md:col-span-2 space-y-3" aria-label="دسترسی سریع">
            <h3 className="text-white font-extrabold text-sm">دسترسی سریع</h3>
            <ul className="space-y-2 text-sm">
              {navItems.map(item => (
                <li key={item.tab}>
                  <button onClick={() => onNavigateTab?.(item.tab)}
                    className="hover:text-white transition-colors cursor-pointer">{item.label}</button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3 space-y-3 text-sm">
            <h3 className="text-white font-extrabold text-sm">تماس با ما</h3>
            <a href={`tel:${phone.replace(/[\s()-]/g, '')}`} className="flex items-center gap-2 hover:text-white transition-colors">
              <Phone className="w-4 h-4 text-[var(--color-cyan-light,#8fc3dc)] shrink-0" />
              <span dir="ltr" className="font-brand font-semibold">{phone}</span>
            </a>
            {email && (
              <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-white transition-colors">
                <Mail className="w-4 h-4 text-[var(--color-cyan-light,#8fc3dc)] shrink-0" />
                <span dir="ltr" className="font-brand">{email}</span>
              </a>
            )}
            {brandConfig?.address && (
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[var(--color-cyan-light,#8fc3dc)] shrink-0 mt-1" />{brandConfig.address}
              </p>
            )}
            {brandConfig?.workingHours && (
              <p className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-[var(--color-cyan-light,#8fc3dc)] shrink-0 mt-1" />{brandConfig.workingHours}
              </p>
            )}
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-white font-extrabold text-sm">پیوندها</h3>
            <div className="flex flex-col items-start gap-2 text-sm font-semibold" dir="ltr">
              <button onClick={() => setActiveModal('support')} className="hover:text-white transition-colors cursor-pointer">Technical Support</button>
              <button onClick={() => setActiveModal('iso')} className="hover:text-white transition-colors cursor-pointer">ISO Certification</button>
              <button onClick={() => setActiveModal('terms')} className="hover:text-white transition-colors cursor-pointer">Terms of Service</button>
              <button onClick={() => setActiveModal('privacy')} className="hover:text-white transition-colors cursor-pointer">Privacy Policy</button>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="rl-container py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9fb8c4]">
            <span>{brandConfig?.legalName || brandName}</span>
            <span className="font-brand" dir="ltr">{brandName} © {new Date().getFullYear()} — Innovation for Better Recovery</span>
          </div>
        </div>
      </footer>

      {/* Info Popups for Footer Links */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1e2a32]/60 backdrop-blur-xs animate-fade-in" dir="rtl">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#ffffff] rounded-2xl p-6 shadow-2xl border border-[#c9dce5] space-y-4">
            <div className="flex items-center justify-between border-b border-[#d9e6ec] pb-3">
              <h3 className="font-bold text-lg text-[#1e2a32] flex items-center gap-2 font-fa">
                {activeModal === 'iso' && <Award className="w-5 h-5 text-[#2f6f8f]" />}
                {activeModal === 'support' && <LifeBuoy className="w-5 h-5 text-[#2f6f8f]" />}
                {activeModal === 'terms' && <FileText className="w-5 h-5 text-[#2f6f8f]" />}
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
                className="p-1.5 text-[#7d8f99] hover:text-[#1e2a32] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-sm text-[#43545e] leading-relaxed space-y-2">
              {activeModal === 'iso' && (
                <>
                  <p>تمامی تجهیزات ارتوپدی و توانبخشی شرکت Relife Med دارای استانداردهای بین‌المللی زیر می‌باشند:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs text-[#2c3e47] bg-[#eff5f8] p-3 rounded-lg font-mono border border-[#d9e6ec]">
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
                  <p className="font-semibold text-[#1e2a32]">تلفن پشتیبانی: <a href={`tel:${phone}`} dir="ltr" className="font-mono text-[#2f6f8f]">{phone}</a></p>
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
                className="px-4 py-2 bg-[#1e2a32] hover:bg-[#2c3e47] text-[#ffffff] rounded-lg text-xs font-bold cursor-pointer transition-colors"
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
