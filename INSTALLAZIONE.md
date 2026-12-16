# App Caritas – aggiornamento operativo

Il pacchetto completo usa GitHub Pages, Firebase Authentication e Cloud Firestore. Mantieni il progetto Firebase e il branch GitHub Pages già in uso.

1. Dall’app attuale, esporta il backup in **Impostazioni e backup**. Conserva una copia dei file GitHub e delle regole Firestore attuali.
2. In Firebase, apri **Firestore Database → Regole**, incolla il contenuto di `firestore.rules` e pubblica.
3. Estrai lo ZIP. Nel branch e nella cartella configurati in **GitHub → Settings → Pages**, carica `index.html`, tutti i file `.mjs`, `sw.js`, il manifest, le immagini (incluso `logo-pdf.png`) e tutta la cartella `vendor`. Mantieni la struttura del pacchetto.
4. Attendi che la pubblicazione GitHub Pages termini, poi chiudi e riapri la webapp anche se installata sul telefono.
5. Se hai schedari preesistenti, apri da admin **Comunicazioni → Aggiorna recapiti e pacchi storici**. Controlla a campione i recapiti e le opzioni dei pacchi prima della prima distribuzione.
6. In **Utenti e accessi**, verifica ruoli e recapiti. Gli account già configurati con un ruolo singolo continuano a funzionare. Gli utenti con più ruoli possono cambiare ruolo dal menu. In **Disponibilità volontari** aggiungi o conferma una fascia Centro Ascolto di prova. Da **Impostazioni e backup**, l’admin può aggiornare i modelli di comunicazione e dei promemoria.
7. Prova il flusso con dati fittizi prima dell’uso. Crea una scheda e il primo appuntamento, verifica i due promemoria, registra un colloquio dall’account assegnato e verifica che la visita risulti effettuata. Entra come parroco e controlla che le sezioni siano consultabili in sola lettura.

## Distribuzioni e magazzino

- In **Magazzino → Impostazioni magazzino**, admin e coordinatore possono scegliere la percentuale di scorta da conservare e abilitare la generazione agli operatori.
- La generazione mensile considera i nuclei attivi con pacco alimentare, le giacenze per lotto disponibili alla data scelta, le scadenze e i beni già pianificati. La categoria Infanzia si assegna ai soli nuclei con il flag Presenza bambini. Un nucleo da almeno cinque componenti suggerisce il flag Esigenza particolare, che rimane modificabile. Per i nuclei speciali la quota è proporzionata ai componenti.
- Controlla il riepilogo prima di confermare. Puoi riaprirlo da **Distribuzioni → Riepiloghi e PDF**. Il piano prenota i beni. La consegna registrata scala i beni del pacco dal magazzino. Il mancato ritiro libera la prenotazione senza scalare i beni.
- Una nuova entrata contrassegnata come donazione compare nel cruscotto **Eventi/Donatori** per l’assegnazione a un donatore.

## Invio messaggi

In **Comunicazioni** puoi scegliere assistiti o operatori e un singolo destinatario o tutti. I messaggi sono precompilati e modificabili. Per WhatsApp, apri i messaggi uno per volta oppure copia il testo da inviare da una lista broadcast già creata sul telefono. I promemoria riuniscono assistito e operatore nella stessa scheda. Apri i messaggi, inviali nelle relative app e conferma l’invio in Caritas. Puoi riprendere quelli ancora da inviare dall’agenda o dal dettaglio dell’appuntamento. Caritas registra la conferma dell’operatore. La ricevuta del canale resta nella relativa app.

## Reset iniziale

Usa **Impostazioni e backup → Azzera dati operativi** solo quando vuoi cancellare i dati operativi dell’app. Chiudi le altre postazioni prima di avviarlo. Salva il backup scaricato prima di confermare la cancellazione. Account e impostazioni vengono conservati. La cancellazione procede a gruppi di documenti e un’interruzione può lasciare parte dei dati ancora presenti.

## Password e logo dei PDF

La creazione degli utenti e il cambio password accettano da sei caratteri. Sei è il minimo previsto da Firebase Authentication. Se nella console Firebase hai impostato requisiti più restrittivi, Firebase continuerà ad applicarli.

Il logo della parrocchia compare sulla prima pagina della scheda assistito e del riepilogo della distribuzione. Se hai già pubblicato il precedente aggiornamento operativo, per questa revisione carica solo `index.html`, `scheda.mjs`, `logo-pdf.png` e `sw.js`.

## Crediti

Calcolo del codice fiscale con [codice-fiscale-js 2.4.0](https://www.npmjs.com/package/codice-fiscale-js), licenza inclusa in `vendor/CODICE-FISCALE-LICENSE.txt`. Creazione PDF tramite jsPDF, con licenza in `vendor/jspdf-LICENSE.txt`.
