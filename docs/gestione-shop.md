# Guida Gestione Shop — Hop Storm

> **Area Riservata Titolare** (documento interno, non pubblicato nell'app web)

Istruzioni rapide per aggiornare prodotti, prezzi, foto su Cloudinary, disponibilità, stato dello shop ed evadere gli ordini ricevuti via Stripe.

## Collegamenti rapidi

- **Google Sheet (Prodotti, Impostazioni, Ordini):** <https://docs.google.com/spreadsheets/> *(inserire qui il link diretto al proprio foglio Google)*
- **Stripe Dashboard:** <https://dashboard.stripe.com/>
- **Cloudinary Media Library:** <https://cloudinary.com/console/media_library>

> **Aggiornamento modifiche (cache 5 minuti):** le modifiche effettuate su **Prodotti** e **Impostazioni** diventano visibili sul sito entro **5 minuti** per via della cache automatica del server.

---

## 01. Aggiungere un prodotto

1. Apri il Google Sheet e vai nella scheda `"Prodotti"`.
2. Compila una nuova riga partendo dalla colonna `id` (usa un codice univoco senza spazi, es. `box-6-misto`).
3. Imposta `attivo = TRUE` e `disponibile = TRUE`, poi scegli il numero in `ordine` (più basso = appare prima).
4. Compila `categoria` esattamente con una di queste voci: `Birre`, `Pack misti`, `Merch` oppure `Regali`.
5. Inserisci `nome`, `stile`, `abv`, `formato`, `prezzo`, `descrizione_breve`, `descrizione` e `allergeni` (es. `"Orzo (glutine)"`).

## 02. Modificare un prezzo o inserire uno sconto

1. Nella scheda `"Prodotti"`, modifica il valore nella colonna `prezzo` (es. `18.50`).
2. Se vuoi mostrare un prezzo scontato, inserisci il vecchio prezzo più alto nella colonna `prezzo_barrato`; lasciala vuota per non mostrare sconti.
3. I totali del checkout vengono sempre ricalcolati dal foglio: nessuno può modificare i prezzi dal browser.

## 03. Segnare un prodotto come esaurito

1. Per mostrare il prodotto nello shop con il pulsante `"Esaurito"` (non acquistabile), imposta `disponibile = FALSE`.
2. Per nascondere completamente il prodotto dal sito senza cancellare la riga, imposta `attivo = FALSE`.
3. Quando torna in magazzino, riporta `disponibile = TRUE`.

## 04. Caricare le immagini su Cloudinary e incollare il link

1. Accedi al tuo account Cloudinary, entra in **Media Library** e clicca su **Upload** per caricare la foto (formato consigliato 4:3 o quadrato, sfondo scuro o pulito).
2. Passa il mouse sull'immagine caricata e clicca su **Copy URL**.
3. Incolla il link completo (che inizia con `https://res.cloudinary.com/...`) nella colonna `foto1` del prodotto.
4. Puoi aggiungere altre due immagini in `foto2` e `foto3`: appariranno nella galleria della scheda prodotto.

## 05. Chiudere temporaneamente lo shop

1. Apri la scheda `"Impostazioni"` del Google Sheet.
2. Individua la riga `shop_aperto` e cambia il valore nella colonna `B` da `TRUE` a `FALSE`.
3. Il sito mostrerà automaticamente l'avviso `"Shop momentaneamente chiuso"` e bloccherà nuovi ordini.
4. Per riaprire lo shop, imposta nuovamente `shop_aperto` su `TRUE`.

## 06. Vedere gli ordini e segnarli come spediti

1. Apri la scheda `"Ordini"`: ogni pagamento completato genera una riga con `stato = Pagato`, articoli ordinati, totale e indirizzo completo del cliente.
2. Riceverai inoltre un'email riepilogativa automatica all'indirizzo indicato in `email_titolare` (scheda `"Impostazioni"`).
3. Una volta affidato il pacco al corriere, aggiorna la colonna `spedito` da `No` a `Sì` (e aggiungi eventuali annotazioni nella colonna `note`).
