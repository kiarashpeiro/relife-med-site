import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TIMELINE_DATA } from '../data/products';
import { ShieldCheck, Award, Microscope, Users, Sparkles, CheckCircle2, ChevronLeft } from 'lucide-react';

interface AboutPageProps {
  onExploreProducts: () => void;
  onOpenContact: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onExploreProducts,
  onOpenContact,
}) => {
  const { brandConfig } = useApp();
  const [selectedYearIndex, setSelectedYearIndex] = useState(2); // 1405 default active

  const brandName = brandConfig?.companyName || 'Relife Med';
  const storyHeading = brandConfig?.storyHeading || 'همگرایی مهندسی بیومکاترونیک و علوم بالینی';
  const storyText = brandConfig?.storyText || 'ما در Relife Med با ترکیب دقت علمی و فناوری‌های پیشرفته، راهکارهای نوین پزشکی را برای تسریع روند بهبودی ارائه می‌دهیم. هدف ما ارتقای کیفیت زندگی بیماران در سراسر جهان است.';
  const storyImage = brandConfig?.storyImage || 'https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?auto=format&fit=crop&w=1000&q=80';

  return (
    <div className="min-h-screen bg-[#FDFCF8] py-12 px-4 sm:px-6 lg:px-8 space-y-20" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-20">
        {/* Top Hero Section (matching Image 12.png) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Laboratory High-Tech Image in RTL Layout (matching Image 12.png) */}
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="relative rounded-2xl overflow-hidden border border-[#E5E0D8] shadow-md bg-[#181816] group">
              <img
                src={storyImage}
                alt={`${brandName} Clinical Laboratory Research`}
                className="w-full h-80 sm:h-96 object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#181816]/80 via-transparent to-transparent flex items-end p-6">
                <div className="text-[#FDFCF8] space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 bg-[var(--color-primary,#3F51B5)] backdrop-blur-xs rounded text-white font-bold">
                    <Microscope className="w-3.5 h-3.5" />
                    آزمایشگاه بیومکانیک پیشرفته {brandName}
                  </span>
                  <p className="text-xs text-[#D4CEBF]">مرکز تحقیقات پلیمرهای زیست‌سازگار و تجهیزات هوشمند توانبخشی</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Text Content (matching Image 12.png) */}
          <div className="lg:col-span-6 order-1 lg:order-2 space-y-6 text-right">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1C1C1C] leading-tight tracking-tight">
              {storyHeading}
            </h1>
            <p className="text-base sm:text-lg text-[#5A5752] leading-relaxed text-justify">
              {storyText}
            </p>

            <div className="pt-2 flex flex-wrap gap-4">
              <button
                onClick={onExploreProducts}
                style={{ backgroundColor: brandConfig?.colors?.primary || '#3F51B5' }}
                className="px-6 py-3 hover:opacity-90 active:scale-98 text-[#FDFCF8] rounded-xl text-sm font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
              >
                <span>مشاهده محصولات نوین</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={onOpenContact}
                className="px-6 py-3 bg-[#FAF9F5] hover:bg-[#F3EFE8] text-[#1C1C1C] rounded-xl text-sm font-bold border border-[#DCD6CD] transition-colors cursor-pointer"
              >
                ارتباط با تیم تحقیق و توسعه
              </button>
            </div>
          </div>
        </div>

        {/* Our Story / Timeline Section (matching Image 12.png) */}
        <div className="space-y-10 pt-8 border-t border-[#E8E3DA]">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1C1C]">
              داستان ما
            </h2>
            <p className="text-sm text-[#5A5752]">
              مسیر تکامل ما از یک موسسه تحقیقاتی تا رهبری در تولید تجهیزات پزشکی.
            </p>
          </div>

          {/* 3 Milestone Year Cards Grid (matching Image 12.png) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TIMELINE_DATA.map((item, index) => {
              const isSelected = selectedYearIndex === index;
              return (
                <div
                  key={index}
                  onClick={() => setSelectedYearIndex(index)}
                  className={`relative rounded-2xl p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between border ${
                    isSelected
                      ? 'bg-[#FDFCF8] border-[#C19A6B] shadow-md ring-2 ring-[#C19A6B]/20'
                      : 'bg-[#FAF9F5] border-[#E5E0D8] hover:bg-[#FDFCF8] hover:border-[#D6CEBF] shadow-xs'
                  }`}
                >
                  {/* Top Year Pill Badge (matching Image 12.png) */}
                  <div className="flex justify-center mb-6">
                    <span
                      className={`px-6 py-2 rounded-xl text-base font-bold tracking-wider transition-colors ${
                        isSelected
                          ? 'bg-[#1C1C1C] text-[#FDFCF8] shadow-xs'
                          : 'bg-[#F2ECE1] text-[#8C6239] border border-[#E5DDD0]'
                      }`}
                    >
                      {item.yearFa}
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="text-center space-y-3">
                    <h3 className="text-lg font-bold text-[#1C1C1C]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5A5752] leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Bottom subtle indicator */}
                  <div className="mt-6 pt-4 border-t border-[#E8E3DA] text-center">
                    <span className="text-[11px] font-mono text-[#8A857D] font-bold">
                      {item.yearEn} • {item.titleEn}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Core Values & Scientific Pillars */}
        <div className="bg-[#FAF9F5] rounded-3xl p-8 sm:p-10 border border-[#E5E0D8] shadow-xs space-y-8">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#1C1C1C]">
              ارزش‌های بنیادین در Relife Med
            </h3>
            <p className="text-xs sm:text-sm text-[#5A5752]">
              تعهد ما به سلامت پایدار بیماران و استانداردهای جهانی مهندسی پزشکی
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 bg-[#FDFCF8] rounded-2xl border border-[#E5E0D8] space-y-3">
              <div className="w-12 h-12 bg-[#F2ECE1] text-[#8C6239] rounded-xl flex items-center justify-center">
                <Microscope className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-[#1C1C1C] text-base">دقت علمی و تحقیقات بالینی</h4>
              <p className="text-xs text-[#5A5752] leading-relaxed">
                تمامی طرح‌ها پیش از ورود به خط تولید صنعتی، مراحل تست بیومکانیک و کارآزمایی‌های بالینی را با همکاری دانشگاه‌های علوم پزشکی سپری می‌کنند.
              </p>
            </div>

            <div className="p-6 bg-[#FDFCF8] rounded-2xl border border-[#E5E0D8] space-y-3">
              <div className="w-12 h-12 bg-[#F2ECE1] text-[#8C6239] rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-[#1C1C1C] text-base">مواد پیشرفته و پلیمرهای زیست‌سازگار</h4>
              <p className="text-xs text-[#5A5752] leading-relaxed">
                استفاده از کامپوزیت‌های فیبر کربن فوق سبک و الاستومرهای فاقد سمیت برای جلوگیری از هرگونه عارضه پوستی یا خستگی عضله.
              </p>
            </div>

            <div className="p-6 bg-[#FDFCF8] rounded-2xl border border-[#E5E0D8] space-y-3">
              <div className="w-12 h-12 bg-[#F2ECE1] text-[#8C6239] rounded-xl flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-[#1C1C1C] text-base">پاسخگویی و تضمین کیفیت</h4>
              <p className="text-xs text-[#5A5752] leading-relaxed">
                ارائه گارانتی بی‌قیدوشرط ۲۴ ماهه برای کلیه مفاصل تیتانیومی و سامانه‌های هوشمند پایش به همراه خدمات پس از فروش اختصاصی.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
