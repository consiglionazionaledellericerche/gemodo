# GEMODO

**Gestione modelli e generazione documenti per la pubblica amministrazione.**

[![Licenza: AGPL v3](https://img.shields.io/badge/licenza-AGPL--3.0--or--later-blue.svg)](LICENSE)
[![publiccode.yml](https://img.shields.io/badge/publiccode.yml-presente-green.svg)](publiccode.yml)

GEMODO permette a un ufficio di scrivere una volta il **modello** di un documento
(per esempio un bando di concorso) e di lasciare che sia un altro software a
**generare** i documenti veri, compilando il modello con i propri dati.

Chi redige lavora in un editor simile a un programma di videoscrittura: incolla
il testo di un bando già pubblicato, lo divide in sezioni e inserisce i
**segnaposto** (numero dei posti, sede, scadenza…) dove andranno i dati. Il
modello passa poi per revisione e pubblicazione. Da quel momento il gestionale
collegato (per il CNR, il sistema dei bandi) chiede a GEMODO il documento
compilato e riceve un PDF pronto, sempre conforme al modello approvato.

## Per che cosa si usa

- **Uniformità**: tutti i documenti dello stesso tipo escono dallo stesso
  modello approvato, con lo stesso impianto e le stesse formule.
- **Meno errori**: i dati non si ricopiano a mano; GEMODO controlla che ci
  siano tutti quelli richiesti prima di generare il documento.
- **Qualsiasi tipo di documento**: i campi disponibili non sono scritti nel
  codice, li dichiara ogni sistema collegato. Il bando di concorso è il primo
  caso, non l'unico.
- **Bandi multipli**: una parte del testo si ripete da sola per ogni
  sottobando (sede, profilo, numero di posti).
- **Tracciabilità**: ogni modello è versionato e ogni operazione finisce in un
  registro delle attività.

| Editor del modello | Bando multiplo con sezione ripetuta |
|---|---|
| ![Editor con il testo diviso in sezioni](docs/img/guida/11-segnaposto-inseriti.png) | ![Sezione bando figlio](docs/img/guida/20-figlio-compilato.png) |

## Documentazione

La documentazione completa è in [`docs/`](docs/) e si legge anche dentro
l'applicazione, dal collegamento **Documentazione** in alto a destra.

- [Cos'è GEMODO](docs/cos-e-gemodo.md): panoramica e architettura in breve.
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
integrato con il sistema di gestione dei bandi. Le funzioni descritte nella
guida sono attive.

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

### Requisiti

- Docker con Docker Compose, per l'ambiente completo;
- per sviluppare: [uv](https://docs.astral.sh/uv/) (Python 3.12), Node.js 22 o
  superiore con npm.

### Ambiente locale completo

```bash
docker compose -f infra/local/compose.yaml --profile offline-keycloak up --build
```

Avvia database, backend (http://localhost:8000), frontend
(http://localhost:4200), un discovery dimostrativo e un Keycloak locale
(http://localhost:8080, amministratore `admin`/`admin`, realm `gemodo-local`).
Per usare il Keycloak locale invece di quello predefinito impostare
`KEYCLOAK_ISSUER_URL=http://localhost:8080/realms/gemodo-local`; utenti e ruoli
si creano dalla console di Keycloak. Dettagli in
[`infra/local/keycloak/README.md`](infra/local/keycloak/README.md).

### Sviluppo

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

### Configurazione

Tutti i parametri dell'ente sono variabili d'ambiente; un esempio completo è
[`deploy/coolify.env.example`](deploy/coolify.env.example).

| Variabile | A cosa serve |
|---|---|
| `DATABASE_URL` | connessione PostgreSQL |
| `KEYCLOAK_ISSUER_URL`, `KEYCLOAK_AUDIENCE` | server di identità e destinatario dei token |
| `KEYCLOAK_FRONTEND_CLIENT_ID` | client pubblico usato dal frontend |
| `GEMODO_INTEGRAZIONI_ALLOWLIST` | indirizzi di discovery che un amministratore può collegare |
| `GEMODO_CORS_ALLOWED_ORIGINS` | siti autorizzati a chiamare le API dal browser |
| `GEMODO_USE_MOCK_PRINCIPAL` | **solo sviluppo**: salta il login; deve essere `false` altrove |

## Struttura del repository

```text
backend/     API FastAPI, dominio, migrazioni, test
frontend/    applicazione Angular, test unitari ed end-to-end
docs/        documentazione (anche mostrata nell'app); docs/adr/ le decisioni
specs/       specifiche funzionali di ogni incremento, con piano e task
infra/local/ ambiente locale: compose, Keycloak, discovery di prova
mock-geban/  simulatore del sistema chiamante, scenari e dati demo
deploy/      esempio di configurazione per il deploy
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
