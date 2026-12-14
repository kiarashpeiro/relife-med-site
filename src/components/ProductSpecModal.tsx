import React, { useEffect, useMemo, useState } from 'react';
import { Product } from '../types';
import { ProductVisual } from './ProductVisual';
import { X, Download, Play, CheckCircle2, Shield, Activity, Layers, Send, Star, TableProperties } from 'lucide-react';

interface ProductSpecModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenPdf: (product: Product) => void;
  onOpenVideo: (product: Product) => void;
  onOpenEnquire: (product: Product) => void;
}

export const ProductSpecModal: React.FC<ProductSpecModalProps> = ({
  product,
  isOpen,
  onClose,
  onOpenPdf,
  onOpenVideo,
  onOpenEnquire,
}) => {
  const gallery = useMemo(() => {
    if (!product) return [] as string[];
    return Array.from(new Set([product.image, ...(product.gallery ?? [])].filter(Boolean)));
  }, [product]);
  const [activeImage, setActiveImage] = useState(0);
  const [imgError, setImgError] = useState(false);
  useEffect(() => { setActiveImage(0); setImgError(false); }, [product?.id]);

  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1e2a32]/60 backdrop-blur-xs animate-fade-in" dir="rtl">
      <div className="relative w-full max-w-4xl bg-[#ffffff] rounded-2xl shadow-2xl border border-[#c9dce5] overflow-hidden max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#d9e6ec] bg-[#eff5f8]">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 bg-[#e3eef3] text-[#245a75] text-xs font-bold rounded-lg border border-[#d9e6ec]">
              {product.category}
            </span>
            <h2 className="text-xl font-bold text-[#1e2a32]">{product.title}</h2>
            <span className="font-mono text-xs px-2 py-0.5 bg-[#e3eef3] text-[#5b6b74] rounded font-semibold border border-[#d9e6ec]">
              {product.code}
            </span>
            {product.featured && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[var(--color-accent,#2e9e7b)] text-white text-[11px] font-extrabold rounded-md">
                <Star className="w-3 h-3 fill-current" />منتخب
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#7d8f99] hover:text-[#1e2a32] hover:bg-[#e3eef3] rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Top Grid: Visual + Quick Overview */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 space-y-3">
              <div className="h-64 bg-slate-50 rounded-2xl overflow-hidden border border-[var(--color-border,#d9e6ec)] flex items-center justify-center p-1">
                {gallery.length > 0 && !imgError ? (
                  <img
                    key={gallery[activeImage]}
                    src={gallery[activeImage]}
                    alt={product.title}
                    loading="lazy"
                    decoding="async"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover rounded-xl animate-fade-in"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <ProductVisual type={product.svgVisualType} className="h-full" />
                )}
              </div>
              {gallery.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="گالری تصاویر محصول">
                  {gallery.map((src, i) => (
                    <button
                      key={src}
                      role="tab"
                      aria-selected={i === activeImage}
                      aria-label={`تصویر ${i + 1} از ${gallery.length}`}
                      onClick={() => { setActiveImage(i); setImgError(false); }}
                      className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        i === activeImage
                          ? 'border-[var(--color-primary,#2f6f8f)] ring-2 ring-[var(--color-cyan,#3a7ca5)]/30'
                          : 'border-[var(--color-border,#d9e6ec)] opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer"
                        className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="md:col-span-7 space-y-4">
              <div>
                <p className="text-xs text-[#2f6f8f] font-bold tracking-wider uppercase mb-1 font-brand">
                  {product.titleEn}
                </p>
                <p className="text-slate-700 text-sm leading-relaxed">
                  {product.fullDesc}
                </p>
                {(product.tags?.length ?? 0) > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {product.tags!.map(tag => <span key={tag} className="rl-chip">{tag}</span>)}
                  </div>
                )}
              </div>

              {/* Price and Stock Tag */}
              <div className="flex flex-wrap items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-500">قیمت مصوب:</span>
                  <span className="text-base font-bold text-slate-900 font-fa">
                    {product.price && product.price > 0
                      ? product.price.toLocaleString('fa-IR') + ' تومان'
                      : 'استعلام قیمت همکار'}
                  </span>
                </div>
                <div className="h-4 w-px bg-slate-200 hidden sm:block" />
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-500">وضعیت انبار:</span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    {product.stockStatus === 'low_stock'
                      ? `تنها ${product.stock ?? 1} عدد باقی‌مانده`
                      : product.stockStatus === 'out_of_stock'
                      ? 'ناموجود'
                      : product.stockStatus === 'pre_order'
                      ? 'پیش‌سفارش'
                      : `موجود در انبار مرکزی (${product.stock ?? 10} عدد)`}
                  </span>
                </div>
              </div>

              {/* Action Buttons inside Spec Modal */}
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => onOpenEnquire(product)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#2f6f8f] hover:bg-[#245a75] text-white rounded-xl text-sm font-semibold transition-all shadow-xs cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#3a7ca5]" />
                  درخواست استعلام و پیش‌فاکتور
                </button>
                <button
                  onClick={() => onOpenPdf(product)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-800 rounded-xl text-sm font-semibold transition-colors border border-slate-200 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#2f6f8f]" />
                  کاتالوگ PDF
                </button>
                <button
                  onClick={() => onOpenVideo(product)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-[#1e2a32] hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 text-[#3a7ca5]" />
                  آموزش بالینی
                </button>
              </div>
            </div>
          </div>

          {/* Editable spec table (v3) */}
          {(product.specTable?.length ?? 0) > 0 && (
            <div className="border-t border-[#d9e6ec] pt-6">
              <h3 className="text-base font-bold text-[#1e2a32] mb-4 flex items-center gap-2">
                <TableProperties className="w-5 h-5 text-[var(--color-primary,#2f6f8f)]" />
                جدول مشخصات
              </h3>
              <div className="overflow-hidden rounded-2xl border border-[var(--color-border,#d9e6ec)]">
                <table className="w-full text-sm">
                  <tbody>
                    {product.specTable!.map((row, idx) => (
                      <tr key={idx} className={idx % 2 ? 'bg-white' : 'bg-[var(--color-surface-muted,#eff5f8)]'}>
                        <th scope="row" className="text-right font-bold text-[var(--color-primary-hover,#245a75)] px-4 py-2.5 w-2/5 align-top border-b border-[var(--color-border,#d9e6ec)]">
                          {row.label}
                        </th>
                        <td className="px-4 py-2.5 text-slate-700 border-b border-[var(--color-border,#d9e6ec)]">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Technical Specs Grid */}
          <div className="border-t border-[#d9e6ec] pt-6">
            <h3 className="text-base font-bold text-[#1e2a32] mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#245a75]" />
              مشخصات فنی و مهندسی بالینی
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-[#eff5f8] p-3.5 rounded-xl border border-[#d9e6ec]">
                <span className="text-xs text-[#7d8f99] block mb-1">ابعاد و وزن</span>
                <p className="text-sm font-semibold text-[#1e2a32]">{product.specs.dimensions}</p>
                <p className="text-xs text-[#245a75] font-medium mt-0.5">{product.specs.weight}</p>
              </div>

              <div className="bg-[#eff5f8] p-3.5 rounded-xl border border-[#d9e6ec]">
                <span className="text-xs text-[#7d8f99] block mb-1">دامنه حرکتی (ROM)</span>
                <p className="text-sm font-semibold text-[#1e2a32]">{product.specs.rangeOfMotion || 'تثبیت کامل زاویه آناتومیک'}</p>
              </div>

              {product.specs.batteryLife && (
                <div className="bg-[#eff5f8] p-3.5 rounded-xl border border-[#d9e6ec]">
                  <span className="text-xs text-[#7d8f99] block mb-1">تغذیه و باتری هوشمند</span>
                  <p className="text-sm font-semibold text-[#1e2a32]">{product.specs.batteryLife}</p>
                </div>
              )}

              <div className="bg-[#eff5f8] p-3.5 rounded-xl border border-[#d9e6ec]">
                <span className="text-xs text-[#7d8f99] block mb-1">سایزبندی موجود</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {product.specs.sizes.map((s, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-[#ffffff] border border-[#c9dce5] text-xs rounded text-[#2c3e47] font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-[#eff5f8] p-3.5 rounded-xl border border-[#d9e6ec] sm:col-span-2">
                <span className="text-xs text-[#7d8f99] block mb-1">مواد و بیوپلیمرهای مصرفی</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {product.specs.materials.map((mat, idx) => (
                    <span key={idx} className="px-2 py-1 bg-[#ffffff] border border-[#d9e6ec] text-xs rounded-md text-[#2c3e47] flex items-center gap-1">
                      <Layers className="w-3 h-3 text-[#2f6f8f]" />
                      {mat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Clinical Indications */}
          <div className="border-t border-[#d9e6ec] pt-6">
            <h3 className="text-base font-bold text-[#1e2a32] mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#245a75]" />
              اندیکاسیون‌های بالینی و موارد تجویز
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {product.specs.clinicalIndications.map((ind, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm text-[#2c3e47] bg-[#eff5f8] p-2.5 rounded-lg border border-[#d9e6ec]">
                  <CheckCircle2 className="w-4 h-4 text-[#245a75] shrink-0 mt-0.5" />
                  <span>{ind}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications Bar */}
          <div className="border-t border-[#d9e6ec] pt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#7d8f99] bg-[#eff5f8] p-3 rounded-xl border border-[#d9e6ec]">
            <span className="font-semibold text-[#1e2a32]">تاییدیه و استانداردهای اخذ شده:</span>
            <div className="flex flex-wrap gap-2">
              {product.specs.certifications.map((cert, idx) => (
                <span key={idx} className="px-2.5 py-1 bg-[#ffffff] border border-[#c9dce5] rounded font-semibold text-[#1e2a32]">
                  ✓ {cert}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
