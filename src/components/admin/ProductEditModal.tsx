import React, { useRef, useState } from 'react';
import { Product, ProductSpec, MainCategoryType, StockStatus } from '../../types';
import { apiUpload, ApiError } from '../../utils/api';
import {
  X,
  Plus,
  Trash2,
  FileText,
  Video,
  Activity,
  Package,
  Layers,
  Shield,
  Clock,
  Save,
  Link,
  Info,
  CheckCircle2,
  HelpCircle,
  Images,
  Star,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Upload,
  Loader2,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { Toggle, readImageFile } from './adminShared';
import { AdminPreview } from './AdminPreview';

interface ProductEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onSave: (productData: Omit<Product, 'id'>) => void;
  allProductsCount: number;
}

type TabKey = 'general' | 'specs' | 'catalog' | 'video' | 'rich';

export const ProductEditModal: React.FC<ProductEditModalProps> = ({
  isOpen,
  onClose,
  product,
  onSave,
  allProductsCount,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('general');

  // General Fields
  const [title, setTitle] = useState(product?.title || '');
  const [titleEn, setTitleEn] = useState(product?.titleEn || '');
  const [code, setCode] = useState(product?.code || `TECH-MED-0${allProductsCount + 1}`);
  const [mainCategory, setMainCategory] = useState<MainCategoryType>(
    product?.mainCategory || 'آتل‌ها'
  );
  const [category, setCategory] = useState(product?.category || 'دست');
  const [categoryEn, setCategoryEn] = useState(product?.categoryEn || 'Hand');
  const [shortDesc, setShortDesc] = useState(product?.shortDesc || '');
  const [fullDesc, setFullDesc] = useState(product?.fullDesc || '');
  const [image, setImage] = useState(
    product?.image ||
      'https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?auto=format&fit=crop&w=600&q=80'
  );
  const [svgVisualType, setSvgVisualType] = useState<Product['svgVisualType']>(
    product?.svgVisualType || 'hand_splint'
  );
  const [price, setPrice] = useState<number>(product?.price ?? 2450000);
  const [stock, setStock] = useState<number>(product?.stock ?? 10);
  const [stockStatus, setStockStatus] = useState<StockStatus>(
    product?.stockStatus || 'in_stock'
  );
  const [discountPercent, setDiscountPercent] = useState<number>(
    product?.discountPercent ?? 0
  );
  const [isPriceOnInquiry, setIsPriceOnInquiry] = useState<boolean>(
    product?.isPriceOnInquiry ?? false
  );

  // Specs Fields
  const [dimensions, setDimensions] = useState(
    product?.specs?.dimensions || '۲۰ × ۱۰ × ۵ سانتی‌متر'
  );
  const [weight, setWeight] = useState(product?.specs?.weight || '۱۵۰ گرم');
  const [materialsText, setMaterialsText] = useState(
    (product?.specs?.materials || [
      'پلیمر زیست‌سازگار درجه پزشکی',
      'پارچه تنفسی ضدحساسیت',
    ]).join('\n')
  );
  const [sizesText, setSizesText] = useState(
    (product?.specs?.sizes || ['Small (S)', 'Medium (M)', 'Large (L)']).join('\n')
  );
  const [certificationsText, setCertificationsText] = useState(
    (product?.specs?.certifications || ['ISO 13485:2016', 'CE Mark Class IIa']).join('\n')
  );
  const [indicationsText, setIndicationsText] = useState(
    (product?.specs?.clinicalIndications || [
      'تثبیت پس از تروما و جراحی',
      'فیزیوتراپی و اصلاح بیومکانیکی',
    ]).join('\n')
  );
  const [rangeOfMotion, setRangeOfMotion] = useState(
    product?.specs?.rangeOfMotion || 'تثبیت کامل زاویه آناتومیک'
  );
  const [batteryLife, setBatteryLife] = useState(
    product?.specs?.batteryLife || ''
  );
  const [sensorsText, setSensorsText] = useState(
    (product?.specs?.sensors || []).join('\n')
  );

  // Catalog (PDF Pages) & Uploaded PDF File (stored on this server)
  const [catalogPdfUrl, setCatalogPdfUrl] = useState(product?.catalogPdfUrl || '');
  const catalogFileInputRef = useRef<HTMLInputElement | null>(null);
  const [catalogFileName, setCatalogFileName] = useState('');
  const [catalogFileSize, setCatalogFileSize] = useState<number | null>(null);
  const [catalogUploading, setCatalogUploading] = useState(false);
  const [catalogError, setCatalogError] = useState('');
  const [pdfPages, setPdfPages] = useState<
    {
      title: string;
      sections: { heading: string; text: string }[];
    }[]
  >(
    product?.pdfPages && product.pdfPages.length > 0
      ? JSON.parse(JSON.stringify(product.pdfPages))
      : [
          {
            title: `کاتالوگ رسمی و معرفی بالینی`,
            sections: [
              {
                heading: '۱. معرفی بیومکانیک و اهداف درمانی',
                text: 'این تجهیز ارتوپدی به منظور تثبیت مفاصل آسیب‌دیده با رعایت کامل راستای آناتومیکال طراحی شده است.',
              },
              {
                heading: '۲. مشخصات ساختاری و مواد سازگار زیستی',
                text: 'پلیمرهای به کار رفته دارای انعطاف‌پذیری هوشمند در برابر تنش‌های کششی و قابلیت شست‌وشو هستند.',
              },
            ],
          },
        ]
  );

  // Video Fields & Steps
  const [videoUrl, setVideoUrl] = useState(product?.videoUrl || '');
  const [videoSteps, setVideoSteps] = useState<
    {
      time: string;
      title: string;
      description: string;
    }[]
  >(
    product?.videoSteps && product.videoSteps.length > 0
      ? JSON.parse(JSON.stringify(product.videoSteps))
      : [
          {
            time: '۰۰:۱۵',
            title: 'مرحله ۱: بررسی وضعیت عضو و راحتی بیمار',
            description: 'بررسی پوست و مفاصل مجاور جهت اطمینان از عدم ایجاد فشار موضعی.',
          },
          {
            time: '۰۱:۰۰',
            title: 'مرحله ۲: قرارگیری و بستن استرپ‌های تثبیت‌کننده',
            description: 'بستن بندهای تنظیمی متناسب با تورم اولیه عضو و اصلاح زاویه حرکت.',
          },
        ]
  );

  const [imageError, setImageError] = useState('');

  // v3: gallery, spec table, tags, featured, slug & SEO
  const [gallery, setGallery] = useState<string[]>(product?.gallery ? [...product.gallery] : []);
  const [specTable, setSpecTable] = useState<{ label: string; value: string }[]>(
    product?.specTable ? product.specTable.map((r) => ({ ...r })) : []
  );
  const [tagsText, setTagsText] = useState((product?.tags || []).join('، '));
  const [featured, setFeatured] = useState<boolean>(product?.featured ?? false);
  const [slug, setSlug] = useState(product?.slug || '');
  const [seoTitle, setSeoTitle] = useState(product?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(product?.seoDescription || '');
  const [galleryError, setGalleryError] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  // Hosts the server accepts for linked images (keep in sync with IMAGE_HOSTS in server/validate.mjs)
  const ALLOWED_IMAGE_HOSTS = ['images.unsplash.com', 'i.ibb.co', 'i.postimg.cc'];

  const imageLinkProblem = (value: string): string => {
    const v = value.trim();
    if (!v || v.startsWith('data:image/')) return '';
    if (v.startsWith('/') && !v.startsWith('//')) return '';
    try {
      const u = new URL(v);
      if (u.protocol === 'https:' && ALLOWED_IMAGE_HOSTS.includes(u.hostname)) return '';
    } catch {
      return 'این متن یک آدرس معتبر نیست. فقط خود لینک عکس را وارد کنید (بدون کد HTML).';
    }
    return `این لینک پذیرفته نمی‌شود. فقط لینک مستقیم از ${ALLOWED_IMAGE_HOSTS.join('، ')} یا آدرس داخلی سایت (مثل /images/photo.jpg) مجاز است. می‌توانید عکس را با دکمه «انتخاب عکس از دستگاه» بارگذاری کنید.`;
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImageError('');
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      setImageError('فقط فایل PNG، JPG یا WebP قابل قبول است.');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setImageError('خواندن فایل ناموفق بود.');
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => setImageError('این فایل به‌عنوان عکس باز نشد.');
      img.onload = () => {
        const MAX = 1200;
        const scale = Math.min(1, MAX / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setImageError('مرورگر از پردازش عکس پشتیبانی نمی‌کند.');
          return;
        }
        // Transparent PNGs get a white background, because the result is stored as JPEG
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        let quality = 0.82;
        let out = canvas.toDataURL('image/jpeg', quality);
        while (out.length > 400_000 && quality > 0.45) {
          quality -= 0.1;
          out = canvas.toDataURL('image/jpeg', quality);
        }
        if (out.length > 2_900_000) {
          setImageError('عکس بیش از حد بزرگ است.');
          return;
        }
        setImage(out);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Upload the catalogue PDF file directly to this server (no external link needed)
  const handleCatalogFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCatalogError('');
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (!isPdf) {
      setCatalogError('فقط فایل PDF قابل قبول است.');
      return;
    }
    if (file.size === 0) {
      setCatalogError('فایل انتخاب‌شده خالی است.');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setCatalogError('حجم فایل PDF بیش از حد مجاز است (حداکثر ۲۰ مگابایت).');
      return;
    }
    setCatalogUploading(true);
    try {
      const res = await apiUpload<{ ok: boolean; url: string; size: number }>(
        '/admin/catalog-pdf',
        file,
        'application/pdf'
      );
      setCatalogPdfUrl(res.url);
      setCatalogFileName(file.name);
      setCatalogFileSize(res.size);
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      if (status === 413) {
        setCatalogError('حجم فایل PDF بیش از حد مجاز است (حداکثر ۲۰ مگابایت).');
      } else if (status === 401) {
        setCatalogError('نشست مدیریت منقضی شده است. لطفاً دوباره وارد شوید.');
      } else if (status === 400) {
        setCatalogError('فایل انتخاب‌شده یک PDF معتبر نیست.');
      } else {
        setCatalogError('بارگذاری فایل ناموفق بود. لطفاً دوباره تلاش کنید.');
      }
    } finally {
      setCatalogUploading(false);
    }
  };

  const handleRemoveCatalogFile = () => {
    setCatalogPdfUrl('');
    setCatalogFileName('');
    setCatalogFileSize(null);
    setCatalogError('');
  };

  if (!isOpen) return null;

  // Catalog Helper Handlers
  const handleAddPdfPage = () => {
    setPdfPages([
      ...pdfPages,
      {
        title: `صفحه ${pdfPages.length + 1}: راهنمای تکمیلی`,
        sections: [
          {
            heading: 'عنوان بخش جدید',
            text: 'توضیحات و دستورالعمل‌های تکمیلی مربوط به این بخش را در این قسمت وارد فرمایید.',
          },
        ],
      },
    ]);
  };

  const handleRemovePdfPage = (pageIdx: number) => {
    if (pdfPages.length <= 1) {
      alert('حداقل یک صفحه کاتالوگ باید در مشخصات محصول وجود داشته باشد.');
      return;
    }
    setPdfPages(pdfPages.filter((_, idx) => idx !== pageIdx));
  };

  const handleUpdatePageTitle = (pageIdx: number, newTitle: string) => {
    const updated = [...pdfPages];
    updated[pageIdx].title = newTitle;
    setPdfPages(updated);
  };

  const handleAddSection = (pageIdx: number) => {
    const updated = [...pdfPages];
    updated[pageIdx].sections.push({
      heading: 'سرفصل جدید',
      text: 'متن توضیحات این سرفصل...',
    });
    setPdfPages(updated);
  };

  const handleRemoveSection = (pageIdx: number, secIdx: number) => {
    const updated = [...pdfPages];
    if (updated[pageIdx].sections.length <= 1) {
      alert('هر صفحه کاتالوگ حداقل باید یک بخش داشته باشد.');
      return;
    }
    updated[pageIdx].sections = updated[pageIdx].sections.filter((_, idx) => idx !== secIdx);
    setPdfPages(updated);
  };

  const handleUpdateSection = (
    pageIdx: number,
    secIdx: number,
    field: 'heading' | 'text',
    value: string
  ) => {
    const updated = [...pdfPages];
    updated[pageIdx].sections[secIdx][field] = value;
    setPdfPages(updated);
  };

  // Video Steps Helper Handlers
  const handleAddVideoStep = () => {
    setVideoSteps([
      ...videoSteps,
      {
        time: '۰۲:۰۰',
        title: `مرحله ${videoSteps.length + 1}: تنظیمات تکمیلی`,
        description: 'شرح عملکرد بالینی و نحوه نظارت بر فرآیند درمان.',
      },
    ]);
  };

  const handleRemoveVideoStep = (stepIdx: number) => {
    if (videoSteps.length <= 1) {
      alert('حداقل یک مرحله ویدیویی باید ثبت شده باشد.');
      return;
    }
    setVideoSteps(videoSteps.filter((_, idx) => idx !== stepIdx));
  };

  const handleUpdateVideoStep = (
    stepIdx: number,
    field: 'time' | 'title' | 'description',
    value: string
  ) => {
    const updated = [...videoSteps];
    updated[stepIdx][field] = value;
    setVideoSteps(updated);
  };

  // Form Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (catalogUploading) {
      setActiveTab('catalog');
      setCatalogError('بارگذاری فایل کاتالوگ هنوز تمام نشده است؛ لطفاً چند لحظه صبر کنید.');
      return;
    }

    if (imageLinkProblem(image)) {
      setActiveTab('general');
      setImageError(imageLinkProblem(image));
      return;
    }

    const cleanGallery = gallery.map((g) => g.trim()).filter(Boolean).slice(0, 12);
    const badGallery = cleanGallery.find((g) => imageLinkProblem(g));
    if (badGallery) {
      setActiveTab('rich');
      setGalleryError(imageLinkProblem(badGallery));
      return;
    }
    const cleanSlug = slug.trim().toLowerCase();
    if (cleanSlug && !/^[a-z0-9-]{1,80}$/.test(cleanSlug)) {
      setActiveTab('rich');
      setGalleryError('اسلاگ (نشانی صفحه محصول) فقط می‌تواند حروف کوچک انگلیسی، عدد و خط تیره داشته باشد.');
      return;
    }
    setGalleryError('');

    const parseLines = (text: string) =>
      text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

    const materials = parseLines(materialsText);
    const sizes = parseLines(sizesText);
    const certifications = parseLines(certificationsText);
    const clinicalIndications = parseLines(indicationsText);
    const sensors = parseLines(sensorsText);

    const mainCategoryEn =
      mainCategory === 'زخم‌تراپی'
        ? 'Wound Therapy'
        : mainCategory === 'ربات فیزیوتراپی'
        ? 'Physiotherapy Robotics'
        : 'Splints';

    const specs: ProductSpec = {
      dimensions: dimensions || 'استاندارد بالینی',
      weight: weight || 'سبک وزن',
      materials: materials.length ? materials : ['پلیمر درجه پزشکی زیست‌سازگار'],
      sizes: sizes.length ? sizes : ['Small (S)', 'Medium (M)', 'Large (L)'],
      certifications: certifications.length
        ? certifications
        : ['ISO 13485:2016', 'CE Mark Class IIa'],
      clinicalIndications: clinicalIndications.length
        ? clinicalIndications
        : ['توانبخشی ارتوپدی و اصلاح بیومکانیکی'],
      rangeOfMotion: rangeOfMotion || undefined,
      batteryLife: batteryLife || undefined,
      sensors: sensors.length ? sensors : undefined,
    };

    const productPayload: Omit<Product, 'id'> = {
      title,
      titleEn: titleEn || title,
      code: code.toUpperCase().trim(),
      mainCategory,
      mainCategoryEn,
      category,
      categoryEn: categoryEn || category,
      shortDesc,
      fullDesc: fullDesc || shortDesc,
      image:
        image ||
        'https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?auto=format&fit=crop&w=600&q=80',
      svgVisualType,
      price: Math.max(0, price),
      isPriceOnInquiry,
      stock: Math.max(0, stock),
      stockStatus,
      discountPercent: discountPercent > 0 ? discountPercent : undefined,
      videoUrl: videoUrl.trim() || undefined,
      catalogPdfUrl: catalogPdfUrl.trim() || undefined,
      specs,
      pdfPages,
      videoSteps,
      slug: cleanSlug || undefined,
      gallery: cleanGallery,
      tags: tagsText.split(/[،,\n]/).map((t) => t.trim()).filter(Boolean).slice(0, 20),
      featured,
      sortOrder: product?.sortOrder,
      specTable: specTable
        .map((r) => ({ label: r.label.trim(), value: r.value.trim() }))
        .filter((r) => r.label || r.value)
        .slice(0, 40),
      seoTitle: seoTitle.trim() || undefined,
      seoDescription: seoDescription.trim() || undefined,
    };

    onSave(productPayload);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      dir="rtl"
    >
      <div className={`relative w-full ${showPreview ? 'max-w-6xl' : 'max-w-4xl'} bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh] transition-all`}>
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[var(--color-primary,#3F51B5)]/30 text-[var(--color-cyan,#0BCCEC)] rounded-xl">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>{product ? `ویرایش جامع محصول: ${product.title}` : 'افزودن تجهیز جدید به پایگاه داده مرکزی'}</span>
                {product && (
                  <span className="text-xs px-2 py-0.5 bg-slate-800 text-[var(--color-cyan,#0BCCEC)] font-mono rounded border border-slate-700">
                    {product.code}
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                مدیریت کامل مشخصات عمومی، کاتالوگ PDF، ویدیو و پارامترهای مهندسی بالینی
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              پیش‌نمایش زنده
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Tabs Header */}
        <div className="flex items-center gap-2 px-6 py-2.5 bg-slate-100 border-b border-slate-200 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'general'
                ? 'bg-white text-[var(--color-primary,#3F51B5)] shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>مشخصات عمومی و انبار/قیمت</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('specs')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'specs'
                ? 'bg-white text-[var(--color-primary,#3F51B5)] shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>مشخصات فنی و مهندسی بالینی</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'catalog'
                ? 'bg-white text-[var(--color-primary,#3F51B5)] shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <FileText className="w-4 h-4 text-emerald-600" />
            <span>کاتالوگ‌ها و صفحات PDF</span>
            <span className="text-[10px] px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded-full font-mono">
              {pdfPages.length} صفحه
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('video')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'video'
                ? 'bg-white text-[var(--color-primary,#3F51B5)] shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Video className="w-4 h-4 text-cyan-600" />
            <span>ویدیوی آموزشی و مراحل بالینی</span>
            <span className="text-[10px] px-1.5 py-0.2 bg-cyan-100 text-cyan-800 rounded-full font-mono">
              {videoSteps.length} گام
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('rich')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'rich'
                ? 'bg-white text-[var(--color-primary,#3F51B5)] shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Images className="w-4 h-4 text-amber-600" />
            <span>گالری، جدول مشخصات و سئو</span>
            {featured && <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />}
            <span className="text-[10px] px-1.5 py-0.2 bg-amber-100 text-amber-800 rounded-full font-mono">
              {gallery.filter(Boolean).length} عکس
            </span>
          </button>
        </div>

        {/* Modal Body & Forms */}
        <div className="flex-1 flex min-h-0">
        <form onSubmit={handleSubmit} className="flex-1 min-w-0 overflow-y-auto p-6 space-y-5 text-xs">
          {/* TAB 1: General & Inventory */}
          {activeTab === 'general' && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">نام فارسی محصول *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="مثال: آتل بیومکانیکال زانو"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:border-[var(--color-primary,#3F51B5)] outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">نام انگلیسی محصول</label>
                  <input
                    type="text"
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    placeholder="e.g. Biomechanical Knee Splint"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-brand text-slate-900 focus:bg-white focus:border-[var(--color-primary,#3F51B5)] outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">کد محصول / بارکد انبار *</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:bg-white focus:border-[var(--color-primary,#3F51B5)] outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">دپارتمان اصلی کاتالوگ</label>
                  <select
                    value={mainCategory}
                    onChange={(e) => setMainCategory(e.target.value as MainCategoryType)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:border-[var(--color-primary,#3F51B5)] outline-hidden"
                  >
                    <option value="آتل‌ها">آتل‌ها (Splints & Orthoses)</option>
                    <option value="زخم‌تراپی">زخم‌تراپی (Wound Care & NPWT)</option>
                    <option value="ربات فیزیوتراپی">ربات فیزیوتراپی (Robotics & CPM)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">عضو تحت پوشش (دسته‌بندی)</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="مثال: دست، پا، زانو، گردن، وکیوم‌تراپی"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:border-[var(--color-primary,#3F51B5)] outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">نام انگلیسی دسته‌بندی</label>
                  <input
                    type="text"
                    value={categoryEn}
                    onChange={(e) => setCategoryEn(e.target.value)}
                    placeholder="e.g. Hand, Knee, Wound Care"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-brand text-slate-900 focus:bg-white focus:border-[var(--color-primary,#3F51B5)] outline-hidden"
                  />
                </div>
              </div>

              {/* Pricing & Stock Card */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[var(--color-primary,#3F51B5)]" />
                  <span>تنظیمات قیمت و موجودی انبار مرکزی</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">قیمت مصوب کالا (تومان)</label>
                    <input
                      type="number"
                      min="0"
                      step="50000"
                      value={price}
                      onChange={(e) => setPrice(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900"
                    />
                    <span className="text-[10px] text-slate-500 mt-1 block">
                      معادل: {price > 0 ? (price / 10).toLocaleString('fa-IR') + ' هزار تومان' : 'رایگان / استعلامی'}
                    </span>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">تعداد موجود در انبار</label>
                    <input
                      type="number"
                      min="0"
                      value={stock}
                      onChange={(e) => setStock(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">وضعیت رسمی موجودی</label>
                    <select
                      value={stockStatus}
                      onChange={(e) => setStockStatus(e.target.value as StockStatus)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                    >
                      <option value="in_stock">موجود در انبار مرکزی</option>
                      <option value="low_stock">موجودی رو به اتمام</option>
                      <option value="out_of_stock">ناموجود / در خط تولید</option>
                      <option value="pre_order">امکان پیش‌سفارش کلینیکی</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-slate-200">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPriceOnInquiry}
                      onChange={(e) => setIsPriceOnInquiry(e.target.checked)}
                      className="rounded border-slate-300 text-[var(--color-primary,#3F51B5)]"
                    />
                    <span className="text-xs font-semibold text-slate-700">
                      نمایش به صورت «استعلام قیمت همکار» (مخفی کردن عدد ریالی در فروشگاه)
                    </span>
                  </label>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700">تخفیف همکاری (%):</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(Math.max(0, Math.min(100, parseInt(e.target.value) || 0)))}
                      className="w-16 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono text-center font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Visuals & Media */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">عکس کالا</label>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-2 bg-[var(--color-primary,#3F51B5)] hover:bg-[#303F9F] text-white rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap">
                      انتخاب عکس از دستگاه
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageFile}
                        className="hidden"
                      />
                    </label>
                    {image && !imageLinkProblem(image) && (
                      <img
                        src={image}
                        alt=""
                        className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                      />
                    )}
                    {image.startsWith('data:') && (
                      <button
                        type="button"
                        onClick={() => setImage('')}
                        className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                      >
                        حذف عکس
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={image.startsWith('data:') ? '' : image}
                    onChange={(e) => {
                      setImageError('');
                      setImage(e.target.value);
                    }}
                    placeholder={
                      image.startsWith('data:')
                        ? 'عکس از دستگاه انتخاب شد'
                        : 'یا لینک مستقیم عکس: https://i.ibb.co/...'
                    }
                    className="w-full mt-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900"
                  />
                  {(imageError || imageLinkProblem(image)) && (
                    <span className="text-[11px] text-rose-600 mt-1 block leading-relaxed">
                      {imageError || imageLinkProblem(image)}
                    </span>
                  )}
                  <span className="text-[10px] text-slate-500 mt-0.5 block">
                    عکس انتخابی خودکار کوچک و فشرده می‌شود. در صورت خالی بودن، تصویر شبیه‌ساز وکتوری جایگزین خواهد شد.
                  </span>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">الگوی انیمیشن وکتور (Fallback Visual)</label>
                  <select
                    value={svgVisualType}
                    onChange={(e) => setSvgVisualType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  >
                    <option value="hand_splint">آتل دست و مچ (Hand Splint)</option>
                    <option value="leg_orthosis">ارتز پا و زانو (Leg Orthosis)</option>
                    <option value="finger_splint">آتل انگشت (Finger Splint)</option>
                    <option value="neck_brace">گردنبند طبی (Neck Brace)</option>
                    <option value="insole">کفی بیومکانیکال (Orthotic Insole)</option>
                    <option value="motion_sensor">سنسور پایش حرکتی (Sensor)</option>
                    <option value="npwt_vacuum">دستگاه وکیوم‌تراپی زخم (NPWT)</option>
                    <option value="wound_matrix">ماتریس کلاژن زخم (Collagen)</option>
                    <option value="hydrogel_spray">اسپری هیدروژل بیواکتیو (Hydrogel)</option>
                    <option value="robotic_exoskeleton">اسکلت بیرونی رباتیک (Exoskeleton)</option>
                    <option value="gait_robot">تمرین‌دهنده گام‌برداری (Gait Robot)</option>
                    <option value="cpm_robot">ربات CPM حرکت پیوسته مفاصل</option>
                  </select>
                </div>
              </div>

              {/* Descriptions */}
              <div className="space-y-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">شرح کوتاه بالینی</label>
                  <input
                    type="text"
                    value={shortDesc}
                    onChange={(e) => setShortDesc(e.target.value)}
                    placeholder="توضیح تک‌خطی برای کارت‌های محصول..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">شرح کامل و مکانیزم اثر درمانی</label>
                  <textarea
                    rows={3}
                    value={fullDesc}
                    onChange={(e) => setFullDesc(e.target.value)}
                    placeholder="شرح جامع فیزیولوژی، مزایای بالینی و ویژگی‌های محصول..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs leading-relaxed text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Engineering & Clinical Specs */}
          {activeTab === 'specs' && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-2xl flex items-start gap-2.5 text-xs text-blue-900">
                <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <p>
                  این اطلاعات در تب «مشخصات فنی و مهندسی بالینی» و مدال جزئیات محصول به پزشکان، درمانگران و مراجعین نمایش داده می‌شود.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ابعاد آناتومیک کالا</label>
                  <input
                    type="text"
                    value={dimensions}
                    onChange={(e) => setDimensions(e.target.value)}
                    placeholder="مثال: ۲۵ × ۱۵ × ۸ سانتی‌متر"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">وزن خالص کالا</label>
                  <input
                    type="text"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="مثال: ۱۸۰ گرم (فوق سبک)"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">دامنه حرکتی مفاصل (ROM)</label>
                  <input
                    type="text"
                    value={rangeOfMotion}
                    onChange={(e) => setRangeOfMotion(e.target.value)}
                    placeholder="مثال: قابلیت تنظیم زاویه از ۰ تا ۹۰ درجه"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">مشخصات باتری و تغذیه (اختیاری)</label>
                  <input
                    type="text"
                    value={batteryLife}
                    onChange={(e) => setBatteryLife(e.target.value)}
                    placeholder="مثال: لیتیوم-یون ۴۰۰۰mAh (تا ۴۸ ساعت کارکرد)"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    مواد اولیه و بیوپلیمرها (هر مورد در یک خط)
                  </label>
                  <textarea
                    rows={4}
                    value={materialsText}
                    onChange={(e) => setMaterialsText(e.target.value)}
                    placeholder="پلیمر ترموپلاستیک درجه پزشکی&#10;آلیاژ تیتانیوم سبک&#10;فوم آنتی‌باکتریال نفوذپذیر"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    اندیکاسیون‌های بالینی و موارد تجویز (هر مورد در یک خط)
                  </label>
                  <textarea
                    rows={4}
                    value={indicationsText}
                    onChange={(e) => setIndicationsText(e.target.value)}
                    placeholder="بی‌حرکتی پس از عمل جراحی&#10;کاهش دردهای استئوآرتریت حاد&#10;اصلاح راستای گام‌برداری در فلج مغزی"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    سایزبندی‌های موجود (هر سایز در یک خط)
                  </label>
                  <textarea
                    rows={3}
                    value={sizesText}
                    onChange={(e) => setSizesText(e.target.value)}
                    placeholder="Small (S) - دور مچ ۱۵-۱۷ سانتی‌متر&#10;Medium (M) - دور مچ ۱۷-۱۹ سانتی‌متر&#10;Large (L) - دور مچ ۱۹-۲۱ سانتی‌متر"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    استانداردها و تاییدیه رسمی (هر استاندارد در یک خط)
                  </label>
                  <textarea
                    rows={3}
                    value={certificationsText}
                    onChange={(e) => setCertificationsText(e.target.value)}
                    placeholder="ISO 13485:2016&#10;CE Mark Class IIa&#10;تاییدیه اداره کل تجهیزات پزشکی ایران"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs leading-relaxed"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    سنسورها و تجهیزات مانیتورینگ (برای تجهیزات هوشمند - هر سنسور در یک خط)
                  </label>
                  <textarea
                    rows={2}
                    value={sensorsText}
                    onChange={(e) => setSensorsText(e.target.value)}
                    placeholder="سنسور IMU ۹ محوره شتاب‌سنج و ژیروسکوپ&#10;ماژول بلوتوث کم‌مصرف BLE 5.2 جهت اتصال به اپلیکیشن"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs leading-relaxed"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Catalog & PDF Pages Editor */}
          {activeTab === 'catalog' && (
            <div className="space-y-4 animate-fade-in">
              {/* Catalogue PDF Upload (stored on this server) */}
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-emerald-950 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-700" />
                    <span>فایل PDF کاتالوگ (بارگذاری از دستگاه)</span>
                  </h4>
                  <span className="text-[11px] text-emerald-700">نمایش مستقیم فایل در مودال کاتالوگ</span>
                </div>

                <input
                  ref={catalogFileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={handleCatalogFileSelect}
                />

                {!catalogPdfUrl ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => catalogFileInputRef.current?.click()}
                      disabled={catalogUploading}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {catalogUploading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span>{catalogUploading ? 'در حال بارگذاری فایل...' : 'انتخاب فایل PDF از دستگاه'}</span>
                    </button>
                    <span className="text-[11px] text-emerald-800">فقط فایل PDF (حداکثر ۲۰ مگابایت)</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-emerald-200 rounded-xl px-3 py-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-800 truncate">
                            {catalogFileName || 'فایل PDF کاتالوگ'}
                            {catalogFileSize !== null && (
                              <span className="mr-2 text-[10px] font-normal text-slate-500 font-mono" dir="ltr">
                                {catalogFileSize < 1024 * 1024
                                  ? `${Math.max(1, Math.round(catalogFileSize / 1024))} KB`
                                  : `${(catalogFileSize / 1024 / 1024).toFixed(2)} MB`}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate font-mono" dir="ltr">
                            {catalogPdfUrl}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <a
                          href={catalogPdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>مشاهده فایل</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => catalogFileInputRef.current?.click()}
                          disabled={catalogUploading}
                          className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                        >
                          {catalogUploading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>{catalogUploading ? 'در حال بارگذاری...' : 'تغییر فایل'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveCatalogFile}
                          disabled={catalogUploading}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer disabled:opacity-60"
                          title="حذف فایل کاتالوگ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl overflow-hidden border border-emerald-200 bg-white">
                      <div className="px-3 py-1.5 bg-emerald-50 text-[11px] font-bold text-emerald-800 border-b border-emerald-200">
                        پیش‌نمایش فایل کاتالوگ
                      </div>
                      <iframe
                        src={catalogPdfUrl}
                        title="پیش‌نمایش کاتالوگ PDF"
                        className="w-full h-[360px] border-0 bg-slate-100"
                      />
                    </div>
                  </div>
                )}

                {catalogError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-700 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{catalogError}</span>
                  </div>
                )}

                <p className="text-[11px] text-emerald-800">
                  فایل PDF را از دستگاه خود انتخاب کنید؛ فایل روی سرور همین سایت ذخیره می‌شود و در مودال کاتالوگ محصول (و دکمه «دانلود کاتالوگ») نمایش داده می‌شود. نیازی به وارد کردن لینک سایت‌های دیگر نیست.
                </p>
              </div>

              {/* Dynamic PDF Pages Builder */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <span>ویرایش صفحات و سرفصل‌های تعاملی کاتالوگ</span>
                      <span className="text-xs font-normal text-slate-500">
                        (در مودال کاتالوگ هوشمند ورق زده می‌شود)
                      </span>
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddPdfPage}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>افزودن صفحه جدید</span>
                  </button>
                </div>

                {pdfPages.map((page, pageIdx) => (
                  <div
                    key={pageIdx}
                    className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <div className="flex items-center gap-2 flex-1 ml-4">
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-xs font-mono">
                          صفحه {pageIdx + 1}
                        </span>
                        <input
                          type="text"
                          value={page.title}
                          onChange={(e) => handleUpdatePageTitle(pageIdx, e.target.value)}
                          placeholder="عنوان صفحه کاتالوگ..."
                          className="flex-1 px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-800"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddSection(pageIdx)}
                          className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3 text-emerald-600" />
                          <span>سرفصل جدید</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemovePdfPage(pageIdx)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="حذف این صفحه"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Sections inside page */}
                    <div className="space-y-2.5">
                      {page.sections.map((sec, secIdx) => (
                        <div
                          key={secIdx}
                          className="p-3 bg-white rounded-xl border border-slate-200/80 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={sec.heading}
                              onChange={(e) =>
                                handleUpdateSection(pageIdx, secIdx, 'heading', e.target.value)
                              }
                              placeholder="تیتر سرفصل (مثال: ۱. ویژگی‌های بیومکانیکال)"
                              className="flex-1 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-md text-xs font-bold text-slate-800"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveSection(pageIdx, secIdx)}
                              className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                              title="حذف سرفصل"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <textarea
                            rows={2}
                            value={sec.text}
                            onChange={(e) =>
                              handleUpdateSection(pageIdx, secIdx, 'text', e.target.value)
                            }
                            placeholder="متن کامل توضیحات این سرفصل بالینی..."
                            className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs leading-relaxed text-slate-700"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Video Protocol & Tutorial Steps Editor */}
          {activeTab === 'video' && (
            <div className="space-y-4 animate-fade-in">
              {/* Video URL Config */}
              <div className="p-4 bg-cyan-50/70 border border-cyan-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-cyan-950 flex items-center gap-2">
                    <Video className="w-4 h-4 text-cyan-700" />
                    <span>آدرس ویدیو آموزشی آنلاین (آپارات / یوتیوب / فایل MP4)</span>
                  </h4>
                  <span className="text-[11px] text-cyan-700">پشتیبانی از پلیر واقعی</span>
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="https://www.aparat.com/v/... یا https://example.com/video.mp4"
                      className="w-full pl-3 pr-8 py-2 bg-white border border-cyan-300 rounded-xl text-xs font-mono text-slate-900 focus:outline-hidden"
                    />
                    <Link className="w-4 h-4 text-cyan-600 absolute right-2.5 top-2.5" />
                  </div>
                  {videoUrl && (
                    <a
                      href={videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      مشاهده
                    </a>
                  )}
                </div>
                <p className="text-[11px] text-cyan-800">
                  اگر این فیلد پر باشد، در پنجره آموزش بالینی ویدیوی بارگذاری شده اجرا می‌شود؛ در غیر این صورت، شبیه‌ساز بیومکانیک با پروتکل‌های زیر نمایش داده می‌شود.
                </p>
              </div>

              {/* Video Step-by-Step Editor */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Clock className="w-4 h-4 text-cyan-600" />
                      <span>مراحل زمان‌بندی‌شده آموزش بالینی و بستن محصول</span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      کاربران با کلیک روی هر مرحله در پلیر، مستقیماً به زمان موردنظر منتقل می‌شوند.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddVideoStep}
                    className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>افزودن مرحله جدید</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {videoSteps.map((step, stepIdx) => (
                    <div
                      key={stepIdx}
                      className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 transition-all hover:border-cyan-200"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-bold text-slate-500 mb-1">
                            زمان شروع گام (دقیقه:ثانیه)
                          </label>
                          <input
                            type="text"
                            value={step.time}
                            onChange={(e) => handleUpdateVideoStep(stepIdx, 'time', e.target.value)}
                            placeholder="مثال: ۰۰:۴۵"
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-center"
                          />
                        </div>

                        <div className="sm:col-span-8">
                          <label className="block text-[10px] font-bold text-slate-500 mb-1">
                            عنوان مرحله بالینی
                          </label>
                          <input
                            type="text"
                            value={step.title}
                            onChange={(e) => handleUpdateVideoStep(stepIdx, 'title', e.target.value)}
                            placeholder="مثال: مرحله ۲: تنظیم استرپ‌های چسبی"
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-800"
                          />
                        </div>

                        <div className="sm:col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleRemoveVideoStep(stepIdx)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="حذف این مرحله"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          توضیحات دقیق اجرای پروتکل
                        </label>
                        <textarea
                          rows={2}
                          value={step.description}
                          onChange={(e) =>
                            handleUpdateVideoStep(stepIdx, 'description', e.target.value)
                          }
                          placeholder="دستورالعمل کامل پزشک یا درمانگر برای انجام صحیح این مرحله..."
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 leading-relaxed"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}


          {/* TAB 5: Gallery, spec table, tags, featured, slug & SEO */}
          {activeTab === 'rich' && (
            <div className="space-y-5 animate-fade-in">
              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Star className={`w-5 h-5 ${featured ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`} />
                  <div>
                    <p className="font-bold text-amber-950">محصول منتخب صفحه اصلی</p>
                    <p className="text-[11px] text-amber-800">محصول‌های منتخب در بخش «محصولات منتخب» صفحه اصلی نمایش داده می‌شوند.</p>
                  </div>
                </div>
                <Toggle checked={featured} onChange={setFeatured} label={featured ? 'منتخب است' : 'منتخب نیست'} />
              </div>

              {/* Gallery */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Images className="w-4 h-4 text-amber-600" />
                      گالری عکس‌های محصول
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      عکس‌های اضافه کنار عکس اصلی در صفحه محصول نشان داده می‌شوند (حداکثر ۱۲ عکس). ترتیب با دکمه‌های بالا/پایین عوض می‌شود.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-1.5 bg-[var(--color-primary,#3F51B5)] hover:bg-[#303F9F] text-white rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap">
                      بارگذاری چند عکس
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          const files: File[] = e.target.files ? Array.from(e.target.files) : [];
                          e.target.value = '';
                          setGalleryError('');
                          files.slice(0, Math.max(0, 12 - gallery.length)).forEach((file) =>
                            readImageFile(
                              file,
                              (dataUrl) => setGallery((prev) => [...prev, dataUrl].slice(0, 12)),
                              setGalleryError
                            )
                          );
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      disabled={gallery.length >= 12}
                      onClick={() => setGallery([...gallery, ''])}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> افزودن لینک عکس
                    </button>
                  </div>
                </div>
                {galleryError && (
                  <p className="text-[11px] text-rose-600 leading-relaxed">{galleryError}</p>
                )}
                {gallery.length === 0 && (
                  <p className="text-xs text-slate-400">هنوز عکسی به گالری اضافه نشده است؛ فقط عکس اصلی نمایش داده می‌شود.</p>
                )}
                <div className="space-y-2">
                  {gallery.map((src, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="font-mono text-[11px] text-slate-400 w-5 text-center">{idx + 1}</span>
                      {src && !imageLinkProblem(src) ? (
                        <img src={src} alt="" className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0" />
                      ) : (
                        <span className="w-12 h-12 rounded-lg bg-slate-100 border border-dashed border-slate-300 shrink-0 flex items-center justify-center text-slate-400">
                          <Images className="w-4 h-4" />
                        </span>
                      )}
                      <div className="flex-1 min-w-0">
                        <input
                          type="text"
                          dir="ltr"
                          value={src.startsWith('data:') ? '' : src}
                          onChange={(e) => {
                            setGalleryError('');
                            setGallery(gallery.map((g, i) => (i === idx ? e.target.value : g)));
                          }}
                          placeholder={src.startsWith('data:') ? 'عکس از دستگاه بارگذاری شد' : 'https://i.ibb.co/...'}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono text-left"
                        />
                        {src && imageLinkProblem(src) && (
                          <span className="text-[11px] text-rose-600 mt-0.5 block leading-relaxed">{imageLinkProblem(src)}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            const next = [...gallery];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            setGallery(next);
                          }}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer disabled:opacity-30"
                          title="انتقال به بالا"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === gallery.length - 1}
                          onClick={() => {
                            const next = [...gallery];
                            [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                            setGallery(next);
                          }}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer disabled:opacity-30"
                          title="انتقال به پایین"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setGallery(gallery.filter((_, i) => i !== idx))}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          title="حذف عکس"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Spec table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">جدول مشخصات (ردیف‌های آزاد)</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      هر ردیف یک «عنوان: مقدار» است؛ مثل «جنس بدنه: پلیمر درجه پزشکی». در صفحه محصول به صورت جدول نمایش داده می‌شود.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={specTable.length >= 40}
                    onClick={() => setSpecTable([...specTable, { label: '', value: '' }])}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" /> افزودن ردیف
                  </button>
                </div>
                {specTable.length === 0 && (
                  <p className="text-xs text-slate-400">جدول مشخصات خالی است.</p>
                )}
                <div className="space-y-2">
                  {specTable.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={row.label}
                        onChange={(e) =>
                          setSpecTable(specTable.map((r, i) => (i === idx ? { ...r, label: e.target.value } : r)))
                        }
                        placeholder="عنوان (مثال: وزن)"
                        className="w-2/5 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={row.value}
                        onChange={(e) =>
                          setSpecTable(specTable.map((r, i) => (i === idx ? { ...r, value: e.target.value } : r)))
                        }
                        placeholder="مقدار (مثال: ۱۸۰ گرم)"
                        className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                      />
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const next = [...specTable];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          setSpecTable(next);
                        }}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer disabled:opacity-30"
                        title="انتقال به بالا"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === specTable.length - 1}
                        onClick={() => {
                          const next = [...specTable];
                          [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                          setSpecTable(next);
                        }}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer disabled:opacity-30"
                        title="انتقال به پایین"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSpecTable(specTable.filter((_, i) => i !== idx))}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="حذف ردیف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tags, slug, SEO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">برچسب‌ها (با ویرگول جدا کنید)</label>
                  <input
                    type="text"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="مثال: آتل مچ، توانبخشی، پس از جراحی"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">اسلاگ — نشانی صفحه محصول (اختیاری)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="e.g. wrist-splint-pro"
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-left"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSlug(
                          (titleEn || code)
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-')
                            .replace(/^-+|-+$/g, '')
                            .slice(0, 80)
                        )
                      }
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer whitespace-nowrap"
                    >
                      ساخت خودکار
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">
                    فقط حروف کوچک انگلیسی، عدد و خط تیره. خالی بماند، نشانی پیش‌فرض استفاده می‌شود.
                  </span>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    عنوان سئو <span className="font-normal text-slate-400">({seoTitle.length}/۲۰۰ نویسه)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="خالی = نام محصول"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    توضیح سئو <span className="font-normal text-slate-400">({seoDescription.length}/۴۰۰ نویسه)</span>
                  </label>
                  <textarea
                    rows={2}
                    maxLength={400}
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder="خالی = شرح کوتاه محصول"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs leading-relaxed"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Modal Footer Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-slate-500 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>تمام اطلاعات کاتالوگ و ویدیو بلافاصله در دیتابیس همگام خواهد شد.</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-colors cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="submit"
                disabled={catalogUploading}
                className="px-6 py-2 bg-[var(--color-primary,#3F51B5)] hover:bg-[#303F9F] text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                <span>{catalogUploading ? 'در حال بارگذاری فایل کاتالوگ...' : product ? 'ذخیره تمام مشخصات، کاتالوگ و ویدیو' : 'ثبت کامل در دیتابیس مرکزی'}</span>
              </button>
            </div>
          </div>
        </form>
        {showPreview && (
          <div className="hidden lg:block w-[440px] shrink-0 overflow-y-auto p-4 bg-slate-50 border-r border-slate-200">
            <AdminPreview
              mode="product"
              productDraft={{
                title, titleEn, code, mainCategory: mainCategory as Product['mainCategory'],
                category, shortDesc, fullDesc, image, gallery: gallery.filter(Boolean),
                price, isPriceOnInquiry, stockStatus, featured, slug,
                tags: tagsText.split(/[،,\n]/).map((t) => t.trim()).filter(Boolean),
                specTable, seoTitle, seoDescription,
              }}
            />
          </div>
        )}
        </div>
      </div>
    </div>
  );
};
