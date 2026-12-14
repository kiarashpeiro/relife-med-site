import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { BrandConfig } from '../../types';
import {
  Palette,
  Type,
  Image as ImageIcon,
  Megaphone,
  Building,
  CheckCircle2,
  RefreshCw,
  Upload,
  Link,
  Sparkles,
  Eye,
  Sliders,
  RotateCcw
} from 'lucide-react';

export const AdminBrandingTab: React.FC = () => {
  const {
    brandConfig,
    updateBrandConfig,
    updatePalette,
    resetPalette,
    resetBrandToDefault,
    setCustomLogo,
    resetLogo,
    showToast,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'palette' | 'texts' | 'images' | 'announcement' | 'contact'>('palette');
  const [isSaving, setIsSaving] = useState(false);

  // Form states initialized with brandConfig; resync when server config
  // arrives/changes and the form has no unsaved edits, so a stale form
  // never overwrites newer settings on save.
  const [formData, setFormData] = useState<BrandConfig>({ ...brandConfig });
  const initialRef = useRef<string>(JSON.stringify(brandConfig));
  useEffect(() => {
    if (JSON.stringify(formData) === initialRef.current) {
      setFormData({ ...brandConfig });
      initialRef.current = JSON.stringify(brandConfig);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandConfig]);

  const handlePaletteColorChange = (key: keyof BrandConfig['colors'], value: string) => {
    const newColors = { ...formData.colors, [key]: value };
    setFormData((prev) => ({ ...prev, colors: newColors }));
    updatePalette({ [key]: value });
  };

  const applyPresetPalette = (preset: {
    primary: string;
    primaryHover: string;
    cyan: string;
    accent: string;
    dark: string;
    background: string;
  }) => {
    setFormData((prev) => ({ ...prev, colors: preset }));
    updatePalette(preset);
    showToast('پالت رنگی با موفقیت اعمال گردید.');
  };

  const handleSaveAllBranding = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    // Save only fields actually changed in this form; untouched fields keep
    // their current (possibly newer) values instead of reverting.
    const initial = JSON.parse(initialRef.current) as BrandConfig;
    const diff: Partial<BrandConfig> = {};
    (Object.keys(formData) as (keyof BrandConfig)[]).forEach((k) => {
      if (JSON.stringify(formData[k]) !== JSON.stringify(initial[k])) {
        (diff as Record<string, unknown>)[k] = formData[k];
      }
    });
    updateBrandConfig(diff);
    initialRef.current = JSON.stringify({ ...brandConfig, ...diff });
    setTimeout(() => {
      setIsSaving(false);
      showToast('کلیه تغییرات بصری، متون و تنظیمات برند به صورت سراسری ذخیره و اعمال شد.');
    }, 300);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('حجم فایل نباید بیشتر از ۲ مگابایت باشد.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setCustomLogo(dataUrl);
        setFormData((prev) => ({ ...prev, logoUrl: dataUrl }));
        showToast('لوگوی جدید با موفقیت بارگذاری و اعمال شد.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleHeroImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      alert('حجم عکس نباید بیشتر از ۳ مگابایت باشد.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setFormData((prev) => ({ ...prev, heroImage: dataUrl }));
        updateBrandConfig({ heroImage: dataUrl });
        showToast('تصویر بنر هدر اصلی به‌روزرسانی شد.');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8" dir="rtl">
      {/* Top Controls & Subtabs Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[var(--color-primary,#3F51B5)]" />
            <span>مدیریت یکپارچه برند، متون، عکس‌ها و هویت بصری (CMS)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            تغییرات اعمال شده در این بخش به صورت زنده و آنی در کلیه صفحات سایت منعکس می‌گردد.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <button
            onClick={resetBrandToDefault}
            type="button"
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>بازنشانی به تنظیمات اولیه کارخانه</span>
          </button>

          <button
            onClick={handleSaveAllBranding}
            disabled={isSaving}
            type="button"
            className="px-6 py-2.5 bg-[var(--color-primary,#3F51B5)] hover:bg-[#303F9F] text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isSaving ? 'در حال ذخیره‌سازی...' : 'ذخیره سراسری تغییرات'}</span>
          </button>
        </div>
      </div>

      {/* Subtabs Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveSubTab('palette')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'palette'
              ? 'bg-[var(--color-primary,#3F51B5)] text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>پالت رنگی سراسری (Color Palette)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('texts')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'texts'
              ? 'bg-[var(--color-primary,#3F51B5)] text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <Type className="w-4 h-4" />
          <span>متن‌ها، تیترها و شعارها</span>
        </button>

        <button
          onClick={() => setActiveSubTab('images')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'images'
              ? 'bg-[var(--color-primary,#3F51B5)] text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>عکس‌ها، لوگو و بنرها</span>
        </button>

        <button
          onClick={() => setActiveSubTab('announcement')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'announcement'
              ? 'bg-[var(--color-primary,#3F51B5)] text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          <span>اطلاعیه سراسری بالای سایت</span>
        </button>

        <button
          onClick={() => setActiveSubTab('contact')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'contact'
              ? 'bg-[var(--color-primary,#3F51B5)] text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>آدرس‌ها و راه‌های ارتباطی</span>
        </button>
      </div>

      {/* Subtab 1: Color Palette */}
      {activeSubTab === 'palette' && (
        <div className="space-y-8">
          {/* Preset Palettes */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--color-cyan,#0BCCEC)]" />
              <span>پالت‌های رنگی آماده و بهینه‌سازی شده برای تجهیزات پزشکی</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Preset 1: Default Medical Indigo */}
              <div
                onClick={() =>
                  applyPresetPalette({
                    primary: '#3F51B5',
                    primaryHover: '#303F9F',
                    cyan: '#0BCCEC',
                    accent: '#00E676',
                    dark: '#212121',
                    background: '#F8FAFC',
                  })
                }
                className="p-4 rounded-xl border border-slate-200 hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer bg-slate-50/50 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">آبی بالینی ری‌لایف (پیش‌فرض)</span>
                  <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-1.5 py-0.5 rounded">
                    رسمی
                  </span>
                </div>
                <div className="flex items-center gap-1.5 h-6 rounded-lg overflow-hidden border border-slate-200">
                  <div className="flex-1 h-full bg-[#3F51B5]" title="Primary" />
                  <div className="flex-1 h-full bg-[#0BCCEC]" title="Cyan" />
                  <div className="flex-1 h-full bg-[#00E676]" title="Accent" />
                  <div className="flex-1 h-full bg-[#212121]" title="Dark" />
                </div>
              </div>

              {/* Preset 2: Emerald Medical */}
              <div
                onClick={() =>
                  applyPresetPalette({
                    primary: '#059669',
                    primaryHover: '#047857',
                    cyan: '#06B6D4',
                    accent: '#10B981',
                    dark: '#1E293B',
                    background: '#F8FAFC',
                  })
                }
                className="p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer bg-slate-50/50 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">سبز زمردی ارتوپدی و سلامت</span>
                  <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                    طبیعی
                  </span>
                </div>
                <div className="flex items-center gap-1.5 h-6 rounded-lg overflow-hidden border border-slate-200">
                  <div className="flex-1 h-full bg-[#059669]" />
                  <div className="flex-1 h-full bg-[#06B6D4]" />
                  <div className="flex-1 h-full bg-[#10B981]" />
                  <div className="flex-1 h-full bg-[#1E293B]" />
                </div>
              </div>

              {/* Preset 3: High-Tech Metallic Cyan */}
              <div
                onClick={() =>
                  applyPresetPalette({
                    primary: '#0284C7',
                    primaryHover: '#0369A1',
                    cyan: '#38BDF8',
                    accent: '#22C55E',
                    dark: '#0F172A',
                    background: '#F8FAFC',
                  })
                }
                className="p-4 rounded-xl border border-slate-200 hover:border-sky-400 hover:shadow-md transition-all cursor-pointer bg-slate-50/50 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">سیان و خاکستری متالیک تکنولوژی</span>
                  <span className="text-[10px] text-sky-600 font-bold bg-sky-50 px-1.5 py-0.5 rounded">
                    رباتیک
                  </span>
                </div>
                <div className="flex items-center gap-1.5 h-6 rounded-lg overflow-hidden border border-slate-200">
                  <div className="flex-1 h-full bg-[#0284C7]" />
                  <div className="flex-1 h-full bg-[#38BDF8]" />
                  <div className="flex-1 h-full bg-[#22C55E]" />
                  <div className="flex-1 h-full bg-[#0F172A]" />
                </div>
              </div>

              {/* Preset 4: Royal Deep Cobalt */}
              <div
                onClick={() =>
                  applyPresetPalette({
                    primary: '#1E40AF',
                    primaryHover: '#1E3A8A',
                    cyan: '#60A5FA',
                    accent: '#F59E0B',
                    dark: '#111827',
                    background: '#F8FAFC',
                  })
                }
                className="p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer bg-slate-50/50 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">سرمه‌ای کبالت سلطنتی</span>
                  <span className="text-[10px] text-blue-600 font-bold bg-blue-50 px-1.5 py-0.5 rounded">
                    ویژه
                  </span>
                </div>
                <div className="flex items-center gap-1.5 h-6 rounded-lg overflow-hidden border border-slate-200">
                  <div className="flex-1 h-full bg-[#1E40AF]" />
                  <div className="flex-1 h-full bg-[#60A5FA]" />
                  <div className="flex-1 h-full bg-[#F59E0B]" />
                  <div className="flex-1 h-full bg-[#111827]" />
                </div>
              </div>
            </div>
          </div>

          {/* Custom Color Pickers */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">تنظیم دستی کدهای هگزادسیمال رنگ‌ها</h3>
              <button
                onClick={resetPalette}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
              >
                بازنشانی پالت
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Primary Color */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-700">رنگ اصلی برند (Primary Color)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.colors.primary}
                    onChange={(e) => handlePaletteColorChange('primary', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-slate-300"
                  />
                  <input
                    type="text"
                    value={formData.colors.primary}
                    onChange={(e) => handlePaletteColorChange('primary', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold uppercase"
                  />
                </div>
                <span className="text-[11px] text-slate-400 block">دکمه‌های اصلی، سربرگ‌ها، آیکون‌های شاخص</span>
              </div>

              {/* Primary Hover Color */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-700">رنگ هاور دکمه‌ها (Hover)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.colors.primaryHover}
                    onChange={(e) => handlePaletteColorChange('primaryHover', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-slate-300"
                  />
                  <input
                    type="text"
                    value={formData.colors.primaryHover}
                    onChange={(e) => handlePaletteColorChange('primaryHover', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold uppercase"
                  />
                </div>
                <span className="text-[11px] text-slate-400 block">حالت هاور نشانگر موس روی دکمه‌های اصلی</span>
              </div>

              {/* Cyan Accent */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-700">رنگ فناوری و پالس (Cyan Highlight)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.colors.cyan}
                    onChange={(e) => handlePaletteColorChange('cyan', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-slate-300"
                  />
                  <input
                    type="text"
                    value={formData.colors.cyan}
                    onChange={(e) => handlePaletteColorChange('cyan', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold uppercase"
                  />
                </div>
                <span className="text-[11px] text-slate-400 block">نشانگرهای زنده HUD، نوارهای هایلایت و بج‌ها</span>
              </div>

              {/* Status Accent */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-700">رنگ تاکید و وضعیت مثبت (Accent)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.colors.accent}
                    onChange={(e) => handlePaletteColorChange('accent', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-slate-300"
                  />
                  <input
                    type="text"
                    value={formData.colors.accent}
                    onChange={(e) => handlePaletteColorChange('accent', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold uppercase"
                  />
                </div>
                <span className="text-[11px] text-slate-400 block">برچسب‌های موجودی انبار و پیام‌های موفقیت</span>
              </div>

              {/* Dark Color */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-700">رنگ تیره / پس‌زمینه هدر (Dark Neutral)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.colors.dark}
                    onChange={(e) => handlePaletteColorChange('dark', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-slate-300"
                  />
                  <input
                    type="text"
                    value={formData.colors.dark}
                    onChange={(e) => handlePaletteColorChange('dark', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold uppercase"
                  />
                </div>
                <span className="text-[11px] text-slate-400 block">بخش‌های های‌تک، فوتر و متون مشکی</span>
              </div>

              {/* Background Color */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-700">پس‌زمینه سراسری سایت (Canvas)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.colors.background}
                    onChange={(e) => handlePaletteColorChange('background', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-slate-300"
                  />
                  <input
                    type="text"
                    value={formData.colors.background}
                    onChange={(e) => handlePaletteColorChange('background', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold uppercase"
                  />
                </div>
                <span className="text-[11px] text-slate-400 block">رنگ پس‌زمینه بدنه و کانتینرها</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: Texts, Slogans & Headlines */}
      {activeSubTab === 'texts' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <h3 className="text-base font-bold text-slate-900">ویرایش نام‌های تجاری، شعارها و متن‌های محوری</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">نام فارسی شرکت / برند</label>
              <input
                type="text"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">نام انگلیسی شرکت / برند</label>
              <input
                type="text"
                value={formData.companyNameEn}
                onChange={(e) => setFormData({ ...formData, companyNameEn: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-brand focus:bg-white focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">عنوان رسمی و ثبت شده شرکت</label>
              <input
                type="text"
                value={formData.legalName}
                onChange={(e) => setFormData({ ...formData, legalName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">شعار اصلی برند (Slogan)</label>
              <input
                type="text"
                value={formData.slogan}
                onChange={(e) => setFormData({ ...formData, slogan: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">بج بالای تیتر اصلی هدر</label>
              <input
                type="text"
                value={formData.heroBadge || ''}
                onChange={(e) => setFormData({ ...formData, heroBadge: e.target.value })}
                placeholder="مثلاً: نسل نوین تجهیزات ارتوپدی و توانبخشی هوشمند"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">تیتر اصلی صفحه نخست (Hero Title)</label>
              <input
                type="text"
                value={formData.heroTitle || formData.heroHeadline || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    heroTitle: e.target.value,
                    heroHeadline: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:bg-white focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">توضیحات زیر تیتر اصلی (Hero Subtitle)</label>
              <textarea
                rows={3}
                value={formData.heroSubtitle || formData.heroSubheadline || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    heroSubtitle: e.target.value,
                    heroSubheadline: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm leading-relaxed focus:bg-white focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">تیتر بخش داستان و معرفی (صفحه درباره ما)</label>
              <input
                type="text"
                value={formData.storyHeading}
                onChange={(e) => setFormData({ ...formData, storyHeading: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">متن کامل بخش معرفی (صفحه درباره ما)</label>
              <textarea
                rows={4}
                value={formData.storyText}
                onChange={(e) => setFormData({ ...formData, storyText: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm leading-relaxed focus:bg-white focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>
        </div>
      )}

      {/* Subtab 3: Images & Logos */}
      {activeSubTab === 'images' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-8">
          <h3 className="text-base font-bold text-slate-900">مدیریت عکس‌های بصری، بنر هدر و لوگوی شرکت</h3>

          {/* Logo Section */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">لوگوی اصلی برند (Brand Logo)</h4>
                <p className="text-xs text-slate-500">
                  لوگو در نوار ناوبری بالا، فوتر، مودال‌ها و کاتالوگ‌های رسمی نمایش داده می‌شود.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>آپلود لوگوی جدید</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>

                <button
                  type="button"
                  onClick={resetLogo}
                  className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  بازنشانی لوگو
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <div className="w-20 h-20 bg-slate-900 rounded-xl flex items-center justify-center p-2 border border-slate-700">
                {formData.logoUrl ? (
                  <img src={formData.logoUrl} alt="Logo preview" className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="text-xs text-white font-bold font-brand">RELIFE</span>
                )}
              </div>
              <div className="flex-1 space-y-1">
                <span className="text-xs font-bold text-slate-700 block">آدرس مستقیم تصویر لوگو (URL)</span>
                <input
                  type="text"
                  value={formData.logoUrl || ''}
                  onChange={(e) => {
                    setFormData({ ...formData, logoUrl: e.target.value });
                    setCustomLogo(e.target.value);
                  }}
                  placeholder="https://... یا مسیر داخلی"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Hero Banner Image */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">تصویر بنر هدر اصلی (Hero Visual Banner)</h4>
                <p className="text-xs text-slate-500">
                  تصویر نمایانگر اتاق تمیز، خط تولید بیومکاترونیک یا کاربرد بالینی تجهیزات
                </p>
              </div>

              <label className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-colors self-start sm:self-auto">
                <Upload className="w-3.5 h-3.5" />
                <span>انتخاب فایل عکس</span>
                <input type="file" accept="image/*" onChange={handleHeroImageUpload} className="hidden" />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-5 h-44 rounded-xl overflow-hidden border border-slate-300 bg-slate-900">
                <img
                  src={formData.heroImage}
                  alt="Hero preview"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="md:col-span-7 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">آدرس اینترنتی عکس هدر (URL)</label>
                  <input
                    type="text"
                    value={formData.heroImage}
                    onChange={(e) => setFormData({ ...formData, heroImage: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                  />
                </div>

                {/* Quick Preset Buttons */}
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 block">تصاویر استاندارد پیشنهادی:</span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          heroImage:
                            'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=1200&q=80',
                        })
                      }
                      className="px-2.5 py-1 bg-white hover:bg-indigo-50 border border-slate-200 rounded-lg text-[11px] text-slate-700 cursor-pointer"
                    >
                      آزمایشگاه بیومکاترونیک (پیش‌فرض)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          heroImage:
                            'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80',
                        })
                      }
                      className="px-2.5 py-1 bg-white hover:bg-indigo-50 border border-slate-200 rounded-lg text-[11px] text-slate-700 cursor-pointer"
                    >
                      اتاق جراحی و پایش دیجیتال
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          heroImage:
                            'https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?auto=format&fit=crop&w=1200&q=80',
                        })
                      }
                      className="px-2.5 py-1 bg-white hover:bg-indigo-50 border border-slate-200 rounded-lg text-[11px] text-slate-700 cursor-pointer"
                    >
                      تحقیقات مهندسی پزشکی
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 4: Announcement Bar */}
      {activeSubTab === 'announcement' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">نوار اطلاعیه سراسری بالای سایت (Top Announcement)</h3>
              <p className="text-xs text-slate-500">برای اعلام رویدادها، تخفیف‌های کلینیکی و اطلاع‌رسانی‌های فوری</p>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.announcement?.enabled ?? true}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    announcement: {
                      ...formData.announcement!,
                      enabled: e.target.checked,
                    },
                  })
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-primary,#3F51B5)]" />
              <span className="mr-3 text-xs font-bold text-slate-700">
                {formData.announcement?.enabled ? 'فعال' : 'غیرفعال'}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">عنوان برچسب (Badge Text)</label>
              <input
                type="text"
                value={formData.announcement?.badgeText || 'رویداد بالینی'}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    announcement: {
                      ...formData.announcement!,
                      badgeText: e.target.value,
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">متن دکمه لینک اقدام</label>
              <input
                type="text"
                value={formData.announcement?.linkText || 'مشاهده محصولات'}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    announcement: {
                      ...formData.announcement!,
                      linkText: e.target.value,
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">متن کامل پیام اطلاعیه</label>
              <textarea
                rows={3}
                value={formData.announcement?.text || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    announcement: {
                      ...formData.announcement!,
                      text: e.target.value,
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">مقصد پیوند دکمه</label>
              <select
                value={formData.announcement?.linkTab || 'products'}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    announcement: {
                      ...formData.announcement!,
                      linkTab: e.target.value as any,
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              >
                <option value="home">صفحه اصلی</option>
                <option value="products">کاتالوگ محصولات</option>
                <option value="about">درباره ما و فناوری‌ها</option>
                <option value="contact">تماس و استعلام</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 5: Contact & Location */}
      {activeSubTab === 'contact' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <h3 className="text-base font-bold text-slate-900">اطلاعات تماس، نشانی مرکزی و ساعات کاری</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">شماره تلفن مرکزی / پشتیبانی</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">ایمیل رسمی پشتیبانی</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">ایمیل واحد فروش و استعلام</label>
              <input
                type="email"
                value={formData.salesEmail}
                onChange={(e) => setFormData({ ...formData, salesEmail: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">ساعات پاسخگویی و کاری</label>
              <input
                type="text"
                value={formData.workingHours}
                onChange={(e) => setFormData({ ...formData, workingHours: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">آدرس کامل دفتر مرکزی و کارخانه</label>
              <textarea
                rows={3}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm leading-relaxed"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
