import React, { useState, useMemo, useEffect } from 'react';
import { Product, MainCategoryType } from '../types';
import { useApp } from '../context/AppContext';
import { PRODUCTS_DATA } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { Search, X, Filter, Sparkles, Activity, ShieldAlert, Cpu, HeartHandshake, Layers } from 'lucide-react';

interface ProductsPageProps {
  onOpenPdf: (product: Product) => void;
  onOpenVideo: (product: Product) => void;
  onOpenSpec: (product: Product) => void;
  initialCategory?: string;
  onCategoryChange?: (category: string | undefined) => void;
}

type MainCategoryFilter = 'همه' | MainCategoryType;

export const ProductsPage: React.FC<ProductsPageProps> = ({
  onOpenPdf,
  onOpenVideo,
  onOpenSpec,
  initialCategory,
  onCategoryChange,
}) => {
  const { products: contextProducts } = useApp();
  const allProducts = contextProducts && contextProducts.length > 0 ? contextProducts : PRODUCTS_DATA;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMainCategory, setSelectedMainCategory] = useState<MainCategoryFilter>(
    (initialCategory as MainCategoryFilter) || 'همه'
  );
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('همه');

  // Back/forward between /category/... URLs
  useEffect(() => {
    setSelectedMainCategory((initialCategory as MainCategoryFilter) || 'همه');
  }, [initialCategory]);

  // Main Categories definition
  const mainCategories: { id: MainCategoryFilter; label: string; labelEn: string; icon: React.ReactNode }[] = [
    { id: 'همه', label: 'همه محصولات', labelEn: 'All Products', icon: <Layers className="w-4 h-4" /> },
    { id: 'آتل‌ها', label: 'آتل‌ها', labelEn: 'Splints & Orthoses', icon: <Activity className="w-4 h-4 text-[#2f6f8f]" /> },
    { id: 'زخم‌تراپی', label: 'زخم‌تراپی', labelEn: 'Wound Therapy', icon: <HeartHandshake className="w-4 h-4 text-emerald-500" /> },
    { id: 'ربات فیزیوتراپی', label: 'ربات فیزیوتراپی', labelEn: 'Rehab Robotics', icon: <Cpu className="w-4 h-4 text-[#3a7ca5]" /> },
  ];

  // Dynamic Subcategories based on selected main category
  // Under the user's explicit specification: 'دست', 'پا', 'انگشت', 'گردن' are subcategories of 'آتل‌ها'
  const subCategories = useMemo(() => {
    if (selectedMainCategory === 'آتل‌ها') {
      return ['همه', 'دست', 'پا', 'انگشت', 'گردن'];
    }
    if (selectedMainCategory === 'زخم‌تراپی') {
      return ['همه', 'وکیوم تراپی', 'پانسمان پیشرفته', 'ژل و اسپری نانو'];
    }
    if (selectedMainCategory === 'ربات فیزیوتراپی') {
      return ['همه', 'اسکلت بیرونی', 'گام‌برداری', 'مفاصل فعال CPM'];
    }
    // When "همه" is selected, aggregate all unique subcategories across products
    return ['همه', 'دست', 'پا', 'انگشت', 'گردن', 'وکیوم تراپی', 'پانسمان پیشرفته', 'اسکلت بیرونی', 'گام‌برداری'];
  }, [selectedMainCategory]);

  const handleMainCategoryChange = (cat: MainCategoryFilter) => {
    setSelectedMainCategory(cat);
    setSelectedSubCategory('همه'); // reset subcategory on main change
    onCategoryChange?.(cat === 'همه' ? undefined : cat);
  };

  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      // Main category filter
      const matchesMain =
        selectedMainCategory === 'همه' ||
        product.mainCategory === selectedMainCategory ||
        (!product.mainCategory && selectedMainCategory === 'آتل‌ها'); // backwards compat fallback

      // Subcategory filter (e.g. 'دست', 'پا', 'انگشت', 'گردن' inside 'آتل‌ها')
      const matchesSub =
        selectedSubCategory === 'همه' ||
        product.category === selectedSubCategory;

      // Text Search
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.titleEn.toLowerCase().includes(query) ||
        product.code.toLowerCase().includes(query) ||
        product.shortDesc.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        (product.slug && product.slug.toLowerCase().includes(query)) ||
        (product.tags || []).some(tag => tag.toLowerCase().includes(query)) ||
        (product.mainCategory && product.mainCategory.toLowerCase().includes(query));

      return matchesMain && matchesSub && matchesSearch;
    })
      // Editorial order: explicit sortOrder first (unset goes last), stable otherwise
      .map((product, index) => ({ product, index }))
      .sort((a, b) =>
        (a.product.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.product.sortOrder ?? Number.MAX_SAFE_INTEGER) ||
        a.index - b.index)
      .map(({ product }) => product);
  }, [allProducts, selectedMainCategory, selectedSubCategory, searchQuery]);

  // Counts per main category
  const counts = useMemo(() => {
    return {
      all: allProducts.length,
      splints: allProducts.filter(p => p.mainCategory === 'آتل‌ها' || !p.mainCategory).length,
      wound: allProducts.filter(p => p.mainCategory === 'زخم‌تراپی').length,
      robot: allProducts.filter(p => p.mainCategory === 'ربات فیزیوتراپی').length,
    };
  }, [allProducts]);

  return (
    <div className="min-h-screen bg-[#f7fafb] py-10 px-4 sm:px-6 lg:px-8" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Header & Search Area */}
        <div data-reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-[var(--color-border,#d9e6ec)]">
          {/* Search Box on Left (in RTL layout) */}
          <div className="w-full md:w-88 order-2 md:order-1">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی محصول، کد بالینی یا دسته‌بندی..."
                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2f6f8f] focus:border-transparent shadow-xs transition-all"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-slate-400">
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="p-0.5 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <Search className="w-5 h-5 text-slate-400" />
              </div>
            </div>
          </div>

          {/* Page Heading on Right (in RTL layout) */}
          <div className="text-right order-1 md:order-2">
            <div className="flex items-center gap-2 mb-1 justify-end">
              <span className="px-2.5 py-0.5 bg-[var(--color-surface-muted,#eff5f8)] text-[#2f6f8f] text-xs font-bold rounded-md font-brand border border-[var(--color-border,#d9e6ec)]">
                Relife med Products
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2 font-fa">
              کاتالوگ تخصصی محصولات
            </h1>
            <p className="text-sm sm:text-base text-slate-600 font-medium font-fa">
              سیستم‌های جامع ارتوپدی، اسپلینت‌های هوشمند بالینی، زخم‌تراپی و رباتیک بازتوانی
            </p>
          </div>
        </div>

        {/* Main Categories Section (شاخه های اصلی: آتل ها ، زخم تراپی ، ربات فیزیوتراپی) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#2f6f8f]" />
              شاخه‌های اصلی تجهیزات:
            </span>
            <span className="text-xs text-slate-400 font-brand">
              Main Product Families
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {mainCategories.map((cat) => {
              const isSelected = selectedMainCategory === cat.id;
              const count =
                cat.id === 'همه'
                  ? counts.all
                  : cat.id === 'آتل‌ها'
                  ? counts.splints
                  : cat.id === 'زخم‌تراپی'
                  ? counts.wound
                  : counts.robot;

              return (
                <button
                  key={cat.id}
                  onClick={() => handleMainCategoryChange(cat.id)}
                  className={`p-4 rounded-2xl text-right transition-all duration-200 border cursor-pointer relative overflow-hidden flex flex-col justify-between min-h-[96px] group ${
                    isSelected
                      ? 'bg-white border-[#2f6f8f] shadow-md ring-2 ring-[#2f6f8f]/20'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <div className={`p-2 rounded-xl transition-colors ${isSelected ? 'bg-[var(--color-surface-muted,#eff5f8)] text-[#2f6f8f]' : 'bg-slate-50 text-slate-600 group-hover:bg-slate-100'}`}>
                      {cat.icon}
                    </div>
                    <span className={`text-xs font-mono px-2 py-0.5 rounded-full font-bold ${
                      isSelected ? 'bg-[#2f6f8f] text-white' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {count}
                    </span>
                  </div>

                  <div>
                    <h3 className={`font-bold text-base transition-colors ${isSelected ? 'text-[#2f6f8f]' : 'text-slate-800'}`}>
                      {cat.label}
                    </h3>
                    <p className="text-[11px] text-slate-400 font-brand mt-0.5">
                      {cat.labelEn}
                    </p>
                  </div>

                  {isSelected && (
                    <div className="absolute top-0 right-0 left-0 h-1 bg-[#2f6f8f]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Subcategories Pills Section (زیرگروه‌های خانواده آتل و سایر شاخه‌ها) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#2f6f8f]" />
              <span className="text-xs font-bold text-slate-700">
                {selectedMainCategory === 'آتل‌ها'
                  ? 'زیرگروه‌های خانواده آتل (اعضای بدن):'
                  : selectedMainCategory === 'زخم‌تراپی'
                  ? 'تکنولوژی‌های درمان زخم:'
                  : selectedMainCategory === 'ربات فیزیوتراپی'
                  ? 'دسته‌بندی‌های رباتیک بازتوانی:'
                  : 'فیلتر بر اساس زیرگروه تخصصی:'}
              </span>
            </div>

            {(selectedSubCategory !== 'همه' || selectedMainCategory !== 'همه' || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedMainCategory('همه');
                  setSelectedSubCategory('همه');
                  setSearchQuery('');
                }}
                className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-1 font-semibold cursor-pointer self-end sm:self-auto"
              >
                <X className="w-3.5 h-3.5" />
                پاک کردن همه فیلترها
              </button>
            )}
          </div>

          <div className="flex items-center flex-wrap gap-2">
            {subCategories.map((sub) => {
              const isSelected = selectedSubCategory === sub;
              const displayLabel = sub === 'همه' ? (selectedMainCategory === 'همه' ? 'همه زیرگروه‌ها' : `همه ${selectedMainCategory}`) : sub;
              
              return (
                <button
                  key={sub}
                  onClick={() => setSelectedSubCategory(sub)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#1e2a32] text-white shadow-xs'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {displayLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Info Bar */}
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span>
            نمایش <strong className="text-slate-900 font-mono font-bold">{filteredProducts.length}</strong> محصول
            {selectedMainCategory !== 'همه' && ` در شاخه «${selectedMainCategory}»`}
            {selectedSubCategory !== 'همه' && ` - زیرگروه «${selectedSubCategory}»`}
          </span>
          <span className="font-brand text-slate-400">
            Relife med Clinical Catalog
          </span>
        </div>

        {/* Products Grid (3 columns) */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenPdf={onOpenPdf}
                onOpenVideo={onOpenVideo}
                onOpenSpec={onOpenSpec}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 max-w-lg mx-auto shadow-xs">
            <Filter className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-slate-900">محصولی با این مشخصات یافت نشد</h3>
            <p className="text-xs text-slate-500">
              لطفاً عبارت جستجو را تغییر دهید یا فیلتر دسته‌بندی را روی «همه» تنظیم کنید.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedMainCategory('همه');
                setSelectedSubCategory('همه');
              }}
              className="px-4 py-2 bg-[#2f6f8f] hover:bg-[#245a75] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              نمایش همه محصولات
            </button>
          </div>
        )}

        {/* Clinical Note Banner */}
        <div data-reveal className="bg-gradient-to-l from-[var(--color-surface-muted,#eff5f8)] to-white border border-[var(--color-border,#d9e6ec)] rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-4 text-right">
            <div className="w-12 h-12 rounded-xl bg-white text-[#2f6f8f] border border-[var(--color-cyan,#3a7ca5)]/40 flex items-center justify-center shrink-0 shadow-xs">
              <Sparkles className="w-6 h-6 text-[#2f6f8f]" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">سفارشی‌سازی ارگونومیک و ساخت اختصاصی</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                امکان اسکن سه‌بعدی و ساخت اختصاصی انواع آتل‌های بالینی، پروتکل‌های زخم‌تراپی و انطباق سخت‌افزاری ربات‌های بازتوانی برای مراکز درمانی و کلینیک‌های همکار مهیا می‌باشد.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
