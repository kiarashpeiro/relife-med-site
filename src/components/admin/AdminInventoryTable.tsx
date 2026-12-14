import { PermanentLinks } from './PermanentLinks';
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import {
  Boxes,
  Coins,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Save,
  Search,
  Download,
  Upload,
  RotateCcw,
  Tag,
  Eye,
  Edit,
  Trash2,
  Plus,
  FileText,
  Video,
  GripVertical,
  Star
} from 'lucide-react';

interface AdminInventoryTableProps {
  onEditProduct: (product: Product) => void;
  onAddNewProduct: () => void;
}

export const AdminInventoryTable: React.FC<AdminInventoryTableProps> = ({
  onEditProduct,
  onAddNewProduct,
}) => {
  const {
    products,
    updateProduct,
    updateProductInventory,
    deleteProduct,
    resetProducts,
    inventoryStats,
    exportDatabaseJSON,
    importDatabaseJSON,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  // Local draft state for quick-editing stock and price
  const [draftRow, setDraftRow] = useState<{
    [id: string]: {
      stock: number;
      stockStatus: Product['stockStatus'];
      price: number;
    };
  }>({});

  const handleRowChange = (
    id: string,
    field: 'stock' | 'stockStatus' | 'price',
    value: any
  ) => {
    const existingDraft = draftRow[id] || {
      stock: products.find((p) => p.id === id)?.stock ?? 10,
      stockStatus: products.find((p) => p.id === id)?.stockStatus ?? 'in_stock',
      price: products.find((p) => p.id === id)?.price ?? 0,
    };

    setDraftRow({
      ...draftRow,
      [id]: {
        ...existingDraft,
        [field]: value,
      },
    });
  };

  const handleSaveRow = (id: string) => {
    const draft = draftRow[id];
    if (!draft) return;

    updateProductInventory(id, draft.stock, draft.stockStatus, draft.price);
    showToast('موجودی و قیمت محصول در دیتابیس مرکزی با موفقیت ثبت گردید.');

    // Clear draft for this row
    const newDrafts = { ...draftRow };
    delete newDrafts[id];
    setDraftRow(newDrafts);
  };

  const handleExportDatabase = () => {
    const json = exportDatabaseJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relife_central_database_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('نسخه پشتیبان پایگاه داده مرکزی با موفقیت دانلود شد.');
  };

  const handleImportDatabase = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const res = importDatabaseJSON(content);
        if (res.success) {
          showToast(res.message);
        } else {
          showToast(res.message || 'خطا در بارگذاری فایل دیتابیس');
        }
      }
    };
    reader.readAsText(file);
  };

  // Display order follows sortOrder (drag-to-reorder writes it); products
  // without one keep their relative order at the end.
  const sortedProducts = [...(products || [])].sort(
    (a, b) =>
      (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER)
  );

  const filteredProducts = sortedProducts.filter((p) => {
    if (!p) return false;
    const title = (p.title || '').toLowerCase();
    const code = (p.code || '').toLowerCase();
    const cat = (p.category || '').toLowerCase();
    const q = (searchQuery || '').toLowerCase().trim();

    const matchesSearch = !q || title.includes(q) || code.includes(q) || cat.includes(q);
    const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;
    const matchesStock = stockFilter === 'all' || p.stockStatus === stockFilter;

    return matchesSearch && matchesCat && matchesStock;
  });

  const categories = Array.from(new Set((products || []).map((p) => p.category).filter(Boolean)));

  // Dragging only makes sense on the full, unfiltered list.
  const canDrag = !searchQuery.trim() && categoryFilter === 'all' && stockFilter === 'all';

  const handleDrop = (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) return;
    const next = [...filteredProducts];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(targetIdx, 0, moved);
    next.forEach((prod, idx) => {
      const order = idx * 10;
      if (prod.sortOrder !== order) updateProduct(prod.id, { sortOrder: order });
    });
    showToast('ترتیب نمایش محصولات ذخیره شد.');
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Central Database Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">کل تجهیزات در پایگاه داده</span>
            <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
              {(inventoryStats?.totalItems ?? inventoryStats?.totalSKUs ?? products.length)} محصول
            </span>
            <span className="text-[11px] text-slate-400">یکپارچه در تمام صفحات</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-[var(--color-primary,#3F51B5)] flex items-center justify-center">
            <Boxes className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">موجود در انبار مرکزی</span>
            <span className="text-2xl font-extrabold text-emerald-700 mt-1 block">
              {(inventoryStats?.inStockCount ?? products.filter(p => p.stockStatus === 'in_stock' || (p.stock || 0) > 5).length)} کالا
            </span>
            <span className="text-[11px] text-emerald-600">آماده تحویل فوری به کلینیک‌ها</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">موجودی رو به اتمام</span>
            <span className="text-2xl font-extrabold text-amber-700 mt-1 block">
              {(inventoryStats?.lowStockCount ?? products.filter(p => p.stockStatus === 'low_stock' || ((p.stock || 0) > 0 && (p.stock || 0) <= 5)).length)} قلم کالا
            </span>
            <span className="text-[11px] text-amber-600">نیازمند دستور تولید جدید</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">ارزش ریالی موجودی انبار</span>
            <span className="text-xl font-extrabold text-slate-900 mt-1 block font-fa">
              {Number(inventoryStats?.totalStockValue ?? inventoryStats?.totalInventoryValue ?? 0).toLocaleString('fa-IR')}
            </span>
            <span className="text-[11px] text-slate-500">تومان (برآورد رسمی)</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center">
            <Coins className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Database Action Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute right-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="جستجوی کد یا نام کالا..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-9 pl-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
          >
            <option value="all">همه دسته‌بندی‌ها</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Stock Filter */}
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
          >
            <option value="all">همه وضعیت‌های انبار</option>
            <option value="in_stock">موجود در انبار</option>
            <option value="low_stock">موجودی رو به اتمام</option>
            <option value="out_of_stock">ناموجود</option>
            <option value="pre_order">پیش‌سفارش</option>
          </select>
        </div>

        {/* Database Utilities */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={onAddNewProduct}
            className="px-4 py-2 bg-[var(--color-primary,#3F51B5)] hover:bg-[#303F9F] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>افزودن محصول جدید</span>
          </button>

          <button
            onClick={handleExportDatabase}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            title="خروجی JSON پایگاه داده مرکزی"
          >
            <Download className="w-3.5 h-3.5" />
            <span>خروجی DB</span>
          </button>

          <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>ورودی JSON</span>
            <input type="file" accept=".json" onChange={handleImportDatabase} className="hidden" />
          </label>

          <button
            onClick={resetProducts}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl cursor-pointer"
            title="بازنشانی دیتابیس محصولات به حالت اولیه"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Central Database Table with Fast Inline Price & Stock Edit */}
      <p className="text-[11px] text-slate-500">
        {canDrag
          ? 'برای تغییر ترتیب نمایش محصولات در سایت، ردیف‌ها را با دستگیرهٔ سمت راست بکشید. ستاره یعنی محصول منتخب صفحه اصلی.'
          : 'برای جابه‌جایی ترتیب محصولات، جستجو و فیلترها را پاک کنید.'}
      </p>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                <th className="py-3.5 px-2 w-8" title="کشیدن برای جابه‌جایی ترتیب"></th>
                <th className="py-3.5 px-4">کالا و کد انبار</th>
                <th className="py-3.5 px-4">دسته‌بندی</th>
                <th className="py-3.5 px-4">قیمت مصوب (تومان)</th>
                <th className="py-3.5 px-4">موجودی انبار</th>
                <th className="py-3.5 px-4">وضعیت</th>
                <th className="py-3.5 px-4">کاتالوگ و ویدیو</th>
                <th className="py-3.5 px-4 text-center">عملیات دیتابیس</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                    هیچ کالایی با فیلترهای انتخابی در پایگاه داده یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product, rowIdx) => {
                  const draft = draftRow[product.id];
                  const currentStock = draft?.stock !== undefined ? draft.stock : product.stock ?? 10;
                  const currentStatus = draft?.stockStatus !== undefined ? draft.stockStatus : product.stockStatus ?? 'in_stock';
                  const currentPrice = draft?.price !== undefined ? draft.price : product.price ?? 0;
                  const isModified = !!draft;

                  return (
                    <tr
                      key={product.id}
                      draggable={canDrag}
                      onDragStart={(e) => {
                        setDragIdx(rowIdx);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        if (!canDrag) return;
                        e.preventDefault();
                        setOverIdx(rowIdx);
                      }}
                      onDragLeave={() => setOverIdx((v) => (v === rowIdx ? null : v))}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleDrop(rowIdx);
                        setDragIdx(null);
                        setOverIdx(null);
                      }}
                      onDragEnd={() => {
                        setDragIdx(null);
                        setOverIdx(null);
                      }}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isModified ? 'bg-amber-50/40' : ''
                      } ${dragIdx === rowIdx ? 'opacity-50' : ''} ${
                        overIdx === rowIdx && dragIdx !== null && dragIdx !== rowIdx
                          ? 'outline outline-2 -outline-offset-2 outline-indigo-400'
                          : ''
                      }`}
                    >
                      {/* Drag handle */}
                      <td className="py-3.5 px-2 text-slate-300">
                        <GripVertical
                          className={`w-4 h-4 ${canDrag ? 'cursor-grab text-slate-400' : ''}`}
                        />
                      </td>
                      {/* Product details */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.title}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <span className="text-[10px] text-slate-400 font-bold">MED</span>
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span className="line-clamp-1">{product.title}</span>
                              {product.featured && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-1.5 py-0.5 shrink-0">
                                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                  منتخب
                                </span>
                              )}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                                {product.code}
                              </span>
                              <span className="text-[11px] text-slate-400 font-brand">
                                {product.mainCategoryEn}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        <span className="inline-flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-md text-[11px]">
                          <Tag className="w-3 h-3 text-slate-400" />
                          {product.category}
                        </span>
                      </td>

                      {/* Price Quick Input */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            step="50000"
                            value={currentPrice}
                            onChange={(e) =>
                              handleRowChange(product.id, 'price', Math.max(0, parseInt(e.target.value) || 0))
                            }
                            className="w-28 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold focus:ring-2 focus:ring-indigo-400 text-slate-900"
                          />
                          <span className="text-[11px] text-slate-400 font-fa">تومان</span>
                        </div>
                      </td>

                      {/* Stock Count Quick Input */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            value={currentStock}
                            onChange={(e) =>
                              handleRowChange(product.id, 'stock', Math.max(0, parseInt(e.target.value) || 0))
                            }
                            className="w-20 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold focus:ring-2 focus:ring-indigo-400 text-slate-900"
                          />
                          <span className="text-[11px] text-slate-400">عدد</span>
                        </div>
                      </td>

                      {/* Stock Status Selector */}
                      <td className="py-3.5 px-4">
                        <select
                          value={currentStatus}
                          onChange={(e) =>
                            handleRowChange(product.id, 'stockStatus', e.target.value as any)
                          }
                          className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-indigo-400"
                        >
                          <option value="in_stock">موجود در انبار</option>
                          <option value="low_stock">موجودی رو به اتمام</option>
                          <option value="out_of_stock">ناموجود / تولید</option>
                          <option value="pre_order">امکان پیش‌سفارش</option>
                        </select>
                      </td>

                      {/* Catalog & Media Status */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1 text-[11px]">
                          <div className="flex items-center gap-1 text-slate-700">
                            <FileText className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span>{product.pdfPages?.length ? `${product.pdfPages.length} صفحه کاتالوگ` : 'بدون کاتالوگ'}</span>
                            {product.catalogPdfUrl && (
                              <span className="w-2 h-2 rounded-full bg-emerald-500" title="لینک PDF کاتالوگ متصل است" />
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-slate-500">
                            <Video className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span>{product.videoSteps?.length ? `${product.videoSteps.length} مرحله ویدیو` : 'بدون ویدیو'}</span>
                            {product.videoUrl && (
                              <span className="w-2 h-2 rounded-full bg-blue-500" title="لینک ویدیوی خارجی متصل است" />
                            )}
                          </div>
                          <PermanentLinks id={product.id} onCopied={showToast} />
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4">
                        {deletingProductId === product.id ? (
                          <div className="flex items-center justify-center gap-1.5 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200">
                            <span className="text-[10px] text-rose-700 font-bold">حذف شود؟</span>
                            <button
                              onClick={() => {
                                deleteProduct(product.id);
                                setDeletingProductId(null);
                                showToast('محصول از پایگاه داده سراسری حذف شد.');
                              }}
                              className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-[10px] font-bold cursor-pointer"
                            >
                              بله
                            </button>
                            <button
                              onClick={() => setDeletingProductId(null)}
                              className="px-2 py-0.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold cursor-pointer"
                            >
                              لغو
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-1.5">
                            {isModified && (
                              <button
                                onClick={() => handleSaveRow(product.id)}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs cursor-pointer animate-pulse"
                                title="ذخیره آنی در پایگاه داده"
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>ذخیره</span>
                              </button>
                            )}

                            <button
                              onClick={() =>
                                updateProduct(product.id, { featured: !product.featured })
                              }
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                product.featured
                                  ? 'text-amber-500 bg-amber-50 hover:bg-amber-100'
                                  : 'text-slate-300 hover:text-amber-500 hover:bg-amber-50'
                              }`}
                              title={
                                product.featured
                                  ? 'حذف از محصولات منتخب صفحه اصلی'
                                  : 'افزودن به محصولات منتخب صفحه اصلی'
                              }
                            >
                              <Star
                                className={`w-4 h-4 ${product.featured ? 'fill-amber-500' : ''}`}
                              />
                            </button>

                            <button
                              onClick={() => onEditProduct(product)}
                              className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                              title="ویرایش کامل کاتالوگ، ویدیو، مشخصات فنی و انبار"
                            >
                              <Edit className="w-3.5 h-3.5" />
                              <span>ویرایش و مدیا</span>
                            </button>

                            <button
                              onClick={() => setDeletingProductId(product.id)}
                              className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                              title="حذف از دیتابیس"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
