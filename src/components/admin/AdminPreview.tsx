import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { HomeSection, Product } from '../../types';
import { Monitor, Smartphone, Star, Award, HelpCircle } from 'lucide-react';

// Iframe-less live preview: renders the homepage sections / a product draft
// from current (possibly unsaved) admin state, scaled to fit its panel.
// It is a faithful sketch of order/content, not the real public page.

const DESKTOP_W = 1280;
const MOBILE_W = 390;

export type PreviewProductDraft = Partial<Product> & { title?: string };

interface AdminPreviewProps {
  mode: 'home' | 'product';
  productDraft?: PreviewProductDraft | null;
}

const bySortOrder = (a: Product, b: Product) =>
  (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER);

export const AdminPreview: React.FC<AdminPreviewProps> = ({ mode, productDraft }) => {
  const { brandConfig, products } = useApp();
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [galleryIdx, setGalleryIdx] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [wrapW, setWrapW] = useState(0);
  const [innerH, setInnerH] = useState(0);

  const width = device === 'desktop' ? DESKTOP_W : MOBILE_W;
  const scale = wrapW > 0 ? Math.min(1, wrapW / width) : 0.5;

  useEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner) return;
    const ro = new ResizeObserver(() => {
      setWrapW(wrap.clientWidth);
      setInnerH(inner.offsetHeight);
    });
    ro.observe(wrap);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [device, mode]);

  const primary = brandConfig.colors?.primary || '#2F6F8F';
  const sections: HomeSection[] = (brandConfig.homeSections || []).filter((s) => s.enabled);
  const featured = [...products].sort(bySortOrder).filter((p) => p.featured);
  const featuredShown = (featured.length ? featured : [...products].sort(bySortOrder)).slice(0, 4);
  const categories = ['آتل‌ها', 'زخم‌تراپی', 'ربات فیزیوتراپی'];

  const productCard = (p: Product) => (
    <div key={p.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {p.image && <img src={p.image} alt="" className="w-full h-40 object-cover" />}
      <div className="p-4 space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-900">{p.title}</span>
          {p.featured && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
              <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> منتخب
            </span>
          )}
        </div>
        <p className="text-sm text-slate-500 line-clamp-2">{p.shortDesc}</p>
        <p className="text-sm font-bold" style={{ color: primary }}>
          {p.isPriceOnInquiry ? 'استعلام قیمت' : `${(p.price || 0).toLocaleString('fa-IR')} تومان`}
        </p>
      </div>
    </div>
  );

  const sectionTitle = (s: HomeSection, fallback: string) => (
    <div className="text-center space-y-2 mb-8">
      <h2 className="text-3xl font-extrabold text-slate-900">{s.title || fallback}</h2>
      {s.subtitle && <p className="text-slate-500">{s.subtitle}</p>}
      {s.body && <p className="text-slate-600 leading-relaxed max-w-3xl mx-auto">{s.body}</p>}
      {s.image && <img src={s.image} alt="" className="mx-auto mt-4 rounded-2xl max-h-72 object-cover" />}
    </div>
  );

  const renderSection = (s: HomeSection) => {
    switch (s.type) {
      case 'hero':
        return (
          <section key={s.id} className="px-8 py-16 grid md:grid-cols-2 gap-10 items-center bg-white">
            <div className="space-y-4">
              {(brandConfig.heroBadge || s.subtitle) && (
                <span className="inline-block text-sm font-bold rounded-full px-3 py-1 bg-slate-100" style={{ color: primary }}>
                  {s.subtitle || brandConfig.heroBadge}
                </span>
              )}
              <h1 className="text-4xl font-extrabold leading-snug text-slate-900">
                {s.title || brandConfig.heroTitle || brandConfig.heroHeadline}
              </h1>
              <p className="text-slate-600 leading-relaxed">
                {s.body || brandConfig.heroSubtitle || brandConfig.heroSubheadline}
              </p>
              <button className="px-6 py-3 rounded-xl text-white font-bold" style={{ background: primary }}>
                مشاهده محصولات
              </button>
            </div>
            {(s.image || brandConfig.heroImage) && (
              <img src={s.image || brandConfig.heroImage} alt="" className="rounded-3xl w-full h-80 object-cover" />
            )}
          </section>
        );
      case 'featured':
        return (
          <section key={s.id} className="px-8 py-14">
            {sectionTitle(s, 'محصولات منتخب')}
            <div className={`grid gap-5 ${device === 'desktop' ? 'grid-cols-4' : 'grid-cols-1'}`}>
              {featuredShown.map(productCard)}
            </div>
            {!featured.length && (
              <p className="text-center text-xs text-amber-600 mt-3">
                (پیش‌نمایش: هنوز محصولی «منتخب» نشده؛ اولین محصولات نمایش داده شده‌اند)
              </p>
            )}
          </section>
        );
      case 'categories':
        return (
          <section key={s.id} className="px-8 py-14 bg-white">
            {sectionTitle(s, 'دسته‌بندی محصولات')}
            <div className={`grid gap-5 ${device === 'desktop' ? 'grid-cols-3' : 'grid-cols-1'}`}>
              {categories.map((c) => (
                <div key={c} className="rounded-2xl border border-slate-200 p-6 text-center space-y-1">
                  <p className="text-xl font-extrabold text-slate-900">{c}</p>
                  <p className="text-sm text-slate-500">
                    {products.filter((p) => p.mainCategory === c).length} محصول
                  </p>
                </div>
              ))}
            </div>
          </section>
        );
      case 'story':
        return (
          <section key={s.id} className="px-8 py-14 grid md:grid-cols-2 gap-10 items-center">
            <div className="space-y-3">
              <h2 className="text-3xl font-extrabold text-slate-900">{s.title || brandConfig.storyHeading}</h2>
              {s.subtitle && <p className="text-slate-500">{s.subtitle}</p>}
              <p className="text-slate-600 leading-relaxed">{s.body || brandConfig.storyText}</p>
            </div>
            {(s.image || brandConfig.storyImage) && (
              <img src={s.image || brandConfig.storyImage} alt="" className="rounded-3xl w-full h-72 object-cover" />
            )}
          </section>
        );
      case 'certificates':
        return (
          <section key={s.id} className="px-8 py-14 bg-white">
            {sectionTitle(s, 'گواهی‌ها و استانداردها')}
            {(brandConfig.certificates || []).length ? (
              <div className={`grid gap-5 ${device === 'desktop' ? 'grid-cols-3' : 'grid-cols-1'}`}>
                {(brandConfig.certificates || []).map((c) => (
                  <div key={c.id} className="rounded-2xl border border-slate-200 p-5 text-center space-y-2">
                    {c.image ? (
                      <img src={c.image} alt="" className="mx-auto h-24 object-contain" />
                    ) : (
                      <Award className="w-10 h-10 mx-auto" style={{ color: primary }} />
                    )}
                    <p className="font-bold text-slate-900">{c.title}</p>
                    <p className="text-sm text-slate-500">{[c.issuer, c.year].filter(Boolean).join(' · ')}</p>
                    {c.description && <p className="text-sm text-slate-500">{c.description}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-sm text-slate-400">(هنوز گواهی‌ای ثبت نشده است)</p>
            )}
            {(brandConfig.partners || []).length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-8 mt-10">
                {(brandConfig.partners || []).map((p) =>
                  p.logo ? (
                    <img key={p.id} src={p.logo} alt={p.name} className="h-12 object-contain" />
                  ) : (
                    <span key={p.id} className="font-bold text-slate-500">{p.name}</span>
                  )
                )}
              </div>
            )}
          </section>
        );
      case 'testimonials':
        return (
          <section key={s.id} className="px-8 py-14">
            {sectionTitle(s, 'نظر همکاران بالینی')}
            {(brandConfig.testimonials || []).length ? (
              <div className={`grid gap-5 ${device === 'desktop' ? 'grid-cols-3' : 'grid-cols-1'}`}>
                {(brandConfig.testimonials || []).map((t) => (
                  <figure key={t.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                    <blockquote className="text-slate-700 leading-relaxed">«{t.text}»</blockquote>
                    <figcaption className="text-sm">
                      <span className="font-bold text-slate-900">{t.name}</span>
                      {t.role && <span className="text-slate-500"> — {t.role}</span>}
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <p className="text-center text-sm text-slate-400">(هنوز نظری ثبت نشده است)</p>
            )}
          </section>
        );
      case 'faq':
        return (
          <section key={s.id} className="px-8 py-14 bg-white">
            {sectionTitle(s, 'پرسش‌های متداول')}
            <div className="max-w-3xl mx-auto space-y-3">
              {(brandConfig.faqs || []).length ? (
                (brandConfig.faqs || []).map((f, i) => (
                  <div key={i} className="rounded-2xl border border-slate-200 p-4 space-y-1">
                    <p className="font-bold text-slate-900 flex items-center gap-2">
                      <HelpCircle className="w-4 h-4" style={{ color: primary }} />
                      {f.question}
                    </p>
                    <p className="text-slate-600 leading-relaxed">{f.answer}</p>
                  </div>
                ))
              ) : (
                <p className="text-center text-sm text-slate-400">(هنوز پرسشی ثبت نشده است)</p>
              )}
            </div>
          </section>
        );
      case 'cta':
        return (
          <section key={s.id} className="px-8 py-14 text-center text-white" style={{ background: primary }}>
            <h2 className="text-3xl font-extrabold">{s.title || 'برای استعلام و مشاوره با ما در تماس باشید'}</h2>
            {(s.subtitle || s.body) && <p className="mt-3 opacity-90">{s.body || s.subtitle}</p>}
            <p className="mt-4 font-bold" dir="ltr">{brandConfig.phone}</p>
          </section>
        );
      default:
        return null;
    }
  };

  const renderHome = () => (
    <div dir="rtl" className="bg-[#F7FAFB] text-slate-900">
      <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-slate-200">
        <span className="font-extrabold text-lg">{brandConfig.companyName}</span>
        <nav className="flex gap-5 text-sm text-slate-600">
          <span>خانه</span><span>محصولات</span><span>درباره ما</span><span>تماس</span>
        </nav>
      </header>
      {sections.length ? sections.map(renderSection) : (
        <p className="p-16 text-center text-slate-400">همه بخش‌های صفحه اصلی خاموش‌اند.</p>
      )}
      <footer className="px-8 py-6 bg-slate-900 text-slate-300 text-sm text-center">
        {brandConfig.companyName} — {brandConfig.slogan}
      </footer>
    </div>
  );

  const renderProduct = () => {
    const p = productDraft || {};
    const images = [p.image, ...(p.gallery || [])].filter(Boolean) as string[];
    const current = images[Math.min(galleryIdx, Math.max(0, images.length - 1))];
    return (
      <div dir="rtl" className="bg-[#F7FAFB] text-slate-900 px-8 py-10">
        <p className="text-sm text-slate-500 mb-4">
          محصولات / {p.mainCategory || '—'} / {p.category || '—'}
        </p>
        <div className={`grid gap-10 ${device === 'desktop' ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <div className="space-y-3">
            {current ? (
              <img src={current} alt="" className="w-full h-96 object-cover rounded-3xl border border-slate-200 bg-white" />
            ) : (
              <div className="w-full h-96 rounded-3xl border border-dashed border-slate-300 flex items-center justify-center text-slate-400">
                بدون عکس
              </div>
            )}
            {images.length > 1 && (
              <div className="flex gap-2 flex-wrap">
                {images.map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setGalleryIdx(i)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 ${i === galleryIdx ? 'border-[var(--color-primary,#3F51B5)]' : 'border-slate-200'}`}
                  >
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-3xl font-extrabold">{p.title || 'نام محصول'}</h1>
              {p.featured && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-1">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> محصول منتخب
                </span>
              )}
            </div>
            {p.titleEn && <p className="text-slate-400" dir="ltr" style={{ textAlign: 'right' }}>{p.titleEn}</p>}
            <p className="text-sm text-slate-500">کد محصول: <span className="font-mono">{p.code || '—'}</span></p>
            {p.shortDesc && <p className="text-slate-700 leading-relaxed">{p.shortDesc}</p>}
            {p.fullDesc && <p className="text-slate-600 leading-relaxed">{p.fullDesc}</p>}
            {(p.tags || []).length > 0 && (
              <div className="flex flex-wrap gap-2">
                {(p.tags || []).map((t) => (
                  <span key={t} className="text-xs bg-slate-100 border border-slate-200 rounded-full px-2.5 py-1">{t}</span>
                ))}
              </div>
            )}
            <p className="text-2xl font-extrabold" style={{ color: primary }}>
              {p.isPriceOnInquiry ? 'استعلام قیمت همکار' : `${(p.price || 0).toLocaleString('fa-IR')} تومان`}
            </p>
            <p className="text-sm text-slate-500">
              وضعیت موجودی: {p.stockStatus === 'out_of_stock' ? 'ناموجود' : p.stockStatus === 'low_stock' ? 'رو به اتمام' : p.stockStatus === 'pre_order' ? 'پیش‌سفارش' : 'موجود'}
            </p>
            {(p.specTable || []).filter((r) => r.label || r.value).length > 0 && (
              <table className="w-full text-sm border border-slate-200 rounded-2xl overflow-hidden bg-white">
                <tbody>
                  {(p.specTable || []).filter((r) => r.label || r.value).map((r, i) => (
                    <tr key={i} className={i % 2 ? 'bg-slate-50' : ''}>
                      <td className="px-4 py-2.5 font-bold text-slate-700 border-b border-slate-100 w-1/3">{r.label}</td>
                      <td className="px-4 py-2.5 text-slate-600 border-b border-slate-100">{r.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {(p.seoTitle || p.seoDescription) && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-4 space-y-1">
                <p className="text-xs font-bold text-slate-400">نمایش در نتایج گوگل (SEO)</p>
                <p className="text-blue-700 font-bold">{p.seoTitle || p.title}</p>
                <p className="text-sm text-slate-600">{p.seoDescription || p.shortDesc}</p>
                <p className="text-xs text-emerald-700 font-mono" dir="ltr" style={{ textAlign: 'right' }}>
                  relifemedic.com/product/{p.slug || p.code || '…'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden" dir="rtl">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-slate-50 border-b border-slate-200">
        <span className="text-xs font-bold text-slate-700">
          پیش‌نمایش زنده {mode === 'home' ? 'صفحه اصلی' : 'محصول'} (با تغییرات ذخیره‌نشده)
        </span>
        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1">
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${device === 'desktop' ? 'bg-[var(--color-primary,#3F51B5)] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Monitor className="w-3.5 h-3.5" /> دسکتاپ
          </button>
          <button
            type="button"
            onClick={() => setDevice('mobile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${device === 'mobile' ? 'bg-[var(--color-primary,#3F51B5)] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Smartphone className="w-3.5 h-3.5" /> موبایل
          </button>
        </div>
      </div>
      <div ref={wrapRef} className="overflow-y-auto max-h-[75vh] bg-slate-100">
        <div style={{ height: innerH ? innerH * scale : undefined }} className="relative">
          <div
            ref={innerRef}
            style={{
              width,
              transform: `scale(${scale})`,
              transformOrigin: 'top right',
            }}
            className="absolute top-0 right-0 shadow-sm"
          >
            {mode === 'home' ? renderHome() : renderProduct()}
          </div>
        </div>
      </div>
    </div>
  );
};
