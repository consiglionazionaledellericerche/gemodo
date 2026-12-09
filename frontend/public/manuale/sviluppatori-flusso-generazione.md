# Integrare GEMODO in un flusso di generazione

Per chi collega un sistema gestionale a GEMODO. Il quadro generale è in
[Cos'è GEMODO](../cos-e-gemodo.md).

Questa parte è per chi collega un sistema gestionale a GEMODO. Riassume il
flusso e rimanda alle pagine di riferimento, che restano la fonte autorevole:
[Integrare un sistema esterno](../integrazione-sistema-esterno.md),
[Contratto dati](../contratto-dati.md), [Riferimento API](../riferimento-api.md).

## Il flusso in sei chiamate

```text
 Una volta, alla messa in esercizio
   1. Il sistema espone il discovery          GET  <url del sistema>
   2. L'amministratore GEMODO lo registra     (interfaccia: Impostazioni)

 A ogni documento
   3. Cerca il modello pubblicato             GET  /api/v1/catalogo/modelli
   4. Legge i dati richiesti                  GET  /api/v1/catalogo/modelli/{id}/campi-richiesti
   5. Valida (facoltativo)                    POST /api/v1/documenti/valida
   6. Genera                                  POST /api/v1/documenti/genera  -> PDF
```

## 1. Descrivere i propri documenti: il discovery

Il sistema espone un solo indirizzo `GET` che restituisce, in JSON:

- i **tipi documento** (per esempio `BANDO_CONCORSO`);
- per ciascuno, un **albero di categorie** a profondità libera, per esempio
  tipologia e poi profilo;
- su ogni **foglia**, le **dimensioni** (per esempio lingua e livello) e i
  **campi**, cioè i dati che il documento richiede;
- i **campi ripetibili**, per i documenti con più elementi dello stesso tipo
  (i sottobandi di un bando multiplo).

Forma, regole ed esempi completi: [Contratto dati](../contratto-dati.md). GEMODO
rilegge il discovery a ogni operazione: un campo nuovo vale per le versioni
create dopo.

## 2. Registrazione e permessi

L'amministratore GEMODO crea il **contesto** e l'**integrazione**, inserisce
l'indirizzo del discovery e lo **verifica**. Nel **profilo di accesso** decide
quali ruoli del contesto diventano permessi GEMODO e quali client tecnici
possono chiamare le API. Per l'intero flusso il client del sistema deve avere,
nel contesto, sia `DOCUMENTI_VIEWER` (catalogo) sia `DOCUMENTI_GENERATORE`
(validazione e generazione).

Ogni chiamata porta un token emesso dal server di identità dell'ente (Keycloak):

```http
Authorization: Bearer <access_token>
```

## 3. Trovare il modello

```http
GET /api/v1/catalogo/modelli?tipo_documento=BANDO_CONCORSO&profilo=COLLABORATORE_TECNICO_ER&lingua=IT&livello_professionale=V
```

La risposta elenca i modelli pubblicati; l'identificativo da usare nelle
chiamate successive è `modello_versione_id`. Per i documenti con elementi
ripetuti si aggiunge `multiplo=true`: modelli singoli e multipli sono distinti
e una ricerca restituisce solo gli uni o gli altri. Le edizioni in altra lingua
sono annidate in `edizioni_derivate`. Una ricerca senza risultati risponde
`200` con `modelli: []`.

## 4. Sapere quali dati servono

```http
GET /api/v1/catalogo/modelli/{modelloVersioneId}/campi-richiesti
```

Restituisce i campi della versione e uno **JSON Schema** per validare i dati
prima dell'invio.

## 5 e 6. Validare e generare

Lo stesso corpo vale per `valida` e `genera`:

```json
{
  "sistema_richiedente": "GESTIONALE_BANDI",
  "external_context_id": "367.501",
  "modello_versione_id": 12,
  "data_riferimento": "2026-12-09",
  "dati": {
    "codice_bando": "367.501",
    "numero_posti": 10,
    "articolazioni": [
      {
        "codice": "TEMA_A",
        "descrizione": "Chimica",
        "campi": { "codice_bando": "367.501-A", "numero_posti": 2, "sede_lavoro": "Roma" }
      },
      {
        "codice": "TEMA_B",
        "descrizione": "Oceanografia",
        "campi": { "codice_bando": "367.501-B", "numero_posti": 8, "sede_lavoro": "Napoli" }
      }
    ]
  }
}
```

- `articolazioni` compare solo nei modelli multipli: ogni elemento è un bando
  figlio, e la sezione bando figlio del modello si ripete per ciascuno,
  nell'ordine ricevuto.
- Con dati validi `genera` risponde con il **PDF** (`application/pdf`) e
  l'header `X-Riferimento-Documentale`.
- Con dati non validi risponde con un **JSON** con gli errori, sempre con HTTP
  `200`: i due casi si distinguono dal `Content-Type`.

Esempio con `curl`:

```bash
curl -s -X POST "$GEMODO/api/v1/documenti/genera" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d @bando-367501.json \
  -D intestazioni.txt -o bando-367501.pdf
```

## Regole utili per l'integrazione

- **Chiave stabile**: `sistema_richiedente` + `external_context_id`
  identificano la pratica. Si può rigenerare quante volte serve; ogni chiamata
  produce un PDF e un riferimento nuovi.
- **Conservazione**: GEMODO non tiene il PDF. Lo conserva, lo protocolla e lo
  pubblica il sistema chiamante.
- **Italiano e inglese**: il modello inglese è un'**edizione collegata** di
  quello italiano; il sistema lo trova attraverso il modello italiano, in
  `edizioni_derivate`, e lo genera con gli stessi dati.
- **Errori da gestire**: `MODELLO_VERSIONE_NON_PUBBLICATO`,
  `REGISTRO_GENERAZIONI_NON_DISPONIBILE` (ripetere la chiamata),
  `ACCESSO_NON_AUTENTICATO`. Catalogo completo in
  [Riferimento API](../riferimento-api.md#codici-di-errore).
- **Provare senza scrivere codice**: ogni contratto ha una pagina Swagger con
  accesso tramite Keycloak; l'elenco è in [Riferimento API](../riferimento-api.md).

## Lista di controllo per una nuova integrazione

1. Il discovery risponde all'indirizzo concordato e rispetta il contratto.
2. L'indirizzo è tra le destinazioni autorizzate del deploy GEMODO.
3. L'amministratore ha creato il contesto e verificato l'integrazione
   (stato **Connesso**).
4. Il profilo di accesso concede `DOCUMENTI_VIEWER` e `DOCUMENTI_GENERATORE`
   al client del sistema.
5. I gestori hanno pubblicato almeno un modello per le categorie usate.
6. Il sistema gestisce sia la risposta PDF sia la risposta JSON con gli errori.
