import React, { useState } from 'react';
import { X } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { MobileStickyBar } from './components/MobileStickyBar';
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

  const isAdmin = path === '/admin';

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
    <div className="min-h-screen flex flex-col bg-[#F6F3EC] text-[#1D2828]">
      {mapsQuotaExceeded && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm flex items-center justify-center gap-3"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
          <button
            type="button"
            onClick={dismissMapsQuota}
            aria-label="Dismiss Google Maps notice"
            className="text-amber-900 hover:text-amber-950 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {quotaExceeded && !dbBannerDismissed && (
        <div
          role="status"
          className="bg-[#FCFBF8] border-b border-[#6E1F2A]/30 text-[#1D2828] px-4 py-2 text-xs md:text-sm text-center flex items-center justify-center gap-3"
        >
          <span>
            Daily database free-tier limit reached; showing the standard menu. Limits reset at
            midnight Pacific time — see{' '}
            <a
              href="https://firebase.google.com/pricing#cloud-firestore"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-[#315D5E]"
            >
              Firebase pricing
            </a>
            .
          </span>
          <button
            type="button"
            onClick={() => setDbBannerDismissed(true)}
            aria-label="Dismiss database notice"
            className="text-[#4A5656] hover:text-[#1D2828] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <Header />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      {!isAdmin && <MobileStickyBar />}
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
