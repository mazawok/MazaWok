import React, { useState } from 'react';
import { X } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingAssist } from './components/FloatingAssist';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { MobileStickyBar } from './components/MobileStickyBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AppProvider, useApp } from './context/AppContext';
import { RouterProvider, useRouter } from './lib/router';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OrderPage } from './pages/OrderPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ReservationsPage } from './pages/ReservationsPage';

const AppShell: React.FC = () => {
  const { path } = useRouter();
  const { quotaExceeded, mapsQuotaExceeded, dismissMapsQuota } = useApp();
  const [dbBannerDismissed, setDbBannerDismissed] = useState(false);

  const renderPage = () => {
    switch (path) {
      case '/':
        return <HomePage />;
      case '/menu':
        return <MenuPage />;
      case '/order':
        return <OrderPage />;
      case '/about':
        return <AboutPage />;
      case '/gallery':
        return <GalleryPage />;
      case '/reservations':
        return <ReservationsPage />;
      case '/contact':
        return <ContactPage />;
      case '/privacy':
        return <PrivacyPage />;
      case '/admin':
        return <AdminPage />;
      default:
        return <NotFoundPage />;
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-canvas text-ink">
      {mapsQuotaExceeded && (
        <div
          role="alert"
          className="bg-amber-50 dark:bg-amber-950/90 border-b border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm flex items-center justify-center gap-3"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 dark:text-amber-50 hover:opacity-80"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
          <button
            type="button"
            onClick={dismissMapsQuota}
            aria-label="Dismiss Google Maps notice"
            className="text-amber-900 dark:text-amber-100 hover:opacity-80 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {quotaExceeded && !dbBannerDismissed && (
        <div
          role="status"
          className="bg-surface border-b border-wine-line/30 text-ink px-4 py-2 text-xs md:text-sm text-center flex items-center justify-center gap-3"
        >
          <span>
            Daily database free-tier limit reached; showing the standard menu. Limits reset at
            midnight Pacific time — see{' '}
            <a
              href="https://firebase.google.com/pricing#cloud-firestore"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-brand-ink"
            >
              Firebase pricing
            </a>
            .
          </span>
          <button
            type="button"
            onClick={() => setDbBannerDismissed(true)}
            aria-label="Dismiss database notice"
            className="text-ink-muted hover:text-ink cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <Header />
      <main className="flex-1">
        <div key={path} className="animate-view-enter">
          {renderPage()}
        </div>
      </main>
      <Footer />
      <MobileStickyBar />
      <OfflineIndicator />
      <FloatingAssist />
      <CartDrawer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <RouterProvider>
        <AppProvider>
          <AppShell />
        </AppProvider>
      </RouterProvider>
    </ErrorBoundary>
  );
}
