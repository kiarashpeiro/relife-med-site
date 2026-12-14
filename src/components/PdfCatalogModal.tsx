import React, { useState } from 'react';
import { Product } from '../types';
import { Logo } from './Logo';
import { X, Download, Printer, ChevronRight, ChevronLeft, FileCheck, ShieldCheck } from 'lucide-react';

interface PdfCatalogModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PdfCatalogModal: React.FC<PdfCatalogModalProps> = ({ product, isOpen, onClose }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen || !product) return null;

  const totalPages = product.pdfPages?.length || 1;

  const handleDownload = () => {
    if (product.catalogPdfUrl) {
      window.open(product.catalogPdfUrl, '_blank');
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
      return;
    }
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1C1C]/80 backdrop-blur-xs animate-fade-in" dir="rtl">
      <div className="relative w-full max-w-3xl bg-[#23211F] rounded-2xl shadow-2xl border border-[#3E3A36] overflow-hidden max-h-[92vh] flex flex-col">
        {/* PDF Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#2B2927] text-[#FDFCF8] border-b border-[#3E3A36]">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-[#C19A6B]/20 text-[#D8B48A] rounded-lg">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm leading-tight text-[#FDFCF8]">
                کاتالوگ رسمی: {product.title} ({product.code})
              </h3>
              <p className="text-xs text-[#A8A29A] font-brand">Relife-Med-Clinical-Catalog-{product.code}.pdf</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              title="چاپ کاتالوگ"
              className="p-2 text-[#C4BEB5] hover:text-[#FDFCF8] hover:bg-[#3E3A36] rounded-lg transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#C19A6B] hover:bg-[#B08958] text-[#1C1C1C] text-xs font-bold rounded-lg transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{downloadSuccess ? 'دریافت شد ✓' : 'دانلود کاتالوگ'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-[#A8A29A] hover:text-[#FDFCF8] hover:bg-[#3E3A36] rounded-lg transition-colors ml-2 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PDF Paper Viewer: real uploaded catalog first, default pages only as fallback */}
        {product.catalogPdfUrl ? (
          <div className="flex-1 bg-[#1C1C1C]/90 min-h-[560px]">
            <iframe
              src={product.catalogPdfUrl}
              title={`کاتالوگ ${product.title}`}
              className="w-full h-full min-h-[560px] border-0"
            />
          </div>
        ) : (
        <div className="p-6 overflow-y-auto flex-1 bg-[#1C1C1C]/90 flex justify-center">
          <div className="w-full max-w-2xl bg-[#FDFCF8] text-[#1C1C1C] rounded-lg shadow-xl p-8 space-y-6 min-h-[560px] flex flex-col justify-between border border-[#E5E0D8]">
            {/* PDF Header */}
            <div>
              <div className="flex items-center justify-between border-b-2 border-[#1C1C1C] pb-4 mb-6">
                <Logo size={32} />
                <div className="text-left text-xs text-[#7A756D] font-mono" dir="ltr">
                  <span className="block font-bold text-[#1C1C1C]">RELIFE MED CLINICAL R&D</span>
                  <span>DOC-REF: RM-{product.code}-REV4</span>
                </div>
              </div>

              {/* PDF Title & Subtitle */}
              <div className="bg-[#FAF9F5] p-4 rounded-lg border-r-4 border-[#C19A6B] mb-6">
                <span className="text-xs font-bold text-[#8C6239] block mb-1">تجهیزات ارتوپدی و توانبخشی هوشمند</span>
                <h1 className="text-2xl font-black text-[#1C1C1C] mb-1">{product.title}</h1>
                <p className="text-xs text-[#5A5752] font-brand">{product.titleEn} - Model Ref {product.code}</p>
              </div>

              {/* Dynamic Page Content */}
              <div className="space-y-5">
                <h3 className="text-sm font-bold text-[#1C1C1C] border-b border-[#E8E3DA] pb-1.5">
                  {product.pdfPages[currentPage]?.title}
                </h3>

                {product.pdfPages[currentPage]?.sections.map((sec, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <h4 className="text-xs font-bold text-[#2B2927]">{sec.heading}</h4>
                    <p className="text-xs leading-relaxed text-[#5A5752] text-justify">
                      {sec.text}
                    </p>
                  </div>
                ))}

                {/* Specs Table */}
                <div className="mt-4 pt-2">
                  <h4 className="text-xs font-bold text-[#2B2927] mb-2">جدول متریال و استانداردها</h4>
                  <table className="w-full text-xs text-right border-collapse">
                    <tbody>
                      <tr className="border-b border-[#E8E3DA] bg-[#FAF9F5]">
                        <td className="p-2 font-bold text-[#5A5752] w-1/3">کد محصول</td>
                        <td className="p-2 font-mono text-[#1C1C1C]">{product.code}</td>
                      </tr>
                      <tr className="border-b border-[#E8E3DA]">
                        <td className="p-2 font-bold text-[#5A5752]">گروه درمانی</td>
                        <td className="p-2 text-[#1C1C1C]">{product.category}</td>
                      </tr>
                      <tr className="border-b border-[#E8E3DA] bg-[#FAF9F5]">
                        <td className="p-2 font-bold text-[#5A5752]">ابعاد و وزن</td>
                        <td className="p-2 text-[#1C1C1C]">{product.specs.dimensions} ({product.specs.weight})</td>
                      </tr>
                      <tr className="border-b border-[#E8E3DA]">
                        <td className="p-2 font-bold text-[#5A5752]">استانداردها</td>
                        <td className="p-2 text-[#1C1C1C]">{product.specs.certifications.join(' | ')}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* PDF Footer on page */}
            <div className="border-t border-[#E8E3DA] pt-4 mt-6 flex items-center justify-between text-[10px] text-[#8A857D]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8C6239]" />
                <span>دارای تاییدیه رسمی اداره کل تجهیزات پزشکی کشور و استاندارد ISO 13485</span>
              </div>
              <span className="font-mono">
                صفحه {currentPage + 1} از {totalPages}
              </span>
            </div>
          </div>
        </div>

        )}
        {/* PDF Page Navigation Footer (fallback pages only) */}
        {!product.catalogPdfUrl && (
        <div className="flex items-center justify-between px-6 py-3 bg-[#2B2927] text-[#FDFCF8] border-t border-[#3E3A36] text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0}
              className="px-2.5 py-1 bg-[#3E3A36] hover:bg-[#4E4842] disabled:opacity-30 disabled:cursor-not-allowed rounded flex items-center gap-1 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
              <span>صفحه قبل</span>
            </button>
            <span className="px-2 text-[#C4BEB5]">
              صفحه {currentPage + 1} از {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={currentPage === totalPages - 1}
              className="px-2.5 py-1 bg-[#3E3A36] hover:bg-[#4E4842] disabled:opacity-30 disabled:cursor-not-allowed rounded flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>صفحه بعد</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          <span className="text-[#A8A29A]">سند رسمی قابل ارجاع کلینیکی</span>
        </div>
        )}
      </div>
    </div>
  );
};
