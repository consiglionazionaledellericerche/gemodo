# Linee guida AgID, trasparenza e accessibilità

Questa pagina elenca i riferimenti normativi e le linee guida AgID che
riguardano GEMODO e i documenti che genera, distinguendo ciò che è implementato
da ciò che è in analisi. Per la presentazione generale vedi
[Cos'è GEMODO](cos-e-gemodo.md).

Stato descritto: 9 dicembre 2026.

GEMODO esegue la **composizione** del documento. Formazione del documento
amministrativo, firma, protocollazione, pubblicazione e conservazione restano
ai sistemi dell'ente; la conformità del procedimento è in capo all'ente.

## Riferimenti e stato

| Ambito | Riferimento | Stato in GEMODO |
|---|---|---|
| Documento informatico | Linee guida AgID sulla formazione, gestione e conservazione dei documenti informatici | Il PDF è generato da una versione pubblicata del modello. Ogni generazione è registrata con riferimento univoco (riportato anche nei metadati del PDF), utente, versione e impronte SHA-256 di dati e PDF. GEMODO non appone firme né sigilli e non conserva il documento: immodificabilità e conservazione sono a carico dei sistemi di protocollo e conservazione |
| Trasparenza | D.Lgs. 14 marzo 2013, n. 33 | Il PDF è restituito al sistema gestionale, che può pubblicarlo nella sezione Amministrazione trasparente. GEMODO non pubblica |
| Riuso del software | Linee guida AgID su acquisizione e riuso di software per le pubbliche amministrazioni (artt. 68 e 69 del CAD) | Codice con licenza AGPL-3.0-or-later, documentazione CC-BY-4.0, `publiccode.yml`, repository nell'organizzazione del CNR registrata su Developers Italia |
| Interfaccia | Linee guida di design per i siti internet e i servizi digitali della PA | Interfaccia realizzata con Bootstrap Italia (Designers Italia) |
| Identità e accesso | OpenID Connect | Autenticazione delegata a Keycloak; GEMODO non gestisce credenziali. Permessi per contesto, derivati dai ruoli nel token a ogni richiesta |
| Accessibilità e formati aperti | Vedi sezione seguente | In sviluppo, fase di analisi (spec 022) |

## Accessibilità e formati aperti (spec 022, in sviluppo)

> **Stato: in sviluppo, fase di analisi.** La spec `022` (*documenti accessibili e formati
> aperti*) non è ancora approvata e non ha prodotto funzioni. La ricognizione
> delle fonti, con l'indicazione di quelle lette e di quelle ancora da leggere,
> è in `specs/022-documenti-accessibili-formati-aperti/research.md`.

### Riferimenti normativi

| Ambito | Riferimento | Prescrizione |
|---|---|---|
| Accessibilità | Legge 9 gennaio 2004, n. 4; Linee guida AgID sull'accessibilità degli strumenti informatici | I documenti pubblicati dalle pubbliche amministrazioni devono essere fruibili anche con tecnologie assistive. Il testo delle linee guida non è ancora stato analizzato nella spec 022 |
| Pubblicazione obbligatoria | D.Lgs. 14 marzo 2013, n. 33, art. 7 | Documenti, informazioni e dati oggetto di pubblicazione obbligatoria sono pubblicati in formato di tipo aperto |
| Formato e dati di tipo aperto | D.Lgs. 7 marzo 2005, n. 82 (CAD), art. 1, c. 1, lett. l-bis) e l-ter) | Definizione di formato aperto e di dati di tipo aperto |
| Dati aperti | Linee guida AgID recanti regole tecniche per l'apertura dei dati e il riutilizzo dell'informazione del settore pubblico (art. 12 D.Lgs. 24 gennaio 2006, n. 36; determinazione AgID n. 183/2023) | Requisito 2: dati in formato aperto e leggibile meccanicamente, almeno al livello 3 del modello a cinque stelle (Allegato A). Requisito 3: se un dato è disponibile in più formati, almeno uno rispetta il Requisito 2. Requisito 15: metadati conformi a DCAT-AP_IT. Requisito 20: licenza CC-BY nell'ultima versione (4.0). Raccomandazione 1: percorso graduale verso i Linked Open Data |
| Formati | Stesse linee guida, Allegato B | PDF: formato aperto (ISO 32000), ma i dati in PDF valgono il livello 1 e non soddisfano il Requisito 2. CSV: RFC 4180, codifica UTF-8, una tabella per file, una riga di intestazione. Documenti: ODF (ODT); PDF/UA per l'accessibilità, PDF/A per l'archiviazione |

