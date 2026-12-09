# Linee guida AgID, trasparenza e accessibilità

Questa pagina riassume come GEMODO si colloca rispetto alle regole che valgono
per i servizi e i documenti delle pubbliche amministrazioni. Per la
presentazione generale vedi [Cos'è GEMODO](cos-e-gemodo.md).

Stato descritto: 9 dicembre 2026.

GEMODO è progettato per inserirsi nel quadro delle pubbliche amministrazioni.
I punti che seguono descrivono come il servizio **supporta** ciascun ambito;
la conformità dell'intero procedimento resta in capo all'ente e ai sistemi che
pubblicano e conservano.

| Ambito | Riferimento | Che cosa fa GEMODO |
|---|---|---|
| Documento informatico | Linee guida AgID sulla formazione, gestione e conservazione dei documenti informatici | Produce un documento con contenuto immodificabile, generato da modello approvato, con riferimento univoco nei metadati e registro della generazione. Consegna il documento al sistema che lo protocolla e lo conserva. |
| Trasparenza | D.Lgs. 33/2013 (Amministrazione trasparente) | I documenti nascono già completi e uniformi; il gestionale può pubblicarli in automatico nella sezione dedicata, senza ricopiature. |
| Riuso del software | Linee guida AgID su acquisizione e riuso del software per la PA | Codice, contratti API e documentazione sono pensati per essere riusati da altre amministrazioni (licenza AGPL-3.0-or-later; documentazione CC-BY-4.0). |
| Interfaccia | Linee guida di design dei servizi digitali della PA | L'interfaccia usa Bootstrap Italia, il kit di Designers Italia. |
| Identità e permessi | Autenticazione centralizzata dell'ente | Accesso con le credenziali dell'ente tramite Keycloak; permessi per contesto, revocabili subito. |

## Accessibilità e formati aperti: spec 022, in sviluppo

> **In sviluppo.** Questa sezione descrive un lavoro aperto, la spec `022`
> (*documenti accessibili e formati aperti*), oggi in fase di analisi. Indica
> gli obblighi e la direzione, non funzioni già disponibili. La ricognizione
> delle fonti è in `specs/022-documenti-accessibili-formati-aperti/research.md`.

### Cosa chiedono le regole

| Regola | Cosa chiede | Fonte |
|---|---|---|
| Accessibilità dei documenti | I documenti pubblicati devono essere accessibili anche con tecnologie assistive: struttura, ordine di lettura, lingua, intestazioni delle tabelle | Legge 4/2004 e Linee guida AgID sull'accessibilità |
| Formato aperto | I documenti a pubblicazione obbligatoria si pubblicano in formato aperto | D.Lgs. 33/2013, art. 7; CAD |
| Almeno 3 stelle per i dati | I dati devono essere disponibili in un formato aperto e leggibile da un programma, di almeno 3 stelle (per esempio CSV o JSON). Un PDF vale 1 stella: va bene come documento, non basta per i dati che contiene | Linee guida AgID sui dati aperti, Requisiti 2 e 3, Allegati A e B |
| Verso le 5 stelle | Si raccomanda un percorso graduale fino ai Linked Open Data: dati descritti con ontologie, entità con URI stabili, collegati ad altre fonti | Linee guida AgID sui dati aperti, Raccomandazione 1 |

### Le 5 stelle, applicate a un bando

| Stelle | Che cosa significa | In GEMODO |
|---|---|---|
| ★ | Documento leggibile da una persona, pubblicato con licenza aperta (PDF) | **C'è**: il PDF generato |
| ★★ | Dati strutturati, anche in formato proprietario | Superato dal livello successivo |
| ★★★ | Dati in formato aperto e non proprietario (CSV, JSON): **è l'obbligo** | **In parte**: i dati del documento passano in JSON via API; le tabelle (posti, sottobandi, graduatorie) non escono ancora come CSV |
| ★★★★ | Dati descritti con vocabolari e ontologie, entità con URI (RDF, JSON-LD) | **Previsto**: ogni campo del contratto dati dichiarerà a quale proprietà di un'ontologia corrisponde, e GEMODO produrrà JSON-LD per qualunque tipo di documento |
| ★★★★★ | Dati collegati ad altre fonti (Linked Open Data): sedi, ente, profili professionali legati ai vocabolari nazionali ed europei | **Previsto**: dopo il livello 4. URI sotto un dominio stabile dell'ente; l'endpoint SPARQL spetta alla piattaforma che pubblica i dati, non a GEMODO |

### Che cosa produrrà GEMODO per ogni documento

| Uscita | Formato | Oggi |
|---|---|---|
| Documento da pubblicare | PDF accessibile (PDF/UA), da valutare anche PDF/A per la conservazione | PDF senza struttura (tag) e senza lingua dichiarata |
| Tabelle, per esempio le graduatorie | CSV in UTF-8 (RFC 4180), una tabella per file | Solo dentro il PDF |
| Versione web | HTML accessibile | Non disponibile |
| Versione modificabile | ODT (formato aperto; non DOCX) | Non disponibile |
| Dati del documento | JSON | Disponibile via API |
| Metadati dei file di dati | DCAT-AP_IT, licenza CC-BY 4.0 | Non disponibile |
| Dati collegati | JSON-LD o Turtle, con URI persistenti | Non disponibile |

L'ordine previsto segue il «percorso graduale» delle linee guida: prima il
livello 3, che è l'obbligo, e il PDF accessibile; poi la mappatura semantica
(livello 4); infine i collegamenti (livello 5). Restano da decidere con chi
pubblica i dati, tra l'altro, quali dati delle graduatorie si possono
riutilizzare, nel rispetto della protezione dei dati personali.

GEMODO parte avvantaggiato: il modello non è un file di impaginazione ma una
struttura di blocchi, e il contratto dati dice già di che tipo è ogni campo.
Un nuovo formato è un nuovo modo di disegnare gli stessi blocchi, non un
rifacimento dei modelli.

## Accessibilità oggi


| Che cosa | Stato |
|---|---|
| Interfaccia | Costruita con Bootstrap Italia, che segue le linee guida di design e i requisiti di accessibilità dei servizi della PA. Non è ancora stata fatta una verifica formale né pubblicata la dichiarazione di accessibilità. |
| Documento PDF generato | Testo vero, selezionabile, con titolo nei metadati. **Non è ancora un PDF strutturato** (tag di titoli, paragrafi e tabelle, ordine di lettura) e non dichiara la lingua: le tecnologie assistive lo leggono come testo continuo. |
| Tabelle nei documenti (per esempio le graduatorie) | Oggi solo dentro il PDF. Non sono ancora offerte anche come CSV o HTML. |

Il lavoro per colmare queste mancanze è la spec `022`, descritta sopra.
