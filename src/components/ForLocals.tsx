import React, { useState, useEffect, FormEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import { beers, formatAbv } from '../data/beers';
import { trackEvent } from '../utils/analytics';
import TurnstileWidget from './TurnstileWidget';

const ITALIAN_PHONE_REGEX = /^(?:\+39|0039)?(?:0\d{5,11}|3\d{8,10})$/;

function isValidItalianPhoneInput(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 20 || !/^[+0-9\s().-]+$/.test(trimmed)) return false;
  const compact = trimmed.replace(/[\s().-]/g, '');
  return ITALIAN_PHONE_REGEX.test(compact);
}

export default function ForLocals() {
  const [jsReady, setJsReady] = useState(false);
  useEffect(() => {
    setJsReady(true);
  }, []);

  const [nomeLocale, setNomeLocale] = useState('');
  const [nomeLocaleTouched, setNomeLocaleTouched] = useState(false);

  const [referente, setReferente] = useState('');
  const [referenteTouched, setReferenteTouched] = useState(false);

  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);

  const [telefono, setTelefono] = useState('');
  const [telefonoTouched, setTelefonoTouched] = useState(false);

  const [zona, setZona] = useState('');
  const [zonaTouched, setZonaTouched] = useState(false);

  const [selectedBirre, setSelectedBirre] = useState<string[]>([]);
  const [note, setNote] = useState('');

  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [privacyTouched, setPrivacyTouched] = useState(false);

  const [website, setWebsite] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileReset, setTurnstileReset] = useState(0);

  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const hasTurnstileKey = Boolean((import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim());

  const nomeLocaleHasError =
    (hasSubmitted || nomeLocaleTouched) && (!nomeLocale.trim() || nomeLocale.trim().length > 80);
  const referenteHasError =
    (hasSubmitted || referenteTouched) && (!referente.trim() || referente.trim().length > 80);
  const emailHasError =
    (hasSubmitted || emailTouched) &&
    (!email.trim() || email.trim().length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()));
  const telefonoHasError = (hasSubmitted || telefonoTouched) && !isValidItalianPhoneInput(telefono);
  const zonaHasError =
    (hasSubmitted || zonaTouched) && (!zona.trim() || zona.trim().length > 80);
  const privacyHasError = (hasSubmitted || privacyTouched) && !privacyAccepted;
  const turnstileHasError = hasSubmitted && hasTurnstileKey && !turnstileToken;

  const toggleBeer = (beerName: string) => {
    setSelectedBirre((prev) =>
      prev.includes(beerName) ? prev.filter((item) => item !== beerName) : [...prev, beerName]
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setHasSubmitted(true);
    setSubmitStatus('idle');
    setStatusMessage('');

    const invalid =
      !nomeLocale.trim() ||
      nomeLocale.trim().length > 80 ||
      !referente.trim() ||
      referente.trim().length > 80 ||
      !email.trim() ||
      email.trim().length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      !isValidItalianPhoneInput(telefono) ||
      !zona.trim() ||
      zona.trim().length > 80 ||
      !privacyAccepted ||
      (hasTurnstileKey && !turnstileToken);

    if (invalid) {
      return;
    }

    setIsSubmitting(true);
    trackEvent('generate_lead', {
      modulo: 'horeca',
      sezione: 'locali',
      birre: selectedBirre.join(', '),
    });

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          formType: 'partner',
          nomeLocale,
          referente,
          email,
          telefono,
          zona,
          birre: selectedBirre,
          note,
          privacyAccepted,
          website,
          'cf-turnstile-response': turnstileToken,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (res.ok && data.ok) {
        setSubmitStatus('success');
        setStatusMessage(
          data.message || 'Richiesta inviata con successo! Ti contatteremo al più presto.'
        );
        setNomeLocale('');
        setReferente('');
        setEmail('');
        setTelefono('');
        setZona('');
        setSelectedBirre([]);
        setNote('');
        setPrivacyAccepted(false);
        setWebsite('');
        setHasSubmitted(false);
        setNomeLocaleTouched(false);
        setReferenteTouched(false);
        setEmailTouched(false);
        setTelefonoTouched(false);
        setZonaTouched(false);
        setPrivacyTouched(false);
        setTurnstileReset((n) => n + 1);
      } else {
        setSubmitStatus('error');
        setStatusMessage(
          data.error || "Errore durante l'invio della richiesta. Riprova tra qualche minuto."
        );
        setTurnstileReset((n) => n + 1);
      }
    } catch {
      setSubmitStatus('error');
      setStatusMessage('Errore di rete. Controlla la connessione e riprova più tardi.');
      setTurnstileReset((n) => n + 1);
    } finally {
      setIsSubmitting(false);
    }
  };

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
              {/* Content */}
              <div className="relative z-10">
                <div aria-hidden="true" className="text-[#C9922A] font-mono text-sm tracking-[0.2em] mb-8 flex items-center gap-4">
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
                  {i < beers.length - 2 ? ', ' : i === beers.length - 2 ? ' ed ' : ' '}
                </React.Fragment>
              ))}
              sono disponibili in fusti da 20 e 24 litri e in bottiglie da 33 cl.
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
            method="post"
            action="/api/contact"
            noValidate={jsReady}
            className="space-y-5 sm:space-y-6"
            onSubmit={handleSubmit}
          >
            <input type="hidden" name="formType" value="partner" />

            {/* Honeypot anti-spam field */}
            <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
              <label htmlFor="b2b-website">Sito web</label>
              <input
                type="text"
                id="b2b-website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label htmlFor="b2b-locale" className="block text-sm font-medium text-white/75 mb-1.5">
                  Nome Locale / Azienda <span className="text-[#D4A24E]">*</span>
                </label>
                <input
                  type="text"
                  id="b2b-locale"
                  name="nomeLocale"
                  autoComplete="organization"
                  maxLength={80}
                  required
                  value={nomeLocale}
                  onChange={(e) => setNomeLocale(e.target.value)}
                  onBlur={() => setNomeLocaleTouched(true)}
                  aria-invalid={nomeLocaleHasError ? "true" : "false"}
                  aria-describedby={nomeLocaleHasError ? "b2b-locale-error" : undefined}
                  className={`w-full bg-black/60 border rounded-xl px-4 py-3 text-base text-white placeholder:text-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] transition-colors ${nomeLocaleHasError ? 'border-red-500/70' : 'border-white/15'}`}
                  placeholder="Es. Il Mastro Birraio"
                />
                {nomeLocaleHasError && (
                  <p id="b2b-locale-error" role="alert" className="text-red-400 text-xs mt-1.5 font-medium flex items-center gap-1">
                    <AlertCircle size={13} className="shrink-0" aria-hidden="true" /> Inserisci il nome del locale o azienda (max 80 caratteri).
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="b2b-referente" className="block text-sm font-medium text-white/75 mb-1.5">
                  Referente <span className="text-[#D4A24E]">*</span>
                </label>
                <input
                  type="text"
                  id="b2b-referente"
                  name="referente"
                  autoComplete="name"
                  maxLength={80}
                  required
                  value={referente}
                  onChange={(e) => setReferente(e.target.value)}
                  onBlur={() => setReferenteTouched(true)}
                  aria-invalid={referenteHasError ? "true" : "false"}
                  aria-describedby={referenteHasError ? "b2b-referente-error" : undefined}
                  className={`w-full bg-black/60 border rounded-xl px-4 py-3 text-base text-white placeholder:text-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] transition-colors ${referenteHasError ? 'border-red-500/70' : 'border-white/15'}`}
                  placeholder="Nome e Cognome"
                />
                {referenteHasError && (
                  <p id="b2b-referente-error" role="alert" className="text-red-400 text-xs mt-1.5 font-medium flex items-center gap-1">
                    <AlertCircle size={13} className="shrink-0" aria-hidden="true" /> Inserisci il nome del referente (max 80 caratteri).
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="b2b-email" className="block text-sm font-medium text-white/75 mb-1.5">
                  Email <span className="text-[#D4A24E]">*</span>
                </label>
                <input
                  type="email"
                  inputMode="email"
                  id="b2b-email"
                  name="email"
                  autoComplete="email"
                  maxLength={120}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setEmailTouched(true)}
                  aria-invalid={emailHasError ? "true" : "false"}
                  aria-describedby={emailHasError ? "b2b-email-error" : undefined}
                  className={`w-full bg-black/60 border rounded-xl px-4 py-3 text-base text-white placeholder:text-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] transition-colors ${emailHasError ? 'border-red-500/70' : 'border-white/15'}`}
                  placeholder="Il tuo indirizzo email"
                />
                {emailHasError && (
                  <p id="b2b-email-error" role="alert" className="text-red-400 text-xs mt-1.5 font-medium flex items-center gap-1">
                    <AlertCircle size={13} className="shrink-0" aria-hidden="true" /> Inserisci un indirizzo email valido.
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="b2b-telefono" className="block text-sm font-medium text-white/75 mb-1.5">
                  Telefono <span className="text-[#D4A24E]">*</span>
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  id="b2b-telefono"
                  name="telefono"
                  autoComplete="tel"
                  maxLength={20}
                  required
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  onBlur={() => setTelefonoTouched(true)}
                  aria-invalid={telefonoHasError ? "true" : "false"}
                  aria-describedby={telefonoHasError ? "b2b-telefono-error" : undefined}
                  className={`w-full bg-black/60 border rounded-xl px-4 py-3 text-base text-white placeholder:text-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] transition-colors ${telefonoHasError ? 'border-red-500/70' : 'border-white/15'}`}
                  placeholder="+39 349 000 0000"
                />
                {telefonoHasError && (
                  <p id="b2b-telefono-error" role="alert" className="text-red-400 text-xs mt-1.5 font-medium flex items-center gap-1">
                    <AlertCircle size={13} className="shrink-0" aria-hidden="true" /> Inserisci un numero di telefono italiano valido.
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="b2b-zona" className="block text-sm font-medium text-white/75 mb-1.5">
                  Zona / Città <span className="text-[#D4A24E]">*</span>
                </label>
                <input
                  type="text"
                  id="b2b-zona"
                  name="zona"
                  autoComplete="address-level2"
                  maxLength={80}
                  required
                  value={zona}
                  onChange={(e) => setZona(e.target.value)}
                  onBlur={() => setZonaTouched(true)}
                  aria-invalid={zonaHasError ? "true" : "false"}
                  aria-describedby={zonaHasError ? "b2b-zona-error" : undefined}
                  className={`w-full bg-black/60 border rounded-xl px-4 py-3 text-base text-white placeholder:text-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] transition-colors ${zonaHasError ? 'border-red-500/70' : 'border-white/15'}`}
                  placeholder="Es. Roma Nord, Fiumicino, Ladispoli..."
                />
                {zonaHasError && (
                  <p id="b2b-zona-error" role="alert" className="text-red-400 text-xs mt-1.5 font-medium flex items-center gap-1">
                    <AlertCircle size={13} className="shrink-0" aria-hidden="true" /> Inserisci la zona o città (max 80 caratteri).
                  </p>
                )}
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-white/80 mb-3">
                Birre di interesse <span className="text-white/65 font-normal">(facoltativo)</span>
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
                        name="birre"
                        value={b.name}
                        checked={selectedBirre.includes(b.name)}
                        onChange={() => toggleBeer(b.name)}
                        className="w-5 h-5 shrink-0 accent-[#D4A24E] bg-black border-white/25 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
                      />
                      <span className="text-sm text-white group-hover:text-[#D4A24E] transition-colors">
                        <span className="font-semibold">{b.name}</span>{' '}
                        <span className="text-white/70">({b.style})</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="b2b-note" className="block text-sm font-medium text-white/80 mb-1.5">
                Note <span className="text-white/65 font-normal">(facoltativo)</span>
              </label>
              <textarea
                id="b2b-note"
                name="note"
                maxLength={1000}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-3 text-base text-white placeholder:text-white/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] transition-colors resize-none"
                placeholder="Richieste particolari, orari di contatto..."
              />
            </div>

            <div>
              <div className="flex items-start gap-3 min-h-[44px] py-1">
                <input
                  type="checkbox"
                  id="b2b-privacy"
                  name="privacyAccepted"
                  value="true"
                  required
                  checked={privacyAccepted}
                  onChange={(e) => {
                    setPrivacyAccepted(e.target.checked);
                    setPrivacyTouched(true);
                  }}
                  onBlur={() => setPrivacyTouched(true)}
                  aria-invalid={privacyHasError ? "true" : "false"}
                  aria-describedby={privacyHasError ? "b2b-privacy-error" : undefined}
                  className="mt-1 w-5 h-5 shrink-0 accent-[#D4A24E] bg-black border-white/20 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E] cursor-pointer"
                />
                <label htmlFor="b2b-privacy" className="text-sm text-white/70 leading-relaxed cursor-pointer">
                  Ho letto la{' '}
                  <a
                    href="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block py-2.5 -my-2.5 underline hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Privacy Policy
                  </a>{' '}
                  e acconsento al trattamento dei dati per gestire la mia richiesta.
                </label>
              </div>
              {privacyHasError && (
                <p id="b2b-privacy-error" role="alert" className="text-red-400 text-xs mt-1.5 font-medium flex items-center gap-1">
                  <AlertCircle size={13} className="shrink-0" aria-hidden="true" /> È necessario accettare la Privacy Policy per procedere.
                </p>
              )}
            </div>

            <div>
              <TurnstileWidget
                onTokenChange={setTurnstileToken}
                resetSignal={turnstileReset}
              />
              {turnstileHasError && (
                <p role="alert" className="text-red-400 text-xs mt-1.5 font-medium flex items-center gap-1">
                  <AlertCircle size={13} className="shrink-0" aria-hidden="true" /> Completa la verifica anti-bot per procedere.
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                aria-label="Invia Richiesta di fornitura per il tuo locale"
                className="bg-[#D4A24E] text-black hover:bg-white transition-colors px-6 py-3.5 min-h-[48px] rounded-xl font-bold text-sm uppercase tracking-wider inline-flex items-center justify-center gap-2 w-full sm:flex-1 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A24E]"
              >
                <span>{isSubmitting ? "Invio in corso..." : "Invia Richiesta"}</span>
                {!isSubmitting && <ArrowRight size={17} aria-hidden="true" />}
              </button>
              <span className="text-white/70 text-sm text-center shrink-0">oppure</span>
              <a
                href="https://wa.me/393491973069?text=Ciao%20Hop%20Storm%2C%20vorrei%20informazioni%20per%20il%20mio%20locale"
                target="_blank"
                rel="noopener"
                onClick={() => trackEvent('click_whatsapp', { sezione: 'locali' })}
                aria-label="Contattaci su WhatsApp per richiedere informazioni per il tuo locale"
                className="border border-white/20 text-white hover:bg-white/10 transition-colors px-6 py-3.5 min-h-[48px] rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 w-full sm:w-auto whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Contattaci su WhatsApp
              </a>
            </div>

            <div className="form-message w-full" aria-live="polite" aria-atomic="true">
              {submitStatus === 'success' && (
                <div role="status" className="p-4 bg-green-950/40 border border-green-500/50 rounded-xl text-green-200 mt-2 flex items-center gap-3">
                  <CheckCircle size={20} className="text-green-400 shrink-0" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </div>
              )}
              {submitStatus === 'error' && (
                <div role="alert" className="p-4 bg-red-950/40 border border-red-500/50 rounded-xl text-red-200 mt-2 flex items-center gap-3">
                  <AlertCircle size={20} className="text-red-400 shrink-0" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </div>
              )}
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
