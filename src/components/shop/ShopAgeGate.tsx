import { useEffect, useState, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { ShieldAlert, ExternalLink } from 'lucide-react';
import HopStormLogo from '../HopStormLogo';

const SHOP_AGE_STORAGE_KEY = 'hopstorm_shop_age_gate';

type AgeStatus = 'unknown' | 'yes' | 'no';

export default function ShopAgeGate() {
  const [status, setStatus] = useState<AgeStatus>(() => {
    if (typeof window === 'undefined') return 'unknown';
    try {
      const saved = localStorage.getItem(SHOP_AGE_STORAGE_KEY);
      if (saved === 'yes') return 'yes';
      if (saved === 'no') return 'no';
      return 'unknown';
    } catch {
      return 'unknown';
    }
  });

  const dialogRef = useRef<HTMLDivElement>(null);
  const confirmBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (status === 'yes') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (status === 'unknown' && confirmBtnRef.current) {
      confirmBtnRef.current.focus();
    } else if (status === 'no' && dialogRef.current) {
      const btn = dialogRef.current.querySelector<HTMLElement>('button, a[href]');
      btn?.focus();
    }

    const onWindowKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const nodes = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        const focusables = Array.from<HTMLElement>(nodes);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onWindowKeyDown);
    return () => {
      window.removeEventListener('keydown', onWindowKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [status]);

  if (status === 'yes') return null;

  const handleConfirm = () => {
    try {
      localStorage.setItem(SHOP_AGE_STORAGE_KEY, 'yes');
      localStorage.setItem('hopstorm_age_verified', 'true');
    } catch {
      // Ignore storage errors
    }
    setStatus('yes');
  };

  const handleDeny = () => {
    try {
      localStorage.setItem(SHOP_AGE_STORAGE_KEY, 'no');
    } catch {
      // Ignore storage errors
    }
    setStatus('no');
  };

  const handleLeaveSite = () => {
    window.location.href = 'https://www.google.com';
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
    }
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-age-gate-title"
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md overscroll-contain"
    >
      <div className="bg-[#0A0A0A] border border-white/15 rounded-3xl p-6 sm:p-8 md:p-10 max-w-md w-full text-center shadow-2xl relative overflow-hidden outline-none max-h-[92dvh] overflow-y-auto">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#D4A24E] to-[#C0392B]" />

        <div className="flex items-center justify-center mx-auto mb-6 text-white">
          <HopStormLogo className="h-[78px] w-auto opacity-90" decorative priority />
        </div>

        {status === 'unknown' ? (
          <>
            <h2
              id="shop-age-gate-title"
              className="text-2xl md:text-3xl font-bold text-white mb-3 tracking-tight"
            >
              Hai almeno 18 anni?
            </h2>
            <p className="text-white/70 text-sm md:text-base mb-8 leading-relaxed">
              L&apos;acquisto di bevande alcoliche nello shop online Hop Storm è riservato esclusivamente ai maggiorenni secondo la normativa vigente.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                ref={confirmBtnRef}
                type="button"
                onClick={handleConfirm}
                aria-label="Conferma di avere almeno 18 anni ed accedi allo shop"
                className="flex-1 min-h-[48px] bg-[#D4A24E] text-black hover:bg-white transition-colors px-6 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
              >
                Sì, ho almeno 18 anni
              </button>
              <button
                type="button"
                onClick={handleDeny}
                aria-label="Dichiara di avere meno di 18 anni"
                className="flex-1 min-h-[48px] bg-transparent border border-white/25 text-white hover:bg-white/10 transition-colors px-6 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
              >
                No
              </button>
            </div>
          </>
        ) : (
          <>
            <ShieldAlert
              size={44}
              className="text-[#E53935] mx-auto mb-4"
              aria-hidden="true"
            />
            <h2
              id="shop-age-gate-title"
              className="text-2xl font-bold text-white mb-3 tracking-tight"
            >
              Accesso Non Consentito
            </h2>
            <p className="text-white/70 text-sm md:text-base mb-8 leading-relaxed">
              Accesso non consentito: la vendita e il consumo di bevande alcoliche sono riservati esclusivamente a persone maggiorenni (18+). Grazie per l&apos;interesse verso Hop Storm.
            </p>
            <button
              type="button"
              onClick={handleLeaveSite}
              aria-label="Lascia il sito Hop Storm"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] bg-white/10 hover:bg-white/20 text-white transition-colors px-6 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider w-full cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
            >
              <ExternalLink size={16} aria-hidden="true" />
              Lascia il sito
            </button>
          </>
        )}
      </div>
    </div>
  );
}
