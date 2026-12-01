import { lazy, Suspense, useState, useEffect, useRef } from 'react';
import { MotionConfig } from 'motion/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import Navbar from './components/Navbar';
import HopStormHero from './components/HopStormHero';
import OurBeers from './components/OurBeers';
import About from './components/About';
import ForLocals from './components/ForLocals';
import DoveTrovarci from './components/DoveTrovarci';
import ForPrivate from './components/ForPrivate';
import Contact from './components/Contact';
import Faq from './components/Faq';
import Footer from './components/Footer';
import JsonLd from './components/JsonLd';
import AgeGate from './components/AgeGate';
import CookieBanner from './components/CookieBanner';
import MobileBottomBar from './components/MobileBottomBar';
import HopStormLogo from './components/HopStormLogo';
import { IntroContext } from './introContext';
import { ShopProvider, useShop } from './context/ShopContext';
import ShopAgeGate from './components/shop/ShopAgeGate';
import { trackPageView } from './utils/analytics';
import { applySeoMeta } from './utils/seo';

const LegalPages = lazy(() => import('./components/LegalPages'));
const ShopPage = lazy(() => import('./components/shop/ShopPage'));
const ProductDetailPage = lazy(() => import('./components/shop/ProductDetailPage'));
const CartPage = lazy(() => import('./components/shop/CartPage'));
const CheckoutPage = lazy(() => import('./components/shop/CheckoutPage'));
const OrderConfirmedPage = lazy(() => import('./components/shop/OrderConfirmedPage'));
const CartDrawer = lazy(() => import('./components/shop/CartDrawer'));

function RouteSkeleton({ variant }: { variant: 'shop' | 'detail' | 'article' }) {
  return (
    <section
      aria-busy="true"
      aria-label="Caricamento pagina"
      className="bg-black min-h-screen pt-32 md:pt-36 pb-28 px-6 animate-pulse"
    >
      <div className="max-w-7xl mx-auto">
        {variant === 'shop' ? (
          <>
            <div className="h-4 w-32 bg-white/10 rounded mb-10" />
            <div className="h-12 w-72 bg-white/10 rounded mb-4" />
            <div className="h-5 w-96 max-w-full bg-white/5 rounded mb-12" />
            <div className="flex flex-wrap gap-2 mb-8">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="h-11 w-24 rounded-full bg-white/5" />
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-[#0A0A0A] border border-white/10 rounded-2xl overflow-hidden"
                >
                  <div className="aspect-square bg-white/5" />
                  <div className="p-6 space-y-3">
                    <div className="h-3 w-24 bg-white/10 rounded" />
                    <div className="h-5 w-3/4 bg-white/10 rounded" />
                    <div className="h-4 w-full bg-white/5 rounded" />
                    <div className="h-11 w-full bg-white/10 rounded-full mt-4" />
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : variant === 'detail' ? (
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
            <div className="aspect-square bg-[#0A0A0A] border border-white/10 rounded-2xl" />
            <div className="space-y-5">
              <div className="h-4 w-40 bg-white/10 rounded" />
              <div className="h-10 w-3/4 bg-white/10 rounded" />
              <div className="h-8 w-28 bg-white/10 rounded" />
              <div className="h-24 w-full bg-white/5 rounded" />
              <div className="h-12 w-full bg-white/10 rounded-full" />
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="h-4 w-32 bg-white/10 rounded" />
            <div className="h-12 w-3/4 bg-white/10 rounded" />
            <div className="h-5 w-full bg-white/5 rounded" />
            <div className="h-5 w-11/12 bg-white/5 rounded" />
            <div className="h-5 w-4/5 bg-white/5 rounded" />
            <div className="h-40 w-full bg-white/5 rounded-2xl" />
          </div>
        )}
      </div>
    </section>
  );
}

function LazyCartDrawer() {
  const { isCartOpen } = useShop();
  const [hasBeenOpened, setHasBeenOpened] = useState(false);

  useEffect(() => {
    if (isCartOpen) {
      setHasBeenOpened(true);
    }
  }, [isCartOpen]);

  if (!hasBeenOpened && !isCartOpen) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <CartDrawer />
    </Suspense>
  );
}

function VercelSpeedInsights({ route }: { route: string }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const host = window.location.hostname.toLowerCase();
    const isLocalOrSandbox =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '[::1]' ||
      host.endsWith('.run.app');
    if (!isLocalOrSandbox) {
      setEnabled(true);
    }
  }, []);

  if (!enabled) return null;
  return <SpeedInsights route={route} />;
}

