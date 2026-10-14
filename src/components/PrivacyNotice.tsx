import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const INQUIRY_RETENTION_FA = '۱۲ ماه';

// Short notice shown directly above form submit buttons
export const openPrivacyPolicy = () => window.dispatchEvent(new Event('relife:open-privacy'));

export const FormPrivacyNotice: React.FC<{ onOpenPolicy?: () => void }> = ({ onOpenPolicy = openPrivacyPolicy }) => (
  <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] leading-relaxed text-amber-900">
    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
    <p>
      لطفاً <strong>اطلاعات پزشکی حساس</strong> (مثل تشخیص بیماری، نتیجهٔ آزمایش، تصویر پرونده یا کد ملی بیمار) را در این فرم
      ننویسید؛ برای مشاوره، کارشناس ما با شما تماس می‌گیرد. نام، تلفن، ایمیل و متن پیام شما فقط برای پاسخ به همین درخواست
      روی سرور شرکت در ایران ذخیره و پس از {INQUIRY_RETENTION_FA} خودکار حذف می‌شود.
      {onOpenPolicy && (
        <>
          {' '}
          <button type="button" onClick={onOpenPolicy} className="underline font-semibold cursor-pointer">
            سیاست حریم خصوصی
          </button>
        </>
      )}
    </p>
  </div>
);

// Full policy text (footer modal)
export const PrivacyPolicyContent: React.FC<{ phone: string }> = ({ phone }) => (
  <div className="space-y-3 text-xs leading-relaxed">
    <section>
      <h4 className="font-bold text-sm text-[#1C1C1C] mb-1">چه اطلاعاتی جمع می‌کنیم</h4>
      <p>
        فقط اطلاعاتی که خودتان در فرم «تماس با ما» یا «استعلام قیمت» وارد می‌کنید: نام، نام سازمان، شماره تماس، ایمیل
        (اختیاری)، موضوع و متن پیام، و در استعلام‌ها کد و تعداد محصول. این سایت حساب کاربری، کوکی تبلیغاتی یا ابزار ردیابی
        بازدیدکننده ندارد. تنها کوکی سایت، کوکی نشست ورود مدیر است.
      </p>
    </section>
    <section>
      <h4 className="font-bold text-sm text-[#1C1C1C] mb-1">چرا و چه کسی آن را می‌بیند</h4>
      <p>
        این اطلاعات فقط برای پاسخ به درخواست شما، ارسال پیش‌فاکتور و هماهنگی فروش یا پشتیبانی استفاده می‌شود و فقط کارکنان
        فروش و پشتیبانی شرکت از طریق پنل مدیریت (با رمز عبور) به آن دسترسی دارند. اطلاعات شما فروخته نمی‌شود، برای تبلیغات
        استفاده نمی‌شود و به شخص ثالث داده نمی‌شود، مگر به حکم مرجع قانونی.
      </p>
    </section>
    <section>
      <h4 className="font-bold text-sm text-[#1C1C1C] mb-1">کجا و تا چه مدت نگهداری می‌شود</h4>
      <p>
        داده‌ها روی سرور اختصاصی شرکت در ایران نگهداری می‌شوند. ارتباط با سایت با HTTPS رمزنگاری می‌شود. هر درخواست پس از{' '}
        {INQUIRY_RETENTION_FA} از تاریخ ثبت به‌طور خودکار حذف می‌شود.
      </p>
    </section>
    <section>
      <h4 className="font-bold text-sm text-[#1C1C1C] mb-1">اطلاعات پزشکی</h4>
      <p>
        این فرم‌ها برای ثبت اطلاعات پزشکی طراحی نشده‌اند. لطفاً تشخیص، سوابق درمانی، نتایج آزمایش یا مدارک هویتی بیمار را
        ارسال نکنید. انتخاب تجهیزات باید با نظر پزشک یا فیزیوتراپیست معالج انجام شود.
      </p>
    </section>
    <section>
      <h4 className="font-bold text-sm text-[#1C1C1C] mb-1">مشاهده، اصلاح یا حذف اطلاعات</h4>
      <p>
        برای دریافت، اصلاح یا حذف زودتر اطلاعات خود، با شمارهٔ{' '}
        <a href={`tel:${phone}`} dir="ltr" className="font-mono font-bold underline">
          {phone}
        </a>{' '}
        تماس بگیرید یا از فرم «تماس با ما» با موضوع «حذف اطلاعات» و همان شماره تلفنی که قبلاً ثبت کرده‌اید درخواست دهید.
        کد پیگیری درخواست قبلی به شناسایی سریع‌تر کمک می‌کند. درخواست حذف حداکثر ظرف ۱۰ روز کاری انجام می‌شود.
      </p>
    </section>
    <p className="text-[10px] text-[#8A857D]">آخرین به‌روزرسانی: مهر ۱۴۰۵</p>
  </div>
);
