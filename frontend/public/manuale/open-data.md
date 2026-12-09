# Open data e accesso via software

Per la presentazione generale vedi [Cos'è GEMODO](cos-e-gemodo.md).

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

Il percorso verso le 5 stelle dei dati aperti (CSV per le tabelle, JSON-LD,
Linked Open Data) è descritto in
[Linee guida AgID, trasparenza e accessibilità](linee-guida-agid.md#accessibilita-e-formati-aperti-spec-022-in-sviluppo):
è una spec in sviluppo.

Le rotte e i contratti delle API sono nel [Riferimento API](riferimento-api.md).