export default function App() {
  const [reduced, setReduced] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mql.matches);
    setReduced(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const step = 3;

  const [currentPath, setCurrentPath] = useState<string>(() => 
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const handlePopState = () => {
      const nextPath = window.location.pathname;
      setCurrentPath(nextPath);
    };

    const handleLinkClick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const target = (e.target as HTMLElement).closest('a');
      if (!target || target.target === '_blank') return;
      const href = target.getAttribute('href');
      if (!href) return;

      // Support hash links when currently outside '/' (e.g. clicking #contatti from /shop)
      if (href.startsWith('/#') || (href.startsWith('#') && href.length > 1 && window.location.pathname !== '/')) {
        const hashId = href.startsWith('/#') ? href.slice(2) : href.slice(1);
        e.preventDefault();
        window.history.pushState({}, '', '/');
        setCurrentPath('/');
        setTimeout(() => {
          const el = document.getElementById(hashId);
          if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
        }, 80);
        return;
      }

      const isKnownInternalRoute =
        ['/privacy', '/cookie', '/termini', '/vendita', '/', '/shop', '/shop/', '/carrello', '/checkout', '/ordine-confermato'].includes(href) ||
        href.startsWith('/shop/');

      if (isKnownInternalRoute) {
        e.preventDefault();
        if (window.location.pathname !== href) {
          window.history.pushState({}, '', href);
          setCurrentPath(href);
        }
        window.scrollTo(0, 0);
      }
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('click', handleLinkClick);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleLinkClick);
    };
  }, []);

  const normalizedPath = currentPath.length > 1 ? currentPath.replace(/\/+$/, '') : currentPath;
  const isLegalPage = ['/privacy', '/cookie', '/termini', '/vendita'].includes(normalizedPath);
  const isShopIndex = normalizedPath === '/shop';
  const isCartPage = normalizedPath === '/carrello';
  const isCheckoutPage = normalizedPath === '/checkout';
  const shopProductId = normalizedPath.startsWith('/shop/') ? normalizedPath.slice('/shop/'.length) : null;
  const isOrderConfirmed = normalizedPath === '/ordine-confermato';
  const isShopArea = isShopIndex || isCartPage || isCheckoutPage || Boolean(shopProductId);
  const isHomePage = normalizedPath === '/';
  const isNotFound =
    normalizedPath === '/404' ||
    (!isLegalPage && !isShopIndex && !isCartPage && !isCheckoutPage && !shopProductId && !isOrderConfirmed && !isHomePage);

  useEffect(() => {
    if (isNotFound) {
      applySeoMeta({
        title: '404 — Pagina non trovata | Hop Storm',
        description: 'La pagina richiesta non esiste o è stata spostata. Torna alla home di Hop Storm o visita lo shop online.',
        robots: 'noindex, nofollow',
      });
    } else if (isHomePage) {
      applySeoMeta({
        title: 'Hop Storm | Birrificio Artigianale Indipendente a Roma',
        description: 'Birrificio artigianale indipendente a Roma. Fresh Wave, Red Moon ed Enjoy: birre non filtrate né pastorizzate, per locali e privati. Fusti e bottiglie 33cl.',
        canonical: 'https://www.hopstorm.it/',
        robots: 'index, follow',
        ogType: 'website',
      });
    }
  }, [isHomePage, isNotFound]);

  const isFirstPageViewRef = useRef(true);
  useEffect(() => {
    if (isFirstPageViewRef.current) {
      isFirstPageViewRef.current = false;
      return;
    }
    trackPageView(normalizedPath, document.title);
  }, [normalizedPath]);

  return (
    <MotionConfig reducedMotion="user">
      <IntroContext.Provider value={{ step, reduced }}>
        <ShopProvider>
          <div className="bg-black min-h-screen text-white font-sans selection:bg-[#D4A24E] selection:text-black">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[1100] focus:px-5 focus:py-3 focus:rounded-full focus:bg-[#D4A24E] focus:text-black focus:font-bold focus:text-sm focus:shadow-2xl focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-white"
            >
              Salta al contenuto
            </a>
            {isHomePage && <JsonLd />}
            {isShopArea ? <ShopAgeGate /> : <AgeGate />}
            <CookieBanner />
            <LazyCartDrawer />
            <Navbar />
            <main id="main-content" tabIndex={-1} className="focus:outline-none">
              {isNotFound ? (
                <section
                  aria-labelledby="not-found-title"
                  className="pt-40 pb-24 px-6 min-h-[75vh] flex flex-col items-center justify-center text-center"
                >
                  <HopStormLogo className="h-[134px] w-auto mb-8 opacity-75 text-white" decorative />
                  <p className="text-xs uppercase tracking-[0.25em] text-[#D4A24E] font-semibold mb-3">
                    Errore 404
                  </p>
                  <h1 id="not-found-title" className="text-4xl md:text-6xl font-bold text-white tracking-tighter mb-4">
                    Pagina non trovata
                  </h1>
                  <p className="text-white/75 text-lg md:text-xl max-w-md mb-10">
                    La pagina che cerchi non esiste o è stata spostata. Esplora le nostre birre artigianali dalla home o dallo shop.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <a
                      href="/"
                      className="min-h-[48px] inline-flex items-center justify-center bg-[#D4A24E] text-black hover:bg-white transition-colors px-8 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
                    >
                      Torna alla Home
                    </a>
                    <a
                      href="/shop"
                      className="min-h-[48px] inline-flex items-center justify-center border border-white/25 text-white hover:border-[#D4A24E] hover:text-[#D4A24E] transition-colors px-8 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
                    >
                      Vai allo Shop
                    </a>
                  </div>
                </section>
              ) : isLegalPage ? (
                <Suspense fallback={<RouteSkeleton variant="article" />}>
                  <LegalPages currentHash={normalizedPath} />
                </Suspense>
              ) : isOrderConfirmed ? (
                <Suspense fallback={<RouteSkeleton variant="article" />}>
                  <OrderConfirmedPage />
                </Suspense>
              ) : isCheckoutPage ? (
                <Suspense fallback={<RouteSkeleton variant="article" />}>
                  <CheckoutPage />
                </Suspense>
              ) : isCartPage ? (
                <Suspense fallback={<RouteSkeleton variant="article" />}>
                  <CartPage />
                </Suspense>
              ) : shopProductId ? (
                <Suspense fallback={<RouteSkeleton variant="detail" />}>
                  <ProductDetailPage productId={shopProductId} />
                </Suspense>
              ) : isShopIndex ? (
                <Suspense fallback={<RouteSkeleton variant="shop" />}>
                  <ShopPage />
                </Suspense>
              ) : (
                <>
                  <HopStormHero />
                  <OurBeers />
                  <About />
                  <ForLocals />
                  <DoveTrovarci />
                  <ForPrivate />
                  <Contact />
                  <Faq />
                  <MobileBottomBar />
                </>
              )}
            </main>
            <Footer />
            <VercelSpeedInsights route={shopProductId ? '/shop/[id]' : normalizedPath} />
          </div>
        </ShopProvider>
      </IntroContext.Provider>
    </MotionConfig>
  );
}
