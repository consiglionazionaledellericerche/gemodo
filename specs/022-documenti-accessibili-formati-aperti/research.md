# Research: documenti accessibili e formati aperti (conformità AgID)

**Fase 0 di** `specs/022-documenti-accessibili-formati-aperti/` | **Data**: 2026-12-09

> **Stato: in sviluppo, fase di analisi (dal 2026-12-09).** È una ricognizione
> delle fonti, non ancora una spec approvata: nessuna decisione presa. La
> documentazione pubblica la presenta come lavoro in corso
> (`docs/linee-guida-agid.md`). Le domande
> aperte e le fonti non ancora lette sono elencate in fondo.

Domanda: che cosa deve produrre GEMODO perché i documenti che genera (bandi,
tabelle dei posti, in futuro graduatorie) rispettino le regole AgID su
accessibilità, formati aperti e riutilizzo, e che cosa serve per pubblicare il
software come riusabile dalla PA.

Questa pagina separa sempre **ciò che è stato letto sul testo** da **ciò che va
ancora verificato**. Le citazioni sono brevi e letterali; il resto è parafrasi.

---

## 0. Fonti

| Fonte | Stato della lettura |
|---|---|
| Linee guida open data, **versione 1.0 definitiva** (art. 12 d.lgs. 36/2006; adottate con determina AgID 183/2023) - PDF agid.gov.it | **Letta** (testo estratto dal PDF, 148 pagine): Allegato C completo, Allegato B, par. 1.2, 4.1, 5.3 |
| Stesse linee guida, bozza HTML su docs.italia.it (2022) | Letta (Allegati A, B, C, D; cap. 1, 4.1, 7.1). Il definitivo conferma i requisiti; differenze minori (R8 cita il Reg. UE 2023/138, R21 ammette anche CC0) |
| Linee guida acquisizione e riuso del software (art. 68-69 CAD), Allegati A e B; spec `publiccode.yml`; onboarding Developers Italia | **Letta** (docs.italia.it, versione stabile; publiccodeyml.github.io) |
| d.lgs. 33/2013, artt. 1-12 | Letto su mirror (bosettiegatti.eu); art. 19 **non** letto sul testo |
| ANAC, Istruzioni operative (All. 4 alla delibera 495/2024, mod. 481/2025) | Letto |
| Linee guida AgID **accessibilità degli strumenti informatici** | **Non letta**: agid.gov.it rifiuta i download automatici (HTTP 403) |
| Linee guida AgID **documento informatico**, **Allegato 2 (formati)** e **Allegato 5 (metadati)** | **Non letti**: stesso motivo |
| Linee guida **interoperabilità tecnica** (ModI) e **sicurezza delle API** (determina 547/2021) | **Non lette**: docs.italia.it ha risposto 401 |
| Garante privacy, linee guida 2014 su dati personali negli atti pubblicati | Non letta |

**Per completare lo studio** servono i quattro PDF non letti. Basta scaricarli dal
browser e salvarli in una cartella locale (fuori dal repository): posso leggerli da lì.

---

## R1 - Un bando solo in PDF non basta per i dati che contiene

**Fonte letta (LG open data 1.0):**

- **Requisito 2**: «I dati DEVONO essere resi disponibili in formato aperto e
  leggibile meccanicamente ad un livello di almeno 3 stelle» (Allegato A).
- **Requisito 3**: se un dato è disponibile in più formati, «almeno uno di essi
  DEVE essere coerente con il Requisito 2».
- **Allegato B, 2.3.2 PDF**: il PDF è un formato aperto (ISO 32000), ma i dati
  in PDF con licenza aperta «rappresentano solo il primo livello del modello dei
  dati aperti e quindi non sono coerenti con il REQUISITO 2».
- **Allegato A**: 1 stella = documento leggibile solo da persone (esempio: PDF);
  3 stelle = formato strutturato non proprietario (CSV, JSON).

**Conseguenza per GEMODO**: il PDF resta il documento da pubblicare, ma i
**dati** del bando (tabella dei posti, sottobandi, in futuro graduatorie) devono
uscire **anche** in un formato a 3 stelle. Non serve un formato nuovo per il
testo: serve per le tabelle e per i dati.

