import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  AboutContent,
  CertificateItem,
  FaqItem,
  HomeSection,
  PartnerItem,
  TestimonialItem,
} from '../../types';
import { ImageField, Toggle, inputCls, labelCls, uid } from './adminShared';
import { AdminPreview } from './AdminPreview';
import {
  LayoutTemplate,
  Award,
  HelpCircle,
  Info,
  Globe,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  GripVertical,
  Eye,
  EyeOff,
} from 'lucide-react';

// v3 content CMS: homepage sections, certificates/partners/testimonials,
// FAQs, about page and per-category SEO. Every edit goes straight through
// updateBrandConfig, so the context's debounced single-flight queue autosaves.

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

const SECTION_LABELS: Record<HomeSection['type'], string> = {
  hero: 'بنر اصلی (Hero)',
  featured: 'محصولات منتخب',
  categories: 'دسته‌بندی محصولات',
  story: 'داستان برند',
  certificates: 'گواهی‌ها و همکاران',
  testimonials: 'نظر همکاران بالینی',
  faq: 'پرسش‌های متداول',
  cta: 'دعوت به تماس (CTA)',
};

// Main categories: Persian name is the catalog key; slug mirrors server/routes.mjs CATEGORIES.
const MAIN_CATEGORIES = [
  { fa: 'آتل‌ها', slug: 'splints' },
  { fa: 'زخم‌تراپی', slug: 'wound-therapy' },
  { fa: 'ربات فیزیوتراپی', slug: 'rehab-robotics' },
];

type SubTab = 'sections' | 'trust' | 'faq' | 'about' | 'categorySeo';

