# Cos'è GEMODO

Questa pagina presenta GEMODO ad alto livello: che cosa fa, perché, come si
inserisce nei processi dell'ente. Per l'uso passo passo vedi la
[guida illustrata](utenti/guida.md); per collegare un sistema vedi
[Integrare GEMODO in un flusso di generazione](sviluppatori/flusso-generazione.md).

Stato descritto: 9 dicembre 2026.

## In breve

GEMODO è il servizio del CNR che gestisce i **modelli di documento** e li usa
per **generare documenti** a partire dai dati di un altro sistema.

Chi scrive il modello lavora una volta sola sul testo: articoli, premesse,
impaginazione, intestazione. Nei punti in cui il testo cambia da un documento
all'altro inserisce dei **segnaposto**, per esempio il codice del bando o il
numero dei posti. Il modello viene revisionato, approvato e pubblicato. Da quel
momento il sistema gestionale (per esempio GEBAN per i bandi di concorso) invia
i dati e riceve il documento finito, senza intervento manuale.

| Senza GEMODO | Con GEMODO |
|---|---|
| Ogni documento si copia da quello precedente e si corregge a mano | Il testo approvato è uno solo; i dati arrivano dal sistema |
| Errori di copia, versioni diverse dello stesso testo in giro | Una sola versione pubblicata per ogni tipo di documento |
| Il gestionale e il testo vivono separati | Il gestionale chiama GEMODO e riceve il PDF in pochi secondi |
| Difficile sapere chi ha cambiato cosa | Ogni modifica e ogni generazione sono registrate |

## Qualsiasi tipo di documento

GEMODO non è legato ai bandi. Non contiene nel codice nomi di tipi di
documento, categorie o campi: li **riceve** dal sistema esterno, che li
descrive con un indirizzo web chiamato **discovery**. Un nuovo tipo di
documento (un contratto, un avviso, un decreto, una nomina) si aggiunge
dichiarandolo nel discovery del sistema che lo produce, senza sviluppare nulla
in GEMODO. Un altro ufficio con un altro gestionale si collega allo stesso
modo, con il proprio **contesto** e i propri permessi.

Il primo caso in uso è GEBAN, con i bandi di concorso, anche multipli (un bando
con più sottobandi). Dettagli in [Architettura e modularità](architettura.md).

## Un flusso automatico di pubblicazione

```text
  Sistema gestionale                     GEMODO                          Chi pubblica
  (es. GEBAN)
  ──────────────────          ───────────────────────────          ─────────────────────
  1. descrive i suoi   ─────> legge tipi, categorie e campi
     documenti                 (discovery, dal vivo)

                              2. il gestore scrive il modello,
                                 lo fa revisionare, lo pubblica

  3. invia i dati del  ─────> valida i dati, compone il testo,
     singolo bando             impagina, registra la generazione
                       <───── restituisce il PDF

  4. conserva il PDF e ──────────────────────────────────────────> albo, sito istituzionale,
     lo pubblica                                                   Amministrazione trasparente,
                                                                   protocollo, conservazione
```

GEMODO è il passo di **composizione**: riceve dati, restituisce un documento.
Pubblicazione, protocollo e conservazione restano ai sistemi che già li fanno,
che possono così automatizzare l'intera catena: un bando approvato in GEBAN
diventa un PDF pronto da pubblicare senza passaggi manuali.

## Conformità del documento

Il documento generato è conforme per costruzione, non per controllo a valle.

- **Testo approvato**: si genera solo da una versione **pubblicata**, dopo
  revisione e approvazione (bozza → in revisione → approvata → pubblicata).
  Per ogni tipo di documento e categoria c'è una sola versione in uso.
- **Dati validati**: prima di generare, GEMODO controlla i dati ricevuti
  contro i campi del modello (obbligatori, tipi, formati). Con dati
  incompleti il documento non viene prodotto e il sistema riceve l'elenco degli
  errori, campo per campo.
- **Formato chiuso**: il corpo del modello non contiene HTML, script o stili
  liberi, ma blocchi descritti in modo esatto ([formato
  documentale](formato-documentale.md)). Ciò che non è previsto viene
  rifiutato al salvataggio.