**Fonte letta (ANAC, istruzioni operative, punto 8)**: il dato pubblicato in
Amministrazione trasparente «deve essere predisposto e pubblicato in formato
aperto ai sensi dell'art. 1, co. 1, lett. l-bis) e l-ter)» del CAD; l'OIV ne
attesta anche «il formato aperto ed elaborabile». **Fonte letta (d.lgs. 33/2013
art. 7)**: i documenti a pubblicazione obbligatoria «sono pubblicati in formato di
tipo aperto».

## R2 - Le tabelle escono come CSV, con regole precise

**Fonte letta (Allegato B, 2.1.1 CSV, raccomandazioni):**

- RFC 4180; il separatore «dovrebbe essere la virgola», e va dichiarato
  quello usato e l'eventuale delimitatore dei testi;
- **una tabella per file**;
- nel file solo la tabella: niente titolo, righe vuote, note (vanno nei metadati);
- **una sola riga di intestazione**, con nomi che si spiegano da soli;
- stesso numero di colonne in ogni riga;
- unità di misura nell'intestazione.

**Fonte letta (Allegato B, 2)**: per tutti i formati «è sempre necessario
utilizzare una codifica standardizzata dei caratteri. In genere, UTF-8».

**Conseguenza**: ogni campo ripetibile del contratto (per GEBAN
`articolazioni`) diventa un CSV UTF-8: una riga per elemento, una colonna per
sotto-campo, intestazioni prese dalle **etichette** del contratto dati, che
GEMODO già conosce. Le note (titolo del bando, data, fonte) vanno nei metadati,
non nel file.

## R3 - Licenza dei dati e metadati

**Fonte letta (Allegato C):**

- **R19**: vietate licenze che non consentono opere derivate o uso commerciale,
  e licenze proprietarie.
- **R20**: per i nuovi dati aperti «DEVE essere applicata la licenza CC-BY
  nell'ultima versione disponibile» (oggi 4.0).
- **R21**: una licenza diversa da CC-BY 4.0 o CC0 va motivata formalmente.
- **R15**: metadati conformi a **DCAT-AP_IT**.
- **R10-R13 (FAIR)**: identificatore univoco e persistente per dati e
  metadati; protocolli aperti (https); indicare «come, perché, quando e da chi
  i dati sono stati creati».
- **R17**: per la conservazione, seguire le LG sul documento informatico.
- **R29**: i metadati dei dati vanno sul catalogo nazionale dati.gov.it.

**Conseguenza**: GEMODO può produrre, accanto a ogni CSV, una scheda di
metadati (titolo, ente, data, licenza CC-BY 4.0, codifica, separatore,
riferimento al documento) in DCAT-AP_IT. La **pubblicazione** sul catalogo resta
del sito istituzionale o del documentale, non di GEMODO.

## R4 - Graduatorie e dati personali: limite da decidere con il titolare

**Fonte letta (LG open data 1.0, par. 1.2)**: sono esclusi dal riutilizzo i
documenti il cui accesso è escluso o limitato dalla disciplina sui dati
personali, «comprese le parti di documenti accessibili che contengono dati
personali il cui riutilizzo è stato definito per legge incompatibile», e i
«documenti dei procedimenti selettivi» con informazioni psicoattitudinali.

**Fonte letta (d.lgs. 33/2013)**: art. 7-bis c. 4, i dati personali non
pertinenti vanno resi non intelligibili; art. 8 c. 3, durata della pubblicazione
di 5 anni salvo i termini della disciplina privacy.

**Conseguenza**: una graduatoria con nomi e punteggi **non** è automaticamente
un open data. Va deciso con il responsabile della protezione dei dati del CNR quali
colonne possono uscire nel CSV pubblico e per quanto tempo. GEMODO deve
permettere di **escludere campi** dall'esportazione aperta (proprietà del campo
nel contratto dati). Va letta la linea guida del Garante (2014).

## R5 - Accessibilità del PDF: oggi GEMODO non la soddisfa

**Stato attuale, verificato nel codice**: `backend/app/generazione/renderer.py`
usa **fpdf2 2.8.8**, imposta solo il titolo (`pdf.set_title`). Non dichiara la
lingua, non produce un albero di struttura (tag): titoli, paragrafi, elenchi
e tabelle non sono marcati. Uno screen reader legge il PDF come testo piatto e
le tabelle senza intestazioni.

