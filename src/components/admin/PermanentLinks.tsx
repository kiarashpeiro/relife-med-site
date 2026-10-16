import React from 'react';
import { Link2, Copy } from 'lucide-react';

// Permanent addresses for QR codes. They depend only on the product id, which is never changed,
// so replacing the catalogue PDF or video later does not invalidate printed QR codes.
export const permanentLinks = (id: string) => {
  const origin = window.location.origin;
  const enc = encodeURIComponent(id);
  return [
    { label: 'صفحه محصول', url: `${origin}/products/${enc}` },
    { label: 'QR کاتالوگ', url: `${origin}/catalog/${enc}` },
    { label: 'QR ویدیو', url: `${origin}/video/${enc}` },
  ];
};

export const PermanentLinks: React.FC<{ id: string; onCopied?: (msg: string) => void }> = ({ id, onCopied }) => (
  <div className="flex flex-col gap-0.5 mt-1">
    {permanentLinks(id).map(l => (
      <button
        key={l.url}
        type="button"
        onClick={() =>
          navigator.clipboard
            ?.writeText(l.url)
            .then(() => onCopied?.(`آدرس ثابت «${l.label}» کپی شد`))
            .catch(() => onCopied?.(l.url))
        }
        title={l.url}
        className="flex items-center gap-1 text-[10px] text-indigo-700 hover:text-indigo-900 cursor-pointer"
      >
        {l.label.startsWith('QR') ? <Copy className="w-3 h-3" /> : <Link2 className="w-3 h-3" />}
        <span>{l.label}</span>
      </button>
    ))}
  </div>
);
