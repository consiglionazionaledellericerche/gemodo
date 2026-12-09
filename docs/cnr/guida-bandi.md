# Guida CNR: i modelli dei bandi di concorso per GEBAN

> Documentazione interna del CNR. Compare nel menu solo nelle installazioni
> del CNR (`GEMODO_DOCUMENTAZIONE_ENTE=cnr`).

Questa guida è per chi, al CNR, prepara i testi dei **bandi di concorso** che
GEBAN genera con GEMODO. Segue il lavoro dall'accesso alla pubblicazione e dice,
a ogni passo, cosa serve perché GEBAN trovi il modello giusto. I comandi
dell'editor sono spiegati, con le schermate, nella
[Guida illustrata passo passo](../utenti/guida.md).

## Come funziona, in breve

1. GEBAN descrive a GEMODO i suoi bandi: le **tipologie** (per esempio *Tempo
   Determinato*), i **profili** di ciascuna (per esempio *Ricercatore*), i
   livelli e le lingue possibili, e i **campi** che manda per ogni bando.
2. In GEMODO si scrive il testo del bando **una volta per ogni combinazione**
   di tipologia e profilo che serve, inserendo i segnaposto dei campi.
3. Il modello passa in revisione, viene approvato e pubblicato.
4. Quando un bando è pronto, GEBAN cerca il modello pubblicato per la sua
   tipologia, il suo profilo, il livello e la lingua, gli invia i dati e riceve
   il PDF. Se il bando si corregge, GEBAN lo rigenera.

Se per un bando non c'è un modello pubblicato che corrisponde, GEBAN non può
generarlo: per questo i passi 2 e 3 vanno fatti prima che servano i bandi.

## 1. Avere l'accesso

Si entra in GEMODO con le **credenziali istituzionali del CNR**.

Per scrivere e pubblicare i modelli serve il ruolo **`ROLE_MANAGER`** nel
contesto **`geban`**, assegnato in **ACE**, il sistema di autorizzazione del
CNR. Gli altri ruoli di GEBAN (`ROLE_GESTORE`, `ROLE_COORDINATOR`, `ROLE_USER`)
permettono a GEBAN di generare i bandi per conto dell'utente, ma non di
modificare i modelli. Il ruolo lo assegna chi amministra il contesto `geban` in
ACE.

Per controllare cosa si può fare: in alto a destra, sul proprio nome, la pagina
**Profilo** mostra i permessi per ogni contesto. Per il contesto `geban` deve
comparire *Gestore modelli*. Dopo un'assegnazione in ACE, i permessi valgono
dal successivo accesso.

## 2. Aprire il contesto GEBAN

Da **Contesti** si apre **GEBAN**. Compare l'elenco dei modelli già creati, con
la ricerca e i filtri per stato, lingua, tipologia, profilo e livello. Prima di
crearne uno nuovo conviene filtrare per tipologia e profilo: se il modello
esiste già, si lavora su una sua nuova versione invece di crearne un altro.

## 3. Scegliere a quali bandi vale il modello

Con **Crea modello** si sceglie:

