import React, { useState } from 'react';
import { MapPin, Plus, Minus, Navigation, ExternalLink } from 'lucide-react';

export const InteractiveMap: React.FC = () => {
  const [zoomLevel, setZoomLevel] = useState(1);

  return (
    <div className="relative w-full h-72 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 shadow-sm select-none">
      {/* Map Vector Graphic with Tehran landmarks matching Image 10.png */}
      <svg
        viewBox="0 0 600 380"
        className="w-full h-full object-cover transition-transform duration-300"
        style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background Map Land */}
        <rect width="600" height="380" fill="#f1f5f9" />

        {/* Green areas / Parks */}
        <path d="M40 80 Q100 40 160 90 T240 100 L220 180 Q120 160 50 150 Z" fill="#dcfce7" />
        <path d="M450 60 Q520 40 580 90 L560 160 Q480 140 430 110 Z" fill="#dcfce7" />
        <path d="M280 240 Q340 220 380 260 L360 330 Q300 350 260 300 Z" fill="#dcfce7" />

        {/* Highway Arteries (Hemmat, Hakim, Yadegar, Niayesh, Babaee) */}
        <path d="M0 80 Q250 90 600 70" stroke="#cbd5e1" strokeWidth="8" />
        <path d="M0 80 Q250 90 600 70" stroke="#ffffff" strokeWidth="5" />

        <path d="M0 140 Q250 150 600 135" stroke="#cbd5e1" strokeWidth="10" />
        <path d="M0 140 Q250 150 600 135" stroke="#fed7aa" strokeWidth="7" />

        <path d="M0 220 Q280 230 600 210" stroke="#cbd5e1" strokeWidth="8" />
        <path d="M0 220 Q280 230 600 210" stroke="#ffffff" strokeWidth="5" />

        {/* North-South Highways (Chamran, Modarres, Sayyad) */}
        <path d="M180 0 Q190 200 170 380" stroke="#cbd5e1" strokeWidth="8" />
        <path d="M180 0 Q190 200 170 380" stroke="#fed7aa" strokeWidth="5" />

        <path d="M340 0 Q330 200 350 380" stroke="#cbd5e1" strokeWidth="9" />
        <path d="M340 0 Q330 200 350 380" stroke="#fed7aa" strokeWidth="6" />

        <path d="M490 0 Q480 200 500 380" stroke="#cbd5e1" strokeWidth="8" />
        <path d="M490 0 Q480 200 500 380" stroke="#ffffff" strokeWidth="5" />

        {/* District Labels */}
        <text x="70" y="65" fill="#64748b" fontSize="10" fontWeight="bold">منطقه ۲۲</text>
        <text x="70" y="110" fill="#64748b" fontSize="9">جنگل چیتگر</text>
        <text x="210" y="70" fill="#64748b" fontSize="10" fontWeight="bold">منطقه ۲</text>
        <text x="350" y="60" fill="#64748b" fontSize="10" fontWeight="bold">منطقه ۳</text>
        <text x="490" y="60" fill="#64748b" fontSize="10" fontWeight="bold">منطقه ۴</text>

        {/* Landmarks */}
        {/* Tehran Center */}
        <text x="260" y="180" fill="#0f172a" fontSize="16" fontWeight="900">تهران</text>
        <text x="255" y="196" fill="#64748b" fontSize="10">Tehran Central</text>

        {/* Azadi Square */}
        <circle cx="150" cy="230" r="8" fill="#3b82f6" opacity="0.2" />
        <circle cx="150" cy="230" r="4" fill="#2563eb" />
        <text x="135" y="250" fill="#475569" fontSize="9">میدان آزادی</text>

        {/* Milad Tower */}
        <circle cx="280" cy="115" r="7" fill="#8b5cf6" opacity="0.3" />
        <circle cx="280" cy="115" r="4" fill="#7c3aed" />
        <text x="265" y="105" fill="#475569" fontSize="9">برج میلاد</text>

        {/* Pardis Tech Park Location Marker (Relife Med HQ) */}
        <g transform="translate(480, 110)">
          {/* Radar Ring Animation */}
          <circle cx="0" cy="0" r="24" fill="#0284c7" opacity="0.25" />
          <circle cx="0" cy="0" r="14" fill="#0284c7" opacity="0.4" />
          
          {/* Pin Icon */}
          <path
            d="M0 -22 C-10 -22 -14 -12 0 6 C14 -12 10 -22 0 -22 Z"
            fill="#0f2d60"
            stroke="#ffffff"
            strokeWidth="2"
          />
          <circle cx="0" cy="-14" r="4" fill="#38bdf8" />

          {/* Badge */}
          <rect x="-65" y="-46" width="130" height="22" rx="6" fill="#0f2d60" stroke="#38bdf8" strokeWidth="1.5" />
          <text x="0" y="-31" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
            دفتر مرکزی Relife Med
          </text>
        </g>
      </svg>

      {/* Map Floating Controls */}
      <div className="absolute bottom-3 left-3 flex flex-col gap-1 z-10">
        <button
          onClick={() => setZoomLevel((prev) => Math.min(prev + 0.25, 2))}
          className="w-8 h-8 bg-white hover:bg-slate-50 text-slate-700 rounded-lg shadow-md border border-slate-200 flex items-center justify-center transition-transform active:scale-95"
          title="بزرگ‌نمایی"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          onClick={() => setZoomLevel((prev) => Math.max(prev - 0.25, 0.8))}
          className="w-8 h-8 bg-white hover:bg-slate-50 text-slate-700 rounded-lg shadow-md border border-slate-200 flex items-center justify-center transition-transform active:scale-95"
          title="کوچک‌نمایی"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>

      {/* Map Badge Info */}
      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-lg shadow-sm border border-slate-200 text-xs flex items-center gap-1.5 text-slate-700">
        <MapPin className="w-3.5 h-3.5 text-blue-600" />
        <span className="font-semibold">پارک فناوری پردیس، پلاک ۱۲</span>
      </div>

      {/* Direct navigation link button */}
      <a
        href="https://maps.google.com"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-3 right-3 bg-[#0f2d60] hover:bg-blue-900 text-white px-3 py-1.5 rounded-lg shadow-md text-xs font-semibold flex items-center gap-1.5 transition-colors"
      >
        <Navigation className="w-3.5 h-3.5 text-sky-400" />
        <span>مسیریابی آنلاین</span>
        <ExternalLink className="w-3 h-3 opacity-70" />
      </a>
    </div>
  );
};
