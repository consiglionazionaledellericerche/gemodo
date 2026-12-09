# Guida illustrata passo passo

Come creare un modello, convertire un bando PDF o Word e costruire un bando
multiplo, con le schermate dell'applicazione. Le schermate sono prese
dall'ambiente di prova, con dati dimostrativi (le voci che iniziano con
"DEMO"). La stessa guida, in breve, si apre nel builder con il pulsante
**? Guida**.

Nelle schermate i pulsanti e le aree di cui si parla sono **cerchiati in
rosso e numerati**; sotto ogni figura, *Nella figura* spiega cosa indica ogni
numero.

Stato descritto: 9 dicembre 2026.

## Le parole che servono

| Parola | Che cosa è |
|---|---|
| **Modello** | Il testo di un tipo di documento, con i segnaposto al posto dei dati che cambiano. |
| **Sezione** | Una parte del modello, di solito un articolo ("Art. 2 – Requisiti"). |
| **Segnaposto** | Un dato che arriva dal gestionale, per esempio `codice_bando`. Nel PDF diventa il valore vero. |
| **Bando singolo** | Un bando con un solo insieme di dati. |
| **Bando multiplo** | Un bando **genitore** che contiene più **bandi figli** (sottobandi), ognuno con i propri dati: codice, posti, sede. |
| **Sezione bando figlio** | Un riquadro dentro il testo che si **ripete in automatico** una volta per ogni bando figlio. |
| **Versione** | Ogni modello passa da bozza a pubblicato. Il gestionale usa solo la versione pubblicata. |

## 1. Accedere e preparare il collegamento (amministratori)

Si entra con le credenziali dell'ente (al CNR, quelle istituzionali). La pagina iniziale mostra solo le azioni
permesse dal proprio ruolo.

![Pagina iniziale per un amministratore](../img/guida/01-home.png)

*Nella figura:* **1** la scheda *Integrazione servizi* · **2** la scheda *Nuovo contesto* · **3** il collegamento *Documentazione*, sempre in alto a destra.

Una sola volta per ogni sistema gestionale, l'amministratore:

1. apre **Nuovo contesto** e indica il nome, la sigla e il **nome del contesto
   nel token** (per GEBAN `geban`);

   ![Creazione del contesto](../img/guida/02-nuovo-contesto.png)

   *Nella figura:* **1** il nome leggibile · **2** il codice dell'integrazione · **3** il contesto (lo stesso del token) · **4** il pulsante che crea il collegamento.

2. inserisce l'**URL discovery** fornito dal gestionale, preme **Salva
   configurazione** e poi **Verifica ora**. L'esito deve essere **Connesso** e
   **Conforme**; nell'esempio l'indirizzo è quello dell'ambiente di prova;

   ![Integrazione verificata](../img/guida/03-integrazione-verificata.png)

   *Nella figura:* **1** l'URL del discovery · **2** *Salva configurazione* · **3** *Verifica ora* · **4** lo stato *Connesso* · **5** la scheda *Profilo di accesso*.

3. nella scheda **Profilo di accesso** assegna ai ruoli i permessi GEMODO
   (gestione modelli, consultazione, generazione).

La guida completa per gli amministratori è in
[Amministrare integrazioni e contesti](amministrazione.md).

## 2. Creare un modello

1. Da **Contesti** si apre il proprio contesto: compare l'elenco **Modelli**,
   con i contatori, la ricerca e i filtri. Si preme **Crea modello**.

   ![Elenco dei modelli vuoto](../img/guida/04-elenco-modelli.png)

   *Nella figura:* **1** il pulsante *Crea modello*.

2. Si sceglie il **tipo documento** e si scende nell'albero un livello alla
   volta fino alla categoria (per esempio *Tempo determinato*, poi
   *Collaboratore Tecnico E.R.*). A destra compaiono i **campi del contratto**,
   cioè i segnaposto che si potranno usare.
