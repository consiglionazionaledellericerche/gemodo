# Contribuire a GEMODO

Grazie per l'interesse. GEMODO è software della pubblica amministrazione
rilasciato a riuso: segnalazioni, correzioni e proposte di altre
amministrazioni e di chiunque sono benvenute.

Partecipando accetti il [codice di condotta](CODE_OF_CONDUCT.md).

## Segnalare un problema o proporre una funzione

Apri una issue descrivendo:

- che cosa hai fatto e che cosa ti aspettavi;
- che cosa è successo invece (messaggi d'errore, schermate);
- versione o commit, e se usi l'ambiente locale o un'installazione.

Per le **vulnerabilità di sicurezza** non aprire una issue: segui
[SECURITY.md](SECURITY.md).

Rispondiamo di norma entro 2 giorni lavorativi.

## Proporre una modifica al codice

1. Apri prima una issue se la modifica è ampia, per concordare l'approccio.
2. Crea un branch dal branch `test` e apri la pull request verso `test`.
3. Ogni incremento funzionale parte da una specifica in `specs/<numero>-<nome>/`
   (`spec.md`, `plan.md`, `tasks.md`): guarda le spec esistenti come esempio.
4. Aggiungi o aggiorna i test. Prima di aprire la pull request devono passare:

   ```bash
   cd backend && uv run pytest
   cd frontend && npm test && npm run lint && npm run docs:check
   ```

5. Se cambi un comportamento descritto in `docs/`, aggiorna la pagina nello
   stesso lavoro: il codice prevale sulla documentazione e i due non devono
   divergere. Dopo una modifica a `docs/` esegui `npm run docs:sync` in
   `frontend/`.

## Regole del codice

- Ogni nuovo file sorgente inizia con l'intestazione di copyright e licenza:

  ```text
  SPDX-FileCopyrightText: 2026 Consiglio Nazionale delle Ricerche
  SPDX-License-Identifier: AGPL-3.0-or-later
  ```

  nel commento del linguaggio (`#` per Python, `//` per TypeScript e SCSS).
- Niente credenziali, token, indirizzi di sistemi reali o dati personali nel
  codice, nei test e negli esempi: usa dati dimostrativi e variabili
  d'ambiente.
- Nomi e testi rivolti agli utenti in italiano.
- Le API nuove o modificate vanno descritte nel contratto OpenAPI della spec
  e in [docs/riferimento-api.md](docs/riferimento-api.md).

## Licenza dei contributi

Inviando un contributo accetti che sia rilasciato con la stessa licenza del
progetto: **AGPL-3.0-or-later** per il codice, **CC-BY-4.0** per la
documentazione.