| Scelta | Valori | Cosa decide |
|---|---|---|
| Tipo documento | `BANDO_CONCORSO` | Sempre questo, per GEBAN |
| Tipologia | per esempio *Tempo Determinato*, *Concorsi Pubblici*, *Mobilità* | Le dieci tipologie di GEBAN, elencate in [GEBAN: dati tecnici](geban.md#lalbero) |
| Profilo | per esempio *Ricercatore*, *Tecnologo*, *Collaboratore Tecnico E.R.* | Uno dei sette profili della tipologia |
| Lingua | italiano | Il modello italiano si crea da qui; l'inglese si crea dopo, dal modello italiano (passo 6) |
| Livello | per esempio `III`, oppure *Nessun valore specifico* | Senza livello il modello vale **per tutti i livelli** del profilo. Un modello con un livello preciso vale solo per quello e, per quel livello, prevale su quello generico |
| Tipo di bando | *singolo* o *multiplo* | Un bando multiplo ha più articolazioni (tematiche, sedi). Si sceglie ora e non si cambia: sono due modelli distinti (passo 7) |

A destra compaiono i **campi** che GEBAN invierà per quella combinazione: sono i
segnaposto che si potranno usare nel testo. Un bando tipico ha `codice_bando`,
`piano_triennale_assunzione`, `responsabile_procedimento`,
`delegato_responsabile_procedimento`, `profilo`, `livello`, `tipo_selezione`,
`numero_posti`, `sede_lavoro`, `comune_sede_lavoro`, `titolo`, `descrizione` e
`medaglione`; i bandi *Tempo Determinato PNRR* hanno anche `progetto`.

**Genera modello** crea il modello in bozza e apre l'editor.

## 4. Scrivere il testo

Si scrive il bando come lo si scriverebbe in un documento, sezione per sezione:
premesse, articoli, allegati. Nei punti in cui il testo cambia da un bando
all'altro si inserisce il **segnaposto** del campo, dal pannello di destra o
digitando `/`: per esempio il numero dei posti o la sede di lavoro. Se si parte
da un bando già scritto, lo si può importare da PDF o Word
([guida, punto 3](../utenti/guida.md#3-convertire-un-bando-pdf-o-word-in-un-modello-gemodo)).

Con **Anteprima** si vede il PDF con dati di esempio. Conviene controllare che
ogni campo obbligatorio sia usato dove serve: un dato che GEBAN invia ma che non
compare nel testo non finisce nel bando.

## 5. Revisione e pubblicazione

Il pulsante in alto a destra segue lo stato della versione: **Invia in
revisione**, poi **Approva**, poi **Pubblica**
([guida, punto 4](../utenti/guida.md#4-pubblicare-il-modello)). In revisione il
testo non si modifica più.

Da quando il modello è pubblicato, GEBAN lo usa per tutti i bandi che
corrispondono. Pubblicando una nuova versione, quella precedente viene
archiviata: i bandi generati da quel momento usano la nuova. I bandi già
generati non cambiano.

## 6. L'edizione inglese

GEBAN genera il bando in italiano e in inglese insieme. Per ogni modello
italiano serve quindi anche l'**edizione inglese**:

1. dall'editor del modello italiano, **Crea versione inglese**;
2. si traduce il testo: i segnaposto sono gli stessi;
3. si porta anche l'edizione inglese fino a **Pubblica**.

L'edizione inglese deve essere quella creata dal modello italiano, dello stesso
tipo (singolo o multiplo). Un modello inglese creato a parte non viene usato
come traduzione.

## 7. I bandi con più articolazioni

Un bando con più tematiche o più sedi si scrive con un modello **multiplo**. Il
testo comune sta nelle sezioni del bando; la parte che si ripete per ogni
articolazione sta in una **sezione bando figlio**, oppure in una riga di
tabella che si ripete. GEBAN invia l'elenco delle articolazioni e GEMODO ripete
quella parte per ciascuna. I passaggi sono nella guida, ai punti
[5](../utenti/guida.md#5-le-sezioni-di-un-bando-multiplo-genitore-e-figlio) e
[6](../utenti/guida.md#6-creare-un-bando-multiplo-partendo-da-un-pdf-o-un-word).

Per un bando multiplo GEBAN cerca solo tra i modelli multipli: un modello
singolo, anche se ha la stessa tipologia e lo stesso profilo, non viene usato.

## 8. Problemi frequenti

**GEBAN dice che non c'è un modello per il bando.** Si controlla, nell'elenco
dei modelli del contesto GEBAN, che esista un modello:

- **pubblicato**, non in bozza o in revisione;
- con la **tipologia** e il **profilo** del bando;
- con il **livello** del bando, oppure senza livello;
- dello stesso tipo, **singolo o multiplo**;
- con l'**edizione inglese** anch'essa pubblicata.

**La tipologia, il profilo o il campo che serve non c'è.** Arrivano dal vivo da
GEBAN: se mancano lì, mancano anche in GEMODO. Va segnalato al team di GEBAN.

**Non compare Crea modello, o non si può pubblicare.** Manca il ruolo
`ROLE_MANAGER` nel contesto `geban` (passo 1).

**Il bando generato ha un dato sbagliato.** Il dato viene da GEBAN: si corregge
lì e si rigenera. Se invece è sbagliato il testo intorno al dato, si corregge il
modello con una nuova versione.

Per i dettagli tecnici dell'integrazione (discovery, ruoli, chiamate) vedi
[GEBAN: dati tecnici](geban.md).
