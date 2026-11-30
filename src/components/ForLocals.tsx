import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { beers, formatAbv } from '../data/beers';
import { trackEvent } from '../utils/analytics';

export default function ForLocals() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error' | 'network_error'>('idle');
  const formattedFormats = beers[0].formats
    .map(f => {
      if (f.startsWith('fusto ')) return f.replace('fusto ', 'fusti da ');
      if (f.startsWith('bottiglia ')) return f.replace('bottiglia ', 'bottiglie da ');
      return f;
    })
    .reduce((acc, curr, idx, arr) => {
      if (idx === 0) return curr;
      if (idx === arr.length - 1) return `${acc} e ${curr}`;
      return `${acc}, ${curr}`;
    }, '');
  return (
    <section id="per-i-locali" className="bg-black pt-24 md:pt-32 pb-16 md:pb-20 px-4 sm:px-6 flex flex-col overflow-hidden border-t border-white/5">
      <div className="max-w-7xl mx-auto w-full">
        <div className="max-w-3xl mb-24">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-5xl md:text-6xl font-bold text-white tracking-tighter mb-8 leading-tight"
          >
            Porta Hop Storm nel tuo <span className="text-[#D4A24E]">locale.</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-white/70 text-xl mb-8 leading-relaxed"
          >
            Non cerchiamo semplicemente punti vendita. Cerchiamo locali che credono nella birra artigianale quanto noi: pub, ristoranti, pizzerie, bistrot che vogliono offrire ai propri clienti qualcosa di diverso dal solito.
          </motion.p>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-white/70 text-xl leading-relaxed"
          >
            Collaborare con Hop Storm significa avere un birrificio artigianale del territorio come partner diretto: nessun intermediario, nessun distributore, nessun listino gonfiato. Parliamo direttamente con te, capiamo le esigenze del tuo locale e costruiamo insieme la proposta giusta.
          </motion.p>
        </div>

        <motion.h3 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl font-bold text-white mb-12"
        >
          Cosa offriamo ai nostri partner
        </motion.h3>
        
        <div className="grid md:grid-cols-2 gap-8 mb-24">
          {[
            {
              num: "01",
              title: "Fornitura diretta e continuativa",
              desc: "Consegne puntuali, stock sempre disponibile e un referente dedicato con cui parlare quando serve. Birra fresca, sempre."
            },
            {
              num: "02",
              title: "Formazione per il tuo staff",
              desc: "Perché il tuo personale sappia raccontare ogni birra Hop Storm ai clienti: profilo aromatico, abbinamenti, temperatura di servizio. Una birra spiegata bene si vende il doppio."
            },
            {
              num: "03",
              title: "Supporto per eventi",
              desc: "Supporto per eventi e degustazioni direttamente nel tuo locale per coinvolgere i clienti."
            },
            {
              num: "04",
              title: "Visibilità reciproca",
              desc: "Ogni locale partner viene promosso attivamente sui nostri canali social e nella nostra rete di eventi. I nostri clienti diventano i tuoi clienti."
            }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-[#1a1a1a] border border-white/5 rounded-2xl p-10 relative overflow-hidden group hover:border-white/10 transition-all duration-500"
            >
              {/* Big background number */}
              <div className="absolute right-4 top-3 text-[88px] md:text-[110px] leading-none font-bold text-white/[0.03] group-hover:text-[#C9922A]/10 transition-colors duration-500 pointer-events-none select-none">
                {feature.num}
              </div>
              
              {/* Content */}
              <div className="relative z-10">
                <div className="text-[#C9922A] font-mono text-sm tracking-[0.2em] mb-8 flex items-center gap-4">
                  <span>{feature.num}</span>
                  <span className="w-12 h-px bg-[#C9922A]/50"></span>
                </div>
                <h4 className="text-2xl font-bold text-white mb-4 tracking-tight">{feature.title}</h4>
                <p className="text-white/70 leading-relaxed font-light text-lg">
                  {feature.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-start mb-24">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h3 className="text-3xl font-bold text-white mb-6">Formati disponibili</h3>
            <p className="text-white/70 mb-6 leading-relaxed">
              {beers.map((b, i) => (
                <React.Fragment key={b.slug}>
                  <strong className="text-white">{b.name}</strong> ({b.style}, {formatAbv(b.abv)})
                  {i < beers.length - 2 ? ', ' : i === beers.length - 2 ? ' e ' : ' '}
                </React.Fragment>
              ))}
              sono disponibili in {formattedFormats}.
            </p>
            <p className="text-white/70 leading-relaxed mb-4">
              Puoi scegliere i formati più adatti alle tue esigenze, a seconda del tipo di locale, dello spazio disponibile e del volume che gestisci. Possiamo studiare insieme la combinazione più adatta a te.
            </p>
            <p className="text-white/70 leading-relaxed text-sm">
              Tutte le nostre birre contengono orzo (cereale con glutine). Su richiesta forniamo la scheda allergeni per il tuo menu.
            </p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-[#110D05] border border-[#D4A24E]/20 rounded-2xl p-8 md:p-12"
          >
            <h4 className="text-2xl font-bold text-[#D4A24E] mb-6">Rete Partner Hop Storm</h4>
            <p className="text-white/80 mb-8 leading-relaxed">
              Selezioniamo i locali con cui lavoriamo. Non per esclusività, ma per garantire che ogni birra venga servita nel modo giusto, alla temperatura giusta, con il racconto giusto.
            </p>
            <p className="text-xl font-bold text-white">
              Se la birra artigianale per te è una cosa seria, parliamo.
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-[#0D0D0D] border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-12 relative overflow-hidden max-w-4xl mx-auto"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#D4A24E] to-[#C0392B]" aria-hidden="true" />

          <div className="border-b border-white/10 pb-6 sm:pb-8 mb-6 sm:mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4A24E] mb-2">
              Collaborazioni Horeca
            </p>
            <h3 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3 text-balance">
              Diventa partner Hop Storm
            </h3>
            <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-2xl">
              Compila il modulo per ricevere il listino dedicato ai locali e scoprire le condizioni riservate al settore Horeca. Nessun impegno, nessun minimo d&apos;ordine per iniziare.
            </p>
          </div>

          <form
            id="b2b-form"
            className="space-y-5 sm:space-y-6"
            onSubmit={async (e) => {
              e.preventDefault();
              if (isSubmitting) return;
              const form = e.currentTarget;
              setIsSubmitting(true);
              setSubmitStatus('idle');

              const formData = new FormData(form);
              formData.append("_subject", "Nuova richiesta Horeca da Hop Storm!");
              formData.append("_template", "table");
              formData.append("_captcha", "false");

              const selectedBeers: string[] = [];
              if ((form.querySelector("#beer-fresh") as HTMLInputElement)?.checked) selectedBeers.push("Fresh Wave");
              if ((form.querySelector("#beer-red") as HTMLInputElement)?.checked) selectedBeers.push("Red Moon");
              if ((form.querySelector("#beer-enjoy") as HTMLInputElement)?.checked) selectedBeers.push("Enjoy");
              formData.append("Birre di interesse", selectedBeers.join(", "));
              trackEvent('generate_lead', { modulo: 'horeca', sezione: 'locali', birre: selectedBeers.join(', ') });

              try {
                const res = await fetch("https://formsubmit.co/ajax/hopstorm.brewery@yahoo.com", {
                  method: "POST",
                  headers: {
                    'Accept': 'application/json'
                  },
                  body: formData
                });
                const data = await res.json();
                if (data.success === "true" || data.success === true || data.ok) {
                  setSubmitStatus('success');
                  form.reset();
                } else {
                  setSubmitStatus('error');
                }
              } catch {
                setSubmitStatus('network_error');
              } finally {
                setIsSubmitting(false);
              }
            }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label htmlFor="b2b-locale" className="block text-sm font-medium text-white/75 mb-1.5">
                  Nome Locale / Azienda <span className="text-[#D4A24E]">*</span>
                </label>
                <input
                  type="text"
                  id="b2b-locale"
                  name="Nome Locale"
                  required
                  className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-base text-white placeholder:text-white/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] transition-colors"
                  placeholder="Es. Il Mastro Birraio"
                />
              </div>
              <div>
                <label htmlFor="b2b-referente" className="block text-sm font-medium text-white/75 mb-1.5">
                  Referente <span className="text-[#D4A24E]">*</span>
                </label>
                <input
                  type="text"
                  id="b2b-referente"
                  name="Referente"
                  required
                  className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-base text-white placeholder:text-white/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] transition-colors"
                  placeholder="Nome e Cognome"
                />
              </div>
              <div>
                <label htmlFor="b2b-email" className="block text-sm font-medium text-white/75 mb-1.5">
                  Email <span className="text-[#D4A24E]">*</span>
                </label>
                <input
                  type="email"
                  id="b2b-email"
                  name="Email"
                  required
                  className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-base text-white placeholder:text-white/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] transition-colors"
                  placeholder="email@esempio.it"
                />
              </div>
              <div>
                <label htmlFor="b2b-telefono" className="block text-sm font-medium text-white/75 mb-1.5">
                  Telefono <span className="text-[#D4A24E]">*</span>
                </label>
                <input
                  type="tel"
                  id="b2b-telefono"
                  name="Telefono"
                  required
                  className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-base text-white placeholder:text-white/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] transition-colors"
                  placeholder="+39 ..."
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="b2b-zona" className="block text-sm font-medium text-white/75 mb-1.5">
                  Zona / Città <span className="text-[#D4A24E]">*</span>
                </label>
                <input
                  type="text"
                  id="b2b-zona"
                  name="Zona"
                  required
                  className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-base text-white placeholder:text-white/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] transition-colors"
                  placeholder="Es. Roma Nord, Fiumicino, Ladispoli..."
                />
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-white/75 mb-3">
                Birre di interesse <span className="text-white/45 font-normal">(facoltativo)</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {beers.map(b => {
                  const id = b.slug === 'fresh-wave' ? 'beer-fresh' : b.slug === 'red-moon' ? 'beer-red' : 'beer-enjoy';
                  return (
                    <label
                      key={b.slug}
                      htmlFor={id}
                      className="flex items-center gap-3 min-h-[48px] px-4 py-3 rounded-xl bg-black/50 border border-white/15 hover:border-[#D4A24E]/60 has-[:checked]:border-[#D4A24E] has-[:checked]:bg-[#D4A24E]/10 cursor-pointer transition-colors group"
                    >
                      <input
                        type="checkbox"
                        id={id}
                        className="w-5 h-5 shrink-0 accent-[#D4A24E] bg-black border-white/25 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
                      />
                      <span className="text-sm text-white group-hover:text-[#D4A24E] transition-colors">
                        <span className="font-semibold">{b.name}</span>{' '}
                        <span className="text-white/55">({b.style})</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="b2b-note" className="block text-sm font-medium text-white/75 mb-1.5">
                Note <span className="text-white/45 font-normal">(facoltativo)</span>
              </label>
              <textarea
                id="b2b-note"
                name="Note"
                rows={3}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-base text-white placeholder:text-white/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] transition-colors resize-none"
                placeholder="Richieste particolari, orari di contatto..."
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                aria-label="Invia la richiesta di fornitura per il tuo locale"
                className="bg-[#D4A24E] text-black hover:bg-white transition-colors px-6 py-3.5 min-h-[48px] rounded-xl font-bold text-sm uppercase tracking-wider inline-flex items-center justify-center gap-2 w-full sm:flex-1 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
              >
                <span>{isSubmitting ? "Invio in corso..." : "Invia Richiesta"}</span>
                {!isSubmitting && <ArrowRight size={17} aria-hidden="true" />}
              </button>
              <span className="text-white/50 text-sm text-center shrink-0">oppure</span>
              <a
                href="https://wa.me/393491973069?text=Ciao%2C%20gestisco%20un%20locale%20e%20vorrei%20ricevere%20il%20vostro%20listino%20Horeca%20per%20fusti%20e%20bottiglie."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('click_whatsapp', { sezione: 'locali' })}
                aria-label="Contatta Hop Storm su WhatsApp per richiedere il listino Horeca per locali"
                className="border border-white/20 text-white hover:bg-white/10 transition-colors px-6 py-3.5 min-h-[48px] rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 w-full sm:w-auto whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Contattaci su WhatsApp
              </a>
            </div>

            <div className="form-message w-full" role="status" aria-live="polite">
              {submitStatus === 'success' && (
                <div className="p-4 bg-green-900/50 border border-green-500/50 rounded-xl text-green-200 mt-2">
                  Richiesta inviata con successo! Ti contatteremo al più presto.
                </div>
              )}
              {submitStatus === 'error' && (
                <div className="p-4 bg-red-900/50 border border-red-500/50 rounded-xl text-red-200 mt-2">
                  Errore durante l&apos;invio. Riprova o contattaci su WhatsApp.
                </div>
              )}
              {submitStatus === 'network_error' && (
                <div className="p-4 bg-red-900/50 border border-red-500/50 rounded-xl text-red-200 mt-2">
                  Errore di rete. Riprova più tardi.
                </div>
              )}
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
