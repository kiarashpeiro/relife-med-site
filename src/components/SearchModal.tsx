import React, { useState, useMemo } from 'react';
import { Product } from '../types';
import { PRODUCTS_DATA } from '../data/products';
import { Search, X, ChevronLeft, FileText, ArrowRight } from 'lucide-react';
import { ProductVisual } from './ProductVisual';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectProduct,
}) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (!query.trim()) return PRODUCTS_DATA;
    const q = query.toLowerCase();
    return PRODUCTS_DATA.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.titleEn.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-[#1C1C1C]/60 backdrop-blur-xs animate-fade-in" dir="rtl">
      <div className="relative w-full max-w-2xl bg-[#FDFCF8] rounded-2xl shadow-2xl border border-[#DCD6CD] overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Header */}
        <div className="p-4 border-b border-[#E8E3DA] flex items-center gap-3 bg-[#FAF9F5]">
          <Search className="w-5 h-5 text-[#8C6239] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="نام قطعه، کد محصول، یا گروه درمانی (مثلاً: TECH-LEG-02Y)..."
            className="w-full bg-transparent border-none text-sm sm:text-base text-[#1C1C1C] placeholder:text-[#8A857D] focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 text-[#8A857D] hover:text-[#1C1C1C] cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          )}
          <button onClick={onClose} className="p-1.5 text-[#8A857D] hover:text-[#1C1C1C] rounded-lg cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results List */}
        <div className="p-4 overflow-y-auto space-y-2 flex-1">
          {results.length > 0 ? (
            results.map((product) => (
              <div
                key={product.id}
                onClick={() => {
                  onSelectProduct(product);
                  onClose();
                }}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-[#F2ECE1] border border-transparent hover:border-[#E5DDD0] transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 bg-[#F3EFE8] rounded-lg overflow-hidden shrink-0 border border-[#E5E0D8] flex items-center justify-center p-1">
                    <ProductVisual type={product.svgVisualType} className="w-full h-full" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#1C1C1C] group-hover:text-[#8C6239] transition-colors">
                      {product.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-mono text-[11px] font-bold text-[#7A756D] bg-[#F0ECE4] px-1.5 py-0.5 rounded border border-[#E2DDD3]">
                        {product.code}
                      </span>
                      <span className="text-xs text-[#8C6239] font-semibold">{product.category}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs text-[#8A857D] group-hover:text-[#8C6239] font-semibold">
                  <span>مشاهده</span>
                  <ChevronLeft className="w-4 h-4" />
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-[#7A756D] text-sm">
              نتیجه‌ای برای «{query}» یافت نشد.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