const move = <T,>(arr: T[], from: number, to: number): T[] => {
  if (to < 0 || to >= arr.length || from === to) return arr;
  const next = [...arr];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

const cardCls = 'bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4';
const addBtnCls =
  'px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs';
const iconBtnCls =
  'p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default';

export const AdminContentTab: React.FC = () => {
  const { brandConfig, updateBrandConfig } = useApp();
  const [subTab, setSubTab] = useState<SubTab>('sections');
  const [showPreview, setShowPreview] = useState(true);
  const [openSectionId, setOpenSectionId] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  const sections = brandConfig.homeSections?.length ? brandConfig.homeSections : DEFAULT_SECTIONS;
  const certificates = brandConfig.certificates || [];
  const partners = brandConfig.partners || [];
  const testimonials = brandConfig.testimonials || [];
  const faqs = brandConfig.faqs || [];
  const about: AboutContent = brandConfig.about || {};
  const categorySeo = brandConfig.categorySeo || {};

  const setSections = (next: HomeSection[]) => updateBrandConfig({ homeSections: next });
  const patchSection = (id: string, patch: Partial<HomeSection>) =>
    setSections(sections.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const setAbout = (patch: Partial<AboutContent>) =>
    updateBrandConfig({ about: { ...about, ...patch } });

  // Write both the Persian name and the slug key so whichever the public
  // page / server SEO reads, it finds the same title/description.
  const setCategorySeo = (fa: string, slug: string, patch: { title?: string; description?: string }) => {
    const current = categorySeo[fa] || categorySeo[slug] || {};
    const value = { ...current, ...patch };
    updateBrandConfig({ categorySeo: { ...categorySeo, [fa]: value, [slug]: value } });
  };

  const subTabs: { key: SubTab; label: string; icon: React.ReactNode }[] = [
    { key: 'sections', label: 'بخش‌های صفحه اصلی', icon: <LayoutTemplate className="w-4 h-4" /> },
    { key: 'trust', label: 'گواهی‌ها، همکاران و نظرات', icon: <Award className="w-4 h-4" /> },
    { key: 'faq', label: 'پرسش‌های متداول', icon: <HelpCircle className="w-4 h-4" /> },
    { key: 'about', label: 'صفحه درباره ما', icon: <Info className="w-4 h-4" /> },
    { key: 'categorySeo', label: 'سئوی دسته‌بندی‌ها', icon: <Globe className="w-4 h-4" /> },
  ];

  const renderSections = () => (
    <div className={cardCls}>
      <div>
        <h3 className="text-base font-bold text-slate-900">بخش‌های صفحه اصلی</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          هر بخش را روشن/خاموش کنید، با کشیدن (یا دکمه‌های بالا/پایین) جابه‌جا کنید و عنوان، زیرعنوان، متن و عکسش را ویرایش کنید. تغییرات خودکار ذخیره می‌شوند.
        </p>
      </div>
      <div className="space-y-3">
        {sections.map((s, idx) => {
          const open = openSectionId === s.id;
          return (
            <div
              key={s.id}
              draggable
              onDragStart={(e) => {
                setDragIdx(idx);
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setOverIdx(idx);
              }}
              onDragLeave={() => setOverIdx((v) => (v === idx ? null : v))}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIdx !== null) setSections(move(sections, dragIdx, idx));
                setDragIdx(null);
                setOverIdx(null);
              }}
              onDragEnd={() => {
                setDragIdx(null);
                setOverIdx(null);
              }}
              className={`rounded-2xl border transition-all ${
                overIdx === idx && dragIdx !== null && dragIdx !== idx
                  ? 'border-[var(--color-primary,#3F51B5)] ring-2 ring-indigo-200'
                  : 'border-slate-200'
              } ${s.enabled ? 'bg-slate-50' : 'bg-slate-100 opacity-70'} ${dragIdx === idx ? 'opacity-50' : ''}`}
            >
              <div className="flex items-center gap-2 px-4 py-3">
                <GripVertical className="w-4 h-4 text-slate-400 cursor-grab shrink-0" />
                <span className="font-mono text-[11px] bg-white border border-slate-200 rounded px-1.5 py-0.5 text-slate-500">
                  {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => setOpenSectionId(open ? null : s.id)}
                  className="flex-1 text-right font-bold text-sm text-slate-900 cursor-pointer"
                >
                  {SECTION_LABELS[s.type]}
                  {s.title && <span className="font-normal text-slate-500 text-xs"> — {s.title}</span>}
                </button>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => setSections(move(sections, idx, idx - 1))}
                  className={iconBtnCls}
                  title="انتقال به بالا"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === sections.length - 1}
                  onClick={() => setSections(move(sections, idx, idx + 1))}
                  className={iconBtnCls}
                  title="انتقال به پایین"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <Toggle
                  checked={s.enabled}
                  onChange={(v) => patchSection(s.id, { enabled: v })}
                  label={s.enabled ? 'فعال' : 'خاموش'}
                />
                <button
                  type="button"
                  onClick={() => setOpenSectionId(open ? null : s.id)}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 cursor-pointer"
                >
                  {open ? 'بستن' : 'ویرایش'}
                </button>
              </div>
              {open && (
                <div className="px-4 pb-4 pt-1 space-y-3 border-t border-slate-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>عنوان بخش</label>
                      <input
                        type="text"
                        value={s.title || ''}
                        onChange={(e) => patchSection(s.id, { title: e.target.value })}
                        placeholder="خالی = عنوان پیش‌فرض سایت"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>زیرعنوان</label>
                      <input
                        type="text"
                        value={s.subtitle || ''}
                        onChange={(e) => patchSection(s.id, { subtitle: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>متن بدنه</label>
                    <textarea
                      rows={3}
                      value={s.body || ''}
                      onChange={(e) => patchSection(s.id, { body: e.target.value })}
                      placeholder="خالی = متن پیش‌فرض سایت"
                      className={`${inputCls} leading-relaxed`}
                    />
                  </div>
                  <ImageField
                    label="عکس بخش (اختیاری)"
                    value={s.image || ''}
                    onChange={(v) => patchSection(s.id, { image: v })}
                    hint="برای بنر اصلی و داستان برند، خالی یعنی عکس فعلی سایت."
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderTrust = () => (
    <div className="space-y-6">
      {/* Certificates */}
      <div className={cardCls}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">گواهی‌ها و استانداردها</h3>
            <p className="text-xs text-slate-500 mt-0.5">در بخش «گواهی‌ها»ی صفحه اصلی نمایش داده می‌شوند.</p>
          </div>
          <button
            type="button"
            className={addBtnCls}
            onClick={() =>
              updateBrandConfig({
                certificates: [
                  ...certificates,
                  { id: uid('cert'), title: 'گواهی جدید', issuer: '', year: '', image: '', description: '' },
                ],
              })
            }
          >
            <Plus className="w-3.5 h-3.5" /> افزودن گواهی
          </button>
        </div>
        {certificates.length === 0 && <p className="text-xs text-slate-400">هنوز گواهی‌ای ثبت نشده است.</p>}
        {certificates.map((c: CertificateItem) => {
          const patch = (p: Partial<CertificateItem>) =>
            updateBrandConfig({ certificates: certificates.map((x) => (x.id === c.id ? { ...x, ...p } : x)) });
          return (
            <div key={c.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-start gap-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                  <div>
                    <label className={labelCls}>عنوان گواهی *</label>
                    <input type="text" value={c.title} onChange={(e) => patch({ title: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>صادرکننده</label>
                    <input type="text" value={c.issuer || ''} onChange={(e) => patch({ issuer: e.target.value })} placeholder="مثال: اداره کل تجهیزات پزشکی" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>سال</label>
                    <input type="text" value={c.year || ''} onChange={(e) => patch({ year: e.target.value })} placeholder="مثال: ۱۴۰۴" className={inputCls} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => updateBrandConfig({ certificates: certificates.filter((x) => x.id !== c.id) })}
                  className={`${iconBtnCls} hover:text-rose-600 hover:bg-rose-50 mt-5`}
                  title="حذف گواهی"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div>
                <label className={labelCls}>توضیح کوتاه</label>
                <textarea rows={2} value={c.description || ''} onChange={(e) => patch({ description: e.target.value })} className={`${inputCls} leading-relaxed`} />
              </div>
              <ImageField label="عکس گواهی" value={c.image || ''} onChange={(v) => patch({ image: v })} />
            </div>
          );
        })}
      </div>

      {/* Partners */}
      <div className={cardCls}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">همکاران و مراکز طرف قرارداد</h3>
            <p className="text-xs text-slate-500 mt-0.5">لوگو یا نام همکاران، زیر بخش گواهی‌ها نمایش داده می‌شود.</p>
          </div>
          <button
            type="button"
            className={addBtnCls}
            onClick={() =>
              updateBrandConfig({ partners: [...partners, { id: uid('partner'), name: 'همکار جدید', logo: '' }] })
            }
          >
            <Plus className="w-3.5 h-3.5" /> افزودن همکار
          </button>
        </div>
        {partners.length === 0 && <p className="text-xs text-slate-400">هنوز همکاری ثبت نشده است.</p>}
        {partners.map((p: PartnerItem) => {
          const patch = (patchValue: Partial<PartnerItem>) =>
            updateBrandConfig({ partners: partners.map((x) => (x.id === p.id ? { ...x, ...patchValue } : x)) });
          return (
            <div key={p.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-start gap-2">
                <div className="flex-1">
                  <label className={labelCls}>نام همکار *</label>
                  <input type="text" value={p.name} onChange={(e) => patch({ name: e.target.value })} className={inputCls} />
                </div>
                <button
                  type="button"
                  onClick={() => updateBrandConfig({ partners: partners.filter((x) => x.id !== p.id) })}
                  className={`${iconBtnCls} hover:text-rose-600 hover:bg-rose-50 mt-5`}
                  title="حذف همکار"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <ImageField label="لوگوی همکار (اختیاری)" value={p.logo || ''} onChange={(v) => patch({ logo: v })} />
            </div>
          );
        })}
      </div>

      {/* Testimonials */}
      <div className={cardCls}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">نظر همکاران بالینی</h3>
            <p className="text-xs text-slate-500 mt-0.5">در بخش «نظر همکاران بالینی» صفحه اصلی نمایش داده می‌شوند.</p>
          </div>
          <button
            type="button"
            className={addBtnCls}
            onClick={() =>
              updateBrandConfig({
                testimonials: [...testimonials, { id: uid('quote'), name: '', role: '', text: 'متن نظر جدید…' }],
              })
            }
          >
            <Plus className="w-3.5 h-3.5" /> افزودن نظر
          </button>
        </div>
        {testimonials.length === 0 && <p className="text-xs text-slate-400">هنوز نظری ثبت نشده است.</p>}
        {testimonials.map((t: TestimonialItem) => {
          const patch = (p: Partial<TestimonialItem>) =>
            updateBrandConfig({ testimonials: testimonials.map((x) => (x.id === t.id ? { ...x, ...p } : x)) });
          return (
            <div key={t.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-start gap-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                  <div>
                    <label className={labelCls}>نام گوینده</label>
                    <input type="text" value={t.name} onChange={(e) => patch({ name: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>سمت / مرکز</label>
                    <input type="text" value={t.role || ''} onChange={(e) => patch({ role: e.target.value })} placeholder="مثال: فیزیوتراپیست، کلینیک توانبخشی" className={inputCls} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => updateBrandConfig({ testimonials: testimonials.filter((x) => x.id !== t.id) })}
                  className={`${iconBtnCls} hover:text-rose-600 hover:bg-rose-50 mt-5`}
                  title="حذف نظر"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div>
                <label className={labelCls}>متن نظر *</label>
                <textarea rows={2} value={t.text} onChange={(e) => patch({ text: e.target.value })} className={`${inputCls} leading-relaxed`} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderFaq = () => (
    <div className={cardCls}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">پرسش‌های متداول</h3>
          <p className="text-xs text-slate-500 mt-0.5">در بخش «پرسش‌های متداول» صفحه اصلی نمایش داده می‌شوند. ترتیب با دکمه‌های بالا/پایین عوض می‌شود.</p>
        </div>
        <button
          type="button"
          className={addBtnCls}
          onClick={() =>
            updateBrandConfig({ faqs: [...faqs, { question: 'پرسش جدید؟', answer: 'پاسخ…' }] })
          }
        >
          <Plus className="w-3.5 h-3.5" /> افزودن پرسش
        </button>
      </div>
      {faqs.length === 0 && <p className="text-xs text-slate-400">هنوز پرسشی ثبت نشده است.</p>}
      {faqs.map((f: FaqItem, idx: number) => {
        const patch = (p: Partial<FaqItem>) =>
          updateBrandConfig({ faqs: faqs.map((x, i) => (i === idx ? { ...x, ...p } : x)) });
        return (
          <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-start gap-2">
              <div className="flex-1">
                <label className={labelCls}>پرسش *</label>
                <input type="text" value={f.question} onChange={(e) => patch({ question: e.target.value })} className={inputCls} />
              </div>
              <div className="flex items-center gap-1 mt-5">
                <button type="button" disabled={idx === 0} onClick={() => updateBrandConfig({ faqs: move(faqs, idx, idx - 1) })} className={iconBtnCls} title="انتقال به بالا">
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button type="button" disabled={idx === faqs.length - 1} onClick={() => updateBrandConfig({ faqs: move(faqs, idx, idx + 1) })} className={iconBtnCls} title="انتقال به پایین">
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => updateBrandConfig({ faqs: faqs.filter((_, i) => i !== idx) })}
                  className={`${iconBtnCls} hover:text-rose-600 hover:bg-rose-50`}
                  title="حذف پرسش"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div>
              <label className={labelCls}>پاسخ *</label>
              <textarea rows={2} value={f.answer} onChange={(e) => patch({ answer: e.target.value })} className={`${inputCls} leading-relaxed`} />
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderAbout = () => {
    const values = about.values || [];
    const stats = about.stats || [];
    return (
      <div className="space-y-6">
        <div className={cardCls}>
          <div>
            <h3 className="text-base font-bold text-slate-900">صفحه «درباره ما»</h3>
            <p className="text-xs text-slate-500 mt-0.5">تیتر، معرفی، مأموریت، چشم‌انداز و عکس صفحه درباره ما. تغییرات خودکار ذخیره می‌شوند.</p>
          </div>
          <div>
            <label className={labelCls}>تیتر اصلی</label>
            <input type="text" value={about.heading || ''} onChange={(e) => setAbout({ heading: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>معرفی (پاراگراف آغازین)</label>
            <textarea rows={3} value={about.intro || ''} onChange={(e) => setAbout({ intro: e.target.value })} className={`${inputCls} leading-relaxed`} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>مأموریت</label>
              <textarea rows={2} value={about.mission || ''} onChange={(e) => setAbout({ mission: e.target.value })} className={`${inputCls} leading-relaxed`} />
            </div>
            <div>
              <label className={labelCls}>چشم‌انداز</label>
              <textarea rows={2} value={about.vision || ''} onChange={(e) => setAbout({ vision: e.target.value })} className={`${inputCls} leading-relaxed`} />
            </div>
          </div>
          <ImageField label="عکس صفحه درباره ما" value={about.image || ''} onChange={(v) => setAbout({ image: v })} />
        </div>

        <div className={cardCls}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-bold text-slate-900">ارزش‌های سازمانی</h3>
            <button
              type="button"
              className={addBtnCls}
              onClick={() => setAbout({ values: [...values, { title: 'ارزش جدید', text: '' }] })}
            >
              <Plus className="w-3.5 h-3.5" /> افزودن ارزش
            </button>
          </div>
          {values.length === 0 && <p className="text-xs text-slate-400">هنوز ارزشی ثبت نشده است.</p>}
          {values.map((v, idx) => {
            const patch = (p: Partial<{ title: string; text: string }>) =>
              setAbout({ values: values.map((x, i) => (i === idx ? { ...x, ...p } : x)) });
            return (
              <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-start gap-2">
                  <div className="flex-1">
                    <label className={labelCls}>عنوان ارزش *</label>
                    <input type="text" value={v.title} onChange={(e) => patch({ title: e.target.value })} className={inputCls} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setAbout({ values: values.filter((_, i) => i !== idx) })}
                    className={`${iconBtnCls} hover:text-rose-600 hover:bg-rose-50 mt-5`}
                    title="حذف ارزش"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <label className={labelCls}>توضیح</label>
                  <textarea rows={2} value={v.text} onChange={(e) => patch({ text: e.target.value })} className={`${inputCls} leading-relaxed`} />
                </div>
              </div>
            );
          })}
        </div>

        <div className={cardCls}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">آمار کلیدی</h3>
              <p className="text-xs text-slate-500 mt-0.5">مثل «+۱۲۰ مرکز درمانی» یا «۸ سال تجربه». فقط عددهای واقعی را وارد کنید.</p>
            </div>
            <button
              type="button"
              className={addBtnCls}
              onClick={() => setAbout({ stats: [...stats, { value: '۰', label: '' }] })}
            >
              <Plus className="w-3.5 h-3.5" /> افزودن آمار
            </button>
          </div>
          {stats.length === 0 && <p className="text-xs text-slate-400">هنوز آماری ثبت نشده است.</p>}
          {stats.map((st, idx) => {
            const patch = (p: Partial<{ value: string; label: string }>) =>
              setAbout({ stats: stats.map((x, i) => (i === idx ? { ...x, ...p } : x)) });
            return (
              <div key={idx} className="flex items-start gap-2">
                <div className="w-36">
                  <label className={labelCls}>عدد / مقدار *</label>
                  <input type="text" value={st.value} onChange={(e) => patch({ value: e.target.value })} placeholder="مثال: +۱۲۰" className={inputCls} />
                </div>
                <div className="flex-1">
                  <label className={labelCls}>برچسب</label>
                  <input type="text" value={st.label} onChange={(e) => patch({ label: e.target.value })} placeholder="مثال: مرکز درمانی همکار" className={inputCls} />
                </div>
                <button
                  type="button"
                  onClick={() => setAbout({ stats: stats.filter((_, i) => i !== idx) })}
                  className={`${iconBtnCls} hover:text-rose-600 hover:bg-rose-50 mt-5`}
                  title="حذف آمار"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderCategorySeo = () => (
    <div className={cardCls}>
      <div>
        <h3 className="text-base font-bold text-slate-900">سئوی دسته‌بندی‌های اصلی</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          عنوان و توضیحی که گوگل برای صفحه هر دسته‌بندی نشان می‌دهد. خالی بماند، عنوان پیش‌فرض سایت استفاده می‌شود.
        </p>
      </div>
      {MAIN_CATEGORIES.map(({ fa, slug }) => {
        const value = categorySeo[fa] || categorySeo[slug] || {};
        return (
          <div key={slug} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-slate-900">{fa}</span>
              <span className="font-mono text-[11px] text-slate-400" dir="ltr">/category/{slug}</span>
            </div>
            <div>
              <label className={labelCls}>
                عنوان سئو <span className="font-normal text-slate-400">({(value.title || '').length}/۲۰۰ نویسه)</span>
              </label>
              <input
                type="text"
                maxLength={200}
                value={value.title || ''}
                onChange={(e) => setCategorySeo(fa, slug, { title: e.target.value })}
                placeholder={`مثال: خرید ${fa} | ریلایف`}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>
                توضیح سئو <span className="font-normal text-slate-400">({(value.description || '').length}/۴۰۰ نویسه)</span>
              </label>
              <textarea
                rows={2}
                maxLength={400}
                value={value.description || ''}
                onChange={(e) => setCategorySeo(fa, slug, { description: e.target.value })}
                className={`${inputCls} leading-relaxed`}
              />
            </div>
            {(value.title || value.description) && (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-3 space-y-0.5">
                <p className="text-[11px] font-bold text-slate-400">نمایش در نتایج گوگل</p>
                <p className="text-blue-700 font-bold text-sm">{value.title || fa}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{value.description}</p>
                <p className="text-[11px] text-emerald-700 font-mono" dir="ltr" style={{ textAlign: 'right' }}>
                  relifemedic.com/category/{slug}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6" dir="rtl">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5 text-[var(--color-primary,#3F51B5)]" />
            صفحه اصلی و محتوای سایت
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            بخش‌های صفحه اصلی، گواهی‌ها، نظرات، پرسش‌ها، درباره ما و سئوی دسته‌بندی‌ها — همه تغییرات خودکار ذخیره می‌شوند.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowPreview((v) => !v)}
          className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-2 cursor-pointer shrink-0"
        >
          {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {showPreview ? 'پنهان کردن پیش‌نمایش' : 'نمایش پیش‌نمایش زنده'}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {subTabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setSubTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              subTab === t.key
                ? 'bg-[var(--color-primary,#3F51B5)] text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <div className={`grid gap-6 items-start ${showPreview ? 'xl:grid-cols-2' : 'grid-cols-1'}`}>
        <div className="min-w-0">
          {subTab === 'sections' && renderSections()}
          {subTab === 'trust' && renderTrust()}
          {subTab === 'faq' && renderFaq()}
          {subTab === 'about' && renderAbout()}
          {subTab === 'categorySeo' && renderCategorySeo()}
        </div>
        {showPreview && (
          <div className="min-w-0 xl:sticky xl:top-6">
            <AdminPreview mode="home" />
          </div>
        )}
      </div>
    </div>
  );
};
