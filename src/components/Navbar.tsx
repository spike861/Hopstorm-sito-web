import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, ShoppingBag } from 'lucide-react';
import { trackEvent } from '../utils/analytics';
import { useShop } from '../context/ShopContext';
import HopStormLogo from './HopStormLogo';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { totalCount, openCart } = useShop();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsOpen(false);
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      menuBtnRef.current?.focus();
    };
  }, [isOpen]);

  const cartLabel = totalCount > 0
    ? `Carrello, ${totalCount > 99 ? '99+' : totalCount} ${totalCount === 1 ? 'articolo' : 'articoli'}`
    : 'Carrello';

  return (
    <>
      <header 
        className={`fixed top-0 z-40 w-full transition-all duration-300 ${scrolled ? 'bg-black/85 backdrop-blur-md py-2 border-b border-white/10' : 'bg-black/55 backdrop-blur-sm py-2.5'}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex justify-between items-center">
          <a href="/" aria-label="Hop Storm — Torna alla home" className="min-h-[44px] flex items-center text-white">
            <HopStormLogo className="h-[62px] lg:h-[78px] w-auto" decorative priority />
          </a>
          
          {/* Desktop (lg+ so 768px tablet cleanly uses mobile drawer without clipping cart icon) */}
          <nav aria-label="Navigazione principale" className="hidden lg:flex items-center gap-6 xl:gap-8">
            {['LE NOSTRE BIRRE', 'CHI SIAMO', 'PER I LOCALI', 'PER I PRIVATI', 'CONTATTI'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase().replace(/ /g, '-')}`}
                className="min-h-[44px] inline-flex items-center text-white/80 hover:text-white transition-colors text-sm uppercase tracking-wider font-medium whitespace-nowrap"
              >
                {item}
              </a>
            ))}
            <a
              href="/shop"
              onClick={() => trackEvent('click_order', { posizione: 'navbar_desktop' })}
              className="min-h-[44px] inline-flex items-center text-[#D4A24E] hover:text-white transition-colors text-sm uppercase tracking-wider font-semibold whitespace-nowrap"
            >
              SHOP
            </a>
            <button
              type="button"
              onClick={openCart}
              aria-label={cartLabel}
              className="relative text-white/85 hover:text-[#D4A24E] transition-colors p-2 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
            >
              <ShoppingBag size={20} aria-hidden="true" />
              {totalCount > 0 && (
                <span aria-hidden="true" className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D4A24E] text-black text-[11px] font-bold tabular-nums flex items-center justify-center leading-none">
                  {totalCount > 99 ? '99+' : totalCount}
                </span>
              )}
            </button>
          </nav>

          {/* Mobile & Tablet Actions */}
          <div className="lg:hidden flex items-center gap-1">
            <button
              type="button"
              onClick={openCart}
              aria-label={cartLabel}
              className="relative text-white p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
            >
              <ShoppingBag size={22} aria-hidden="true" />
              {totalCount > 0 && (
                <span aria-hidden="true" className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D4A24E] text-black text-[11px] font-bold tabular-nums flex items-center justify-center leading-none">
                  {totalCount > 99 ? '99+' : totalCount}
                </span>
              )}
            </button>

            <button 
              ref={menuBtnRef}
              type="button"
              className="text-white p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]" 
              onClick={() => setIsOpen(true)} 
              aria-label="Apri menu di navigazione"
            >
              <Menu size={24} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu di navigazione mobile"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed inset-0 bg-black z-50 flex flex-col p-6 overflow-y-auto"
            style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="flex justify-between items-center mb-8 shrink-0 text-white">
              <HopStormLogo className="h-[68px] w-auto" decorative />
              <button 
                ref={closeBtnRef}
                type="button"
                className="text-white p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]" 
                onClick={() => setIsOpen(false)}
                aria-label="Chiudi menu di navigazione"
              >
                <X size={24} aria-hidden="true" />
              </button>
            </div>
            
            <nav aria-label="Menu mobile" className="flex flex-col gap-3 text-xl sm:text-2xl">
              {['LE NOSTRE BIRRE', 'CHI SIAMO', 'PER I LOCALI', 'PER I PRIVATI', 'CONTATTI'].map((item) => (
                <a 
                  key={item} 
                  href={`#${item.toLowerCase().replace(/ /g, '-')}`} 
                  className="min-h-[44px] flex items-center text-white/80 hover:text-white transition-colors uppercase tracking-wider font-medium py-1.5"
                  onClick={() => setIsOpen(false)}
                >
                  {item}
                </a>
              ))}
              <a
                href="/shop"
                className="min-h-[44px] flex items-center text-[#D4A24E] hover:text-white transition-colors uppercase tracking-wider font-semibold py-1.5"
                onClick={() => {
                  trackEvent('click_order', { posizione: 'navbar_mobile' });
                  setIsOpen(false);
                }}
              >
                SHOP
              </a>
            </nav>

            <div className="mt-8 pt-8 border-t border-white/10 flex flex-col gap-3.5 shrink-0">
              <a
                href="/shop"
                onClick={() => {
                  trackEvent('click_order', { posizione: 'menu_mobile' });
                  setIsOpen(false);
                }}
                className="w-full min-h-[48px] bg-[#D4A24E] text-black hover:bg-white transition-colors px-6 py-3.5 rounded-full font-bold text-sm uppercase tracking-wider text-center flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
              >
                ORDINA ONLINE
              </a>

              <a
                href="https://instagram.com/hopstorm.brewery"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="w-full min-h-[44px] text-white/75 hover:text-[#D4A24E] transition-colors text-sm font-medium flex items-center justify-center mt-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
              >
                @hopstorm.brewery
              </a>
            </div>

            <p className="mt-auto pt-6 text-center text-xs text-white/70 tracking-wide shrink-0">
              Vendita riservata ai maggiorenni · Bevi responsabilmente
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
