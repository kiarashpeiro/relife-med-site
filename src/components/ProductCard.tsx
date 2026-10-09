import React, { useState } from 'react';
import { Product } from '../types';
import { ProductVisual } from './ProductVisual';
import { Download, PlayCircle, Eye, Tag, CheckCircle2, AlertTriangle, XCircle, Clock } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onOpenPdf: (product: Product) => void;
  onOpenVideo: (product: Product) => void;
  onOpenSpec: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenPdf,
  onOpenVideo,
  onOpenSpec,
}) => {
  const [imgError, setImgError] = useState(false);

  // Format price in Persian numerals with comma separators
  const formatPrice = (price?: number) => {
    if (!price || price === 0) return 'استعلام قیمت همکار';
    return price.toLocaleString('fa-IR') + ' تومان';
  };

  const getStockBadge = () => {
    const status = product.stockStatus || 'in_stock';
    const stock = product.stock ?? 10;

    switch (status) {
      case 'in_stock':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>موجود در انبار ({stock} عدد)</span>
          </span>
        );
      case 'low_stock':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            <span>تنها {stock} عدد باقی‌مانده</span>
          </span>
        );
      case 'out_of_stock':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
            <XCircle className="w-3 h-3 text-rose-600" />
            <span>ناموجود / در حال تولید</span>
          </span>
        );
      case 'pre_order':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200">
            <Clock className="w-3 h-3 text-sky-600" />
            <span>امکان پیش‌سفارش کلینیکی</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-indigo-200 transition-all duration-300 overflow-hidden flex flex-col justify-between p-5 group" dir="rtl">
      {/* Top Image Container with Category Badge & Stock Badge */}
      <div className="relative w-full h-56 bg-slate-50 rounded-xl overflow-hidden mb-4 border border-slate-100 flex items-center justify-center">
        {/* Category Pill Tag */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
          <span className="px-3 py-1 bg-white/95 backdrop-blur-xs text-[var(--color-primary,#3F51B5)] text-xs font-bold rounded-lg shadow-xs border border-indigo-100 flex items-center gap-1">
            <Tag className="w-3 h-3 text-[var(--color-cyan,#0BCCEC)]" />
            {product.category}
          </span>
        </div>

        {/* Visual: Image or SVG Fallback */}
        {product.image && !imgError ? (
          <img
            src={product.image}
            alt={product.title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
        ) : (
          <ProductVisual type={product.svgVisualType} className="h-full w-full" />
        )}

        {/* Quick view hover button */}
        <button
          onClick={() => onOpenSpec(product)}
          className="absolute inset-0 bg-[#212121]/30 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white font-bold text-sm cursor-pointer"
        >
          <span className="bg-white text-slate-800 px-4 py-2 rounded-xl shadow-lg flex items-center gap-1.5 hover:bg-slate-50 transition-colors border border-slate-200 text-xs font-bold">
            <Eye className="w-4 h-4 text-[var(--color-primary,#3F51B5)]" />
            مشخصات کامل
          </span>
        </button>
      </div>

      {/* Product Title, Code & Inventory */}
      <div className="text-center mb-5 space-y-2.5">
        <div className="flex justify-center">
          {getStockBadge()}
        </div>

        <h3
          onClick={() => onOpenSpec(product)}
          className="text-lg sm:text-xl font-bold text-slate-900 hover:text-[var(--color-primary,#3F51B5)] cursor-pointer transition-colors line-clamp-1"
          title={product.title}
        >
          {product.title}
        </h3>

        <div className="flex items-center justify-center gap-2">
          <span className="inline-block font-mono text-xs px-2.5 py-0.5 bg-slate-100 text-slate-600 rounded-md font-semibold tracking-wider border border-slate-200">
            {product.code}
          </span>
          <span className="text-xs text-slate-400 font-brand">
            {product.mainCategoryEn}
          </span>
        </div>

        {/* Central Price Display */}
        <div className="pt-1">
          <span className="text-sm font-bold text-slate-800 font-fa">
            {formatPrice(product.price)}
          </span>
        </div>
      </div>

      {/* Two Action Buttons */}
      <div className="space-y-2.5">
        {/* 1: Download Catalog (PDF) */}
        <button
          onClick={() => onOpenPdf(product)}
          className="w-full py-2.5 px-4 bg-slate-50 hover:bg-indigo-50/60 text-slate-800 hover:text-[var(--color-primary,#3F51B5)] text-sm font-semibold rounded-xl border border-slate-200 hover:border-indigo-200 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Download className="w-4 h-4 text-[var(--color-primary,#3F51B5)]" />
          <span>دانلود کاتالوگ (PDF)</span>
        </button>

        {/* 2: Watch Video Tutorial */}
        <button
          onClick={() => onOpenVideo(product)}
          className="w-full py-2.5 px-4 bg-[#212121] hover:bg-[var(--color-primary,#3F51B5)] active:opacity-90 text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
        >
          <PlayCircle className="w-4 h-4 text-[var(--color-cyan,#0BCCEC)]" />
          <span>مشاهده ویدیوی آموزشی</span>
        </button>
      </div>
    </div>
  );
};
