import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { HomeSection, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import {
  Sparkles, ShieldCheck, Cpu, Activity, ChevronLeft, ChevronDown, Award,
  Layers, HeartHandshake, Quote, Phone, MapPin, Clock, ArrowLeft,
} from 'lucide-react';

interface HomePageProps {
  onNavigateTab: (tab: 'products' | 'about' | 'contact') => void;
  onOpenPdf: (product: Product) => void;
  onOpenVideo: (product: Product) => void;
  onOpenSpec: (product: Product) => void;
  onOpenEnquire: () => void;
}

const DEFAULT_SECTIONS: HomeSection[] = [
  { id: 'hero', type: 'hero', enabled: true },
  { id: 'featured', type: 'featured', enabled: true, title: 'محصولات منتخب' },
  { id: 'categories', type: 'categories', enabled: true, title: 'دسته‌بندی محصولات' },
  { id: 'story', type: 'story', enabled: true },
  { id: 'certificates', type: 'certificates', enabled: true, title: 'گواهی‌ها و استانداردها' },
  { id: 'testimonials', type: 'testimonials', enabled: true, title: 'نظر همکاران بالینی' },
  { id: 'faq', type: 'faq', enabled: true, title: 'پرسش‌های متداول' },
  { id: 'cta', type: 'cta', enabled: true, title: 'برای استعلام و مشاوره با ما در تماس باشید' },
];

const bySortOrder = (a: Product, b: Product) =>
  (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER);

const SectionHead: React.FC<{ eyebrow: string; title?: string; subtitle?: string; action?: React.ReactNode }> =
  ({ eyebrow, title, subtitle, action }) => (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4" data-reveal>
      <div className="space-y-2">
        <span className="rl-eyebrow">{eyebrow}</span>
        {title && <h2 className="rl-title">{title}</h2>}
        {subtitle && <p className="rl-lead max-w-2xl text-sm sm:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  );

export const HomePage: React.FC<HomePageProps> = ({
  onNavigateTab, onOpenPdf, onOpenVideo, onOpenSpec, onOpenEnquire,
}) => {
  const { products, brandConfig } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const brandName = brandConfig?.companyName || 'Relife Med';
  const sections = (brandConfig?.homeSections?.length ? brandConfig.homeSections : DEFAULT_SECTIONS)
    .filter((s) => s.enabled !== false);
  const certificates = brandConfig?.certificates ?? [];
  const partners = brandConfig?.partners ?? [];
  const testimonials = brandConfig?.testimonials ?? [];
  const faqs = brandConfig?.faqs ?? [];
  const stats = brandConfig?.about?.stats ?? [];

  // Featured first, then explicit sortOrder; stable for equal keys.
  const featuredProducts = useMemo(() => {
    const sorted = products
      .map((p, i) => ({ p, i }))
      .sort((a, b) => Number(Boolean(b.p.featured)) - Number(Boolean(a.p.featured)) || bySortOrder(a.p, b.p) || a.i - b.i)
      .map(({ p }) => p);
    const featured = sorted.filter((p) => p.featured);
    return featured.length ? featured.slice(0, 6) : sorted.slice(0, 3);
  }, [products]);

  const categories = [
    { name: 'آتل‌ها', en: 'Splints & Orthoses', icon: <Activity className="w-6 h-6" />, desc: 'ارتزهای ارگونومیک دست، پا، انگشت و گردن با مواد زیست‌سازگار' },
    { name: 'زخم‌تراپی', en: 'Wound Therapy', icon: <HeartHandshake className="w-6 h-6" />, desc: 'وکیوم‌تراپی، پانسمان‌های پیشرفته و راهکارهای ترمیم بافت' },
    { name: 'ربات فیزیوتراپی', en: 'Rehab Robotics', icon: <Cpu className="w-6 h-6" />, desc: 'ربات‌های توانبخشی و سامانه‌های پایش حرکت برای بازآموزی عصبی' },
  ];

  const renderSection = (section: HomeSection) => {
    switch (section.type) {
      case 'hero': {
        const heroBadge = brandConfig?.heroBadge || 'نسل نوین تجهیزات ارتوپدی و توانبخشی هوشمند';
        const heroTitle = section.title || brandConfig?.heroTitle || brandConfig?.heroHeadline || 'نوآوری بالینی برای بازیابی بهتر';
        const heroSubtitle = section.subtitle || section.body || brandConfig?.heroSubtitle || brandConfig?.heroSubheadline || '';
        const heroImage = section.image || brandConfig?.heroImage;
        return (
          <section key={section.id} className="relative overflow-hidden text-white"
            style={{ background: 'linear-gradient(160deg, #12252f 0%, var(--color-dark,#1e2a32) 45%, var(--color-primary-hover,#245a75) 130%)' }}>
            <div className="absolute -top-24 right-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none bg-[var(--color-cyan,#3a7ca5)]/20" />
            <div className="absolute -bottom-32 left-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none bg-[var(--color-accent,#2e9e7b)]/15" />
            <div className="rl-container relative grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center py-14 lg:py-20">
              <div className="lg:col-span-6 space-y-6" data-reveal>
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-[var(--color-cyan-light,#8fc3dc)] text-xs font-bold backdrop-blur-md">
                  <Sparkles className="w-3.5 h-3.5" />{heroBadge}
                </span>
                <h1 className="text-3xl sm:text-5xl font-extrabold leading-[1.25]">{heroTitle}</h1>
                {heroSubtitle && <p className="text-base sm:text-lg text-[#c7dce6] leading-loose max-w-xl">{heroSubtitle}</p>}
                <div className="pt-2 flex flex-wrap gap-3">
                  <button onClick={() => onNavigateTab('products')}
                    className="rl-btn-primary px-7 py-3.5 rounded-xl font-bold text-sm flex items-center gap-2 cursor-pointer">
                    کاتالوگ کامل محصولات<ChevronLeft className="w-4 h-4" />
                  </button>
                  <button onClick={onOpenEnquire}
                    className="px-6 py-3.5 bg-white/10 hover:bg-white/20 border border-white/25 rounded-xl font-bold text-sm backdrop-blur-md transition-colors cursor-pointer">
                    درخواست مشاوره و استعلام
                  </button>
                </div>
                {stats.length > 0 ? (
                  <div className="pt-6 grid grid-cols-3 gap-4 border-t border-white/15 text-center">
                    {stats.slice(0, 3).map((s, i) => (
                      <div key={i}>
                        <span className="block font-brand font-bold text-2xl sm:text-3xl text-[var(--color-cyan-light,#8fc3dc)]">{s.value}</span>
                        <span className="text-xs text-[#9fb8c4]">{s.label}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <ul className="pt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#c7dce6] border-t border-white/15">
                    <li className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-[var(--color-accent,#2e9e7b)]" />طراحی بر پایه شواهد بالینی</li>
                    <li className="flex items-center gap-1.5"><Award className="w-4 h-4 text-[var(--color-accent,#2e9e7b)]" />استانداردهای تجهیزات پزشکی</li>
                    <li className="flex items-center gap-1.5"><Activity className="w-4 h-4 text-[var(--color-accent,#2e9e7b)]" />پشتیبانی و آموزش مراکز درمانی</li>
                  </ul>
                )}
              </div>
              {heroImage && (
                <div className="lg:col-span-6" data-reveal style={{ '--reveal-delay': '120ms' } as React.CSSProperties}>
                  <div className="relative rounded-3xl overflow-hidden border border-white/20 shadow-2xl group">
                    <div className="relative aspect-video sm:aspect-[4/3] w-full overflow-hidden">
                      <img src={heroImage} alt={brandName} loading="eager" fetchPriority="high" decoding="async"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#12252f]/85 via-transparent to-transparent" />
                      <div className="absolute bottom-4 right-4 left-4 px-4 py-3 rounded-2xl bg-[#12252f]/80 backdrop-blur-md border border-white/15 flex items-center gap-2.5 text-xs font-bold">
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-accent,#2e9e7b)] animate-pulse shrink-0" />
                        طراحی مهندسی بیو-آداپتیو و کالیبراسیون رباتیک
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        );
      }

      case 'featured':
        if (!featuredProducts.length) return null;
        return (
          <section key={section.id} className="rl-container rl-section space-y-9">
            <SectionHead eyebrow="دستاوردهای بالینی" title={section.title || 'محصولات منتخب'}
              subtitle={section.subtitle || section.body}
              action={
                <button onClick={() => onNavigateTab('products')}
                  className="text-sm font-bold text-[var(--color-primary,#2f6f8f)] hover:text-[var(--color-primary-hover,#245a75)] flex items-center gap-1 self-start sm:self-auto cursor-pointer">
                  مشاهده تمامی محصولات<ChevronLeft className="w-4 h-4" />
                </button>} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {featuredProducts.map((product, i) => (
                <div key={product.id} data-reveal style={{ '--reveal-delay': `${(i % 3) * 90}ms` } as React.CSSProperties}>
                  <ProductCard product={product} onOpenPdf={onOpenPdf} onOpenVideo={onOpenVideo} onOpenSpec={onOpenSpec} />
                </div>
              ))}
            </div>
          </section>
        );

      case 'categories':
        return (
          <section key={section.id} className="bg-[var(--color-surface-muted,#eff5f8)]/60 border-y border-[var(--color-border,#d9e6ec)]">
            <div className="rl-container rl-section space-y-9">
              <SectionHead eyebrow="خانواده‌های محصول" title={section.title || 'دسته‌بندی محصولات'}
                subtitle={section.subtitle || section.body || 'سه شاخه تخصصی، یک هدف: بازگشت ایمن‌تر بیمار به زندگی روزمره.'} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {categories.map((cat, i) => (
                  <button key={cat.name} onClick={() => onNavigateTab('products')} data-reveal
                    style={{ '--reveal-delay': `${i * 90}ms` } as React.CSSProperties}
                    className="rl-card rl-card-hover p-7 text-right space-y-3 cursor-pointer group">
                    <span className="w-12 h-12 rounded-2xl bg-[var(--color-primary,#2f6f8f)]/10 text-[var(--color-primary,#2f6f8f)] flex items-center justify-center">{cat.icon}</span>
                    <span className="block text-lg font-extrabold">{cat.name}
                      <span className="block text-[11px] font-brand font-semibold text-slate-400 mt-0.5">{cat.en}</span>
                    </span>
                    <span className="block text-sm rl-lead">{cat.desc}</span>
                    <span className="flex items-center gap-1 text-sm font-bold text-[var(--color-primary,#2f6f8f)]">
                      مشاهده محصولات<ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        );

      case 'story': {
        const heading = section.title || brandConfig?.about?.heading || brandConfig?.storyHeading;
        const text = section.body || section.subtitle || brandConfig?.about?.intro || brandConfig?.storyText;
        const image = section.image || brandConfig?.about?.image || brandConfig?.storyImage;
        if (!heading && !text) return null;
        return (
          <section key={section.id} className="rl-container rl-section">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-5" data-reveal>
                <span className="rl-eyebrow">داستان {brandName}</span>
                {heading && <h2 className="rl-title">{heading}</h2>}
                {text && <p className="rl-lead text-base">{text}</p>}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  {[
                    { icon: <Layers className="w-5 h-5" />, t: 'مواد پیشرفته', d: 'کامپوزیت‌ها و پلیمرهای زیست‌سازگار سبک و تنفسی' },
                    { icon: <Cpu className="w-5 h-5" />, t: 'حسگر هوشمند', d: 'پایش زاویه و فشار برای گزارش دقیق به درمانگر' },
                    { icon: <ShieldCheck className="w-5 h-5" />, t: 'ایمنی بالینی', d: 'آزمون و مستندسازی پیش از ورود به مرکز درمانی' },
                  ].map((f) => (
                    <div key={f.t} className="rl-card p-4 space-y-2">
                      <span className="text-[var(--color-primary,#2f6f8f)]">{f.icon}</span>
                      <h3 className="text-sm font-extrabold">{f.t}</h3>
                      <p className="text-xs rl-lead">{f.d}</p>
                    </div>
                  ))}
                </div>
                <button onClick={() => onNavigateTab('about')}
                  className="text-sm font-bold text-[var(--color-primary,#2f6f8f)] flex items-center gap-1 cursor-pointer">
                  بیشتر درباره ما بدانید<ChevronLeft className="w-4 h-4" />
                </button>
              </div>
              {image && (
                <div className="lg:col-span-6" data-reveal style={{ '--reveal-delay': '120ms' } as React.CSSProperties}>
                  <img src={image} alt={heading || brandName} loading="lazy" decoding="async" referrerPolicy="no-referrer"
                    className="w-full h-80 sm:h-[26rem] object-cover rounded-3xl border border-[var(--color-border,#d9e6ec)] shadow-[var(--shadow-card)]" />
                </div>
              )}
            </div>
          </section>
        );
      }

      case 'certificates':
        if (!certificates.length && !partners.length) return null;
        return (
          <section key={section.id} className="bg-[var(--color-surface-muted,#eff5f8)]/60 border-y border-[var(--color-border,#d9e6ec)]">
            <div className="rl-container rl-section space-y-9">
              <SectionHead eyebrow="اعتماد و استاندارد" title={section.title || 'گواهی‌ها و استانداردها'}
                subtitle={section.subtitle || section.body} />
              {certificates.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {certificates.map((cert, i) => (
                    <article key={cert.id} data-reveal style={{ '--reveal-delay': `${(i % 4) * 80}ms` } as React.CSSProperties}
                      className="rl-card rl-card-hover p-5 space-y-3">
                      {cert.image
                        ? <img src={cert.image} alt={cert.title} loading="lazy" decoding="async" referrerPolicy="no-referrer"
                            className="w-full h-32 object-contain rounded-xl bg-white border border-[var(--color-border,#d9e6ec)] p-2" />
                        : <span className="w-11 h-11 rounded-xl bg-[var(--color-accent,#2e9e7b)]/12 text-[var(--color-accent,#2e9e7b)] flex items-center justify-center"><Award className="w-6 h-6" /></span>}
                      <h3 className="font-extrabold text-sm">{cert.title}</h3>
                      {(cert.issuer || cert.year) && (
                        <p className="text-xs text-slate-500">{[cert.issuer, cert.year].filter(Boolean).join(' • ')}</p>)}
                      {cert.description && <p className="text-xs rl-lead">{cert.description}</p>}
                    </article>
                  ))}
                </div>
              )}
              {partners.length > 0 && (
                <div className="space-y-4" data-reveal>
                  <p className="text-center text-xs font-extrabold tracking-wide text-slate-500">همکاران و مراکز همراه</p>
                  <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
                    {partners.map((partner) => partner.logo
                      ? <img key={partner.id} src={partner.logo} alt={partner.name} title={partner.name}
                          loading="lazy" decoding="async" referrerPolicy="no-referrer"
                          className="rl-partner-logo h-10 sm:h-12 w-auto max-w-[10rem] object-contain" />
                      : <span key={partner.id} className="font-brand font-bold text-slate-500">{partner.name}</span>)}
                  </div>
                </div>
              )}
            </div>
          </section>
        );

      case 'testimonials':
        if (!testimonials.length) return null;
        return (
          <section key={section.id} className="rl-container rl-section space-y-9">
            <SectionHead eyebrow="صدای درمانگران" title={section.title || 'نظر همکاران بالینی'}
              subtitle={section.subtitle || section.body} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t, i) => (
                <figure key={t.id} data-reveal style={{ '--reveal-delay': `${(i % 3) * 90}ms` } as React.CSSProperties}
                  className="rl-card rl-card-hover p-6 space-y-4 flex flex-col">
                  <Quote className="w-7 h-7 text-[var(--color-cyan,#3a7ca5)]" />
                  <blockquote className="text-sm rl-lead flex-1">{t.text}</blockquote>
                  <figcaption className="pt-3 border-t border-[var(--color-border,#d9e6ec)]">
                    <span className="block font-extrabold text-sm">{t.name}</span>
                    {t.role && <span className="text-xs text-slate-500">{t.role}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        );

      case 'faq':
        if (!faqs.length) return null;
        return (
          <section key={section.id} className="rl-container rl-section">
            <div className="max-w-3xl mx-auto space-y-8">
              <div className="text-center space-y-2" data-reveal>
                <span className="rl-eyebrow justify-center">پاسخ شفاف</span>
                <h2 className="rl-title">{section.title || 'پرسش‌های متداول'}</h2>
                {(section.subtitle || section.body) && <p className="rl-lead text-sm">{section.subtitle || section.body}</p>}
              </div>
              <div className="space-y-3">
                {faqs.map((faq, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={i} className="rl-card overflow-hidden" data-reveal
                      style={{ '--reveal-delay': `${Math.min(i, 5) * 60}ms` } as React.CSSProperties}>
                      <button onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open}
                        aria-controls={`home-faq-${i}`}
                        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-right font-extrabold text-sm sm:text-base cursor-pointer hover:text-[var(--color-primary,#2f6f8f)] transition-colors">
                        {faq.question}
                        <ChevronDown className={`w-5 h-5 shrink-0 text-[var(--color-primary,#2f6f8f)] transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                      </button>
                      <div id={`home-faq-${i}`} role="region" className="rl-faq-panel" data-open={open}>
                        <div><p className="px-5 pb-5 text-sm rl-lead">{faq.answer}</p></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case 'cta': {
        const phone = brandConfig?.phone;
        return (
          <section key={section.id} className="rl-container pb-16 sm:pb-20">
            <div data-reveal className="relative overflow-hidden rounded-3xl text-white px-6 py-10 sm:p-12"
              style={{ background: 'linear-gradient(135deg, var(--color-primary,#2f6f8f), var(--color-primary-hover,#245a75) 60%, var(--color-dark,#1e2a32))' }}>
              <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />
              <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-3">
                  <h2 className="text-2xl sm:text-3xl font-extrabold">
                    {section.title || 'برای استعلام و مشاوره با ما در تماس باشید'}</h2>
                  <p className="text-[#c7dce6] leading-loose text-sm sm:text-base">
                    {section.subtitle || section.body || 'تیم ما برای انتخاب محصول، استعلام قیمت همکار و آموزش بالینی کنار شماست.'}</p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button onClick={onOpenEnquire}
                      className="px-6 py-3 bg-white text-[var(--color-primary-hover,#245a75)] rounded-xl font-extrabold text-sm hover:bg-[#e3eef3] transition-colors cursor-pointer">
                      ثبت درخواست استعلام
                    </button>
                    <button onClick={() => onNavigateTab('contact')}
                      className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/30 rounded-xl font-bold text-sm transition-colors cursor-pointer">
                      صفحه ارتباط با ما
                    </button>
                  </div>
                </div>
                <ul className="lg:col-span-5 space-y-3 text-sm">
                  {phone && (
                    <li><a href={`tel:${phone.replace(/[\s()-]/g, '')}`}
                      className="flex items-center gap-3 bg-white/10 border border-white/15 rounded-2xl px-4 py-3 hover:bg-white/15 transition-colors">
                      <Phone className="w-5 h-5 text-[var(--color-cyan-light,#8fc3dc)] shrink-0" />
                      <span><span className="block text-xs text-[#9fb8c4]">تلفن تماس</span>
                      <span dir="ltr" className="font-bold font-brand">{phone}</span></span></a></li>)}
                  {brandConfig?.address && (
                    <li className="flex items-start gap-3 bg-white/10 border border-white/15 rounded-2xl px-4 py-3">
                      <MapPin className="w-5 h-5 text-[var(--color-cyan-light,#8fc3dc)] shrink-0 mt-0.5" />
                      <span><span className="block text-xs text-[#9fb8c4]">نشانی</span>{brandConfig.address}</span></li>)}
                  {brandConfig?.workingHours && (
                    <li className="flex items-start gap-3 bg-white/10 border border-white/15 rounded-2xl px-4 py-3">
                      <Clock className="w-5 h-5 text-[var(--color-cyan-light,#8fc3dc)] shrink-0 mt-0.5" />
                      <span><span className="block text-xs text-[#9fb8c4]">ساعات کاری</span>{brandConfig.workingHours}</span></li>)}
                </ul>
              </div>
            </div>
          </section>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg,#f7fafb)]" dir="rtl">
      {sections.map(renderSection)}
    </div>
  );
};
