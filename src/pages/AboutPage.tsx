import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { TIMELINE_DATA } from '../data/products';
import {
  ShieldCheck, Award, Microscope, Sparkles, ChevronLeft, Target, Eye, HeartHandshake,
} from 'lucide-react';

interface AboutPageProps {
  onExploreProducts: () => void;
  onOpenContact: () => void;
}

/** Animated counter: counts the numeric part of e.g. "۵۰+", "98%" or "1,200" when scrolled into view. */
const StatCounter: React.FC<{ value: string; label: string }> = ({ value, label }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const normalized = value.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
    const match = normalized.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!match || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }
    const [, prefix, numRaw, suffix] = match;
    const target = parseFloat(numRaw.replace(/,/g, ''));
    const decimals = numRaw.includes('.') ? numRaw.split('.')[1].length : 0;
    const faDigits = /[۰-۹]/.test(value);
    const format = (n: number) => {
      const s = n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
      return prefix + (faDigits ? s.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]) : s) + suffix;
    };
    let raf = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - start) / 1400, 1);
        setDisplay(format(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) raf = requestAnimationFrame(tick);
        else setDisplay(value);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => { observer.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);

  return (
    <div ref={ref} className="text-center px-2">
      <span className="block font-brand font-extrabold text-3xl sm:text-4xl text-[var(--color-primary,#2f6f8f)]">{display}</span>
      <span className="text-xs sm:text-sm text-slate-500 font-semibold">{label}</span>
    </div>
  );
};

const VALUE_ICONS = [
  <ShieldCheck className="w-6 h-6" key="shield" />,
  <HeartHandshake className="w-6 h-6" key="heart" />,
  <Microscope className="w-6 h-6" key="micro" />,
  <Sparkles className="w-6 h-6" key="spark" />,
];