3. Si scelgono gli **attributi** (lingua, livello) e, se la categoria lo
   prevede, il **tipo di bando**: *singolo* o *multiplo* (vedi il punto 6). La
   scelta non si cambia dopo: sono due modelli distinti.
4. **Genera modello** crea il modello in bozza.

   ![Categorizzazione del nuovo modello](../img/guida/05-categorizzazione.png)

   *Nella figura:* **1** il tipo di documento (ultimo livello) · **2** la lingua · **3** la scelta tra bando singolo e multiplo · **4** *Genera modello* · **5** l'elenco dei campi del contratto che si potranno usare.

5. Si apre l'editor. A sinistra le **sezioni**, al centro la pagina come
   apparirà nel PDF, a destra i **segnaposto**, la pagina e le proprietà. In
   alto lo stato (*v1 · BOZZA*) e le azioni.

   ![Editor di un modello appena creato](../img/guida/06-editor-vuoto.png)

   *Nella figura:* **1** *Aggiungi sezione* · **2** *Inserisci una nuova sezione di testo* · **3** il pannello dei segnaposto · **4** *Anteprima* · **5** *Invia in revisione*.

## 3. Convertire un bando PDF o Word in un modello GEMODO

È il modo più rapido: si parte dal testo di un bando già esistente.

**Passo 1. Copia e incolla tutto il testo.** Nel PDF o in Word si seleziona
tutto il bando e lo si copia. Nell'editor si preme **Inserisci una nuova
sezione di testo** e si incolla. Grassetti, elenchi numerati e paragrafi
vengono mantenuti.

Dal PDF il testo arriva spesso spezzato a fine riga: si selezionano le righe e
si preme ¶ (**Unisci righe**) nella barra, che le ricompone in capoversi.

![Il bando incollato in una sola sezione](../img/guida/07-testo-incollato.png)

*Nella figura:* **1** la sezione con tutto il testo incollato · **2** il pulsante ¶ *Unisci righe*, per ricomporre i paragrafi spezzati.

**Passo 2. Evidenzia un articolo e spostalo in una sezione.** Si seleziona col
mouse un articolo intero, dal titolo all'ultima riga. Sotto la selezione
compare **Sposta testo evidenziato in una nuova sezione** (c'è anche con il
tasto destro).

![Articolo evidenziato con il comando per spostarlo](../img/guida/08-evidenzia-sposta.png)

*Nella figura:* **1** il comando *Sposta testo evidenziato in una nuova sezione*, che compare sopra il testo evidenziato.

Il testo evidenziato diventa una sezione nuova, nello stesso punto, con il
nome della sua prima riga. Il testo che segue va in un'altra sezione: l'ordine
del documento non cambia. Si ripete articolo per articolo. **Annulla** (↶ in
alto a sinistra) torna indietro di un passo.

![Il bando diviso in sezioni](../img/guida/09-sezioni-divise.png)

*Nella figura:* **1** la nuova sezione con l'articolo spostato · **2** la sezione successiva, creata allo stesso modo.

**Passo 3. Sostituisci i dati con i segnaposto.** Dove nel testo c'è un dato
che cambia da bando a bando (codice, posti, date), lo si cancella e al suo
posto si inserisce il segnaposto:

- scrivendo `/` si apre il menu dei segnaposto: si cerca scrivendo, si sceglie
  con le frecce e Invio, si chiude con Esc;
- oppure si fa clic sul segnaposto nel pannello di destra, che lo inserisce
  dove si trova il cursore.

Un segnaposto già inserito porta il segno **✓ già usata**. Nel riquadro **Pronto
per la pubblicazione**, a sinistra, compare cosa manca, per esempio un
segnaposto che non corrisponde a un campo. **Salva documento** registra le
modifiche.

![Segnaposto inseriti nel testo](../img/guida/11-segnaposto-inseriti.png)

*Nella figura:* **1** il paragrafo con i segnaposto inseriti · **2** il segno *✓ già usata* sul campo · **3** il riquadro *Pronto per la pubblicazione* · **4** il salvataggio.

