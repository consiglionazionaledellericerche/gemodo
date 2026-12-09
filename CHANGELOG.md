# Changelog

Le modifiche rilevanti di GEMODO, per versione. Il formato segue
[Keep a Changelog](https://keepachangelog.com/it/1.1.0/) e le versioni seguono
il [versionamento semantico](https://semver.org/lang/it/): finché la versione
principale è 0, il software è in collaudo e le API possono ancora cambiare.

I rilasci partono dal ramo `main`; `test` è il ramo di collaudo.

## [0.1.0] - 2026-12-09

Primo rilascio pubblico, in stato **beta**.

### Funzioni

- Editor dei modelli di documento: sezioni, segnaposto, tabelle, anteprima del
  PDF, cornice di pagina.
- Conversione in modello di un documento esistente (PDF o Word) incollandone il
  testo.
- Ciclo di vita del modello: bozza, revisione, approvazione, pubblicazione,
  archiviazione; una sola versione in uso per categoria; edizione inglese
  derivata dal modello italiano.
- Integrazioni con sistemi gestionali: il sistema descrive tipi documento,
  categorie e campi con un endpoint di discovery (contratto 0.8.0), letto dal
  vivo e verificato prima dell'uso.
- Bandi multipli: campi ripetibili e sezioni ripetute per ogni articolazione.
- API per i sistemi gestionali: catalogo dei modelli pubblicati, campi
  richiesti, validazione dei dati, generazione del PDF. Contratti OpenAPI con
  Swagger e ReDoc.
- Permessi per contesto, assegnati con i ruoli del token Keycloak e tradotti da
  un profilo di accesso configurabile per ogni integrazione.
- Registro delle generazioni e registro delle attività, esportabile in CSV.
- Documentazione nell'applicazione, con guida illustrata e sezioni interne
  dell'ente attivabili con `GEMODO_DOCUMENTAZIONE_ENTE`.
- Installazione con Docker Compose e script di configurazione di Keycloak.

### Limiti noti

- Il PDF generato non è ancora strutturato per le tecnologie assistive (PDF/UA)
  e le tabelle non sono offerte anche come CSV: è il lavoro della spec 022, in
  sviluppo.
- Il discovery non prevede autenticazione.

[0.1.0]: https://github.com/consiglionazionaledellericerche/gemodo/releases/tag/v0.1.0
