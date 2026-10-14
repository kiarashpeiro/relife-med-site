import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import { FormPrivacyNotice } from './PrivacyNotice';
import { X, Send, CheckCircle2, Building, User, Mail, Phone, ShoppingBag, ShieldCheck } from 'lucide-react';

interface EnquireModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProduct?: Product | null;
}

export const EnquireModal: React.FC<EnquireModalProps> = ({
  isOpen,
  onClose,
  selectedProduct,
}) => {
  const { products, addInquiry } = useApp();
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [productCode, setProductCode] = useState(selectedProduct?.code || (products[0]?.code || 'TECH-HND-01X'));
  const [quantity, setQuantity] = useState('1');
  const [message, setMessage] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (selectedProduct) {
      setProductCode(selectedProduct.code);
    } else if (products.length > 0 && !productCode) {
      setProductCode(products[0].code);
    }
  }, [selectedProduct, products]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const matchedProd = products.find(p => p.code === productCode);
    let code: string;
    try {
      code = await addInquiry({
      fullName,
      organization,
      phone,
      email,
      productCode,
      productTitle: matchedProd?.title || productCode,
      quantity: Number(quantity) || 1,
      message: message || `درخواست استعلام قیمت و پیش‌فاکتور برای ${matchedProd?.title || productCode}`,
      type: 'inquiry',
      });
    } catch {
      setIsSubmitting(false);
      alert('ارسال درخواست ناموفق بود. لطفاً اطلاعات را بررسی کرده و دوباره تلاش کنید.');
      return;
    }

    setTrackingCode(code);
    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  const handleResetAndClose = () => {
    setIsSubmitted(false);
    onClose();
  };

  const currentProductTitle = products.find(p => p.code === productCode)?.title || productCode;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1C1C]/60 backdrop-blur-xs animate-fade-in" dir="rtl">
      <div className="relative w-full max-w-xl bg-[#FDFCF8] rounded-2xl shadow-2xl border border-[#DCD6CD] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#1C1C1C] text-[#FDFCF8]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C19A6B]" />
            <h2 className="text-base font-bold">استعلام قیمت و درخواست پیش‌فاکتور (Enquire Now)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#A8A29A] hover:text-[#FDFCF8] hover:bg-[#383430] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {isSubmitted ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 bg-[#F2ECE1] text-[#8C6239] rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-[#1C1C1C]">درخواست شما با موفقیت ثبت شد</h3>
              <p className="text-sm text-[#5A5752] max-w-md mx-auto leading-relaxed">
                کارشناسان فنی و بازرگانی ما حداکثر ظرف ۲ ساعت کاری با شما تماس گرفته و پیش‌فاکتور رسمی را ارسال خواهند نمود.
              </p>
              <div className="bg-[#FAF9F5] p-4 rounded-xl border border-[#E5E0D8] text-xs text-[#5A5752] space-y-1 text-right max-w-sm mx-auto">
                <p><strong>کد رهگیری درخواست:</strong> <span className="font-mono text-[#8C6239] font-bold">{trackingCode}</span></p>
                <p><strong>محصول انتخابی:</strong> {currentProductTitle}</p>
                <p><strong>مرکز / متقاضی:</strong> {organization || fullName}</p>
              </div>
              <button
                onClick={handleResetAndClose}
                className="mt-4 px-6 py-2.5 bg-[#1C1C1C] hover:bg-[#383430] text-[#FDFCF8] rounded-lg text-sm font-semibold transition-all shadow-xs cursor-pointer"
              >
                بستن پنجره
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A4641] mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#8C6239]" />
                    نام و نام خانوادگی <span className="text-[#C19A6B]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثال: دکتر رضایی"
                    className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#DCD6CD] rounded-lg text-sm text-[#1C1C1C] placeholder:text-[#8A857D] focus:outline-none focus:ring-2 focus:ring-[#C19A6B] focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A4641] mb-1.5 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-[#8C6239]" />
                    سازمان / مرکز درمانی / کلینیک
                  </label>
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="نام بیمارستان یا مرکز فیزیوتراپی"
                    className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#DCD6CD] rounded-lg text-sm text-[#1C1C1C] placeholder:text-[#8A857D] focus:outline-none focus:ring-2 focus:ring-[#C19A6B] focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A4641] mb-1.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#8C6239]" />
                    شماره تماس مستقیم <span className="text-[#C19A6B]">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="۰۹۱۲... یا ۰۲۱..."
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#DCD6CD] rounded-lg text-sm text-right text-[#1C1C1C] placeholder:text-[#8A857D] focus:outline-none focus:ring-2 focus:ring-[#C19A6B] focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A4641] mb-1.5 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#8C6239]" />
                    ایمیل سازمانی
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="info@hospital.com"
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#DCD6CD] rounded-lg text-sm text-right text-[#1C1C1C] placeholder:text-[#8A857D] focus:outline-none focus:ring-2 focus:ring-[#C19A6B] focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#4A4641] mb-1.5">
                    انتخاب مدل تجهیزات
                  </label>
                  <select
                    value={productCode}
                    onChange={(e) => setProductCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#DCD6CD] rounded-lg text-sm text-[#1C1C1C] focus:outline-none focus:ring-2 focus:ring-[#C19A6B] focus:bg-white transition-all cursor-pointer"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.code}>
                        {p.title} ({p.code})
                      </option>
                    ))}
                    <option value="ALL">سفارش پکیج کامل تجهیزات ارتوپدی</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A4641] mb-1.5">
                    تعداد مورد نیاز
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#DCD6CD] rounded-lg text-sm text-[#1C1C1C] focus:outline-none focus:ring-2 focus:ring-[#C19A6B] focus:bg-white transition-all text-center font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A4641] mb-1.5">
                  توضیحات تکمیلی یا نیازهای کلینیکی خاص
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={2000}
                  placeholder="نکات مربوط به سایزبندی، شرایط تحویل یا درخواست تست بالینی در مرکز..."
                  className="w-full px-3.5 py-2.5 bg-[#FAF9F5] border border-[#DCD6CD] rounded-lg text-sm text-[#1C1C1C] placeholder:text-[#8A857D] focus:outline-none focus:ring-2 focus:ring-[#C19A6B] focus:bg-white transition-all resize-none"
                />
              </div>

              <FormPrivacyNotice />

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-1.5 text-xs text-[#7A756D]">
                  <ShieldCheck className="w-4 h-4 text-[#8C6239]" />
                  <span>تضمین اصالت کالا و گارانتی معتبر شرکتی ۲۴ ماهه</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-6 py-2.5 bg-[#1C1C1C] hover:bg-[#383430] text-[#FDFCF8] rounded-lg text-sm font-semibold transition-all shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#C19A6B]" />
                  <span>{isSubmitting ? 'در حال ارسال...' : 'ارسال استعلام'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