**Passo 4. Controlla l'anteprima.** **Anteprima** mostra il PDF come verrà
generato, con il nome del campo tra «» al posto di ogni dato.

![Anteprima della bozza](../img/guida/12-anteprima.png)

*Nella figura:* **1** *Scarica*, per salvare il PDF d'anteprima.

## 4. Pubblicare il modello

Il pulsante in alto a destra cambia con lo stato della versione: **Invia in
revisione**, poi **Approva**, poi **Pubblica**. Ogni passaggio chiede
conferma. In revisione le sezioni non sono più modificabili.

![Conferma dell'invio in revisione](../img/guida/13-ciclo-di-vita.png)

*Nella figura:* **1** *Conferma*: da qui le sezioni non sono più modificabili.

Pubblicato il modello, il gestionale può generare i documenti. Pubblicando una
nuova versione, quella precedente viene archiviata: c'è sempre una sola
versione in uso.

![Il modello pubblicato nell'elenco](../img/guida/14-modello-pubblicato.png)

*Nella figura:* **1** lo stato *PUBBLICATO*.

**Versione inglese.** Dall'editor del modello italiano, **Crea versione
inglese** crea l'edizione inglese collegata (stesso testo e stessi campi, da
tradurre). Va pubblicata anche quella. Se esiste già, al suo posto c'è
**Edizione inglese già creata → Vai**.

## 5. Le sezioni di un bando multiplo: genitore e figlio

Un **bando multiplo** è un bando **genitore** che raccoglie più **bandi figli**
(sottobandi). Il testo comune (premesse, requisiti, modalità di domanda) è uno
solo; alcune parti invece cambiano per ogni figlio: codice del sottobando,
numero di posti, sede.

```text
 Sezione (testo del bando genitore, compare una volta)
 ┌──────────────────────────────────────────────────────────────┐
 │ Art. 1 – Posti messi a concorso                              │
 │ È indetto un concorso ... articolato nei seguenti sottobandi: │
 │ ┌ Bando figlio · Si ripete per ogni bando figlio ──────────┐  │
 │ │ Sottobando codice «Codice sottobando»: n. «Posti» posti   │  │
 │ │ presso la sede di «Sede».                                 │  │
 │ └───────────────────────────────────────────────────────────┘  │
 │ Ogni candidato può presentare domanda per un solo sottobando. │
 └──────────────────────────────────────────────────────────────┘

 Nel PDF, con tre bandi figli:
   Sottobando codice 367.501-A: n. 2 posti presso la sede di Roma.
   Sottobando codice 367.501-B: n. 5 posti presso la sede di Napoli.
   Sottobando codice 367.501-C: n. 3 posti presso la sede di Bari.
```

| | Testo del bando genitore | Sezione bando figlio |
|---|---|---|
| Quante volte compare nel PDF | Una | Una per ogni bando figlio, nell'ordine dei dati |
| Segnaposto ammessi | *Segnaposto bando genitore* (dati del bando principale) | Solo *Segnaposto bando figlio* (dati del singolo sottobando) |
| Come si riconosce | Testo normale della sezione | Riquadro tratteggiato con il titolo *Bando figlio · Si ripete per ogni bando figlio* |
| Quante ce ne possono essere | Tutte le sezioni che servono | Più riquadri, anche nella stessa sezione |

Nel pannello di destra i segnaposto sono divisi in due gruppi, **Segnaposto
bando genitore** e **Segnaposto bando figlio**. Quando il cursore è dentro il
riquadro figlio, il pannello lo dice (*Sei nel bando figlio: qui vanno solo
queste etichette*) e il gruppo del genitore si chiude.

Un'alternativa al riquadro è la **tabella con la riga ripetuta**: con il
pulsante tabella (⊞) della barra, in un modello multiplo si sceglie *Tabella
fissa* oppure una tabella in cui una riga si ripete per ogni bando figlio. È
utile per un prospetto dei posti, con una riga di totale.

## 6. Creare un bando multiplo partendo da un PDF o un Word

**Passo 1. Crea il modello multiplo.** Come al punto 2, ma in **Tipo di
bando** si sceglie **Bando multiplo**. A destra, tra i campi, compare il campo
ripetibile (qui *Tematiche*) con i suoi sotto-campi.

![Scelta del bando multiplo](../img/guida/15-crea-multiplo.png)

*Nella figura:* **1** la scelta *Bando multiplo* · **2** i sotto-campi di *Tematiche*, che diventeranno i segnaposto del bando figlio.

**Passo 2. Incolla tutto il bando.** Come per il bando singolo, si incolla il
testo intero in una sezione; poi lo si divide in articoli come al punto 3.
L'editor mostra il distintivo **Bando multiplo** e, a destra, i due gruppi di
segnaposto. Finché non c'è una sezione bando figlio, il riquadro *Pronto per la
pubblicazione* lo segnala.

![Il bando multiplo incollato](../img/guida/16-editor-multiplo.png)

*Nella figura:* **1** l'etichetta *Bando multiplo* · **2** i segnaposto del bando genitore · **3** i segnaposto del bando figlio · **4** il riquadro che segnala cosa manca ancora.

**Passo 3. Evidenzia la parte dei sottobandi e inseriscila in una sezione
figlio.** Si seleziona col mouse il paragrafo che descrive un sottobando. Sotto
la selezione compare **+ Inserisci in sezione figlio**.

![Paragrafo del sottobando evidenziato](../img/guida/17-evidenzia-figlio.png)

*Nella figura:* **1** il comando *+ Inserisci in sezione figlio*.

Il testo entra nel riquadro **Bando figlio · Si ripete per ogni bando figlio**,
nello stesso punto del documento. Il riquadro verrà **ripetuto
automaticamente** per ogni sottobando presente nei dati: basta scriverlo una
volta. I comandi in alto nel riquadro lo spostano (↑ ↓), aggiungono testo
comune prima o dopo (**+ testo prima**, **+ testo dopo**) o lo tolgono
(**Rimuovi**).

![La sezione bando figlio appena creata](../img/guida/18-sezione-figlio.png)

*Nella figura:* **1** la sezione bando figlio, che si ripete per ogni bando figlio · **2** i segnaposto del bando figlio da usare al suo interno.

**Passo 4. Sostituisci i valori con le etichette del figlio.** Dentro il
riquadro si cancellano i valori del sottobando copiato (codice, posti, sede) e
al loro posto si inseriscono i **Segnaposto bando figlio**, con `/` o dal
pannello. Nel menu `/` il gruppo *Bando figlio* elenca solo le etichette
ammesse.

![Menu dei segnaposto dentro il bando figlio](../img/guida/19-segnaposto-figlio.png)

*Nella figura:* **1** il menu dei segnaposto aperto con «/» dentro il bando figlio.

Se nel riquadro finisce un segnaposto del genitore, è segnato in rosso e il
documento non si salva finché non lo si sostituisce con uno del figlio.

![La sezione bando figlio con le etichette](../img/guida/20-figlio-compilato.png)

*Nella figura:* **1** la sezione bando figlio con le etichette dei campi · **2** il segno *✓ già usata* sul campo del figlio.

**Passo 5. Controlla l'anteprima.** L'anteprima mostra **due bandi figli
d'esempio**, (1) e (2), nel punto scelto. Nel PDF generato il testo comune
compare una volta e il riquadro si ripete per ogni sottobando.

![Anteprima del bando multiplo con due figli d'esempio](../img/guida/22-anteprima-multiplo.png)

*Nella figura:* **1** la nota che spiega i due bandi figli d'esempio, (1) e (2).

Si pubblica come un modello singolo (punto 4). Il gestionale lo trova come
modello **multiplo** e invia l'elenco dei sottobandi.

## 7. Una sezione figlio vuota, nel punto del cursore

Se la parte dei sottobandi va riscritta da zero, invece di evidenziarla:

- si mette il cursore nel punto voluto: sul bordo sinistro della sezione
  compare un **+**. Premendolo si aggiunge una sezione bando figlio vuota in
  quel punto;

  ![Il pulsante + sul bordo della sezione](../img/guida/21-piu-figlio.png)

  *Nella figura:* **1** il pulsante + sul bordo della sezione.

- oppure si preme il **tasto destro** nel testo e si sceglie **Aggiungi
  sezione figlio vuota**. Per il menu normale del browser si tiene premuto
  Maiusc.

  ![Menu del tasto destro](../img/guida/23-tasto-destro.png)

  *Nella figura:* **1** il menu del tasto destro, con l'inserimento della sezione figlio.

Se il cursore è a metà di un paragrafo, il testo si divide in quel punto; in un
elenco, il riquadro si mette tra due voci e la numerazione prosegue.

## 8. Riepilogo dei comandi dell'editor

| Comando | Dove | Che cosa fa |
|---|---|---|
| **Inserisci una nuova sezione di testo** | Al centro, in fondo alla pagina | Aggiunge una sezione vuota |
| **Aggiungi sezione** | Pannello di sinistra | Come sopra |
| ↑ ↓ e cestino | Accanto a ogni sezione, a sinistra | Sposta o elimina la sezione |
| `/` | Nel testo | Menu dei segnaposto |
| Clic su un segnaposto | Pannello di destra | Lo inserisce nel punto del cursore |
| **Sposta testo evidenziato in una nuova sezione** | Sotto il testo evidenziato o tasto destro | Ne fa una sezione, nello stesso punto |
| **+ Inserisci in sezione figlio** | Sotto il testo evidenziato o tasto destro (solo bando multiplo) | Lo mette in un riquadro bando figlio |
| **+** sul bordo / **Aggiungi sezione figlio vuota** | Bordo della sezione / tasto destro (solo bando multiplo) | Riquadro bando figlio vuoto nel punto del cursore |
| **Ricomincia elenco da 1** (o **da a**) | Tasto destro sulla prima voce di un elenco | Fa ripartire la numerazione; **Continua la numerazione** la riprende |
| B, *I*, U, link, stile del blocco, allineamenti | Barra in alto | Formattazione |
| ⊞ | Barra in alto | Tabella (nel multiplo: fissa o con riga ripetuta) |
| **Tab** | Barra in alto, in un elenco | Porta la voce al secondo livello |
| ¶ | Barra in alto, su righe selezionate | **Unisci righe**: ricompone in capoversi le righe spezzate di un testo copiato da PDF |
| ↓ | Barra in alto | Interruzione di pagina: il testo dopo va sulla pagina seguente |
| **Salva documento** | Barra in alto e pannello di sinistra | Registra le modifiche |
| **Anteprima** | Barra in alto | PDF con valori d'esempio |
| **Crea versione inglese** | In alto a destra | Edizione inglese collegata |
| **Altre azioni** | In alto a destra | Modello derivato, variante, bando multiplo, storico |

Guida dettagliata dei singoli comandi: [Creare e pubblicare un
modello](modelli.md).

## 9. Problemi frequenti

**Il comando "Inserisci in sezione figlio" non compare.** Il modello è un
bando singolo: le sezioni figlio esistono solo nei modelli multipli. Il tipo
di bando si sceglie alla creazione.

**Nel riquadro figlio un segnaposto è rosso.** È un segnaposto del bando
genitore. Selezionalo e sostituiscilo con uno del gruppo *Segnaposto bando
figlio*.

**Il menu `/` non si apre.** Il `/` apre il menu solo all'inizio di una riga o
dopo uno spazio. Si può sempre fare clic sul segnaposto nel pannello di
destra.

**"Pronto per la pubblicazione" segnala che manca la sezione bando figlio.**
Un bando multiplo deve avere almeno una sezione bando figlio o una tabella con
la riga ripetuta: altrimenti i dati dei sottobandi non comparirebbero.

**Non trovo la categoria o il campo che mi serve.** Arrivano dal vivo dal
gestionale: se lì non ci sono, non ci sono in GEMODO. Va avvisato un
amministratore.
