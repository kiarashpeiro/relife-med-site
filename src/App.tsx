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
import { parseLocation, pathFor, navigate } from './utils/router';

function MainAppContent() {
  const initialRoute = parseLocation();
  const [currentTab, setTab] = useState<PageTab>(initialRoute.tab);
  const [productCategory, setProductCategory] = useState<string | undefined>(initialRoute.category);
  const { toastMessage, clearToast, showToast, products } = useApp();
  
  // Modal states
  const [selectedProductForSpec, setSelectedProductForSpec] = useState<Product | null>(null);
  const [selectedProductForPdf, setSelectedProductForPdf] = useState<Product | null>(null);
  const [selectedProductForVideo, setSelectedProductForVideo] = useState<Product | null>(null);
  const [selectedProductForEnquire, setSelectedProductForEnquire] = useState<Product | null>(null);
  const [isEnquireModalOpen, setIsEnquireModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  // Tab change from a click: update the address bar too
  const setCurrentTab = (tab: PageTab, category?: string) => {
    setTab(tab);
    setProductCategory(category);
    setSelectedProductForSpec(null);
    navigate(pathFor({ tab, category }));
  };

  // Apply a URL (initial load, back/forward) to the UI without pushing history
  const applyRoute = React.useCallback(() => {
    const r = parseLocation();
    setTab(r.tab);
    setProductCategory(r.category);
    const p = r.productId ? products.find(x => x.id === r.productId) || products.find(x => x.slug && x.slug === r.productId) || null : null;
    setSelectedProductForSpec(p);
    if (p && r.open === 'catalog') setSelectedProductForPdf(p);
    if (p && r.open === 'video') setSelectedProductForVideo(p);
  }, [products]);

  // Products come from the server asynchronously: re-resolve a /products/<id> URL once they arrive
  const routeAppliedRef = React.useRef(false);
  useEffect(() => {
    if (routeAppliedRef.current) return;
    const r = parseLocation();
    // Apply once; for a product URL wait until that product is loaded (admin edits must not reset the view)
    if (!r.productId || products.some(x => x.id === r.productId || (x.slug && x.slug === r.productId))) {
      applyRoute();
      routeAppliedRef.current = true;
    }
  }, [products, applyRoute]);

  useEffect(() => {
    window.addEventListener('popstate', applyRoute);
    return () => window.removeEventListener('popstate', applyRoute);
  }, [applyRoute]);

  // Scroll-reveal utility: fade/slide [data-reveal] elements in as they
  // enter the viewport. A MutationObserver picks up nodes added by page
  // switches, filtering and async data. Reduced motion shows all at once.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    const watch = (root: ParentNode) =>
      root.querySelectorAll('[data-reveal]:not(.is-visible)').forEach(el => io.observe(el));
    watch(document);
    const mo = new MutationObserver(mutations => {
      mutations.forEach(m => m.addedNodes.forEach(node => {
        if (node instanceof HTMLElement) {
          if (node.matches('[data-reveal]')) io.observe(node);
          watch(node);
        }
      }));
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);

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
    navigate(pathFor({ tab: currentTab, productId: product.id, productSlug: product.slug?.trim() || undefined }));
  };

  const closeSpec = () => {
    setSelectedProductForSpec(null);
    navigate(pathFor({ tab: currentTab, category: productCategory }));
  };

  const handleOpenEnquire = (product?: Product) => {
    setSelectedProductForEnquire(product || null);
    setIsEnquireModalOpen(true);
  };

  const handleSelectProductFromSearch = (product: Product) => handleOpenSpec(product);

  return (
    <div className="min-h-screen bg-[var(--color-bg,#f7fafb)] text-[var(--color-dark,#1e2a32)] flex flex-col font-fa selection:bg-[var(--color-primary,#2f6f8f)] selection:text-white relative" dir="rtl">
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
        <div key={currentTab} className="page-fade">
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
            initialCategory={productCategory}
            onCategoryChange={cat => {
              setProductCategory(cat);
              navigate(pathFor({ tab: 'products', category: cat }));
            }}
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
        </div>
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
        onClose={closeSpec}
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