- **Riproducibilità**: ogni versione conserva una copia dei campi del momento
  in cui è stata creata. Un documento generato oggi si può rigenerare uguale
  anche se domani il gestionale cambia i propri campi.
- **Tracciabilità**: ogni generazione lascia una riga di registro con chi,
  quando, quale versione e le impronte di dati e PDF. Il **riferimento
  documentale** viaggia nella risposta e nei metadati del PDF. Senza
  registrazione il PDF non viene consegnato.
- **Storico del modello**: chi ha creato, modificato, approvato, pubblicato e
  quando, con il canale (interfaccia o API).

## Linee guida AgID, trasparenza e accessibilità

GEMODO è progettato per inserirsi nel quadro delle pubbliche amministrazioni.
I punti che seguono descrivono come il servizio **supporta** ciascun ambito;
la conformità dell'intero procedimento resta in capo all'ente e ai sistemi che
pubblicano e conservano.

| Ambito | Riferimento | Che cosa fa GEMODO |
|---|---|---|
| Documento informatico | Linee guida AgID sulla formazione, gestione e conservazione dei documenti informatici | Produce un documento con contenuto immodificabile, generato da modello approvato, con riferimento univoco nei metadati e registro della generazione. Consegna il documento al sistema che lo protocolla e lo conserva. |
| Trasparenza | D.Lgs. 33/2013 (Amministrazione trasparente) | I documenti nascono già completi e uniformi; il gestionale può pubblicarli in automatico nella sezione dedicata, senza ricopiature. |
| Riuso del software | Linee guida AgID su acquisizione e riuso del software per la PA | Codice, contratti API e documentazione sono pensati per essere riusati da altre amministrazioni ([readiness](open-source-pa-readiness.md); licenza da confermare). |
| Interfaccia | Linee guida di design dei servizi digitali della PA | L'interfaccia usa Bootstrap Italia, il kit di Designers Italia. |
| Identità e permessi | Autenticazione centralizzata dell'ente | Accesso con le credenziali dell'ente tramite Keycloak (al CNR, ACE); permessi per contesto, revocabili subito. |

## Open data e accesso via software

Tutto ciò che GEMODO gestisce è leggibile da un programma, in formati aperti e
documentati, senza passare dall'interfaccia.

| Che cosa | Formato | Stato |
|---|---|---|
| Documento generato | PDF, con riferimento documentale nei metadati | Disponibile |
| Elenco dei modelli pubblicati (catalogo) | JSON, via API | Disponibile |
| Dati richiesti da un modello | JSON con JSON Schema, via API | Disponibile |
| Struttura e testo del modello | JSON nel formato aperto `GEMODO_DOCUMENT_V1`, via API | Disponibile |
| Struttura dei documenti del gestionale | JSON (discovery), via API | Disponibile |
| Registro attività | JSON e CSV, via API (amministratori) | Disponibile |
| Descrizione delle API | OpenAPI 3, con Swagger e ReDoc | Disponibile |
| Altri formati del documento generato (per esempio HTML, ODT o DOCX, PDF/A, JSON del documento compilato) | — | **Non ancora disponibili** |

Poiché il modello è conservato in un formato strutturato e non come file di
impaginazione, aggiungere un formato di uscita significa aggiungere un modo di
**disegnare** gli stessi blocchi, non rifare i modelli. La voce *Esporta
.docx* è già nel menu dell'editor ma è disattivata finché il servizio non la
offre.

## Architettura in una figura

```text
 Browser ── interfaccia (Angular, Bootstrap Italia) ──┐
                                                      │
 Sistema gestionale ── API con token ─────────────────┼──> servizio GEMODO (Python) ──> PostgreSQL
                                                      │          │
 Server di identità (Keycloak) <──────────────────────┘          └──> discovery di ogni
                                                                      sistema collegato
```

- GEMODO **legge dal vivo** la struttura dei documenti dal sistema che li
  possiede: non ne tiene una copia propria.
- GEMODO **non conserva** i documenti generati: li restituisce a chi li ha
  chiesti e ne tiene la traccia.
- I permessi valgono **per contesto**: chi lavora sui bandi di GEBAN non vede
  i modelli di un altro ufficio.

Per i dettagli: [Architettura e modularità](architettura.md).
