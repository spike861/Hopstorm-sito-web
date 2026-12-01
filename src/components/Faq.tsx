import type { ReactNode } from 'react';
import { beers, formatAbv } from '../data/beers';

export default function Faq() {
  const faqs: { q: string; a: ReactNode }[] = [
    {
      q: "Come si diventa rivenditore o partner Hop Storm?",
      a: (
        <>
          Hop Storm fornisce birra artigianale a bar, ristoranti e locali a Roma e provincia, comprese Fiumicino e Ladispoli. Per diventare partner basta compilare il modulo dedicato{' '}
          <a href="#per-i-locali" className="text-[#D4A24E] underline hover:text-white">
            nella sezione Per i locali
          </a>
          , indicando il locale, la zona e le birre di interesse: il birrificio risponde con disponibilità, formati e condizioni.
        </>
      )
    },
    {
      q: "Che differenza c'è tra Fresh Wave, Red Moon ed Enjoy?",
      a: `Hop Storm produce tre birre artigianali. Fresh Wave è una Helles a bassa fermentazione, chiara e scorrevole (${formatAbv(beers[0].abv)} vol), dal profilo pulito e delicato. Red Moon è una Red Ale a bassa fermentazione, ramata (${formatAbv(beers[1].abv)} vol), maltata e avvolgente. Enjoy è una IPA ad alta fermentazione, dorata (${formatAbv(beers[2].abv)} vol), luppolata con Citra e Mosaic, dal finale amaro e persistente. Tutte in bottiglia da 330 ml.`
    },
    
    {
      q: "Dove posso comprare le birre Hop Storm a Roma?",
      a: "Le birre artigianali Hop Storm possono essere acquistate tramite ordine diretto oppure gustate nei locali e pub partner a Roma e provincia, comprese Fiumicino e Ladispoli."
    },
    {
      q: "Quali birre produce Hop Storm?",
      a: `Hop Storm produce attualmente tre birre artigianali: Fresh Wave (Helles, ${formatAbv(beers[0].abv)}), Red Moon (Red Ale, ${formatAbv(beers[1].abv)}) ed Enjoy (IPA, ${formatAbv(beers[2].abv)}). Tutte disponibili in bottiglia da 330 ml.`
    },
    {
      q: "Fornite birra artigianale a locali e ristoranti?",
      a: "Sì, Hop Storm fornisce pub, ristoranti e locali con birra artigianale, sia in bottiglie da 330 ml che in fusti da 20 e 24 litri, senza vincoli di minimo d'ordine."
    },
    {
      q: "Le birre sono disponibili in bottiglia o alla spina?",
      a: "Le birre Hop Storm sono disponibili in bottiglie di vetro da 330 ml per i clienti privati, e sia in bottiglia che in fusti da 20 e 24 litri per le attività di ristorazione (alla spina)."
    }
  ];

  return (
    <section id="faq" className="bg-[#050505] py-24 md:py-32 px-6 flex flex-col items-center">
      <div className="w-full max-w-4xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-bold tracking-tighter text-white mb-12 uppercase text-center">
          Domande Frequenti
        </h2>
        <div className="grid gap-4 md:gap-6">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white/5 rounded-2xl border border-white/10 p-6 md:p-8 backdrop-blur-md">
              <h3 className="text-xl md:text-2xl font-bold text-white mb-3">
                {faq.q}
              </h3>
              <p className="text-white/70 leading-relaxed font-medium">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
