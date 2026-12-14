import React, { useState } from 'react';
import { Upload, Trash2 } from 'lucide-react';

// Shared bits for the v3 admin editors: image upload (same compression
// pattern as ProductEditModal), link validation, toggle, input styles.

export const inputCls =
  'w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:border-[var(--color-primary,#3F51B5)] outline-hidden';
export const labelCls = 'block font-bold text-slate-700 mb-1 text-xs';

export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// Hosts the server accepts for linked images (keep in sync with IMAGE_HOSTS in server/validate.mjs)
export const ALLOWED_IMAGE_HOSTS = ['images.unsplash.com', 'i.ibb.co', 'i.postimg.cc'];

export function imageLinkProblem(value: string): string {
  const v = (value || '').trim();
  if (!v || v.startsWith('data:image/')) return '';
  if (v.startsWith('/') && !v.startsWith('//')) return '';
  try {
    const u = new URL(v);
    if (u.protocol === 'https:' && ALLOWED_IMAGE_HOSTS.includes(u.hostname)) return '';
  } catch {
    return 'این متن یک آدرس معتبر نیست. فقط خود لینک عکس را وارد کنید (بدون کد HTML).';
  }
  return `این لینک پذیرفته نمی‌شود. فقط لینک مستقیم از ${ALLOWED_IMAGE_HOSTS.join('، ')} یا آدرس داخلی سایت (مثل /images/photo.jpg) مجاز است. می‌توانید عکس را با دکمه «انتخاب عکس از دستگاه» بارگذاری کنید.`;
}

/** Read + downscale + JPEG-compress an image file, same as ProductEditModal. */
export function readImageFile(
  file: File,
  onDone: (dataUrl: string) => void,
  onError: (msg: string) => void
) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
    onError('فقط فایل PNG، JPG یا WebP قابل قبول است.');
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => onError('خواندن فایل ناموفق بود.');
  reader.onload = () => {
    const img = new Image();
    img.onerror = () => onError('این فایل به‌عنوان عکس باز نشد.');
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
        onError('مرورگر از پردازش عکس پشتیبانی نمی‌کند.');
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
        onError('عکس بیش از حد بزرگ است.');
        return;
      }
      onDone(out);
    };
    img.src = reader.result as string;
  };
  reader.readAsDataURL(file);
}

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}

/** URL input + device upload + thumbnail, with the server's host rules shown inline. */
export const ImageField: React.FC<ImageFieldProps> = ({ label, value, onChange, hint }) => {
  const [error, setError] = useState('');
  const problem = error || imageLinkProblem(value);
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex items-center gap-2">
        <label className="px-3 py-2 bg-[var(--color-primary,#3F51B5)] hover:bg-[#303F9F] text-white rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap flex items-center gap-1.5">
          <Upload className="w-3.5 h-3.5" />
          انتخاب عکس از دستگاه
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              setError('');
              readImageFile(file, onChange, setError);
            }}
          />
        </label>
        {value && !imageLinkProblem(value) && (
          <img src={value} alt="" className="w-10 h-10 rounded-lg object-cover border border-slate-200" />
        )}
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-[11px] text-rose-600 hover:underline cursor-pointer flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
            حذف عکس
          </button>
        )}
      </div>
      <input
        type="text"
        dir="ltr"
        value={value.startsWith('data:') ? '' : value}
        onChange={(e) => {
          setError('');
          onChange(e.target.value);
        }}
        placeholder={
          value.startsWith('data:')
            ? 'عکس از دستگاه انتخاب شد'
            : 'یا لینک مستقیم عکس: https://i.ibb.co/...'
        }
        className={`${inputCls} mt-2 font-mono text-left`}
      />
      {problem ? (
        <span className="text-[11px] text-rose-600 mt-1 block leading-relaxed">{problem}</span>
      ) : hint ? (
        <span className="text-[10px] text-slate-500 mt-0.5 block">{hint}</span>
      ) : null}
    </div>
  );
};

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export const Toggle: React.FC<ToggleProps> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="flex items-center gap-2 cursor-pointer"
  >
    <span
      className={`relative w-10 rounded-full transition-colors shrink-0 ${
        checked ? 'bg-emerald-500' : 'bg-slate-300'
      }`}
      style={{ height: 22 }}
    >
      <span
        className="absolute top-0.5 bg-white rounded-full shadow transition-all"
        style={{ width: 18, height: 18, insetInlineStart: checked ? 20 : 2 }}
      />
    </span>
    <span className="text-xs font-bold text-slate-700">{label}</span>
  </button>
);
