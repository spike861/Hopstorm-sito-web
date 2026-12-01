import { useState, useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, ExternalLink } from 'lucide-react';
import HopStormLogo from './HopStormLogo';

export default function AgeGate() {
  const [isVisible, setIsVisible] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const confirmBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let isVerified: string | null = null;
    try {
      isVerified = localStorage.getItem('hopstorm_age_verified');
    } catch {
      isVerified = null;
    }
    if (!isVerified) {
      const timer = setTimeout(() => setIsVisible(true), 100);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = setTimeout(() => {
      if (!accessDenied && confirmBtnRef.current) {
        confirmBtnRef.current.focus();
      } else if (dialogRef.current) {
        const firstBtn = dialogRef.current.querySelector<HTMLElement>('button, a[href]');
        firstBtn?.focus();
      }
    }, 30);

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
      clearTimeout(timer);
      window.removeEventListener('keydown', onWindowKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isVisible, accessDenied]);

  const handleConfirm = () => {
    try {
      localStorage.setItem('hopstorm_age_verified', 'true');
    } catch {
      // Ignore storage errors
    }
    setIsVisible(false);
  };

  const handleDeny = () => {
    setAccessDenied(true);
  };

  const handleLeaveSite = () => {
    window.location.href = 'https://www.google.com';
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
    }
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onKeyDown={handleKeyDown}
          className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md overscroll-contain"
        >
          <motion.div
            ref={dialogRef}
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="age-gate-title"
            tabIndex={-1}
            className="bg-[#0A0A0A] border border-white/15 rounded-3xl p-6 sm:p-8 md:p-12 max-w-md w-full text-center shadow-2xl relative overflow-hidden outline-none max-h-[92dvh] overflow-y-auto"
          >
            <div aria-hidden="true" className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#D4A24E] to-[#C0392B]"></div>

            {!accessDenied ? (
              <>
                <div className="flex items-center justify-center mx-auto mb-6 sm:mb-8 text-white">
                  <HopStormLogo className="h-[78px] sm:h-[90px] w-auto opacity-90" decorative priority />
                </div>
                <h2 id="age-gate-title" className="text-2xl sm:text-3xl font-bold text-white mb-4 tracking-tight">Sei maggiorenne?</h2>
                <p className="text-white/75 mb-8 sm:mb-10 leading-relaxed font-light text-sm md:text-base">
                  Per visitare il sito di Hop Storm e scoprire le nostre birre artigianali devi avere almeno 18 anni, in conformità alle normative sulla vendita di prodotti alcolici.
                </p>
                <div className="flex flex-col gap-3.5 sm:gap-4">
                  <button
                    ref={confirmBtnRef}
                    type="button"
                    onClick={handleConfirm}
                    aria-label="Conferma di avere almeno 18 anni ed entra nel sito"
                    className="min-h-[48px] bg-[#D4A24E] text-black hover:bg-white transition-colors px-8 py-3.5 sm:py-4 rounded-full font-bold text-sm uppercase tracking-wider w-full cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
                  >
                    Sì, ho almeno 18 anni
                  </button>
                  <button
                    type="button"
                    onClick={handleDeny}
                    aria-label="Dichiara di avere meno di 18 anni"
                    className="min-h-[48px] bg-transparent border border-white/25 text-white hover:bg-white/10 transition-colors px-8 py-3.5 sm:py-4 rounded-full font-bold text-sm uppercase tracking-wider w-full cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
                  >
                    No, ho meno di 18 anni
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-center mx-auto mb-6 text-[#E53935]">
                  <ShieldAlert size={48} aria-hidden="true" />
                </div>
                <h2 id="age-gate-title" className="text-2xl md:text-3xl font-bold text-white mb-4 tracking-tight">Accesso Non Consentito</h2>
                <p className="text-white/75 mb-8 leading-relaxed font-light text-sm md:text-base">
                  Accesso non consentito: la vendita e il consumo di bevande alcoliche sono riservati esclusivamente a persone maggiorenni (18+). Grazie per l&apos;interesse verso Hop Storm.
                </p>
                <button
                  type="button"
                  onClick={handleLeaveSite}
                  aria-label="Lascia il sito Hop Storm"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white transition-colors px-8 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider w-full cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
                >
                  <ExternalLink size={16} aria-hidden="true" />
                  Lascia il sito
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
