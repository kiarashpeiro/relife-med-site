import React, { useState, useEffect } from 'react';
import { PageTab, Product } from './types';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { ProductSpecModal } from './components/ProductSpecModal';
import { PdfCatalogModal } from './components/PdfCatalogModal';
import { VideoTutorialModal } from './components/VideoTutorialModal';
import { EnquireModal } from './components/EnquireModal';
import { SearchModal } from './components/SearchModal';
import { CheckCircle, AlertCircle, X, ShieldAlert } from 'lucide-react';

function MainAppContent() {
  const [currentTab, setCurrentTab] = useState<PageTab>('home');
  const { toastMessage, clearToast, showToast } = useApp();
  
  // Modal states
  const [selectedProductForSpec, setSelectedProductForSpec] = useState<Product | null>(null);
  const [selectedProductForPdf, setSelectedProductForPdf] = useState<Product | null>(null);
  const [selectedProductForVideo, setSelectedProductForVideo] = useState<Product | null>(null);
  const [selectedProductForEnquire, setSelectedProductForEnquire] = useState<Product | null>(null);
  const [isEnquireModalOpen, setIsEnquireModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  // Global Keyboard Shortcut: Ctrl + A (or Cmd + A on Mac) to enter the Admin Panel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if Ctrl or Cmd (metaKey) + A is pressed
      if ((e.ctrlKey || e.metaKey) && (e.key === 'a' || e.key === 'A' || e.code === 'KeyA')) {
        const target = e.target as HTMLElement | null;
        // If the user is currently typing in an input or textarea, let default text selection work
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.isContentEditable)
        ) {
          return;
        }

        e.preventDefault();
        setCurrentTab('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast('ورود به پنل مدیریت سیستم با کلید میانبر (Ctrl + A)');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showToast]);

  // Handlers
  const handleOpenPdf = (product: Product) => {
    setSelectedProductForPdf(product);
  };

  const handleOpenVideo = (product: Product) => {
    setSelectedProductForVideo(product);
  };

  const handleOpenSpec = (product: Product) => {
    setSelectedProductForSpec(product);
  };

  const handleOpenEnquire = (product?: Product) => {
    setSelectedProductForEnquire(product || null);
    setIsEnquireModalOpen(true);
  };

  const handleSelectProductFromSearch = (product: Product) => {
    setSelectedProductForSpec(product);
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg,#F8FAFC)] text-[var(--color-dark,#212121)] flex flex-col font-fa selection:bg-[var(--color-primary,#3F51B5)] selection:text-white relative" dir="rtl">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md bg-slate-900/95 text-white backdrop-blur-md px-5 py-3.5 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-fade-in text-sm">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="flex-1 font-medium">{toastMessage}</span>
          <button
            onClick={clearToast}
            className="text-slate-400 hover:text-white p-1 rounded-md transition-colors cursor-pointer"
            aria-label="بستن اعلان"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navbar matching editorial aesthetic with quick logo upload and admin portal */}
      <Navbar
        currentTab={currentTab}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenEnquire={() => handleOpenEnquire()}
        onOpenSearch={() => setIsSearchModalOpen(true)}
      />

      {/* Main Page Content */}
      <main className="flex-1">
        {currentTab === 'home' && (
          <HomePage
            onNavigateTab={(tab) => {
              setCurrentTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenPdf={handleOpenPdf}
            onOpenVideo={handleOpenVideo}
            onOpenSpec={handleOpenSpec}
            onOpenEnquire={() => handleOpenEnquire()}
          />
        )}

        {currentTab === 'products' && (
          <ProductsPage
            onOpenPdf={handleOpenPdf}
            onOpenVideo={handleOpenVideo}
            onOpenSpec={handleOpenSpec}
          />
        )}

        {currentTab === 'about' && (
          <AboutPage
            onExploreProducts={() => {
              setCurrentTab('products');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenContact={() => {
              setCurrentTab('contact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentTab === 'contact' && <ContactPage />}

        {currentTab === 'admin' && (
          <AdminPage
            onNavigateTab={(tab) => {
              setCurrentTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenSpec={handleOpenSpec}
          />
        )}
      </main>

      {/* Footer matching clinical tech aesthetic */}
      <Footer
        onNavigateTab={(tab) => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Modals & Dialogs */}
      <ProductSpecModal
        product={selectedProductForSpec}
        isOpen={Boolean(selectedProductForSpec)}
        onClose={() => setSelectedProductForSpec(null)}
        onOpenPdf={handleOpenPdf}
        onOpenVideo={handleOpenVideo}
        onOpenEnquire={handleOpenEnquire}
      />

      <PdfCatalogModal
        product={selectedProductForPdf}
        isOpen={Boolean(selectedProductForPdf)}
        onClose={() => setSelectedProductForPdf(null)}
      />

      <VideoTutorialModal
        product={selectedProductForVideo}
        isOpen={Boolean(selectedProductForVideo)}
        onClose={() => setSelectedProductForVideo(null)}
      />

      <EnquireModal
        isOpen={isEnquireModalOpen}
        onClose={() => setIsEnquireModalOpen(false)}
        selectedProduct={selectedProductForEnquire}
      />

      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSelectProduct={handleSelectProductFromSearch}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