**Fonte letta (Allegato B)**: cita **PDF/UA** «per l'accessibilità» e
**PDF/A** «per l'archiviazione». **Fonte letta (LG open data, par. 5.3)**:
«l'accessibilità è un obbligo derivante dalla legge n.4/2004 e dalle relative
Linee Guida AgID».

**Da verificare sul testo delle LG accessibilità (non lette)**, riportato qui da
conoscenza generale e quindi **non citabile** finché non si legge:

- i requisiti tecnici rimandano alla norma **EN 301 549** (WCAG 2.1 livello AA);
- il capitolo 10 della norma riguarda i **documenti non web** (PDF, office):
  struttura, ordine di lettura, lingua, titoli, intestazioni delle tabelle,
  testo alternativo;
- il punto **11.8 «strumenti di authoring»** chiede che uno strumento che
  produce documenti permetta, e dove possibile guidi, la creazione di contenuti
  accessibili. **GEMODO è uno strumento di authoring**: questo punto, se
  confermato, lo riguarda direttamente;
- la dichiarazione di accessibilità annuale dell'ente e le eccezioni per i
  documenti pubblicati prima del 23 settembre 2018.

**Conseguenza (provvisoria)**: il PDF deve diventare **PDF/UA** (e valutare
**PDF/A-2a o 2u** per la conservazione, da confermare con l'Allegato 2). Va
provato se fpdf2 basta o se serve un altro motore: un'ipotesi è generare
**HTML semantico** dal modello e convertirlo in PDF con tag. La scelta si fa con
una prova, come per R1 della spec 012, non a tavolino.

## R6 - Versione modificabile: ODT, non DOCX

**Fonte letta (Allegato B, 2.3.1)**: per i documenti sono nominati **ODF**
(ODT, ODS, ODP, standard OASIS), PDF e Akoma Ntoso. **DOCX e XLSX non sono
citati.**

**Conseguenza**: se serve una versione modificabile del bando, il formato è
**ODT**. L'esportazione `.docx`, oggi disattivata, non va riattivata come
formato aperto. Akoma Ntoso (XML per atti giuridici, adottato da AgID per i
provvedimenti normativi) è un'opzione futura, non una priorità per i bandi.

## R7 - API: da allineare al Modello di interoperabilità

**Fonte letta (Allegato C)**: **R27**, le API per il riutilizzo devono essere
conformi alle LG sull'interoperabilità tecnica e alle LG sulla sicurezza delle
API (determina 547/2021). **Raccomandazione 14**: usare API conformi per tutti i
dati, non solo dinamici.

**Da verificare (ModI non letto)**: formato degli errori, versione nell'URL,
profili di sicurezza, endpoint di stato. Le API di GEMODO oggi servono sistemi
interni del CNR; va chiarito se e quando servono la conformità ModI piena e la
registrazione su PDND (pensata per lo scambio **tra enti**).

## R8 - Pubblicazione come software riusabile

**Fonte letta (LG riuso, cap. 3.4-3.5; Allegato A):**

- **Licenza** (3.5.3): software nuovo → EUPL-1.2; software «utilizzato
  principalmente via rete (es: tramite un browser)» → **AGPL-3.0-or-later**;
  librerie → BSD-3-Clause; **documentazione → CC-BY-4.0**. GEMODO è
  un'applicazione web: il percorso indicato porta all'**AGPL-3.0-or-later**.
- **Copyright**: il detentore è l'amministrazione (CNR); identificatore **SPDX**
  in ogni file sorgente; file `LICENSE` integrale nella radice.
- **Repository**: piattaforma pubblica, area **riconducibile all'ente** con
  accesso amministrativo dell'ente; **link al repository nell'interfaccia** del
  software (piè di pagina o aiuto).
- **Sicurezza**: nessuna credenziale di sistemi reali, verificata «non solo nella
  versione corrente ma anche in revisioni precedenti»; rimozione del codice morto.
- **README**: descrizione non tecnica, screenshot, installazione, stato del
  progetto, detentore del copyright, manutentore, **email per le segnalazioni di
  sicurezza**.
- **Documentazione** in formato testuale versionabile (Markdown va bene).
- **`publiccode.yml`** nella radice: campi obbligatori `publiccodeYmlVersion`,
  `name`, `url`, `platforms`, `developmentStatus`, `softwareType`,
  `description.it` (`shortDescription`, `longDescription`, `features`),
  `legal.license`, `maintenance` (tipo e contatti: persone fisiche),
  `localisation`.
- **Onboarding**: l'ente registra su onboarding.developers.italia.it l'URL
  dell'organizzazione che ospita i repository; il crawler trova il `publiccode.yml`.
- **Tempi**: rilascio entro 15 giorni dall'ingresso in collaudo o produzione,
  salvo sviluppo aperto fin dall'inizio; ogni modifica pubblicata tempestivamente.
- **Manutenzione** (Allegato B): risposta alle issue entro 2 giorni lavorativi,
  aggiornamento delle dipendenze, priorità assoluta alla sicurezza.

**Stato attuale del repository**:

- il repository GitHub personale è **pubblico**;
- contiene host interni (`*.test.si.cnr.it`, `dev-gemodo.concorsi.cnr.it`);
- contiene documenti di lavoro interni (`docs/review-findings-*`,
  `PROPOSTA-*`, `presa-atto-*`, `decision-register.yaml`);
- non ha né `LICENSE` né `publiccode.yml`.

## R9 - Obiettivo livello 5: Linked Open Data

**Fonte letta (LG open data 1.0):**

- **Raccomandazione 1**: «SI RACCOMANDA un percorso graduale verso la
  produzione nativa di Linked Open Data – LOD (livello cinque stelle)».
- **Allegato A, livello 5**: dati del livello 4 (RDF e SPARQL, descritti con
  metadati e ontologie) «collegati a quelli esposti da altre fonti»; alle
  entità «è assegnato un URI univoco sul Web»; intervento umano «minimo o nullo».
- **Par. 5.1.5 (modelli dati)**, richiamando le LG interoperabilità tecnica: i
  soggetti «DEVONO» individuare le entità da rappresentare e «verificare la
  presenza delle entità [...] nel Catalogo Nazionale per la semantica dei dati»
  (schema.gov.it) prima di definirne di proprie.
- **Par. 5.1.4**: per produrre LOD si raccomanda di seguire le **Linee Guida per
  l'interoperabilità semantica attraverso i Linked Open Data** (non ancora lette).
- **Par. 7.1.3 (URI), buone pratiche**: struttura
  `http://{dominio}/{tipo}/{concetto}/{riferimento}`, con tipo `doc`
  (documento), `set` (dataset), `id` o `item` (oggetto del mondo reale);
  risposta **303** e **content negotiation** (stesso URI, più rappresentazioni);
  URI dereferenziabili. Da evitare nell'URI: nomi di progetto o ufficio, numeri
  di versione, estensioni dei file.
- **Par. 7.1.1**: per i livelli 4 e 5 l'accesso via web è lo **SPARQL
  endpoint**, da pubblicare con un insieme di query d'esempio.
- **Allegato B**: serializzazioni RDF ammesse: N-Triples, Notation3, Turtle,
  **JSON-LD**.

**Perché GEMODO è nella posizione giusta.** Il livello 5 richiede di sapere
**che cosa significa** ogni dato. GEMODO lo sa già in parte: ogni integrazione
dichiara nel contratto discovery i suoi campi, con tipo, etichetta e campi
ripetibili. Basta aggiungere a ogni campo **a quale proprietà di un'ontologia
corrisponde** (una mappatura semantica nel contratto). Così GEMODO può
produrre RDF per **qualsiasi** tipo di documento senza conoscerne il dominio, come
fa già per il PDF. Il bando resta un caso, non il modello.

**Proposta tecnica (da validare):**

1. **Contratto dati**: proprietà facoltativa per campo, per esempio
   `semantica: { proprieta: "<URI della proprietà>", collega_a: "<URI base
   del vocabolario>" }`. È una nuova versione del contratto discovery: va
   discussa in `docs/contratto-dati.md`.
2. **Uscita JSON-LD**: è JSON, quindi si affianca al JSON che esiste già; il
   `@context` si genera dalla mappatura. Turtle si ottiene dallo stesso grafo.
3. **URI delle entità**: sotto un **dominio stabile del CNR**, non l'host
   dell'applicazione e senza «gemodo» nel percorso (regola del par. 7.1.3). Per esempio
   `https://<dominio-dati-cnr>/id/bando/<codice>` per il bando e
   `.../doc/bando/<codice>` per la sua pagina, con 303 e content negotiation.
4. **I collegamenti (la quinta stella)**: le sedi a vocabolari territoriali
   nazionali, l'ente alla sua anagrafica ufficiale, i profili professionali a
   vocabolari europei. Quali vocabolari esistono va verificato sul Catalogo
   nazionale della semantica dei dati, non deciso qui.
5. **SPARQL endpoint**: è compito della piattaforma dati che pubblica, non di
   GEMODO. GEMODO produce e consegna il grafo; il triple store e l'endpoint
   stanno dove il CNR pubblica i suoi dati aperti.
6. **Dati personali**: i campi esclusi dal riutilizzo (R4) non entrano mai nel
   grafo pubblico.

**Ordine consigliato**, coerente con il «percorso graduale» della
Raccomandazione 1: prima il livello 3 (CSV e JSON), che è l'**obbligo**
(Requisito 2), poi la mappatura semantica e il JSON-LD (livello 4), poi i
collegamenti e gli URI dereferenziabili (livello 5).

---

## Sintesi: cosa produce GEMODO per ogni documento

| Uscita | Formato | Base | Stato |
|---|---|---|---|
| Documento da pubblicare | **PDF/UA** (più eventualmente PDF/A) | L. 4/2004 + LG accessibilità (da leggere); Allegato B | **manca**: oggi PDF senza tag e senza lingua |
| Tabelle (posti, sottobandi, graduatorie) | **CSV** UTF-8, RFC 4180, una tabella per file | Requisiti 2-3, Allegato B 2.1.1 | **manca** |
| Dati del documento | **JSON** | Requisito 2 (3 stelle) | **c'è** (dati di generazione via API) |
| Metadati dei file di dati | **DCAT-AP_IT** con licenza CC-BY 4.0 | Requisiti 15, 20 | **manca** |
| Versione modificabile | **ODT** | Allegato B 2.3.1 | **manca** (DOCX disattivato, da non riattivare) |
| Versione web | **HTML** accessibile | LG accessibilità (da leggere) | **manca** |
| Dati collegati (livelli 4-5) | **JSON-LD** / Turtle con URI persistenti | Raccomandazione 1, Allegato A, par. 7.1.3 | **manca**; obiettivo dopo il livello 3 |

## Domande aperte (da decidere fuori dal codice)

1. **Privacy delle graduatorie** (responsabile della protezione dei dati): quali colonne nel CSV
   pubblico, per quanto tempo.
2. **Chi pubblica**: GEMODO produce i file; è il documentale o il sito che li
   pubblica e li cataloga su dati.gov.it?
3. **Licenza del software**: AGPL-3.0-or-later (indicata dalle LG per il software
   web) o EUPL-1.2 con motivazione; decisione formale del CNR.
4. **Repository istituzionale**: organizzazione GitHub/GitLab del CNR e
   referente per l'onboarding.
5. **Dominio degli URI e piattaforma LOD**: quale dominio stabile del CNR
   ospita gli URI dei dati, e dove vivono triple store e SPARQL endpoint.

## Passi successivi

1. Leggere i quattro PDF AgID mancanti e chiudere R5 e R7 sul testo.
2. **Prova tecnica del PDF/UA**: stesso bando, fpdf2 contro HTML→PDF con tag;
   verifica con un validatore PDF/UA (veraPDF) e con uno screen reader.
3. Spec funzionale: esportazione CSV dei campi ripetibili e metadati
   (livello 3, obbligo).
4. Leggere le LG per l'interoperabilità semantica attraverso i Linked Open Data
   e il Catalogo nazionale della semantica dei dati; poi proposta di mappatura
   semantica nel contratto discovery e uscita JSON-LD (livelli 4-5).
5. Pacchetto open source (licenza, `publiccode.yml`, README, SECURITY,
   CONTRIBUTING, pulizia della storia).
