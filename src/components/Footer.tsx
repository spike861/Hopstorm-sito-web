import { Instagram, ArrowUpRight } from 'lucide-react';
import HopStormLogo from './HopStormLogo';

export default function Footer() {
  return (
    <footer className="bg-black border-t border-white/5 py-16 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
        {/* Brand */}
        <div className="flex flex-col items-start text-white">
          <HopStormLogo className="h-[90px] md:h-[112px] w-auto mb-6" />
          <p className="text-white/75 text-sm leading-relaxed max-w-sm">
            Hop Storm è un birrificio artigianale indipendente a Roma. Produciamo Fresh Wave (Helles), Red Moon (Red Ale) ed Enjoy (IPA) in bottiglia da 330 ml, per privati e per locali.
          </p>
        </div>

        {/* Links */}
        <div className="flex flex-col gap-0.5">
          <h2 className="text-white text-base font-bold mb-2">Esplora</h2>
          <a href="#le-nostre-birre" className="min-h-[44px] inline-flex items-center text-white/75 hover:text-white transition-colors w-fit">Le nostre birre</a>
          <a href="#chi-siamo" className="min-h-[44px] inline-flex items-center text-white/75 hover:text-white transition-colors w-fit">Chi Siamo</a>
          <a href="#per-i-locali" className="min-h-[44px] inline-flex items-center text-white/75 hover:text-white transition-colors w-fit">Per i Locali</a>
          <a href="#per-i-privati" className="min-h-[44px] inline-flex items-center text-white/75 hover:text-white transition-colors w-fit">Per i Privati</a>
          <a href="#faq" className="min-h-[44px] inline-flex items-center text-white/75 hover:text-white transition-colors w-fit">FAQ</a>
          <a href="/shop" className="min-h-[44px] inline-flex items-center text-[#D4A24E] hover:text-white transition-colors w-fit font-medium">Shop</a>
        </div>

        {/* Contacts */}
        <div className="flex flex-col gap-0.5">
          <h2 className="text-white text-base font-bold mb-2">Contatti & Sede</h2>
          <a href="#contatti" className="min-h-[44px] inline-flex items-center text-white/75 hover:text-white transition-colors w-fit">Scrivici un messaggio</a>
          <a href="https://instagram.com/hopstorm.brewery" target="_blank" rel="noreferrer" className="min-h-[44px] inline-flex items-center text-white/75 hover:text-white transition-colors w-fit">Instagram: @hopstorm.brewery</a>
          
          <div className="text-white/75 mt-2 space-y-0.5">
            <p className="font-bold text-white">HOPSTORM S.R.L.</p>
            <p><a href="https://www.google.com/maps/search/Via+Chiana+38,+00198+Roma+(RM)" target="_blank" rel="noopener noreferrer" className="min-h-[44px] inline-flex items-center py-1 hover:text-[#D4A24E] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]">Via Chiana 38<br/>00198 Roma (RM)</a></p>
            <p className="flex items-center gap-1.5 flex-wrap"><span>Telefono:</span> <a href="tel:+393491973069" className="min-h-[44px] inline-flex items-center hover:text-[#D4A24E] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]">+39 349 197 3069</a></p>
            <p className="flex items-center gap-1.5 flex-wrap"><span>Email:</span> <a href="#contatti" className="min-h-[44px] inline-flex items-center hover:text-[#D4A24E] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]">Modulo di contatto</a></p>
            <p className="pt-1">C.F. / P.IVA: 18407651001</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto text-center border-t border-white/10 pt-10 flex flex-col gap-6">
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 md:gap-x-10 text-sm text-white/70 font-medium tracking-wide">
          <a href="/privacy" className="min-h-[44px] inline-flex items-center hover:text-[#D4A24E] transition-colors">Privacy Policy</a>
          <a href="/cookie" className="min-h-[44px] inline-flex items-center hover:text-[#D4A24E] transition-colors">Cookie Policy</a>
          <a href="/vendita" className="min-h-[44px] inline-flex items-center hover:text-[#D4A24E] transition-colors">Condizioni di Vendita</a>
          <a href="/termini" className="min-h-[44px] inline-flex items-center hover:text-[#D4A24E] transition-colors">Termini e Condizioni</a>
          <button 
            type="button"
            onClick={(e) => { 
              e.preventDefault(); 
              window.dispatchEvent(new Event('openCookieBanner')); 
            }} 
            className="min-h-[44px] inline-flex items-center hover:text-[#D4A24E] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] cursor-pointer"
          >
            Gestisci preferenze cookie
          </button>
        </div>
        
        <div className="flex flex-col items-center gap-4 text-white/60 text-xs md:text-sm">
          <a
            href="https://www.instagram.com/gadamo_official/"
            target="_blank"
            rel="noopener noreferrer"
            className="group min-h-[44px] inline-flex items-center gap-2.5 px-5 py-2.5 rounded-lg border border-white/15 bg-white/[0.02] hover:border-[#D4A24E]/60 hover:bg-white/[0.05] transition-colors text-xs md:text-sm text-white/75"
          >
            <Instagram size={15} className="text-[#D4A24E] shrink-0" aria-hidden="true" />
            <span>
              Sito pensato e realizzato da{' '}
              <strong className="font-semibold text-white group-hover:text-[#D4A24E] transition-colors">
                Graziano Adamo
              </strong>
            </span>
            <ArrowUpRight size={14} className="text-[#D4A24E] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </a>
          <p>
            © {new Date().getFullYear()} HOPSTORM S.R.L. Tutti i diritti riservati. • Birra artigianale, spirito indipendente. Bevi responsabilmente.
          </p>
        </div>
      </div>
    </footer>
  );
}
