// SPDX-FileCopyrightText: 2026 Consiglio Nazionale delle Ricerche
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Testi della guida passo passo dentro il builder (GuidaBuilderComponent).
 *
 * Sono la versione breve di docs/utenti/guida.md: stesse parole e stesse
 * schermate (public/manuale/img/guida/, copiate da scripts/sync-documentazione.mjs).
 * Se cambia un comando dell'editor, vanno aggiornati entrambi.
 */
export interface PassoGuida {
  titolo: string;
  /** Frasi brevi; `**testo**` diventa grassetto, per i nomi dei comandi. */
  testo: string[];
  /** Nome del file in /manuale/img/guida/, senza estensione. */
  immagine?: string;
}

export interface GuidaBuilder {
  codice: 'crea' | 'compila' | 'converti' | 'multiplo';
  titolo: string;
  sommario: string;
  /** Ancora della stessa guida nella pagina completa /documentazione/utenti-guida. */
  ancora: string;
  passi: PassoGuida[];
}

export const GUIDE_BUILDER: readonly GuidaBuilder[] = [
  {
    codice: 'crea',
    titolo: 'Creare un modello',
    sommario: 'Dalla categoria del documento al modello in bozza.',
    ancora: '2-creare-un-modello',
    passi: [
      {
        titolo: 'Apri il contesto e premi Crea modello',
        testo: [
          'Da **Contesti** apri il tuo contesto: compare l’elenco dei modelli.',
          'Premi **Crea modello**.',
        ],
        immagine: '04-elenco-modelli',
      },
      {
        titolo: 'Scegli tipo documento e categoria',
        testo: [
          'Scegli il **tipo documento**, poi scendi un livello alla volta fino alla categoria (per esempio tipologia, poi profilo).',
          'A destra vedi i **campi del contratto**: sono i segnaposto che potrai usare.',
        ],
        immagine: '05-categorizzazione',
      },
      {
        titolo: 'Attributi e tipo di bando',
        testo: [
          'Scegli lingua e livello.',
          'Se la categoria lo prevede, scegli **Bando singolo** o **Bando multiplo**: la scelta non si cambia dopo.',
          '**Genera modello** crea il modello in bozza.',
        ],
        immagine: '15-crea-multiplo',
      },
      {
        titolo: 'L’editor',
        testo: [
          'A sinistra le **sezioni**, al centro la pagina come sarà nel PDF, a destra i **segnaposto**.',
          'In alto lo stato della versione e le azioni: **Anteprima**, **Invia in revisione**, **Crea versione inglese**, **Altre azioni**.',
        ],
        immagine: '06-editor-vuoto',
      },
    ],
  },
  {
    codice: 'compila',
    titolo: 'Compilare un modello bando',
    sommario: 'Testo, segnaposto, anteprima e pubblicazione.',
    ancora: '3-convertire-un-bando-pdf-o-word-in-un-modello-gemodo',
    passi: [
      {
        titolo: 'Aggiungi una sezione',
        testo: [
          'Premi **Inserisci una nuova sezione di testo** (o **Aggiungi sezione** a sinistra).',
          'Ogni sezione è di solito un articolo. Le frecce ↑ ↓ a sinistra la spostano, il cestino la elimina.',
        ],
        immagine: '06-editor-vuoto',
      },
      {
        titolo: 'Inserisci i segnaposto',
        testo: [
          'Dove va un dato che cambia (codice, posti, date) scrivi **/** e scegli il segnaposto con le frecce e Invio.',
          'Oppure fai clic sul segnaposto nel pannello di destra: entra dove si trova il cursore.',
          'Un segnaposto già inserito porta il segno **✓ già usata**.',
        ],
        immagine: '11-segnaposto-inseriti',
      },
      {
        titolo: 'Formatta il testo',
        testo: [
          'Dalla barra: grassetto, corsivo, stile del blocco, elenchi, allineamento, tabella (⊞), interruzione di pagina (↓).',
          'Per far ripartire un elenco: **tasto destro** sulla prima voce, **Ricomincia elenco da 1**.',
        ],
      },
      {
        titolo: 'Salva e guarda l’anteprima',
        testo: [
          '**Salva documento** registra le modifiche.',
          '**Anteprima** mostra il PDF con il nome del campo al posto di ogni dato.',
          'Il riquadro **Pronto per la pubblicazione** dice se manca qualcosa.',
        ],
        immagine: '12-anteprima',
      },
      {
        titolo: 'Pubblica',
        testo: [
          'Il pulsante in alto a destra fa avanzare la versione: **Invia in revisione**, poi **Approva**, poi **Pubblica**.',
          'Dopo la pubblicazione il gestionale può generare i documenti.',
          'Per l’inglese: **Crea versione inglese**, traduci, pubblica anche quella.',
        ],
        immagine: '13-ciclo-di-vita',
      },
    ],
  },
  {
    codice: 'converti',
    titolo: 'Da PDF o Word a modello',
    sommario: 'Copia e incolla un bando esistente e dividilo in sezioni.',
    ancora: '3-convertire-un-bando-pdf-o-word-in-un-modello-gemodo',
    passi: [
      {
        titolo: 'Incolla tutto il bando',
        testo: [
          'Nel PDF o in Word seleziona tutto e copia.',
          'Premi **Inserisci una nuova sezione di testo** e incolla: grassetti ed elenchi restano.',
          'Se dal PDF le righe arrivano spezzate, selezionale e premi **¶** (Unisci righe).',
        ],
        immagine: '07-testo-incollato',
      },
      {
        titolo: 'Evidenzia un articolo',
        testo: [
          'Seleziona col mouse un articolo intero, dal titolo all’ultima riga.',
          'Sotto la selezione compare **Sposta testo evidenziato in una nuova sezione** (anche col tasto destro).',
        ],
        immagine: '08-evidenzia-sposta',
      },
      {
        titolo: 'Ripeti articolo per articolo',
        testo: [
          'L’articolo diventa una sezione con il nome della sua prima riga; il testo dopo va in un’altra sezione.',
          'L’ordine del documento non cambia. **Annulla** (↶) torna indietro di un passo.',
        ],
        immagine: '09-sezioni-divise',
      },
      {
        titolo: 'Sostituisci i dati con i segnaposto',
        testo: [
          'Cancella i valori del bando di partenza (codice, posti, date) e inserisci al loro posto i segnaposto, con **/** o dal pannello.',
          'Poi **Salva documento** e **Anteprima**.',
        ],
        immagine: '11-segnaposto-inseriti',
      },
    ],
  },
  {
    codice: 'multiplo',
    titolo: 'Bando multiplo',
    sommario: 'Bando genitore e bandi figli: la sezione che si ripete.',
    ancora: '5-le-sezioni-di-un-bando-multiplo-genitore-e-figlio',
    passi: [
      {
        titolo: 'Genitore e figli',
        testo: [
          'Un bando multiplo è un **bando genitore** con più **bandi figli** (sottobandi).',
          'Il testo normale compare **una volta**, con i segnaposto del genitore.',
          'La **sezione bando figlio** è un riquadro che si **ripete in automatico** per ogni sottobando, con i segnaposto del figlio.',
        ],
        immagine: '20-figlio-compilato',
      },
      {
        titolo: 'Incolla il bando',
        testo: [
          'Crea il modello scegliendo **Bando multiplo**, poi incolla tutto il testo e dividilo in articoli come per un bando singolo.',
          'A destra i segnaposto sono divisi in **Segnaposto bando genitore** e **Segnaposto bando figlio**.',
        ],
        immagine: '16-editor-multiplo',
      },
      {
        titolo: 'Evidenzia la parte dei sottobandi',
        testo: [
          'Seleziona il paragrafo che descrive un sottobando.',
          'Premi **+ Inserisci in sezione figlio** (anche col tasto destro).',
        ],
        immagine: '17-evidenzia-figlio',
      },
      {
        titolo: 'Il riquadro Bando figlio',
        testo: [
          'Il testo entra nel riquadro **Bando figlio · Si ripete per ogni bando figlio**, nello stesso punto.',
          'Scrivilo una volta sola: nel PDF si ripete per ogni sottobando.',
          'In alto nel riquadro: sposta (↑ ↓), **+ testo prima**, **+ testo dopo**, **Rimuovi**.',
        ],
        immagine: '18-sezione-figlio',
      },
      {
        titolo: 'Metti le etichette del figlio',
        testo: [
          'Nel riquadro cancella i valori del sottobando copiato e inserisci i **Segnaposto bando figlio** (con **/** o dal pannello).',
          'Un segnaposto del genitore nel riquadro è segnato in **rosso**: sostituiscilo, altrimenti il documento non si salva.',
        ],
        immagine: '19-segnaposto-figlio',
      },
      {
        titolo: 'Sezione figlio vuota',
        testo: [
          'Per scriverla da zero: metti il cursore nel punto voluto e premi il **+** sul bordo della sezione.',
          'Oppure **tasto destro** → **Aggiungi sezione figlio vuota**.',
          'In alternativa, una **tabella** (⊞) con la riga ripetuta per ogni bando figlio.',
        ],
        immagine: '21-piu-figlio',
      },
      {
        titolo: 'Controlla l’anteprima',
        testo: [
          'L’anteprima mostra due bandi figli d’esempio, (1) e (2).',
          'Nel PDF vero il riquadro si ripete per ogni sottobando inviato dal gestionale, nell’ordine dei dati.',
        ],
        immagine: '22-anteprima-multiplo',
      },
    ],
  },
];
