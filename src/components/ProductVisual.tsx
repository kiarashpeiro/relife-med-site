import React from 'react';

interface ProductVisualProps {
  type: 'hand_splint' | 'leg_orthosis' | 'finger_splint' | 'neck_brace' | 'motion_sensor' | 'insole';
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({ type, className = '' }) => {
  switch (type) {
    case 'hand_splint':
      return (
        <div className={`relative w-full h-full bg-gradient-to-b from-slate-200 to-slate-300 flex items-center justify-center p-3 overflow-hidden rounded-lg group ${className}`}>
          {/* Subtle background ambient light */}
          <div className="absolute inset-0 bg-radial from-blue-100/40 via-transparent to-transparent opacity-70" />
          
          <svg viewBox="0 0 400 380" className="w-full h-full max-h-[220px] drop-shadow-xl transition-transform duration-500 group-hover:scale-105" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Glove Base (Blue Fabric Texture) */}
            <path
              d="M130 180 C110 220 120 270 140 310 C160 330 250 340 280 310 C310 270 300 210 280 170 C270 150 250 140 230 140 C200 140 180 150 160 160 Z"
              fill="#2563eb"
            />
            {/* Thumb */}
            <path
              d="M130 200 C100 190 70 210 80 240 C90 260 120 250 135 230 Z"
              fill="#3b82f6"
              stroke="#1d4ed8"
              strokeWidth="3"
            />
            <rect x="90" y="218" width="22" height="14" rx="4" fill="#334155" stroke="#64748b" strokeWidth="2" />
            <circle cx="96" cy="225" r="2" fill="#38bdf8" />

            {/* Fingers with segmented ergonomic white pads */}
            {/* Index */}
            <path d="M140 160 L120 100 C115 85 130 75 145 85 L165 145 Z" fill="#3b82f6" />
            <rect x="116" y="86" width="26" height="22" rx="6" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="126" y="112" width="28" height="24" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />

            {/* Middle Finger */}
            <path d="M175 145 L170 65 C168 45 190 45 195 65 L200 140 Z" fill="#2563eb" />
            <rect x="168" y="52" width="28" height="26" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="169" y="82" width="29" height="26" rx="6" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="170" y="112" width="30" height="26" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />

            {/* Ring Finger */}
            <path d="M210 145 L225 75 C228 58 248 62 245 80 L235 145 Z" fill="#2563eb" />
            <rect x="222" y="66" width="26" height="24" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="220" y="94" width="27" height="24" rx="6" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="216" y="122" width="28" height="24" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />

            {/* Little Finger */}
            <path d="M245 155 L275 105 C285 92 300 105 292 120 L265 170 Z" fill="#3b82f6" />
            <rect x="270" y="100" width="22" height="22" rx="5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="258" y="126" width="24" height="22" rx="5" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />

            {/* Metacarpal White Shield Pads */}
            <rect x="145" y="148" width="34" height="34" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />
            <rect x="184" y="148" width="34" height="34" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />
            <rect x="223" y="152" width="30" height="32" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />

            {/* Palm & Wrist Lower Support Armor */}
            <path
              d="M135 200 C135 190 270 190 270 200 L275 300 C275 320 130 320 130 300 Z"
              fill="#e2e8f0"
              stroke="#94a3b8"
              strokeWidth="3"
            />

            {/* Smart OLED Screen in Center Wrist ("BIO-ADAPTIVE SPLINT") */}
            <rect x="150" y="215" width="105" height="62" rx="10" fill="#091428" stroke="#334155" strokeWidth="3" />
            <rect x="154" y="219" width="97" height="54" rx="7" fill="#020817" />
            
            {/* Blue Cyber Glow on Screen */}
            <text x="202" y="242" textAnchor="middle" fill="#38bdf8" fontSize="9" fontWeight="800" letterSpacing="0.8" fontFamily="monospace">
              BIO-ADAPTIVE
            </text>
            <text x="202" y="258" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="800" letterSpacing="1" fontFamily="monospace">
              SPLINT
            </text>
            
            {/* Status indicator bar */}
            <rect x="165" y="264" width="74" height="3" rx="1.5" fill="#0369a1" />
            <rect x="165" y="264" width="45" height="3" rx="1.5" fill="#38bdf8" />

            {/* Side sensor toggle button */}
            <rect x="135" y="218" width="14" height="24" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="2" />
            <circle cx="142" cy="226" r="2" fill="#22c55e" />

            {/* Wrist Cuff Trim */}
            <path d="M125 310 C160 335 245 335 280 310" stroke="#3b82f6" strokeWidth="12" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'leg_orthosis':
      return (
        <div className={`relative w-full h-full bg-gradient-to-b from-slate-200 to-slate-300 flex items-center justify-center p-3 overflow-hidden rounded-lg group ${className}`}>
          <div className="absolute inset-0 bg-radial from-cyan-100/40 via-transparent to-transparent opacity-70" />
          
          <svg viewBox="0 0 360 400" className="w-full h-full max-h-[220px] drop-shadow-xl transition-transform duration-500 group-hover:scale-105" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              {/* Carbon pattern */}
              <pattern id="carbonPattern" width="6" height="6" patternUnits="userSpaceOnUse">
                <rect width="6" height="6" fill="#18181b" />
                <rect width="3" height="3" fill="#27272a" />
                <rect x="3" y="3" width="3" height="3" fill="#27272a" />
              </pattern>
              <linearGradient id="chromeHinge" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="50%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#e2e8f0" />
              </linearGradient>
            </defs>

            {/* Carbon Fiber Calf Shell */}
            <path
              d="M165 20 C185 20 225 35 235 60 C245 100 235 180 220 230 C205 280 185 300 170 330 C155 355 120 360 90 355 C60 350 55 335 75 325 C110 310 135 290 145 230 C155 170 155 70 145 35 Z"
              fill="url(#carbonPattern)"
              stroke="#09090b"
              strokeWidth="3"
            />

            {/* Inner Perforated Breathable Grey Padding */}
            <path
              d="M175 35 C190 35 215 50 220 70 C228 105 218 175 208 215 C198 255 178 280 160 310 L145 300 C155 240 162 165 158 60 Z"
              fill="#cbd5e1"
              stroke="#94a3b8"
              strokeWidth="2"
            />
            {/* Ventilation Dots */}
            <circle cx="180" cy="70" r="2" fill="#64748b" />
            <circle cx="195" cy="75" r="2" fill="#64748b" />
            <circle cx="185" cy="110" r="2" fill="#64748b" />
            <circle cx="200" cy="115" r="2" fill="#64748b" />
            <circle cx="180" cy="150" r="2" fill="#64748b" />
            <circle cx="195" cy="155" r="2" fill="#64748b" />

            {/* Cyan/Blue Cybernetic LED Edge Strip */}
            <path
              d="M225 65 C232 100 225 170 215 220 C208 250 185 280 175 305 C165 320 155 325 145 325"
              stroke="#00d2ff"
              strokeWidth="4.5"
              strokeLinecap="round"
              className="drop-shadow-[0_0_8px_rgba(0,210,255,0.8)]"
            />

            {/* Knee/Shin Titanium Hinged Strut */}
            <path
              d="M230 50 L245 75 L230 190 L210 260 L185 320 L170 315 L195 255 L215 185 L230 75 Z"
              fill="url(#chromeHinge)"
              stroke="#64748b"
              strokeWidth="2"
            />

            {/* Lower Ankle Articulation Joint Rings */}
            <circle cx="185" cy="275" r="16" fill="url(#chromeHinge)" stroke="#475569" strokeWidth="3" />
            <circle cx="185" cy="275" r="11" fill="none" stroke="#00d2ff" strokeWidth="2.5" />
            <circle cx="185" cy="275" r="5" fill="#334155" stroke="#94a3b8" strokeWidth="2" />

            {/* Footbed Plate & Carbon Sole */}
            <path
              d="M70 330 C100 325 140 320 175 330 C185 345 170 360 145 365 C100 370 65 360 55 350 Z"
              fill="#09090b"
              stroke="#27272a"
              strokeWidth="3"
            />
            {/* Footbed Soft Insole Layer */}
            <path d="M65 345 C95 340 135 340 160 348" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />

            {/* Heavy-Duty Securing Straps */}
            {/* Upper Calf Strap */}
            <rect x="150" y="130" width="80" height="26" rx="5" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
            <rect x="195" y="135" width="28" height="16" rx="3" fill="#334155" />

            {/* Mid Ankle Strap */}
            <rect x="120" y="240" width="75" height="24" rx="5" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
            {/* Forefoot Strap */}
            <rect x="75" y="305" width="65" height="22" rx="4" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
          </svg>
        </div>
      );

    case 'finger_splint':
      return (
        <div className={`relative w-full h-full bg-gradient-to-b from-slate-100 to-slate-200 flex items-center justify-center p-3 overflow-hidden rounded-lg group ${className}`}>
          <div className="absolute inset-0 bg-radial from-blue-50/50 via-transparent to-transparent" />
          
          <svg viewBox="0 0 360 260" className="w-full h-full max-h-[190px] drop-shadow-lg transition-transform duration-500 group-hover:scale-105" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Clinical Table Surface Reflection */}
            <ellipse cx="180" cy="210" rx="140" ry="25" fill="#cbd5e1" opacity="0.6" />

            {/* Micro Finger Splint Shell */}
            <path
              d="M100 130 C120 90 220 80 270 120 C285 132 275 160 250 165 C200 175 130 170 100 145 Z"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="3"
            />
            {/* Blue accent ergonomic ring */}
            <path
              d="M140 105 C155 95 190 95 205 108 L200 150 C185 160 150 160 138 148 Z"
              fill="#0284c7"
            />
            {/* Micro-ventilation slots */}
            <rect x="220" y="115" width="18" height="5" rx="2.5" fill="#94a3b8" />
            <rect x="222" y="126" width="18" height="5" rx="2.5" fill="#94a3b8" />
            <rect x="224" y="137" width="18" height="5" rx="2.5" fill="#94a3b8" />

            {/* Medical Branding on body */}
            <text x="170" y="132" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold" fontFamily="sans-serif">
              Relife
            </text>

            {/* Soft inner silicone lining */}
            <path d="M105 135 C120 115 160 110 180 120" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
            <circle cx="110" cy="140" r="4" fill="#0284c7" />
          </svg>
        </div>
      );

    case 'neck_brace':
      return (
        <div className={`relative w-full h-full bg-gradient-to-b from-slate-100 to-slate-200 flex items-center justify-center p-3 overflow-hidden rounded-lg group ${className}`}>
          <svg viewBox="0 0 340 280" className="w-full h-full max-h-[190px] drop-shadow-md transition-transform duration-500 group-hover:scale-105" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M80 80 C110 50 230 50 260 80 C280 120 270 200 240 230 C200 250 140 250 100 230 C70 200 60 120 80 80 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />
            {/* Chin Rest Cradle */}
            <path d="M120 100 C140 120 200 120 220 100 L210 140 C190 155 150 155 130 140 Z" fill="#0284c7" />
            {/* Trachea opening hole */}
            <ellipse cx="170" cy="180" rx="25" ry="30" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
            {/* Side adjustment dial */}
            <circle cx="85" cy="160" r="12" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="255" cy="160" r="12" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          </svg>
        </div>
      );

    case 'motion_sensor':
      return (
        <div className={`relative w-full h-full bg-gradient-to-b from-slate-800 to-slate-950 flex items-center justify-center p-3 overflow-hidden rounded-lg group ${className}`}>
          <div className="absolute inset-0 bg-radial from-blue-500/20 via-transparent to-transparent" />
          <svg viewBox="0 0 300 240" className="w-full h-full max-h-[180px] drop-shadow-xl transition-transform duration-500 group-hover:scale-105" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="70" y="50" width="160" height="140" rx="24" fill="#0f172a" stroke="#38bdf8" strokeWidth="3" />
            <circle cx="150" cy="110" r="35" fill="#0284c7" opacity="0.2" />
            <circle cx="150" cy="110" r="22" fill="#0284c7" stroke="#38bdf8" strokeWidth="2" />
            {/* Bluetooth wave symbols */}
            <path d="M145 98 L155 122 L145 110 L155 110 L145 122" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <text x="150" y="165" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold" fontFamily="monospace">
              TECH-SEN-05M
            </text>
            <circle cx="205" cy="75" r="4" fill="#22c55e" className="animate-pulse" />
          </svg>
        </div>
      );

    case 'insole':
      return (
        <div className={`relative w-full h-full bg-gradient-to-b from-slate-100 to-slate-200 flex items-center justify-center p-3 overflow-hidden rounded-lg group ${className}`}>
          <svg viewBox="0 0 320 280" className="w-full h-full max-h-[190px] drop-shadow-md transition-transform duration-500 group-hover:scale-105" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Left Insole */}
            <path d="M110 50 C140 50 150 90 145 140 C140 170 120 190 125 230 C128 250 100 260 85 240 C70 210 75 170 70 120 C65 70 85 50 110 50 Z" fill="#0284c7" stroke="#0369a1" strokeWidth="2" />
            {/* Right Insole Crossed */}
            <path d="M210 50 C180 50 170 90 175 140 C180 170 200 190 195 230 C192 250 220 260 235 240 C250 210 245 170 250 120 C255 70 235 50 210 50 Z" fill="#38bdf8" opacity="0.85" stroke="#0284c7" strokeWidth="2" />
            {/* Pressure contour ridges */}
            <ellipse cx="110" cy="80" rx="18" ry="12" fill="#bae6fd" opacity="0.5" />
            <ellipse cx="210" cy="80" rx="18" ry="12" fill="#ffffff" opacity="0.6" />
          </svg>
        </div>
      );
  }
};