### Modello a cinque stelle applicato ai documenti generati

| Livello (Allegato A) | Definizione | Stato in GEMODO |
|---|---|---|
| 1 | Dati in un documento leggibile da persone, con licenza aperta (es. PDF) | Il PDF generato. La licenza è decisa dall'ente che pubblica |
| 2 | Dati strutturati in formato proprietario | Non previsto: si passa al livello 3 |
| 3 | Dati strutturati in formato aperto e non proprietario (CSV, JSON) | **Obbligatorio (Requisito 2). Non implementato**: i dati sono in JSON nella richiesta di generazione, ma GEMODO non li restituisce né li esporta |
| 4 | Dati descritti con vocabolari e ontologie, entità identificate da URI (RDF) | Previsto, dopo il livello 3 |
| 5 | Dati del livello 4 collegati a dati di altre fonti (Linked Open Data) | Previsto, dopo il livello 4 |

### Stato attuale, verificato nel codice

| Uscita | Stato |
|---|---|
| PDF | Generato con fpdf2 (`backend/app/generazione/renderer.py`): testo selezionabile e titolo nei metadati. Nessun albero di struttura (tag), nessuna lingua dichiarata, tabelle senza intestazioni marcate: non conforme a PDF/UA |
| Tabelle (es. graduatorie, articolazioni) | Solo all'interno del PDF |
| HTML, ODT, CSV, JSON, JSON-LD | Non prodotti |
| Interfaccia | Bootstrap Italia. Nessuna verifica di conformità eseguita; dichiarazione di accessibilità non predisposta |

### Interventi previsti

1. **PDF/UA**: albero di struttura, ordine di lettura, lingua del documento,
   intestazioni di tabella. Da verificare se fpdf2 è sufficiente o se occorre
   un altro motore di generazione. Valutazione di PDF/A per la conservazione.
2. **Livello 3**: per ogni tabella e campo ripetibile, un file CSV (RFC 4180,
   UTF-8, una tabella per file, intestazioni dalle etichette del contratto
   dati); dati del documento in JSON; metadati DCAT-AP_IT con licenza CC-BY 4.0.
3. **Versioni HTML accessibile e ODT** dello stesso documento, prodotte dalla
   stessa struttura a blocchi del modello.
4. **Livello 4**: proprietà facoltativa, per ogni campo del contratto dati,
   che indica la proprietà di ontologia corrispondente (nuova versione del
   contratto discovery); uscita JSON-LD. Le ontologie si individuano nel
   Catalogo nazionale per la semantica dei dati (schema.gov.it).
5. **Livello 5**: URI persistenti delle entità su un dominio stabile dell'ente,
   con risposta 303 e negoziazione del contenuto; collegamenti a vocabolari
   controllati nazionali ed europei. L'endpoint SPARQL è della piattaforma di
   pubblicazione dei dati dell'ente, non di GEMODO.

Decisioni da prendere fuori dal codice:

- quali dati delle graduatorie sono esclusi dal riutilizzo per la protezione
  dei dati personali, con il titolare del trattamento;
- il dominio degli URI persistenti e la piattaforma di pubblicazione dei dati.

Fonti ancora da leggere (indicate in `research.md`): Linee guida AgID
sull'accessibilità degli strumenti informatici; Linee guida sul documento
informatico, Allegato 2 (formati) e Allegato 5 (metadati); Linee guida
sull'interoperabilità tecnica (ModI).
