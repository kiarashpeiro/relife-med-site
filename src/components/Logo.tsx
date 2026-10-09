import React, { useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Camera, RefreshCw } from 'lucide-react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  textColor?: string;
  size?: number;
  customLogoUrl?: string | null;
  customName?: string;
  allowQuickUpload?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  showText = true,
  textColor = 'text-[#1C1C1C]',
  size = 40,
  customLogoUrl,
  customName,
  allowQuickUpload = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Safe use of context
  let brandConfig = { logoUrl: '/brand/logo.png', companyName: 'Relife med' };
  let setCustomLogo: ((url: string | null) => void) | null = null;
  let isAdminAuthenticated = false;
  
  try {
    const app = useApp();
    brandConfig = app.brandConfig;
    setCustomLogo = app.setCustomLogo;
    isAdminAuthenticated = app.isAdminAuthenticated;
  } catch {
    // context fallback
  }

  const effectiveLogoUrl = customLogoUrl !== undefined ? customLogoUrl : (brandConfig.logoUrl || '/brand/logo.png');
  const effectiveName = customName || brandConfig.companyName || 'Relife med';
  const canQuickUpload = allowQuickUpload && isAdminAuthenticated && !!setCustomLogo;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && setCustomLogo) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          setCustomLogo(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={`inline-flex items-center gap-3 select-none relative group ${className}`}>
      {/* Hidden file input for quick logo upload */}
      {canQuickUpload && (
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      )}

      {/* Logo Graphic or Custom Uploaded Image */}
      <div className="relative shrink-0 flex items-center justify-center">
        {effectiveLogoUrl ? (
          <div
            style={{ width: size, height: size }}
            className="rounded-xl overflow-hidden bg-[#FAF8F5] border border-[#DCD6CD] shadow-xs flex items-center justify-center p-0.5 transition-transform duration-300 group-hover:scale-105"
          >
            <img
              src={effectiveLogoUrl}
              alt={effectiveName}
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
        ) : (
          /* Medical Cross with Circuit Lines and Center Leaf */
          <svg
            width={size}
            height={size}
            viewBox="0 0 120 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="shrink-0 transition-transform duration-300 group-hover:scale-105"
          >
            <defs>
              <linearGradient id="relifeGrad" x1="10" y1="10" x2="110" y2="110" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C19A6B" />
                <stop offset="50%" stopColor="#9E7345" />
                <stop offset="100%" stopColor="#1C1C1C" />
              </linearGradient>
              <linearGradient id="leafGrad" x1="45" y1="40" x2="75" y2="80" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C19A6B" />
                <stop offset="100%" stopColor="#8C6239" />
              </linearGradient>
            </defs>

            {/* Outer Cross Outline */}
            <path
              d="M44 8H76V36H104V68H76V96H44V68H16V36H44V8Z"
              fill="none"
              stroke="url(#relifeGrad)"
              strokeWidth="6"
              strokeLinejoin="miter"
            />

            {/* Circuit traces and nodes in Left Arm */}
            <path d="M22 48H44M22 56H44" stroke="url(#relifeGrad)" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="22" cy="48" r="4.5" fill="#FAF8F5" stroke="url(#relifeGrad)" strokeWidth="4" />
            <circle cx="22" cy="56" r="4.5" fill="#FAF8F5" stroke="url(#relifeGrad)" strokeWidth="4" />

            {/* Circuit traces in Right Arm */}
            <path d="M76 48H98M76 56H98" stroke="url(#relifeGrad)" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="98" cy="48" r="4.5" fill="#FAF8F5" stroke="url(#relifeGrad)" strokeWidth="4" />
            <circle cx="98" cy="56" r="4.5" fill="#FAF8F5" stroke="url(#relifeGrad)" strokeWidth="4" />

            {/* Circuit traces in Top Arm */}
            <path d="M52 14V36M68 14V36" stroke="url(#relifeGrad)" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="52" cy="14" r="4.5" fill="#FAF8F5" stroke="url(#relifeGrad)" strokeWidth="4" />
            <circle cx="68" cy="14" r="4.5" fill="#FAF8F5" stroke="url(#relifeGrad)" strokeWidth="4" />

            {/* Circuit traces in Bottom Arm */}
            <path d="M52 68V90M68 68V90" stroke="url(#relifeGrad)" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="52" cy="90" r="4.5" fill="#FAF8F5" stroke="url(#relifeGrad)" strokeWidth="4" />
            <circle cx="68" cy="90" r="4.5" fill="#FAF8F5" stroke="url(#relifeGrad)" strokeWidth="4" />

            {/* Center Bio Leaf Symbol */}
            <path
              d="M48 68C48 48 64 42 74 42C74 62 58 68 48 68Z"
              fill="#FAF8F5"
              stroke="url(#leafGrad)"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path
              d="M52 64C58 56 64 50 72 44"
              stroke="url(#leafGrad)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>
        )}

        {/* Quick upload hover overlay icon (Visible only to authenticated Admin) */}
        {canQuickUpload && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            title="تغییر لوگو / بارگذاری تصویر اختصاصی"
            className="absolute -bottom-1 -left-1 w-6 h-6 rounded-full bg-[#1C1C1C] text-[#C19A6B] hover:bg-[#383430] border border-[#C19A6B] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md cursor-pointer z-10"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`font-brand font-bold tracking-tight text-2xl md:text-3xl ${textColor}`}>
            {effectiveName}
          </span>
        </div>
      )}
    </div>
  );
};
