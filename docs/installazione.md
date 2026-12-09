# Installare e configurare GEMODO

Tutti i passaggi per mettere GEMODO in funzione in un'amministrazione: dal
codice sorgente alle variabili d'ambiente, dalla configurazione di Keycloak al
primo modello, fino all'esercizio in test e in produzione.

Per lavorare sul codice (sviluppo locale e test) vedi invece il
[README](https://github.com/DanieleRamacci/cnr-builder-modelli-gemodo#sviluppo).

## In breve

```text
1. Requisiti               Docker, un Keycloak, un reverse proxy HTTPS
2. Codice e immagini       git clone; i Dockerfile costruiscono backend e frontend
3. Keycloak                due client, cinque ruoli, il claim "contexts"
4. Variabili d'ambiente    deploy/gemodo.env.example -> deploy/.env
5. Avvio                   docker compose up; le migrazioni partono da sole
6. Primo accesso           l'amministratore crea il contesto e il profilo di accesso
7. Sistema collegato       il gestionale espone il discovery e chiama le API
```

## Che cosa si installa

GEMODO è fatto di tre servizi, avviati insieme da `deploy/docker-compose.yml`:

| Servizio | Immagine | Cosa fa |
|---|---|---|
| `frontend` | `frontend/Dockerfile`, target `production` | Serve l'interfaccia (nginx) e inoltra al backend `/api`, `/docs`, `/redoc`, `/openapi` |
| `backend` | `backend/Dockerfile` | API (FastAPI). All'avvio aspetta il database e applica le migrazioni |
| `postgres` | `postgres:16-alpine` | Database. Si può sostituire con un PostgreSQL esterno |

Restano **fuori** da GEMODO, e li fornisce l'ente:

- il **server di identità Keycloak**: GEMODO non gestisce password né utenti;
- un **reverse proxy con HTTPS** davanti al servizio `frontend`;
- i **sistemi gestionali** da collegare, ciascuno con il proprio endpoint di
  discovery ([contratto dati](contratto-dati.md)).

## 1. Requisiti

- Un server Linux con **Docker** e **Docker Compose** (v2).
- **Keycloak** (provato con la versione 25), nuovo o già in uso nell'ente,
  raggiungibile sia dai browser degli utenti sia dal server di GEMODO allo
  **stesso indirizzo**.
- Un **nome di dominio** per GEMODO, per esempio `gemodo.ente.example.org`, con
  certificato HTTPS sul reverse proxy.
- Per usare lo script di configurazione di Keycloak: Python 3.9 o successivo
  (solo libreria standard).

## 2. Scaricare il codice e costruire le immagini

```bash
git clone https://github.com/DanieleRamacci/cnr-builder-modelli-gemodo.git gemodo
cd gemodo
```

Le immagini si costruiscono dal compose al primo avvio (passo 5). Per
costruirle a parte, per esempio su un registro interno:

```bash
docker build -f backend/Dockerfile -t gemodo-backend .
docker build --target production -t gemodo-frontend frontend
```

Il contesto del backend è la **radice del repository**: l'immagine include
anche `specs/` e `infra/`, da cui il backend legge i contratti OpenAPI che
pubblica in `/docs`.

Che cosa fanno le immagini all'avvio:

- **backend**: aspetta che il database risponda (`GEMODO_DB_HOST`,
  `GEMODO_DB_PORT`), applica le migrazioni (`alembic upgrade head`), avvia le
  API sulla porta 8000;
- **frontend**: scrive `runtime-config.json` con l'indirizzo di Keycloak e il
  client di login letti dalle variabili d'ambiente, poi avvia nginx sulla
  porta 80. La stessa immagine vale quindi per test e produzione.

## 3. Preparare Keycloak

GEMODO legge dal token due informazioni:

1. i **ruoli applicativi**, assegnati sul client `gemodo-backend`
   (`resource_access.gemodo-backend.roles`). Servono soprattutto
   all'amministratore;
2. i **ruoli per contesto**, nel claim `contexts`. Danno i permessi su modelli e
   documenti di **un solo contesto** (per esempio un ufficio o un gestionale).

Esempio di token di un gestore dei modelli del contesto `bandi`:

```json
{
  "iss": "https://sso.ente.example.org/realms/ente",
  "azp": "gemodo-frontend",
  "preferred_username": "anna.bianchi",
  "resource_access": { "gemodo-backend": { "roles": [] } },
  "contexts": { "bandi": { "roles": ["ROLE_MANAGER#bandi"] } }
}
```

I ruoli nel contesto hanno la forma `<RUOLO>#<contesto>`. Quali permessi
GEMODO concede ciascun ruolo lo decide poi l'amministratore nel **profilo di
accesso** (passo 6): Keycloak dice *chi è* l'utente, GEMODO decide *che cosa
può fare*. Un ruolo diretto da solo non basta per lavorare sui modelli: serve
il ruolo **dentro un contesto**.

> Se nel vostro ente il claim `contexts` lo produce già un sistema di
> autorizzazione collegato al realm, saltate la parte sul claim.

### 3.1 Con lo script (consigliato)

Lo script crea client, ruoli e claim tramite l'API di amministrazione di
Keycloak. Si può rilanciare: ciò che esiste già non viene toccato.

```bash
KC_ADMIN_PASSWORD='<password amministratore Keycloak>' \
python3 deploy/keycloak/configura_keycloak.py \
  --keycloak https://sso.ente.example.org \
  --realm ente \
  --gemodo https://gemodo.ente.example.org \
  --amministratore mario.rossi \
  --gestore anna.bianchi --contesto bandi
```

| Opzione | Significato |
|---|---|
| `--keycloak` | Indirizzo di Keycloak (con `/auth` se la vostra versione lo usa) |
| `--realm` | Realm esistente in cui si trovano gli utenti |
| `--gemodo` | Indirizzo pubblico di GEMODO: diventa redirect URI e web origin del client di login |
| `--amministratore` | Utente esistente a cui dare `GEMODO_ADMIN` (facoltativo) |
| `--gestore`, `--contesto` | Utente esistente a cui dare `ROLE_MANAGER#<contesto>` (facoltativo; ripetibile per altri utenti) |
| `--senza-contexts` | Il realm produce già il claim `contexts` |
| `--client-ruoli`, `--client-login` | Nomi diversi dai predefiniti `gemodo-backend` e `gemodo-frontend` |

### 3.2 A mano, dalla console di Keycloak

Gli stessi passaggi dello script, nel realm scelto.

**Client dei ruoli applicativi.** *Clients → Create client*:

- Client ID `gemodo-backend` (deve coincidere con `KEYCLOAK_AUDIENCE`);
- *Client authentication* attiva; *Standard flow* e *Direct access grants*
  disattivati: il client non serve al login, porta solo i ruoli;
- scheda *Roles*: creare `GEMODO_ADMIN`, `GEMODO_MODELLI_GESTORE`,
  `GEMODO_CONSULTAZIONE`, `DOCUMENTI_VIEWER`, `DOCUMENTI_GENERATORE`.

**Client di login.** *Clients → Create client*:

- Client ID `gemodo-frontend` (coincide con `KEYCLOAK_FRONTEND_CLIENT_ID`);
- *Client authentication* disattivata (client pubblico); *Standard flow*
  attivo; *Direct access grants* disattivato;
- *Valid redirect URIs* `https://gemodo.ente.example.org/*`, *Web origins*
  `https://gemodo.ente.example.org`;
- *Advanced → Proof Key for Code Exchange*: `S256`.

**Claim `contexts`** (se il realm non lo produce già):

- *Realm settings → User profile → Create attribute*: nome `gemodo_contexts`,
  visibile e modificabile solo dagli amministratori;
- *Clients → gemodo-frontend → Client scopes → gemodo-frontend-dedicated →
  Add mapper → By configuration → User Attribute*: user attribute
  `gemodo_contexts`, token claim name `contexts`, claim JSON type `JSON`,
  *Add to access token* attivo.

### 3.3 Assegnare i ruoli agli utenti

- **Amministratore GEMODO**: *Users → utente → Role mapping → Assign role →
  Filter by clients*, ruolo `gemodo-backend` / `GEMODO_ADMIN`.
- **Ruoli di contesto**: *Users → utente → Attributes*, attributo
  `gemodo_contexts` con un JSON come

  ```json
  {"bandi": {"roles": ["ROLE_MANAGER#bandi"]}}
  ```

  Più contesti nello stesso JSON: `{"bandi": {...}, "contratti": {...}}`.

I permessi corrispondenti si attivano solo dopo che l'amministratore ha creato
il contesto in GEMODO e ha compilato il suo profilo di accesso (passo 6).

## 4. Variabili d'ambiente

```bash
cp deploy/gemodo.env.example deploy/.env
```

e compilare `deploy/.env`. Il file non va nel repository (è in `.gitignore`).

### Obbligatorie

| Variabile | Esempio | Note |
|---|---|---|
| `POSTGRES_PASSWORD` | una password robusta | Lettere e cifre; altri caratteri vanno codificati per l'URL del database |
| `KEYCLOAK_ISSUER_URL` | `https://sso.ente.example.org/realms/ente` | Deve coincidere **esattamente** con il campo `iss` dei token. Le chiavi di firma si leggono da `<issuer>/protocol/openid-connect/certs` |

Il compose si ferma con un messaggio se mancano. Attenzione: fuori dal compose
i valori predefiniti nel codice puntano all'ambiente di prova di chi sviluppa
GEMODO, quindi vanno sempre impostati.

### Identità

| Variabile | Predefinito | Note |
|---|---|---|
| `KEYCLOAK_AUDIENCE` | `gemodo-backend` | Client da cui si leggono i ruoli applicativi |
| `KEYCLOAK_FRONTEND_CLIENT_ID` | `gemodo-frontend` | Client di login dell'interfaccia |
| `GEMODO_DOCUMENTAZIONE_ENTE` | vuoto | Codice di un ente (per esempio `cnr`) le cui pagine interne compaiono nel menu Documentazione. Vuoto: solo la documentazione generica |
| `GEMODO_ALLOWED_INTERACTIVE_CLIENTS` | `gemodo-frontend` | Client di login ammessi, separati da virgola. Gli altri client (per esempio quello di un gestionale) si ammettono dal profilo di accesso |
| `KEYCLOAK_JWKS_URL` | vuoto | Solo se le chiavi non stanno nel percorso standard |

### Sistemi collegati

| Variabile | Predefinito | Note |
|---|---|---|
| `GEMODO_INTEGRAZIONI_ALLOWLIST` | vuoto | Origini dei discovery collegabili, `schema://host[:porta]`, separate da virgola. Vuota: nessun collegamento possibile. Sono accettati solo indirizzi HTTPS che risolvono su IP pubblici |
| `GEMODO_INTEGRAZIONI_ALLOWLIST_PRIVATO` | vuoto | Eccezioni per reti private o HTTP (ambienti di test). Ogni origine va ripetuta anche in `GEMODO_INTEGRAZIONI_ALLOWLIST` |
| `GEMODO_CORS_ALLOWED_ORIGINS` | vuoto | Siti che chiamano le API di GEMODO direttamente dal browser |

### Database ed esposizione

| Variabile | Predefinito | Note |
|---|---|---|
| `POSTGRES_DB`, `POSTGRES_USER` | `gemodo` | |
| `GEMODO_DB_HOST`, `GEMODO_DB_PORT` | `postgres`, `5432` | Per un PostgreSQL esterno; togliere allora il servizio `postgres` dal compose |
| `GEMODO_PORTA` | `8080` | Porta locale dell'interfaccia, a cui punta il reverse proxy |
| `GEMODO_ALLOW_DATABASE_RESET` | `false` | Solo test: abilita il comando che azzera il database |

### Fissate nel compose, da non cambiare

| Variabile | Valore | Perché |
|---|---|---|
| `GEMODO_USE_MOCK_PRINCIPAL` | `false` | Se vera, salta il login: solo per lo sviluppo |
| `GEMODO_ENFORCE_CONTESTO_CONSUMATORE` | `true` | Ogni permesso vale solo nel suo contesto |

## 5. Avviare

```bash
docker compose -f deploy/docker-compose.yml --env-file deploy/.env up -d --build
docker compose -f deploy/docker-compose.yml --env-file deploy/.env ps
```

Verifiche, sul server:

```bash
curl -s http://localhost:8080/runtime-config.json
# -> l'indirizzo di Keycloak e il client di login impostati

curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8080/api/v1/builder/profilo
# -> 401: il backend risponde e chiede il token
```

Poi configurare il reverse proxy: `https://gemodo.ente.example.org` →
`http://<server>:8080`, inoltrando `Host` e `X-Forwarded-Proto`.

## 6. Primo accesso e configurazione

Tutto da interfaccia, con l'utente che ha `GEMODO_ADMIN`.

1. Aprire `https://gemodo.ente.example.org` e accedere con Keycloak.
2. **Integrazione servizi → Nuovo contesto**: codice, nome e **contesto nel
   token**. Il contesto deve essere la chiave usata nel claim `contexts`
   (nell'esempio `bandi`).
3. **URL discovery** del gestionale, **Salva configurazione**, **Verifica ora**.
   L'esito deve essere **Connesso**. L'origine dell'URL deve stare in
   `GEMODO_INTEGRAZIONI_ALLOWLIST`.
4. **Profilo di accesso**: *Aggiungi ruolo*, scrivere il ruolo senza
   `#contesto` (per esempio `ROLE_MANAGER`) e spuntare i permessi:

   | Permesso | Consente |
   |---|---|
   | `GEMODO_MODELLI_GESTORE` | Creare, comporre, pubblicare i modelli |
   | `DOCUMENTI_GENERATORE` | Generare documenti dai modelli pubblicati |
   | `DOCUMENTI_VIEWER` | Consultare il catalogo dei modelli pubblicati |
   | `GEMODO_CONSULTAZIONE` | Consultare i modelli in sola lettura |

   In *Client ammessi* aggiungere il client Keycloak del gestionale, se chiama
   GEMODO con il token dei suoi utenti. Le modifiche valgono dalla richiesta
   successiva, senza riavvio.
5. Il gestore entra con le proprie credenziali, vede il contesto e crea il
   primo modello: [guida illustrata](utenti/guida.md).

Dettagli sulle schermate di amministrazione:
[amministrazione](utenti/amministrazione.md).

## 7. Collegare il gestionale

Il gestionale deve:

- esporre l'**endpoint di discovery** con i tipi di documento e i campi
  ([contratto dati](contratto-dati.md));
- chiamare le API di GEMODO con un token del realm per catalogo, validazione e
  generazione ([flusso in sei chiamate](sviluppatori/flusso-generazione.md),
  [integrazione](integrazione-sistema-esterno.md)).

## 8. Test e produzione

Stessa immagine e stesso compose; cambiano i valori.

| Aspetto | Test | Produzione |
|---|---|---|
| Realm Keycloak | Realm o client di prova | Realm dell'ente; client dedicati |
| Indirizzo | `https://gemodo-test.ente.example.org` | `https://gemodo.ente.example.org` |
| `GEMODO_INTEGRAZIONI_ALLOWLIST_PRIVATO` | Ammesso per discovery di prova | **Vuota** |
| `GEMODO_ALLOW_DATABASE_RESET` | `true` se serve ripartire da zero | **`false`** |
| Database | Può essere usa e getta | Backup pianificati (sotto) |
| Dati | Solo dimostrativi | Reali |

In test, per ripartire da un database vuoto (con
`GEMODO_ALLOW_DATABASE_RESET=true`):

```bash
docker compose -f deploy/docker-compose.yml --env-file deploy/.env \
  exec backend gemodo-reset-database RESET-GEMODO
```

## 9. Aggiornare

```bash
git pull
docker compose -f deploy/docker-compose.yml --env-file deploy/.env up -d --build
```

Il backend applica le nuove migrazioni all'avvio. **Fare prima un backup**:
alcune migrazioni non si possono annullare e il ritorno a una versione
precedente richiede il ripristino del backup.

## 10. Backup e ripristino

```bash
# backup
docker compose -f deploy/docker-compose.yml --env-file deploy/.env \
  exec -T postgres pg_dump -U gemodo -d gemodo -Fc > gemodo-$(date +%F).dump

# ripristino (a servizi fermi, tranne postgres)
docker compose -f deploy/docker-compose.yml --env-file deploy/.env \
  exec -T postgres pg_restore -U gemodo -d gemodo --clean < gemodo-AAAA-MM-GG.dump
```

GEMODO non conserva i PDF generati: restano al sistema che li ha chiesti. Nel
database ci sono modelli, versioni, integrazioni, profili di accesso e registri.

## 11. Problemi frequenti

| Sintomo | Causa probabile | Cosa fare |
|---|---|---|
| Keycloak risponde «Invalid redirect uri» | Indirizzo di GEMODO diverso da quello del client di login | Correggere *Valid redirect URIs* e *Web origins* di `gemodo-frontend` |
| Ogni chiamata dà 401 | `KEYCLOAK_ISSUER_URL` diverso dal campo `iss` del token, oppure backend che non raggiunge Keycloak | Confrontare `iss` (anche `/auth`, `http`/`https`); verificare la rete dal container `backend` |
| 403 «Client non autorizzato» | Il token viene da un client non ammesso | Aggiungere il client a `GEMODO_ALLOWED_INTERACTIVE_CLIENTS` (login) o ai *Client ammessi* del profilo di accesso (gestionali) |
| Dopo il login l'utente non vede nulla | Nessun permesso: contesto non creato, profilo di accesso vuoto, o claim `contexts` assente | Controllare il token; creare il contesto e il ruolo nel profilo di accesso |
| L'amministratore entra ma non vede le impostazioni | Manca `GEMODO_ADMIN` sul client `gemodo-backend` | Assegnarlo in Keycloak (passo 3.3) |
| «Destinazione non approvata» alla verifica del discovery | Origine non in allowlist, HTTP o IP privato | Aggiungerla a `GEMODO_INTEGRAZIONI_ALLOWLIST` (e, solo in test, a `..._PRIVATO`), poi `docker compose ... up -d` per ricreare il backend |
| Il backend resta in attesa all'avvio | Non raggiunge il database | Verificare `GEMODO_DB_HOST` e `GEMODO_DB_PORT` |
