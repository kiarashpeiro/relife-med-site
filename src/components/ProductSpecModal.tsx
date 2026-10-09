import React from 'react';
import { Product } from '../types';
import { ProductVisual } from './ProductVisual';
import { X, Download, Play, CheckCircle2, Shield, Activity, Cpu, Layers, FileText, Send } from 'lucide-react';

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
  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1C1C]/60 backdrop-blur-xs animate-fade-in" dir="rtl">
      <div className="relative w-full max-w-4xl bg-[#FDFCF8] rounded-2xl shadow-2xl border border-[#DCD6CD] overflow-hidden max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E3DA] bg-[#FAF9F5]">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 bg-[#F2ECE1] text-[#8C6239] text-xs font-bold rounded-lg border border-[#E5DDD0]">
              {product.category}
            </span>
            <h2 className="text-xl font-bold text-[#1C1C1C]">{product.title}</h2>
            <span className="font-mono text-xs px-2 py-0.5 bg-[#F0ECE4] text-[#5A5752] rounded font-semibold border border-[#E2DDD3]">
              {product.code}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#7A756D] hover:text-[#1C1C1C] hover:bg-[#F2ECE1] rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Top Grid: Visual + Quick Overview */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 h-64 bg-slate-50 rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center p-1">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-full h-full object-cover rounded-lg"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <ProductVisual type={product.svgVisualType} className="h-full" />
              )}
            </div>

            <div className="md:col-span-7 space-y-4">
              <div>
                <p className="text-xs text-[#3F51B5] font-bold tracking-wider uppercase mb-1 font-brand">
                  {product.titleEn}
                </p>
                <p className="text-slate-700 text-sm leading-relaxed">
                  {product.fullDesc}
                </p>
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
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#3F51B5] hover:bg-[#303F9F] text-white rounded-xl text-sm font-semibold transition-all shadow-xs cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#0BCCEC]" />
                  درخواست استعلام و پیش‌فاکتور
                </button>
                <button
                  onClick={() => onOpenPdf(product)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-800 rounded-xl text-sm font-semibold transition-colors border border-slate-200 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#3F51B5]" />
                  کاتالوگ PDF
                </button>
                <button
                  onClick={() => onOpenVideo(product)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-[#212121] hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 text-[#0BCCEC]" />
                  آموزش بالینی
                </button>
              </div>
            </div>
          </div>

          {/* Technical Specs Grid */}
          <div className="border-t border-[#E8E3DA] pt-6">
            <h3 className="text-base font-bold text-[#1C1C1C] mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#8C6239]" />
              مشخصات فنی و مهندسی بالینی
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-[#FAF9F5] p-3.5 rounded-xl border border-[#E5E0D8]">
                <span className="text-xs text-[#8A857D] block mb-1">ابعاد و وزن</span>
                <p className="text-sm font-semibold text-[#1C1C1C]">{product.specs.dimensions}</p>
                <p className="text-xs text-[#8C6239] font-medium mt-0.5">{product.specs.weight}</p>
              </div>

              <div className="bg-[#FAF9F5] p-3.5 rounded-xl border border-[#E5E0D8]">
                <span className="text-xs text-[#8A857D] block mb-1">دامنه حرکتی (ROM)</span>
                <p className="text-sm font-semibold text-[#1C1C1C]">{product.specs.rangeOfMotion || 'تثبیت کامل زاویه آناتومیک'}</p>
              </div>

              {product.specs.batteryLife && (
                <div className="bg-[#FAF9F5] p-3.5 rounded-xl border border-[#E5E0D8]">
                  <span className="text-xs text-[#8A857D] block mb-1">تغذیه و باتری هوشمند</span>
                  <p className="text-sm font-semibold text-[#1C1C1C]">{product.specs.batteryLife}</p>
                </div>
              )}

              <div className="bg-[#FAF9F5] p-3.5 rounded-xl border border-[#E5E0D8]">
                <span className="text-xs text-[#8A857D] block mb-1">سایزبندی موجود</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {product.specs.sizes.map((s, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-[#FDFCF8] border border-[#DCD6CD] text-xs rounded text-[#2B2927] font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-[#FAF9F5] p-3.5 rounded-xl border border-[#E5E0D8] sm:col-span-2">
                <span className="text-xs text-[#8A857D] block mb-1">مواد و بیوپلیمرهای مصرفی</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {product.specs.materials.map((mat, idx) => (
                    <span key={idx} className="px-2 py-1 bg-[#FDFCF8] border border-[#E5E0D8] text-xs rounded-md text-[#2B2927] flex items-center gap-1">
                      <Layers className="w-3 h-3 text-[#C19A6B]" />
                      {mat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Clinical Indications */}
          <div className="border-t border-[#E8E3DA] pt-6">
            <h3 className="text-base font-bold text-[#1C1C1C] mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#8C6239]" />
              اندیکاسیون‌های بالینی و موارد تجویز
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {product.specs.clinicalIndications.map((ind, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm text-[#2B2927] bg-[#F4EFEA] p-2.5 rounded-lg border border-[#E5E0D8]">
                  <CheckCircle2 className="w-4 h-4 text-[#8C6239] shrink-0 mt-0.5" />
                  <span>{ind}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications Bar */}
          <div className="border-t border-[#E8E3DA] pt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#7A756D] bg-[#FAF9F5] p-3 rounded-xl border border-[#E5E0D8]">
            <span className="font-semibold text-[#1C1C1C]">تاییدیه و استانداردهای اخذ شده:</span>
            <div className="flex flex-wrap gap-2">
              {product.specs.certifications.map((cert, idx) => (
                <span key={idx} className="px-2.5 py-1 bg-[#FDFCF8] border border-[#DCD6CD] rounded font-semibold text-[#1C1C1C]">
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
