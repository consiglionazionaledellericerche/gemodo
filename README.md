# GEMODO

**Gestione dei modelli di documento e generazione automatica di PDF per la
pubblica amministrazione.**

[![Licenza: AGPL v3](https://img.shields.io/badge/licenza-AGPL--3.0--or--later-blue.svg)](LICENSE)
[![publiccode.yml](https://img.shields.io/badge/publiccode.yml-presente-green.svg)](publiccode.yml)

## Scopo

GEMODO è un servizio per la **gestione dei modelli di documento** e la
**generazione di documenti PDF** a partire da dati forniti, tramite API, da un
sistema gestionale.

- **Modello**: testo fisso, struttura in sezioni e impaginazione del documento,
  con **segnaposto** nei punti in cui il contenuto varia. Ogni segnaposto
  corrisponde a un campo del contratto dati dichiarato dal sistema gestionale.
- **Ciclo di vita**: ogni versione del modello passa per gli stati `BOZZA`,
  `IN_REVISIONE`, `APPROVATO`, `PUBBLICATO` e infine `SOSPESO` o
  `ARCHIVIATO`. Si genera solo da versioni pubblicate; la pubblicazione di una
  nuova versione archivia la precedente.
- **Generazione**: il sistema gestionale individua il modello pubblicato
  (catalogo), legge i campi richiesti dalla versione, invia i valori del
  singolo documento e riceve il PDF. Prima della generazione GEMODO valida i
  dati rispetto ai campi della versione (obbligatorietà, tipo, vincoli); con
  dati non validi il documento non è prodotto e la risposta elenca gli errori
  per campo.
- **Tracciabilità**: ogni generazione è registrata con utente, client, sistema
  richiedente, versione del modello e impronte SHA-256 dei dati e del PDF; se la
  registrazione non riesce il PDF non è consegnato; il riferimento documentale è
  riportato nella risposta e nei metadati del PDF. GEMODO non conserva il PDF.

GEMODO copre la **composizione** del documento. Pubblicazione (albo online,
sezione Amministrazione trasparente ai sensi del D.Lgs. 14 marzo 2013, n. 33),
protocollazione e conservazione restano ai sistemi dell'ente che le svolgono.

```mermaid
flowchart LR
    R(["Redattore"]) -- "1. redige e pubblica<br/>il modello" --> G
    subgraph G["GEMODO"]
        M["Catalogo dei<br/>modelli pubblicati"]
        P["Validazione e<br/>generazione PDF"]
    end
    S["Sistema gestionale"] -- "2. GET catalogo e<br/>campi richiesti" --> M
    S -- "3. POST dati<br/>del documento" --> P
    P -- "4. PDF" --> S
    S -- "5. pubblicazione,<br/>protocollo, conservazione" --> A["Sistemi dell'ente"]
```

Le chiamate dei passi 2 e 3 sono `GET /api/v1/catalogo/modelli`,
`GET /api/v1/catalogo/modelli/{modelloVersioneId}/campi-richiesti`, `POST /api/v1/documenti/valida`
e `POST /api/v1/documenti/genera`, autenticate con token OpenID Connect
(Keycloak). Contratti OpenAPI e codici di errore:
[riferimento API](docs/riferimento-api.md).

## Esempio: bandi di concorso

Il primo caso d'uso, al CNR, sono i bandi di concorso:

- tipo documento `BANDO_CONCORSO`, categorizzato per tipologia (per esempio
  *Tempo determinato*) e profilo (per esempio *Ricercatore*), con lingua e
  livello come dimensioni del modello;
- il modello di una combinazione tipologia-profilo usa segnaposto come
  `codice_bando`, `numero_posti`, `sede_lavoro`, `responsabile_procedimento`;
- il gestionale dei bandi cerca il modello pubblicato per tipologia, profilo,
  livello e lingua, invia i dati del concorso e riceve il bando in PDF; a ogni
  correzione dei dati richiede una nuova generazione;
- per i bandi con più articolazioni (sedi, tematiche) il contratto dati
  dichiara un campo ripetibile e il modello una sezione che GEMODO ripete per
  ogni elemento.

Il meccanismo non dipende dal tipo di documento: avvisi, contratti, decreti o
nomine si gestiscono allo stesso modo.

## Tipi di documento, discovery e contesti

Il codice di GEMODO non contiene tipi di documento, categorie o campi: li legge
dal sistema gestionale che ne è titolare.

- **Discovery**: ogni sistema collegato espone un endpoint HTTP che restituisce,
  nella forma definita dal [contratto dati](docs/contratto-dati.md) (versione
  attiva 0.8.0), i tipi di documento, l'albero delle categorie e, per ogni
  categoria foglia, i campi con codice, etichetta, tipo, obbligatorietà e
  vincoli di validazione. GEMODO legge il discovery a ogni operazione e non ne
  conserva una copia; la verifica di conformità precede l'uso
  dell'integrazione.
- **Contesto**: ambito che raggruppa un'integrazione, i suoi tipi di
  documento, i modelli e i permessi. I permessi derivano dai ruoli presenti nel
  token dell'utente per quel contesto (claim `contexts`), tradotti in permessi
  GEMODO dal profilo di accesso dell'integrazione; un utente opera solo sui
  contesti in cui ha ruoli.
- **Standardizzazione**: i segnaposto disponibili sono i campi dichiarati dal
  discovery. Tutti i modelli di una categoria usano quindi lo stesso insieme di
  campi, e ogni versione conserva i campi validi al momento della creazione.

Più sistemi gestionali possono usare la stessa installazione, ciascuno nel
proprio contesto, senza modifiche al codice di GEMODO.

```mermaid
flowchart LR
    subgraph C1["Contesto: bandi"]
        S1["Gestionale bandi"] -.- D1["discovery: bando di concorso,<br/>categorie e campi"]
    end
    subgraph C2["Contesto: contratti"]
        S2["Gestionale contratti"] -.- D2["discovery: contratto,<br/>categorie e campi"]
    end
    D1 --> G["GEMODO<br/>modelli e generazione"]
    D2 --> G
```

## Editor dei modelli

L'editor ha un'impostazione analoga a quella dei programmi di videoscrittura:
pannello delle sezioni, area del documento con l'impaginazione del PDF,
pannello dei segnaposto. Un documento esistente (PDF o Word) si importa
incollandone il testo. Il corpo del modello è salvato nel formato strutturato
`GEMODO_DOCUMENT_V1` ([formato documentale](docs/formato-documentale.md)), non
come file di impaginazione: HTML, script e stili liberi sono rifiutati.

| Editor del modello | Sezione ripetuta per ogni articolazione |
|---|---|
| ![Editor con il testo diviso in sezioni](docs/img/guida/11-segnaposto-inseriti.png) | ![Sezione bando figlio](docs/img/guida/20-figlio-compilato.png) |

## Accessibilità e formati aperti

**Stato: in sviluppo, fase di analisi** (spec 022,
[`research.md`](specs/022-documenti-accessibili-formati-aperti/research.md)).
Questa sezione riporta i riferimenti normativi applicabili ai documenti
prodotti da GEMODO, lo stato attuale verificato nel codice e gli interventi
previsti. Dettaglio in
[Linee guida AgID, trasparenza e accessibilità](docs/linee-guida-agid.md).

### Riferimenti normativi

| Ambito | Riferimento | Prescrizione |
|---|---|---|
| Accessibilità | Legge 9 gennaio 2004, n. 4; Linee guida AgID sull'accessibilità degli strumenti informatici | I documenti pubblicati dalle pubbliche amministrazioni devono essere fruibili anche con tecnologie assistive |
| Pubblicazione obbligatoria | D.Lgs. 14 marzo 2013, n. 33, art. 7 | Documenti, informazioni e dati oggetto di pubblicazione obbligatoria sono pubblicati in formato di tipo aperto |
| Formato e dati di tipo aperto | D.Lgs. 7 marzo 2005, n. 82 (CAD), art. 1, c. 1, lett. l-bis) e l-ter) | Definizione di formato aperto e di dati di tipo aperto |
| Dati aperti | Linee guida AgID recanti regole tecniche per l'apertura dei dati e il riutilizzo dell'informazione del settore pubblico (art. 12 D.Lgs. 24 gennaio 2006, n. 36; determinazione AgID n. 183/2023) | Requisito 2: dati in formato aperto e leggibile meccanicamente, almeno al livello 3 del modello a cinque stelle (Allegato A). Requisito 3: se un dato è disponibile in più formati, almeno uno rispetta il Requisito 2. Requisito 15: metadati DCAT-AP_IT. Requisito 20: licenza CC-BY 4.0. Raccomandazione 1: percorso graduale verso i Linked Open Data (livello 5) |
| Formati | Stesse linee guida, Allegato B | Il PDF è formato aperto ma, per i dati, vale il livello 1; CSV secondo RFC 4180 in UTF-8; ODF (ODT) per i documenti modificabili; PDF/UA per l'accessibilità, PDF/A per l'archiviazione |

### Stato attuale

| Uscita | Stato |
|---|---|
| PDF | Generato con fpdf2: testo selezionabile e titolo nei metadati; nessun albero di struttura (tag) e nessuna lingua dichiarata, quindi non conforme a PDF/UA. Per i dati contenuti vale il livello 1 dell'Allegato A |
| Dati del documento | Presenti in forma strutturata (JSON) nella richiesta di generazione; GEMODO non li restituisce e non li pubblica come dataset |
| Tabelle (per esempio graduatorie) | Solo all'interno del PDF |
| HTML, ODT, CSV, JSON-LD | Non prodotti |

### Interventi previsti

1. PDF/UA: albero di struttura, ordine di lettura, lingua, intestazioni di
   tabella; valutazione di PDF/A per la conservazione.
2. Livello 3: tabelle e campi ripetibili esportati in CSV (RFC 4180, UTF-8,
   una tabella per file, intestazioni dalle etichette del contratto dati),
   dati del documento in JSON, metadati DCAT-AP_IT con licenza CC-BY 4.0.
3. Versioni HTML accessibile e ODT dello stesso documento.
4. Livello 4: mappatura facoltativa di ogni campo del contratto dati su una
   proprietà di ontologia, con uscita JSON-LD.
5. Livello 5: URI persistenti delle entità e collegamenti a vocabolari
   controllati nazionali; l'endpoint SPARQL resta alla piattaforma di
   pubblicazione dei dati dell'ente.

Restano da decidere con i titolari del trattamento i dati delle graduatorie
esclusi dal riutilizzo per la protezione dei dati personali.

## Documentazione

La documentazione completa è in [`docs/`](docs/) e si legge anche dentro
l'applicazione, dal collegamento **Documentazione** in alto a destra.

- [Cos'è GEMODO](docs/cos-e-gemodo.md): panoramica e architettura in breve.
- [Linee guida AgID, trasparenza e accessibilità](docs/linee-guida-agid.md) e
  [open data e accesso via software](docs/open-data.md).
- [Guida illustrata](docs/utenti/guida.md): creare, convertire e pubblicare un
  modello, passo per passo, con le schermate.
- [Integrare un sistema esterno](docs/sviluppatori/flusso-generazione.md): il
  flusso di generazione in sei chiamate.
- [Architettura](docs/architettura.md), [contratto dati](docs/contratto-dati.md)
  e [riferimento API](docs/riferimento-api.md).

Il sito della documentazione si genera con MkDocs:
`python3 scripts/generate-spec-docs.py && mkdocs serve`.

## Stato del progetto

**Beta** (`developmentStatus: beta` in `publiccode.yml`). GEMODO è in collaudo
presso il Consiglio Nazionale delle Ricerche, collegato al sistema gestionale
dei bandi di concorso. Versione: **0.1.0**; modifiche per versione in
[CHANGELOG.md](CHANGELOG.md).

Limiti noti:

- il PDF generato non è conforme a PDF/UA e i dati non sono esportati in
  formato aperto (livello 3 dell'Allegato A delle Linee guida AgID sui dati
  aperti): spec 022, in sviluppo, fase di analisi
  ([Accessibilità e formati aperti](#accessibilità-e-formati-aperti));
- l'esportazione in formato modificabile è disattivata;
- l'interfaccia è disponibile solo in italiano;
- l'endpoint di discovery è chiamato senza autenticazione (contratto 0.8.0).

## Come è fatto

| Componente | Tecnologia |
|---|---|
| Backend e API | Python 3.12, FastAPI, SQLAlchemy, Alembic |
| Database | PostgreSQL 16 |
| Frontend | Angular 21, Bootstrap Italia, editor ProseMirror |
| Identità | Keycloak (OpenID Connect); nessuna password gestita da GEMODO |
| Generazione PDF | fpdf2, font Titillium Web |
| Esecuzione | container Docker |

Nessun componente commerciale è richiesto.

## Installazione

La guida completa, dal codice alla produzione, è
[docs/installazione.md](docs/installazione.md): immagini Docker, configurazione
di Keycloak, variabili d'ambiente, primo accesso, test e produzione,
aggiornamenti e backup.

In sintesi, con un Keycloak già disponibile:

```bash
git clone https://github.com/consiglionazionaledellericerche/gemodo.git gemodo && cd gemodo

# client, ruoli e claim "contexts" nel realm dell'ente
KC_ADMIN_PASSWORD='...' python3 deploy/keycloak/configura_keycloak.py \
  --keycloak https://sso.ente.example.org --realm ente \
  --gemodo https://gemodo.ente.example.org --amministratore mario.rossi

# variabili: almeno POSTGRES_PASSWORD e KEYCLOAK_ISSUER_URL
cp deploy/gemodo.env.example deploy/.env

docker compose -f deploy/docker-compose.yml --env-file deploy/.env up -d --build
```

Poi l'amministratore entra, crea il contesto e il profilo di accesso
dall'interfaccia ([passo 6](docs/installazione.md#6-primo-accesso-e-configurazione)).

### Sviluppo

Requisiti: [uv](https://docs.astral.sh/uv/) (Python 3.12), Node.js 22 o
superiore con npm, Docker per i test del backend.

```bash
# backend
cd backend
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload   # API su :8000, Swagger su :8000/docs/runtime

# frontend
cd frontend
npm ci
npm start                              # http://localhost:4200
```

### Test

```bash
cd backend && uv run pytest            # usa Testcontainers: serve Docker
cd frontend && npm test && npm run lint
cd frontend && npm run docs:check      # documentazione dell'app allineata a docs/
```

Backend, lint e test del frontend girano anche in CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

## Struttura del repository

```text
backend/     API FastAPI, dominio, migrazioni, test
frontend/    applicazione Angular, test unitari ed end-to-end
docs/        documentazione (anche mostrata nell'app); docs/adr/ le decisioni
specs/       specifiche funzionali di ogni incremento, con piano e task
infra/local/ ambiente locale: compose, Keycloak, discovery di prova
mock-geban/  simulatore del sistema chiamante, scenari e dati demo
deploy/      compose e variabili per test e produzione, script per Keycloak
scripts/     generazione del sito di documentazione e controlli
```

Branch: `main` per i rilasci, `test` per lo sviluppo.

## Contribuire

Segnalazioni e proposte sono benvenute: leggi [CONTRIBUTING.md](CONTRIBUTING.md)
e il [codice di condotta](CODE_OF_CONDUCT.md).

**Vulnerabilità di sicurezza: non aprire una issue pubblica.** Scrivi a
**daniele.ramacci@cnr.it**, come spiegato in [SECURITY.md](SECURITY.md).

## Licenza e copyright

Copyright © 2026 **Consiglio Nazionale delle Ricerche**.

- Il codice è rilasciato con licenza **GNU Affero General Public License v3.0
  o successiva** ([LICENSE](LICENSE)): chi lo modifica e lo offre come
  servizio in rete deve rendere disponibili le modifiche.
- La documentazione in `docs/` è rilasciata con licenza
  [Creative Commons Attribuzione 4.0](https://creativecommons.org/licenses/by/4.0/deed.it)
  (CC-BY-4.0).
- Componenti di terzi inclusi nel repository: font Titillium Web (SIL Open Font
  License 1.1, in `backend/app/generazione/fonts/`). Le dipendenze installate
  dai gestori di pacchetti mantengono le proprie licenze.

## Manutenzione

Manutenzione interna del Consiglio Nazionale delle Ricerche.
Referente: Daniele Ramacci (daniele.ramacci@cnr.it).

GEMODO è descritto per il catalogo del software a riuso di
[Developers Italia](https://developers.italia.it) nel file
[publiccode.yml](publiccode.yml).