export const AboutPage: React.FC<AboutPageProps> = ({ onExploreProducts, onOpenContact }) => {
  const { brandConfig } = useApp();
  const [selectedYearIndex, setSelectedYearIndex] = useState(2);

  const brandName = brandConfig?.companyName || 'Relife Med';
  const about = brandConfig?.about;
  const heading = about?.heading || brandConfig?.storyHeading || `درباره ${brandName}`;
  const intro = about?.intro || brandConfig?.storyText || '';
  const image = about?.image || brandConfig?.storyImage;
  const values = about?.values?.length ? about.values : [
    { title: 'دقت علمی و تحقیقات بالینی', text: 'طرح‌ها پیش از ورود به خط تولید، آزمون‌های بیومکانیک و ارزیابی بالینی را با همکاری متخصصان می‌گذرانند.' },
    { title: 'طراحی انسان‌محور', text: 'محصول با بیمار و درمانگر ساخته می‌شود، نه فقط برای آن‌ها؛ راحتی و ایمنی در اولویت است.' },
    { title: 'پاسخگویی و تضمین کیفیت', text: 'پشتیبانی، آموزش و خدمات پس از فروش اختصاصی برای مراکز درمانی همکار.' },
  ];
  const stats = about?.stats ?? [];
  const certificates = brandConfig?.certificates ?? [];
  const partners = brandConfig?.partners ?? [];

  return (
    <div className="min-h-screen bg-[var(--color-bg,#f7fafb)]" dir="rtl">
      {/* Identity hero */}
      <section className="rl-container pt-12 lg:pt-16 pb-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6" data-reveal>
            <span className="rl-eyebrow">درباره {brandName}</span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.3]">{heading}</h1>
            {intro && <p className="text-base sm:text-lg rl-lead text-justify">{intro}</p>}
            <div className="pt-1 flex flex-wrap gap-3">
              <button onClick={onExploreProducts}
                className="rl-btn-primary px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer">
                مشاهده محصولات<ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={onOpenContact}
                className="px-6 py-3 bg-white hover:bg-[var(--color-surface-muted,#eff5f8)] rounded-xl text-sm font-bold border border-[var(--color-border,#d9e6ec)] transition-colors cursor-pointer">
                ارتباط با تیم ما
              </button>
            </div>
          </div>
          {image && (
            <div className="lg:col-span-6" data-reveal style={{ '--reveal-delay': '120ms' } as React.CSSProperties}>
              <div className="relative rounded-3xl overflow-hidden border border-[var(--color-border,#d9e6ec)] shadow-[var(--shadow-lift)] group">
                <img src={image} alt={heading} loading="eager" fetchPriority="high" decoding="async" referrerPolicy="no-referrer"
                  className="w-full h-80 sm:h-96 object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#12252f]/80 via-transparent to-transparent flex items-end p-6">
                  <div className="text-white space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 bg-[var(--color-primary,#2f6f8f)] rounded-lg font-bold">
                      <Microscope className="w-3.5 h-3.5" />آزمایشگاه بیومکانیک {brandName}
                    </span>
                    <p className="text-xs text-[#c7dce6]">مرکز تحقیقات پلیمرهای زیست‌سازگار و تجهیزات هوشمند توانبخشی</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Stats counters (only when editable stats exist) */}
      {stats.length > 0 && (
        <section className="rl-container py-10">
          <div data-reveal className="rl-card px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.slice(0, 4).map((s, i) => <StatCounter key={i} value={s.value} label={s.label} />)}
          </div>
        </section>
      )}

      {/* Mission / vision */}
      {(about?.mission || about?.vision) && (
        <section className="rl-container py-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {about?.mission && (
              <article data-reveal className="rl-card rl-card-hover p-7 space-y-3">
                <span className="w-12 h-12 rounded-2xl bg-[var(--color-primary,#2f6f8f)]/10 text-[var(--color-primary,#2f6f8f)] flex items-center justify-center">
                  <Target className="w-6 h-6" /></span>
                <h2 className="text-lg font-extrabold">مأموریت ما</h2>
                <p className="rl-lead text-sm sm:text-base">{about.mission}</p>
              </article>
            )}
            {about?.vision && (
              <article data-reveal style={{ '--reveal-delay': '100ms' } as React.CSSProperties}
                className="rl-card rl-card-hover p-7 space-y-3">
                <span className="w-12 h-12 rounded-2xl bg-[var(--color-accent,#2e9e7b)]/12 text-[var(--color-accent,#2e9e7b)] flex items-center justify-center">
                  <Eye className="w-6 h-6" /></span>
                <h2 className="text-lg font-extrabold">چشم‌انداز ما</h2>
                <p className="rl-lead text-sm sm:text-base">{about.vision}</p>
              </article>
            )}
          </div>
        </section>
      )}

      {/* Story timeline */}
      <section className="rl-container rl-section space-y-10">
        <div className="text-center space-y-2" data-reveal>
          <span className="rl-eyebrow justify-center">مسیر ما</span>
          <h2 className="rl-title">داستان {brandName}</h2>
          <p className="rl-lead text-sm">از یک هسته تحقیقاتی تا تولید تجهیزات پزشکی برای مراکز درمانی.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TIMELINE_DATA.map((item, index) => {
            const isSelected = selectedYearIndex === index;
            return (
              <button key={index} onClick={() => setSelectedYearIndex(index)} data-reveal
                style={{ '--reveal-delay': `${index * 90}ms` } as React.CSSProperties}
                aria-pressed={isSelected}
                className={`relative rounded-3xl p-6 text-center transition-all duration-300 cursor-pointer flex flex-col border ${
                  isSelected
                    ? 'bg-white border-[var(--color-cyan,#3a7ca5)] shadow-[var(--shadow-lift)] ring-2 ring-[var(--color-cyan,#3a7ca5)]/25 -translate-y-1'
                    : 'rl-card rl-card-hover'}`}>
                <span className={`self-center px-6 py-2 rounded-xl text-base font-extrabold mb-5 ${
                  isSelected ? 'bg-[var(--color-primary,#2f6f8f)] text-white' : 'bg-[var(--color-surface-muted,#eff5f8)] text-[var(--color-primary-hover,#245a75)]'}`}>
                  {item.yearFa}
                </span>
                <h3 className="text-lg font-extrabold mb-2">{item.title}</h3>
                <p className="text-sm rl-lead flex-1">{item.description}</p>
                <span className="mt-5 pt-4 border-t border-[var(--color-border,#d9e6ec)] text-[11px] font-brand font-bold text-slate-400">
                  {item.yearEn} • {item.titleEn}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Values */}
      <section className="bg-[var(--color-surface-muted,#eff5f8)]/60 border-y border-[var(--color-border,#d9e6ec)]">
        <div className="rl-container rl-section space-y-9">
          <div className="text-center space-y-2 max-w-2xl mx-auto" data-reveal>
            <span className="rl-eyebrow justify-center">ارزش‌ها</span>
            <h2 className="rl-title">ارزش‌های بنیادین در {brandName}</h2>
            <p className="rl-lead text-sm">تعهد ما به سلامت پایدار بیماران و استانداردهای جهانی مهندسی پزشکی</p>
          </div>
          <div className={`grid grid-cols-1 sm:grid-cols-2 ${values.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-6`}>
            {values.map((value, i) => (
              <article key={i} data-reveal style={{ '--reveal-delay': `${(i % 4) * 80}ms` } as React.CSSProperties}
                className="rl-card rl-card-hover p-6 space-y-3">
                <span className="w-12 h-12 rounded-2xl bg-[var(--color-primary,#2f6f8f)]/10 text-[var(--color-primary,#2f6f8f)] flex items-center justify-center">
                  {VALUE_ICONS[i % VALUE_ICONS.length]}</span>
                <h3 className="font-extrabold">{value.title}</h3>
                <p className="text-sm rl-lead">{value.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Certificates strip + partners */}
      {(certificates.length > 0 || partners.length > 0) && (
        <section className="rl-container rl-section space-y-8">
          <div className="text-center space-y-2" data-reveal>
            <span className="rl-eyebrow justify-center">اعتماد و استاندارد</span>
            <h2 className="rl-title">گواهی‌ها و همکاران</h2>
          </div>
          {certificates.length > 0 && (
            <div className="flex flex-wrap justify-center gap-4">
              {certificates.map((cert, i) => (
                <article key={cert.id} data-reveal style={{ '--reveal-delay': `${(i % 4) * 70}ms` } as React.CSSProperties}
                  className="rl-card rl-card-hover px-5 py-4 flex items-center gap-3 max-w-xs">
                  {cert.image
                    ? <img src={cert.image} alt={cert.title} loading="lazy" decoding="async" referrerPolicy="no-referrer"
                        className="h-12 w-12 object-contain rounded-lg bg-white border border-[var(--color-border,#d9e6ec)] p-1 shrink-0" />
                    : <Award className="w-8 h-8 text-[var(--color-accent,#2e9e7b)] shrink-0" />}
                  <span>
                    <span className="block font-extrabold text-sm">{cert.title}</span>
                    {(cert.issuer || cert.year) && (
                      <span className="text-xs text-slate-500">{[cert.issuer, cert.year].filter(Boolean).join(' • ')}</span>)}
                  </span>
                </article>
              ))}
            </div>
          )}
          {partners.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-5 pt-2" data-reveal>
              {partners.map((partner) => partner.logo
                ? <img key={partner.id} src={partner.logo} alt={partner.name} title={partner.name}
                    loading="lazy" decoding="async" referrerPolicy="no-referrer"
                    className="rl-partner-logo h-10 sm:h-12 w-auto max-w-[10rem] object-contain" />
                : <span key={partner.id} className="font-brand font-bold text-slate-500">{partner.name}</span>)}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
