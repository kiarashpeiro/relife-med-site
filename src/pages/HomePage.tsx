import React from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { Logo } from '../components/Logo';
import { Sparkles, Shield, Cpu, Activity, ArrowLeft, CheckCircle2, ChevronLeft, Zap, Award, Layers } from 'lucide-react';

interface HomePageProps {
  onNavigateTab: (tab: 'products' | 'about' | 'contact') => void;
  onOpenPdf: (product: Product) => void;
  onOpenVideo: (product: Product) => void;
  onOpenSpec: (product: Product) => void;
  onOpenEnquire: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigateTab,
  onOpenPdf,
  onOpenVideo,
  onOpenSpec,
  onOpenEnquire,
}) => {
  const { products, brandConfig } = useApp();
  const featuredProducts = products.slice(0, 3);

  const heroBadge = brandConfig?.heroBadge || 'نسل نوین تجهیزات ارتوپدی و توانبخشی هوشمند';
  const heroTitle = brandConfig?.heroTitle || 'نوآوری بالینی برای بازیابی بهتر';
  const heroSubtitle = brandConfig?.heroSubtitle || 'تلفیق پیشرفته‌ترین پلیمرهای زیست‌سازگار با حسگرهای هوشمند پایش حرکت؛ بازگرداندن استقلال حرکتی به بیماران با تکیه بر استانداردهای جهانی پزشکی.';
  const heroImage = brandConfig?.heroImage || 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=1200&q=80';
  const brandName = brandConfig?.companyName || 'Relife Med';

  return (
    <div className="min-h-screen bg-[#FDFCF8] space-y-20 pb-16" dir="rtl">
      {/* Hero Section with Robotic Lab Visual */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#181816] via-[#201F1D] to-[#2B2723] text-white pt-12 pb-24 px-4 sm:px-6 lg:px-8">
        {/* Background glow effects in primary/cyan palette */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[var(--color-primary,#3F51B5)]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[var(--color-cyan,#0BCCEC)]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Right text in RTL */}
          <div className="lg:col-span-6 space-y-6 text-right z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--color-cyan,#0BCCEC)]/15 border border-[var(--color-cyan,#0BCCEC)]/30 text-[var(--color-cyan,#0BCCEC)] text-xs font-semibold backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{heroBadge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.2] text-[#FDFCF8]">
              {heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-[#D4CEBF] leading-relaxed max-w-xl">
              {heroSubtitle}
            </p>

            <div className="pt-3 flex flex-wrap gap-4">
              <button
                onClick={() => onNavigateTab('products')}
                style={{ backgroundColor: brandConfig?.colors?.primary || '#3F51B5' }}
                className="px-7 py-3.5 hover:opacity-90 active:scale-98 text-white rounded-xl font-bold text-sm transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <span>کاتالوگ کامل محصولات</span>
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                onClick={onOpenEnquire}
                className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl font-bold text-sm backdrop-blur-md transition-all cursor-pointer"
              >
                درخواست مشاوره و استعلام
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="pt-6 grid grid-cols-3 gap-4 border-t border-[#FAF8F5]/15 text-center">
              <div>
                <span className="block font-brand font-bold text-2xl sm:text-3xl text-[var(--color-cyan,#0BCCEC)]">50+</span>
                <span className="text-xs text-[#B5AEA1]">مرکز درمانی همکار</span>
              </div>
              <div>
                <span className="block font-brand font-bold text-2xl sm:text-3xl text-[var(--color-cyan,#0BCCEC)]">98%</span>
                <span className="text-xs text-[#B5AEA1]">بهبود الگوی حرکتی</span>
              </div>
              <div>
                <span className="block font-brand font-bold text-2xl sm:text-3xl text-[var(--color-cyan,#0BCCEC)]">ISO</span>
                <span className="text-xs text-[#B5AEA1]">استاندارد 13485</span>
              </div>
            </div>
          </div>

          {/* Left Visual: Med Lab Banner in RTL */}
          <div className="lg:col-span-6 z-10">
            <div className="relative rounded-2xl overflow-hidden border border-[var(--color-cyan,#0BCCEC)]/30 shadow-2xl bg-[#181816] group">
              <div className="relative aspect-video sm:aspect-4/3 w-full overflow-hidden bg-[#181816]">
                <img
                  src={heroImage}
                  alt={`${brandName} Cleanroom Robotic Splint Manufacturing`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#181816] via-[#181816]/40 to-transparent" />

                {/* HUD overlay */}
                <div className="absolute bottom-4 right-4 left-4 p-4 rounded-xl bg-[#181816]/85 backdrop-blur-md border border-[var(--color-cyan,#0BCCEC)]/30 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-cyan,#0BCCEC)] animate-ping" />
                    <span className="font-bold text-[#FDFCF8]">طراحی مهندسی بیو-آداپتیو و کالیبراسیون رباتیک</span>
                  </div>
                  <span className="font-mono text-[var(--color-cyan,#0BCCEC)] text-[11px] font-bold">PRECISION: 99.8%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="text-right space-y-1">
            <span className="text-xs font-bold text-[var(--color-primary,#3F51B5)] tracking-wider uppercase">دستاوردهای کلینیکی</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1C1C]">
              محصولات برگزیده ارتوپدی و توانبخشی
            </h2>
          </div>

          <button
            onClick={() => onNavigateTab('products')}
            className="text-sm font-bold text-[#1C1C1C] hover:text-[var(--color-primary,#3F51B5)] flex items-center gap-1 self-start sm:self-auto cursor-pointer transition-colors"
          >
            <span>مشاهده تمامی محصولات</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenPdf={onOpenPdf}
              onOpenVideo={onOpenVideo}
              onOpenSpec={onOpenSpec}
            />
          ))}
        </div>
      </section>

      {/* Scientific Pillars Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FAF9F5] rounded-3xl p-8 sm:p-12 border border-[#E5E0D8] shadow-xs space-y-10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-bold text-[var(--color-primary,#3F51B5)] uppercase tracking-wider">ستون‌های علمی و مهندسی</span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1C1C1C]">
              فناوری‌های به کار رفته در محصولات {brandName}
            </h3>
            <p className="text-sm text-[#5A5752] leading-relaxed">
              تحقیق و توسعه مستمر بر پایه جدیدترین مقالات بیومکانیک و مهندسی پزشکی
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#FDFCF8] border border-[#E5E0D8] space-y-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-[var(--color-primary,#3F51B5)] flex items-center justify-center">
                <Layers className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-[#1C1C1C]">کامپوزیت کربن پیش‌شکل‌یافته (Prepreg)</h4>
              <p className="text-xs text-[#5A5752] leading-relaxed">
                ذخیره انرژی جنبشی در فاز گام‌برداری و بازگشت داینامیک آن، کاهش مصرف انرژی عضلات تا ۳۰ درصد در مقایسه با ارتزهای سنتی.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FDFCF8] border border-[#E5E0D8] space-y-3">
              <div className="w-12 h-12 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
                <Cpu className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-[#1C1C1C]">حسگرهای هوشمند بیومتریک</h4>
              <p className="text-xs text-[#5A5752] leading-relaxed">
                سنجش زاویه مفاصل و فشار وارده به تاندون‌ها با دقت ۰.۱ درجه و امکان ارسال مستقیم گزارش‌های حرکتی به پزشک معالج.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FDFCF8] border border-[#E5E0D8] space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Shield className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-[#1C1C1C]">پلیمرهای آنتی‌میکروبیال تنفسی</h4>
              <p className="text-xs text-[#5A5752] leading-relaxed">
                پوشش‌های نانو حاوی یون نقره با قابلیت تهویه ۳۶۰ درجه برای استفاده طولانی مدت بدون ایجاد حساسیت یا بوی نامطبوع.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
