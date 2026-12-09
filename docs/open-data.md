# Open data e accesso via software

Per la presentazione generale vedi [Cos'è GEMODO](cos-e-gemodo.md).

Stato descritto: 9 dicembre 2026.

Questa pagina distingue due cose:

- l'**accesso via software**: le informazioni che GEMODO espone tramite API,
  in formati aperti e documentati, a sistemi autenticati;
- i **dati aperti**: dati pubblicati con licenza aperta e metadati, ai sensi
  delle Linee guida AgID sui dati aperti. GEMODO oggi non produce dati aperti.

## Accesso via software

Tutte le rotte richiedono un token OpenID Connect e i permessi del contesto.

| Informazione | Formato | Rotta o contratto |
|---|---|---|
| Documento generato | PDF, con riferimento documentale nei metadati | `POST /api/v1/documenti/genera` |
| Modelli pubblicati (catalogo) | JSON | `GET /api/v1/catalogo/modelli` |
| Campi richiesti da una versione del modello | JSON: elenco dei campi (tipo, obbligatorietà, vincoli) e JSON Schema per la validazione dei dati (proprietà `schema`) | `GET /api/v1/catalogo/modelli/{modelloVersioneId}/campi-richiesti` |
| Struttura e testo del modello | JSON nel formato `GEMODO_DOCUMENT_V1` ([formato documentale](formato-documentale.md)) | contratto `builder-modelli` |
| Struttura dei documenti del sistema collegato | JSON (discovery, [contratto dati](contratto-dati.md)) | contratto `builder-discovery` |
| Registro attività | JSON e CSV, solo amministratori | contratto `registro-attivita-admin` |
| Descrizione delle API | OpenAPI 3, con Swagger UI e ReDoc | `/docs` |

Rotte, permessi e codici di errore: [Riferimento API](riferimento-api.md).

## Formati del documento generato

| Formato | Stato |
|---|---|
| PDF | Disponibile. Non conforme a PDF/UA (vedi sotto) |
| PDF/UA, PDF/A | Non disponibili |
| HTML | Non disponibile |
| ODT | Non disponibile. La voce *Esporta .docx* dell'editor è disattivata; l'Allegato B delle Linee guida AgID sui dati aperti indica ODF (ODT) come formato aperto per i documenti |
| CSV delle tabelle | Non disponibile |
| JSON dei dati del documento | Non restituito: i dati sono presenti solo nella richiesta di generazione |

Il modello è conservato come struttura a blocchi e non come file di
impaginazione: un nuovo formato di uscita richiede un nuovo componente di
resa degli stessi blocchi, senza modifiche ai modelli esistenti.

## Dati aperti

Le Linee guida AgID sui dati aperti (determinazione AgID n. 183/2023,
Requisito 2) richiedono i dati in formato aperto almeno al livello 3 del
modello a cinque stelle; un PDF vale il livello 1. Il percorso verso il
livello 3 e i livelli 4 e 5 (CSV, JSON, JSON-LD, Linked Open Data), con i
riferimenti normativi, è in
[Linee guida AgID, trasparenza e accessibilità](linee-guida-agid.md#accessibilita-e-formati-aperti-spec-022-in-sviluppo)
(spec 022, in sviluppo, fase di analisi).
