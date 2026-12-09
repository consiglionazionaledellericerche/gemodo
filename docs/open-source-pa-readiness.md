# Readiness Open Source E Riuso PA

Che cosa serve perché GEMODO sia pubblicato come software a riuso della
pubblica amministrazione (art. 69 del Codice dell'amministrazione digitale) e
che cosa è già fatto. Riferimento: Linee guida AgID su acquisizione e riuso di
software per la PA, in particolare l'Allegato A (pubblicazione) e l'Allegato B
(manutenzione).

Stato aggiornato al 9 dicembre 2026.

## Scelte fatte

| Tema | Scelta | Perché |
|---|---|---|
| Licenza del codice | **AGPL-3.0-or-later** ([LICENSE](https://github.com/consiglionazionaledellericerche/gemodo/blob/main/LICENSE)) | È la licenza di cool-jconon, l'altro software del CNR per i concorsi, e quella che le linee guida (par. 3.5.3) indicano per il software usato via browser |
| Licenza della documentazione | **CC-BY-4.0** | Indicata dalle linee guida per la documentazione tecnica |
| Titolare del copyright | Consiglio Nazionale delle Ricerche | Art. 69 c. 2 CAD: il titolare è l'amministrazione |
| Intestazione dei sorgenti | `SPDX-FileCopyrightText` e `SPDX-License-Identifier` in ogni file sorgente | Obbligo dell'Allegato A |
| Scheda per il catalogo | `publiccode.yml` nella radice, validato con il parser ufficiale | Serve al crawler di Developers Italia |

## Lista di controllo

Fatto:

- [x] `LICENSE` con il testo integrale della AGPL-3.0.
- [x] Intestazione SPDX nei file sorgente del progetto (non nei file di terzi:
  `.specify/` e il prototipo in `design_handoff_modellario/`).
- [x] `README.md` come chiede l'Allegato A: descrizione non tecnica, schermate,
  installazione, struttura, stato, copyright, manutentore, contatto per la
  sicurezza.
- [x] `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`.
- [x] `publiccode.yml` valido (`italia/publiccode-parser-go`, nessun errore).
- [x] Link al codice sorgente nell'interfaccia (piè di pagina).
- [x] Documentazione in formato testuale versionabile (Markdown in `docs/`).
- [x] Guida di installazione per test e produzione ([installazione](installazione.md)),
  con compose e variabili generici (`deploy/`) e script per Keycloak, provata da
  zero su un Keycloak vuoto.
- [x] Componenti di terzi inclusi dichiarati (vedi sotto); licenze delle
  dipendenze compatibili con la AGPL (frontend: MIT, Apache-2.0, BSD; backend:
  licenze permissive e LGPL-3.0 per fpdf2 e psycopg).
- [x] Nessun segreto nella storia: `gitleaks` su tutti i 215 commit, nessuna
  segnalazione (9 dicembre 2026).
- [x] Tolti dal repository i registri delle revisioni automatiche (`.adev/`) e
  il rapporto interno sui difetti trovati in revisione.

Da fare, fuori dal codice (decisioni e azioni del CNR):

- [x] **Repository nell'organizzazione del CNR**: trasferito il 9 dicembre 2026
  in [`github.com/consiglionazionaledellericerche/gemodo`](https://github.com/consiglionazionaledellericerche/gemodo);
  indirizzo aggiornato in `publiccode.yml`, nel README, nella guida di
  installazione e in `CODICE_SORGENTE_URL`. Il lavoro quotidiano e i deploy
  restano sul repository di baltig.
- [x] **Storia dei commit**: mantenuta. Il repository era già pubblico, quindi
  una storia nuova non avrebbe nascosto nulla; `gitleaks` non trova segreti.
  La verifica va ripetuta prima di ogni rilascio.
- [x] **Nessun sito GitHub Pages**: tolto il workflow `pages.yml`. La
  documentazione si legge nell'app (voce Documentazione) e su GitHub, in
  `docs/`. Resta da togliere la pubblicazione rimasta online dal 28 luglio
  2026 (*Settings → Pages* del repository, serve un amministratore).
- [ ] **Indirizzi email**: sostituire il contatto personale in `SECURITY.md`,
  `CODE_OF_CONDUCT.md` e `publiccode.yml` con una casella di servizio, se il
  CNR ne prevede una.
- [ ] **Onboarding su Developers Italia** del repository del CNR, se non già
  registrato (onboarding.developers.italia.it): lo fa il referente dell'ente.
- [x] **Changelog e rilasci**: `CHANGELOG.md`, primo rilascio `v0.1.0` (9 dicembre 2026) da `main`.

Da tenere dopo la pubblicazione (Allegato B):

- risposta alle issue entro 2 giorni lavorativi;
- aggiornamento delle dipendenze, con priorità assoluta alla sicurezza;
- ogni modifica pubblicata prima del collaudo o della produzione.

## Componenti Di Terze Parti Inclusi

Componenti distribuiti **dentro** il repository, e non solo dichiarati come
dipendenza, con la loro licenza accanto ai file.

| Componente | Uso | Licenza | Dove |
|---|---|---|---|
| Titillium Web (regular, bold, italic, bold italic) | font dei PDF generati: il core font precedente non sapeva scrivere virgolette curve e lettere accentate (012 research.md R1) | SIL Open Font License 1.1 | `backend/app/generazione/fonts/`, testo integrale in `OFL.txt` |
| Spec Kit (modelli e script, github/spec-kit) | flusso di specifica in `.specify/` | MIT | `.specify/` |

La OFL consente di incorporare il font nei documenti prodotti e di
ridistribuirlo insieme al software, a condizione di mantenere il file di
licenza e di non venderlo da solo.

Le dipendenze installate dai gestori di pacchetti sono dichiarate in
`backend/pyproject.toml` (con `uv.lock`) e in `frontend/package.json` (con
`package-lock.json`).

## Principi Di Pubblicazione

- La documentazione deve essere in formato testuale versionabile.
- Gli esempi devono usare solo dati demo.
- Le istruzioni non devono dipendere da conoscenza implicita del team.
- Le decisioni aperte devono essere tracciate con owner e fase bloccante.
- I contratti API devono essere leggibili senza consultare il codice sorgente.

## Riferimenti

- [AgID - Linee guida acquisizione e riuso software PA](https://docs.italia.it/italia/developers-italia/lg-acquisizione-e-riuso-software-per-pa-docs/it/stabile/index.html)
- [Allegato A - Guida alla pubblicazione open source](https://docs.italia.it/italia/developers-italia/lg-acquisizione-e-riuso-software-per-pa-docs/it/stabile/attachments/allegato-a-guida-alla-pubblicazione-open-source-di-software-realizzato-per-la-pa.html)
- [Developers Italia - Riuso](https://developers.italia.it/it/riuso.html)
- [Specifica publiccode.yml](https://publiccodeyml.github.io/v0/)
