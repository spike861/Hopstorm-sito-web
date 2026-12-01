import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, MapPin, Store } from 'lucide-react';

export interface PartnerVenue {
  name: string;
  area: string;
  instagramUrl: string;
}

const STATIC_PARTNERS: PartnerVenue[] = [
  { name: 'Il Mastro Birraio', area: 'Roma Nord', instagramUrl: 'https://instagram.com/ilmastrobirraio' },
  { name: 'Hop & Roll Pub', area: 'Fiumicino', instagramUrl: 'https://instagram.com/hopandroll' },
  { name: 'Birroteca Testaccio', area: 'Roma', instagramUrl: 'https://instagram.com/birrotecatestaccio' },
  { name: 'Pizzeria Da Arturo', area: 'Ladispoli', instagramUrl: 'https://instagram.com/arturopizzeria' },
  { name: 'Fermenti Urbani', area: 'Roma Ostiense', instagramUrl: 'https://instagram.com/fermentiurbani' },
  { name: 'Birra & Cucina Prati', area: 'Roma', instagramUrl: 'https://instagram.com/birraecucinaprati' },
];

export default function DoveTrovarci() {
  const [partners, setPartners] = useState<PartnerVenue[]>(STATIC_PARTNERS);

  useEffect(() => {
    let active = true;
    fetch('/api/partner')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data && data.ok && Array.isArray(data.partners) && data.partners.length > 0) {
          const mapped = data.partners.map((p: any) => ({
            name: String(p.name || p.nome || '').trim(),
            area: String(p.area || p.zona || '').trim(),
            instagramUrl: String(p.instagramUrl || p.instagram || '').trim(),
          })).filter((p: PartnerVenue) => p.name);
          if (mapped.length > 0) {
            setPartners(mapped);
          }
        }
      })
      .catch(() => {
        // Keep static fallback list
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="dove-trovarci" className="bg-black py-24 md:py-32 px-4 sm:px-6 border-t border-white/5">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mb-16">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs uppercase tracking-[0.2em] text-[#D4A24E] font-semibold mb-3"
          >
            Rete Partner Selezionata
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-bold text-white tracking-tighter mb-6"
          >
            Dove <span className="text-[#D4A24E]">trovarci.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-white/75 text-lg md:text-xl leading-relaxed"
          >
            Le nostre birre artigianali non filtrate ti aspettano nei migliori pub, ristoranti e locali di Roma e provincia. Vieni a provarle alla spina o in bottiglia.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {partners.map((partner, index) => {
            const mapSearchUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${partner.name} ${partner.area} Roma`)}`;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="bg-[#0D0D0D] border border-white/10 rounded-2xl p-6 md:p-8 flex flex-col justify-between hover:border-[#D4A24E]/40 transition-colors group"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 text-xs text-[#D4A24E] font-medium border border-white/10">
                      <Store size={13} aria-hidden="true" />
                      {partner.area || 'Roma e provincia'}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-[#D4A24E] transition-colors">
                    {partner.name}
                  </h3>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                  <a
                    href={mapSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-2 -mx-2 inline-flex items-center gap-1.5 text-xs text-white/70 hover:text-white transition-colors"
                  >
                    <MapPin size={14} className="text-[#D4A24E]" aria-hidden="true" />
                    <span>Mappa</span>
                  </a>

                  {partner.instagramUrl && (
                    <a
                      href={partner.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-2 -mx-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4A24E] hover:underline"
                    >
                      <span>Instagram</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
