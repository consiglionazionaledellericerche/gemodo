# GEMODO

**Gestione dei modelli di documento e generazione automatica di PDF per la
pubblica amministrazione.**

[![Licenza: AGPL v3](https://img.shields.io/badge/licenza-AGPL--3.0--or--later-blue.svg)](LICENSE)
[![publiccode.yml](https://img.shields.io/badge/publiccode.yml-presente-green.svg)](publiccode.yml)

## L'obiettivo

GEMODO è un modulo che fa una cosa sola: **gestisce i modelli dei documenti e
li usa per generare i documenti veri**.

1. Chi redige scrive una volta il **modello** del documento: il testo fisso,
   l'impaginazione e, nei punti in cui il contenuto cambia da un documento
   all'altro, le **etichette** (segnaposto) dei dati.
2. Il modello passa per revisione e approvazione, poi viene **pubblicato**.
3. Un **software gestionale**, tramite le API, legge quali dati quel modello
   richiede, invia i **dati variabili** del singolo documento e riceve il
   **PDF** già composto.

Il documento entra così in un **flusso automatizzato**: nessuna ricopiatura a
mano, dati controllati prima della generazione, testo sempre conforme al
modello approvato. Il risultato è meno lavoro, meno errori e documenti pronti
per gli obblighi di pubblicazione (albo, Amministrazione trasparente,
protocollo e conservazione), che restano ai sistemi che già li svolgono.

```mermaid
flowchart LR
    R(["Redattore"]) -- "1. scrive il modello<br/>con le etichette" --> G
    subgraph G["GEMODO"]
        M["Modelli pubblicati"]
        P["Generazione PDF"]
    end
    S["Software gestionale"] -- "2. legge i dati richiesti<br/>dal modello (API)" --> M
    S -- "3. invia i dati variabili<br/>del documento (API)" --> P
    P -- "4. restituisce il PDF" --> S
    S -- "5. pubblica e conserva" --> A["Albo, Amministrazione trasparente,<br/>protocollo, conservazione"]
```

## Un esempio: i bandi di concorso

Un ufficio pubblica ogni anno decine di bandi simili tra loro. Con GEMODO:

- il redattore scrive il modello del bando, per esempio per una tipologia
  *Tempo determinato* e un profilo *Ricercatore*, con le etichette
  `codice_bando`, `numero_posti`, `sede_lavoro`, `responsabile_procedimento`;
- quando nel gestionale dei bandi un concorso è pronto, il gestionale cerca il
  modello pubblicato per quella tipologia e quel profilo, invia i dati del
  concorso e riceve il bando in PDF;
- se il bando ha più articolazioni (più sedi o più tematiche), la parte del
  testo che le descrive si ripete da sola per ognuna;
- se un dato cambia, il gestionale rigenera il documento in pochi secondi.

Il bando di concorso è il primo caso d'uso, nato al CNR. Non è l'unico: lo
stesso meccanismo vale per avvisi, contratti, decreti, nomine o qualsiasi
altro documento.

## Qualsiasi tipo di documento: discovery e contesti

GEMODO non contiene nel codice nessun tipo di documento, nessuna categoria e
nessun campo: li **legge** dal software che li gestisce.

- Ogni software collegato espone un endpoint di **discovery** con una
  [struttura definita](docs/contratto-dati.md). Il discovery dichiara i **tipi
  di documento**, l'albero delle loro **categorie** (per esempio tipologia e
  profilo) e, per ogni categoria, i **dati** che ogni documento contiene, con
  il loro tipo e se sono obbligatori.
- Ogni software lavora in un proprio **contesto**: l'ambito che raccoglie la
  sua integrazione, i suoi tipi di documento, i suoi modelli e i permessi dei
  suoi utenti. Un ufficio vede e modifica solo i modelli del proprio contesto.
- I dati che si possono usare nei modelli sono quindi **definiti a priori** dal
  software che li possiede: chi redige sceglie tra quelli, e ogni modello
  dello stesso tipo usa le stesse etichette.

Così più software, di uffici diversi, possono affidare a GEMODO la generazione
dei propri documenti: ognuno con il proprio contesto, senza sviluppare nulla in
GEMODO e con modelli costruiti in modo **standard**.

```mermaid
flowchart LR
    subgraph C1["Contesto: bandi"]
        S1["Gestionale bandi"] -.- D1["discovery: bando di concorso,<br/>categorie e dati"]
    end
    subgraph C2["Contesto: contratti"]
        S2["Gestionale contratti"] -.- D2["discovery: contratto,<br/>categorie e dati"]
    end
    D1 --> G["GEMODO<br/>modelli e generazione"]
    D2 --> G
```

## Un editor come un programma di videoscrittura

Chi redige lavora in un'interfaccia simile a Word: scrive o incolla il testo di
un documento già esistente, lo divide in sezioni, inserisce le etichette dal
pannello laterale e vede l'anteprima del PDF. Non servono competenze tecniche.

| Editor del modello | Bando con una sezione ripetuta per ogni articolazione |
|---|---|
| ![Editor con il testo diviso in sezioni](docs/img/guida/11-segnaposto-inseriti.png) | ![Sezione bando figlio](docs/img/guida/20-figlio-compilato.png) |

Ogni modello è versionato e ogni operazione, compresa ogni generazione, finisce
in un registro delle attività.

## Accessibilità e dati aperti a 5 stelle (in sviluppo)

L'obiettivo di GEMODO è anche produrre documenti **accessibili** e dati in
**formati aperti**, secondo le linee guida AgID:

- PDF accessibile alle tecnologie assistive (PDF/UA), oltre a una versione HTML
  e a una modificabile in formato aperto (ODT);
- le tabelle dei documenti, per esempio le graduatorie, disponibili anche come
  CSV;
- i dati di ogni documento pubblicabili come **open data**, almeno a 3 stelle
  come chiedono le linee guida, e con un percorso fino alle **5 stelle**
  (Linked Open Data), collegando i dati ai vocabolari nazionali.

Questa parte è **in sviluppo** (spec 022): oggi il PDF non è ancora strutturato
e le tabelle escono solo dentro il PDF. Obblighi, stato e passi previsti sono
in [Linee guida AgID, trasparenza e accessibilità](docs/linee-guida-agid.md).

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

**Beta.** GEMODO è in collaudo presso il Consiglio Nazionale delle Ricerche,
dove il primo software collegato è il gestionale dei bandi di concorso. Le funzioni descritte nella
guida sono attive. Versione attuale: **0.1.0**; le modifiche di ogni versione
sono in [CHANGELOG.md](CHANGELOG.md).

Limiti noti, descritti in [architettura](docs/architettura.md):

- il documento generato è un **PDF non ancora accessibile** (senza tag
  PDF/UA): l'adeguamento a formati accessibili e aperti è in studio in
  [`specs/022`](specs/022-documenti-accessibili-formati-aperti/research.md);
- l'esportazione in formato modificabile è disattivata;
- l'interfaccia è solo in italiano.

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
