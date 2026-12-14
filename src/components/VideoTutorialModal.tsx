import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { ProductVisual } from './ProductVisual';
import { X, Play, Pause, RotateCcw, Volume2, VolumeX, Maximize, CheckCircle2, Clock, ExternalLink } from 'lucide-react';

interface VideoTutorialModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export const VideoTutorialModal: React.FC<VideoTutorialModalProps> = ({ product, isOpen, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(25);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && isOpen) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            return 0;
          }
          return prev + 1;
        });
      }, 400);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isOpen]);

  if (!isOpen || !product) return null;

  // Real player when a video link exists; simulation only as fallback.
  const embedUrl = (() => {
    const u = product.videoUrl?.trim();
    if (!u) return null;
    const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
    if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
    const ap = u.match(/aparat\.com\/(?:v|video\/video\/embed\/videohash)\/([\w-]+)/);
    if (ap) return `https://www.aparat.com/video/video/embed/videohash/${ap[1]}/vt/frame`;
    return null;
  })();
  const isDirectVideo = !!product.videoUrl && /\.(mp4|webm|ogg)(\?|#|$)/i.test(product.videoUrl.trim());

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1C1C]/80 backdrop-blur-xs animate-fade-in" dir="rtl">
      <div className="relative w-full max-w-4xl bg-[#23211F] rounded-2xl shadow-2xl border border-[#3E3A36] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-[#2B2927] text-[#FDFCF8] border-b border-[#3E3A36]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C19A6B] animate-pulse" />
            <h3 className="font-bold text-sm text-[#FDFCF8]">
              ویدیوی آموزشی و پروتکل بستن: {product.title} ({product.code})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#A8A29A] hover:text-[#FDFCF8] hover:bg-[#3E3A36] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: Video Player Screen on Left + Step List on Right */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-y-auto flex-1">
          <div className="lg:col-span-7 flex flex-col">
            {(embedUrl || isDirectVideo) ? (
              <div className="relative w-full aspect-video bg-[#141312] rounded-xl overflow-hidden border border-[#3E3A36]">
                {embedUrl ? (
                  <iframe src={embedUrl} title={`ویدیوی ${product.title}`} className="w-full h-full border-0" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
                ) : (
                  <video src={product.videoUrl} controls className="w-full h-full" preload="metadata" />
                )}
              </div>
            ) : (
            <>
            {/* Simulated Video Player (fallback, no video link) */}
            <div className="relative w-full aspect-video bg-[#141312] rounded-xl overflow-hidden border border-[#3E3A36] flex flex-col justify-between p-4 group">
              {/* Clinical overlay backdrop */}
              <div className="absolute inset-0 flex items-center justify-center opacity-85">
                <ProductVisual type={product.svgVisualType} className="max-w-[280px] max-h-[200px]" />
              </div>

              {/* Top overlay tag */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="px-2.5 py-1 bg-[#1C1C1C]/75 backdrop-blur-xs text-[#D8B48A] text-xs font-mono font-bold rounded-md border border-[#C19A6B]/40">
                  CLINICAL PROTOCOL v2.4
                </span>
                <div className="flex items-center gap-2">
                  {product.videoUrl && (
                    <a
                      href={product.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2 py-0.5 bg-[#C19A6B] hover:bg-[#B08958] text-[#1C1C1C] text-[11px] font-bold rounded flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                      title="مشاهده مستقیم در سرور ویدیو"
                    >
                      <span>ویدیو آنلاین</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <span className="px-2 py-0.5 bg-[#8C6239] text-[#FDFCF8] text-[11px] font-bold rounded tracking-wider">
                    HD 1080p
                  </span>
                </div>
              </div>

              {/* Center Play/Pause Ripple overlay */}
              <div className="relative z-10 flex items-center justify-center">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-14 h-14 rounded-full bg-[#C19A6B] hover:bg-[#B08958] text-[#1C1C1C] flex items-center justify-center shadow-lg backdrop-blur-xs transition-transform transform active:scale-95 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                </button>
              </div>

              {/* Bottom Video Controls */}
              <div className="relative z-10 bg-[#1C1C1C]/90 backdrop-blur-xs p-2.5 rounded-lg border border-[#3E3A36] space-y-2">
                {/* Progress bar */}
                <div
                  className="w-full bg-[#3E3A36] h-1.5 rounded-full overflow-hidden cursor-pointer"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const clickX = e.clientX - rect.left;
                    setProgress(Math.round((clickX / rect.width) * 100));
                  }}
                >
                  <div
                    className="bg-[#C19A6B] h-full rounded-full transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-[#DCD6CD]">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setIsPlaying(!isPlaying)} className="hover:text-[#FDFCF8] cursor-pointer">
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button onClick={() => setProgress(0)} className="hover:text-[#FDFCF8] cursor-pointer" title="شروع مجدد">
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setIsMuted(!isMuted)} className="hover:text-[#FDFCF8] cursor-pointer">
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <span className="font-mono text-[11px] text-[#A8A29A]">
                      0{Math.floor((progress * 4) / 100)}:{String(((progress * 4) % 60)).padStart(2, '0')} / 04:00
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#D8B48A] font-semibold">تایید شده توسط کمیته علمی</span>
                    <Maximize className="w-3.5 h-3.5 hover:text-[#FDFCF8] cursor-pointer" />
                  </div>
                </div>
              </div>
            </div>

            </>
            )}
            <p className="text-xs text-[#A8A29A] mt-3 leading-relaxed">
              * این آموزش ویژه پزشکان، کاردرمانگران، فیزیوتراپیست‌ها و بیماران ترخیص شده جهت تنظیم صحیح درجه کشش و جلوگیری از اعمال فشار موضعی است.
            </p>
          </div>

          {/* Right Side: Step-by-Step Clinical Steps */}
          <div className="lg:col-span-5 space-y-3">
            <h4 className="text-sm font-bold text-[#FDFCF8] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#C19A6B]" />
              مراحل و دستورالعمل‌های بالینی
            </h4>

            <div className="space-y-2.5">
              {product.videoSteps.map((step, idx) => {
                const isActive = currentStepIndex === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setCurrentStepIndex(idx);
                      setProgress(idx * 30 + 10);
                    }}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#3A332B] border-[#C19A6B] shadow-md'
                        : 'bg-[#2B2927] border-[#3E3A36] hover:bg-[#34302C]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-xs font-bold ${isActive ? 'text-[#D8B48A]' : 'text-[#DCD6CD]'}`}>
                        {step.title}
                      </span>
                      <span className="font-mono text-[11px] px-1.5 py-0.5 bg-[#1C1C1C] text-[#C19A6B] rounded border border-[#3E3A36]">
                        {step.time}
                      </span>
                    </div>
                    <p className="text-xs text-[#A8A29A] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Safety Box */}
            <div className="bg-[#2B2927] border border-[#C19A6B]/30 p-3 rounded-xl flex items-start gap-2.5 text-xs text-[#D8B48A] mt-4">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#C19A6B] mt-0.5" />
              <span>پوشش ضد حساسیت محصول برای استفاده ۲۴ ساعته در تماس مستقیم با پوست تست و تایید شده است.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
