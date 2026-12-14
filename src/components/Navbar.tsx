import React, { useState } from 'react';
import { PageTab } from '../types';
import { Logo } from './Logo';
import { useApp } from '../context/AppContext';
import { Search, Menu, X, Shield, LogOut, Megaphone, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface NavbarProps {
  currentTab: PageTab;
  onTabChange: (tab: PageTab) => void;
  onOpenEnquire: () => void;
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onTabChange,
  onOpenEnquire,
  onOpenSearch,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const { isAdminAuthenticated, logoutAdmin, brandConfig } = useApp();

  const announcement = brandConfig?.announcement;
  const showAnnouncement = announcement?.enabled && !announcementDismissed && announcement?.text;

  const navItems: { id: PageTab; label: string; labelEn: string }[] = [
    { id: 'home', label: 'خانه', labelEn: 'Home' },
    { id: 'products', label: 'محصولات', labelEn: 'Products' },
    { id: 'about', label: 'درباره ما', labelEn: 'About' },
    { id: 'contact', label: 'ارتباط با ما', labelEn: 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b border-[var(--color-border,#d9e6ec)] shadow-[0_6px_24px_-16px_rgb(47_111_143/0.45)]" dir="rtl">
      {/* Global Announcement Banner (Admin-controlled) */}
      {showAnnouncement && (
        <div className="text-white py-2 px-4 text-xs sm:text-sm" style={{ background: 'linear-gradient(to left, var(--color-primary,#2f6f8f), var(--color-dark,#1e2a32))' }}>
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <span className="shrink-0 flex items-center justify-center p-1 bg-[var(--color-cyan,#3a7ca5)]/20 text-[var(--color-cyan-light,#8fc3dc)] rounded-md">
                <Megaphone className="w-3.5 h-3.5 text-[var(--color-cyan-light,#8fc3dc)]" />
              </span>
              {announcement.badgeText && (
                <span className="shrink-0 bg-[var(--color-primary,#2f6f8f)] text-white px-2 py-0.5 rounded text-[11px] font-bold">
                  {announcement.badgeText}
                </span>
              )}
              <p className="truncate font-medium text-slate-200">
                {announcement.text}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {announcement.linkTab && announcement.linkText && (
                <button
                  onClick={() => onTabChange(announcement.linkTab as PageTab)}
                  className="hidden sm:inline-flex items-center gap-1 text-[var(--color-cyan-light,#8fc3dc)] hover:underline font-bold text-xs cursor-pointer"
                >
                  <span>{announcement.linkText}</span>
                  <ArrowLeft className="w-3 h-3" />
                </button>
              )}
              <button
                onClick={() => setAnnouncementDismissed(true)}
                className="text-slate-400 hover:text-white p-0.5 rounded cursor-pointer transition-colors"
                title="بستن اعلان"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Right in RTL: Brand Logo with quick logo upload icon */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => onTabChange('home')}
              className="flex items-center gap-3 text-right focus:outline-none group cursor-pointer"
            >
              <Logo size={44} allowQuickUpload={true} />
            </button>
          </div>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onTabChange(item.id)}
                  className={`relative py-2 text-base transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'text-[var(--color-primary,#2f6f8f)] font-bold'
                      : 'text-slate-600 hover:text-[var(--color-primary,#2f6f8f)]'
                  }`}
                >
                  <span className="font-brand text-sm tracking-wide hidden lg:inline mr-1 opacity-70">
                    {item.labelEn}
                  </span>
                  <span className="text-base font-fa">
                    ({item.label})
                  </span>
                  {isActive && (
                    <span className="absolute bottom-0 right-0 left-0 h-0.5 bg-[var(--color-primary,#2f6f8f)] rounded-full animate-fade-in" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Left in RTL: Admin Status (if authenticated) + Search Icon + Enquire Now Button */}
          <div className="hidden sm:flex items-center gap-3.5">
            {/* Authenticated Admin quick portal badge */}
            {isAdminAuthenticated && (
              <div className="flex items-center gap-1 bg-[#1e2a32] text-[var(--color-cyan,#3a7ca5)] pl-2 pr-3 py-1.5 rounded-full border border-[var(--color-cyan,#3a7ca5)]/40 shadow-xs text-xs font-bold animate-fade-in">
                <button
                  onClick={() => onTabChange('admin')}
                  className="flex items-center gap-1.5 hover:text-white cursor-pointer"
                  title="ورود به پنل مدیریت"
                >
                  <Shield className="w-3.5 h-3.5 text-[var(--color-cyan,#3a7ca5)]" />
                  <span>مدیر سیستم فعال</span>
                </button>
                <button
                  onClick={() => {
                    logoutAdmin();
                    onTabChange('home');
                  }}
                  title="خروج از حساب مدیریت"
                  className="mr-1.5 p-1 text-slate-400 hover:text-rose-400 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                >
                  <LogOut className="w-3 h-3" />
                </button>
              </div>
            )}

            <ThemeToggle />

            <button
              onClick={onOpenSearch}
              className="p-2.5 text-slate-600 hover:text-[var(--color-primary,#2f6f8f)] hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
              title="جستجوی سریع محصولات"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              onClick={onOpenEnquire}
              style={{ backgroundColor: brandConfig?.colors?.primary || '#2f6f8f' }}
              className="px-6 py-2.5 hover:opacity-90 text-white rounded-xl text-sm font-semibold font-sans-brand tracking-wide transition-all shadow-sm hover:shadow active:scale-98 flex items-center gap-2 cursor-pointer"
            >
              <span className="font-brand font-semibold">Enquire Now</span>
              <span className="text-xs font-normal opacity-85 font-fa">(استعلام)</span>
            </button>
          </div>

          {/* Mobile menu toggle */}
          <div className="flex md:hidden items-center gap-2">
            {isAdminAuthenticated && (
              <button
                onClick={() => onTabChange('admin')}
                className={`p-2 rounded-lg ${currentTab === 'admin' ? 'bg-[#1e2a32] text-[var(--color-cyan,#3a7ca5)]' : 'text-[var(--color-primary,#2f6f8f)] bg-[var(--color-surface-muted,#eff5f8)]'}`}
                title="پنل مدیریت فعال"
              >
                <Shield className="w-4 h-4" />
              </button>
            )}
            <ThemeToggle className="p-2" />
            <button
              onClick={onOpenSearch}
              className="p-2 text-slate-600 hover:text-[var(--color-primary,#2f6f8f)] rounded-lg"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              aria-expanded={mobileMenuOpen}
              aria-label="منوی اصلی"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-800 hover:text-[var(--color-primary,#2f6f8f)] rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 shadow-lg animate-fade-in">
          <div className="flex flex-col space-y-1">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold text-right transition-colors ${
                    isActive
                      ? 'bg-[var(--color-surface-muted,#eff5f8)] text-[var(--color-primary,#2f6f8f)] font-bold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-xs font-brand text-slate-400">{item.labelEn}</span>
                </button>
              );
            })}

            {isAdminAuthenticated && (
              <button
                onClick={() => {
                  onTabChange('admin');
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold text-right transition-colors ${
                  currentTab === 'admin'
                    ? 'bg-[#1e2a32] text-[var(--color-cyan,#3a7ca5)] font-bold'
                    : 'text-[var(--color-primary,#2f6f8f)] bg-[var(--color-surface-muted,#eff5f8)]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[var(--color-cyan,#3a7ca5)]" />
                  <span>پنل مدیریت (ادمین)</span>
                </span>
                <span className="text-xs font-mono text-slate-400">Active</span>
              </button>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200">
            <button
              onClick={() => {
                onOpenEnquire();
                setMobileMenuOpen(false);
              }}
              style={{ backgroundColor: brandConfig?.colors?.primary || '#2f6f8f' }}
              className="w-full py-3 hover:opacity-90 text-white rounded-xl text-center font-bold text-sm shadow-md cursor-pointer"
            >
              Enquire Now (ثبت استعلام و سفارش)
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
