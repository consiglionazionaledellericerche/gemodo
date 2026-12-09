// SPDX-FileCopyrightText: 2026 Consiglio Nazionale delle Ricerche
// SPDX-License-Identifier: AGPL-3.0-or-later

import { test, expect, type Locator, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { accedi, creaUtenteUsaEGetta, type UtenteUsaEGetta } from '../e2e/support/keycloak';
import { concediAlManager } from '../e2e/support/accessi';

/**
 * Le immagini di docs/utenti/guida.md, prese dall'interfaccia vera come le vede un
 * gestore. I testi incollati sono di esempio: un bando di fantasia.
 */
const contesto = 'geban';
const DISCOVERY = process.env['GUIDA_DISCOVERY_URL'] ?? 'http://127.0.0.1:9100/discovery';
const CARTELLA = resolve(__dirname, '../../docs/img/guida');
let utente: UtenteUsaEGetta;

test.beforeAll(async () => {
  mkdirSync(CARTELLA, { recursive: true });
  utente = await creaUtenteUsaEGetta({ prefisso: 'guida', contesto });
});

test.afterAll(async () => {
  await utente?.rimuovi();
});

/** Un elemento da indicare nella schermata, con il numero della legenda. */
type Evidenza = [Locator, number];

/**
 * Disegna sopra la pagina un riquadro rosso con il numero per ogni elemento
 * indicato: la legenda sotto l'immagine (docs/utenti/guida.md) usa gli stessi
 * numeri. Sono disegnati sugli elementi veri, quindi restano giusti quando le
 * schermate si rifanno. Dentro una finestra modale vanno nella finestra: il
 * top layer starebbe sopra qualunque z-index.
 */
async function segna(evidenze: Evidenza[]): Promise<void> {
  for (const [dove, numero] of evidenze) {
    await dove.first().evaluate((el, n) => {
      const r = el.getBoundingClientRect();
      // Una finestra modale sta nel top layer: il riquadro va dentro di lei.
      // Senza transform, `fixed` resta relativo alla finestra del browser.
      const contenitore = el.closest('dialog[open]') ?? document.body;
      const m = 4;
      const box = document.createElement('div');
      box.className = 'guida-evidenza';
      box.style.cssText = `position:fixed;z-index:2147483647;pointer-events:none;box-sizing:border-box;
        left:${r.left - m}px;top:${r.top - m}px;width:${r.width + 2 * m}px;height:${r.height + 2 * m}px;
        border:3px solid #d1344c;border-radius:6px;box-shadow:0 0 0 3px rgba(255,255,255,.85)`;
      const badge = document.createElement('div');
      badge.textContent = String(n);
      // Il numero sta fuori dall'angolo; se uscirebbe dall'immagine, entra.
      const sx = r.left - m - 15 < 0 ? 2 : -15;
      const sy = r.top - m - 15 < 0 ? 2 : -15;
      badge.style.cssText = `position:absolute;left:${sx}px;top:${sy}px;width:26px;height:26px;border-radius:50%;
        background:#d1344c;color:#fff;font:700 15px/26px 'Titillium Web',sans-serif;text-align:center;
        box-shadow:0 0 0 2px #fff`;
      box.appendChild(badge);
      contenitore.appendChild(box);
    }, numero);
  }
}

async function togli(page: Page): Promise<void> {
  await page.evaluate(() =>
    document.querySelectorAll('.guida-evidenza').forEach((e) => e.remove()),
  );
}

async function scatta(page: Page, nome: string, evidenze: Evidenza[] = []): Promise<void> {
  await page.waitForTimeout(300);
  await segna(evidenze);
  await page.screenshot({ path: resolve(CARTELLA, `${nome}.png`) });
  await togli(page);
}

/** Incolla HTML come farebbe Ctrl+V da Word o da un PDF. */
async function incolla(editor: Locator, html: string): Promise<void> {
  await editor.click();
  await editor.evaluate((el, contenuto) => {
    const dati = new DataTransfer();
    dati.setData('text/html', contenuto);
    dati.setData('text/plain', contenuto.replace(/<[^>]+>/g, ''));
    el.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: dati, bubbles: true, cancelable: true }),
    );
  }, html);
}

/** Coordinate del primo (o dell'ultimo) carattere di un blocco. */
async function punto(blocco: Locator, fine: boolean): Promise<{ x: number; y: number }> {
  return blocco.evaluate((el, allaFine) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let testo: Text | null = null;
    while (w.nextNode()) {
      const t = w.currentNode as Text;
      if (!t.data.trim()) continue;
      testo = t;
      if (!allaFine) break;
    }
    const r = document.createRange();
    const i = allaFine ? testo!.length - 1 : 0;
    r.setStart(testo!, i);
    r.setEnd(testo!, i + 1);
    const b = r.getBoundingClientRect();
    return { x: allaFine ? b.right - 1 : b.left + 1, y: b.top + b.height / 2 };
  }, fine);
}

/** Evidenzia col mouse dal primo carattere di `da` all'ultimo di `a`. */
async function evidenzia(page: Page, da: Locator, a: Locator): Promise<void> {
  await da.scrollIntoViewIfNeeded();
  // Il conteggio delle pagine compare dopo un attimo e sposta il testo.
  await page.waitForTimeout(1200);
  const inizio = await punto(da, false);
  const fine = await punto(a, true);
  await page.mouse.move(inizio.x, inizio.y);
  await page.mouse.down();
  await page.mouse.move(fine.x, fine.y, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(400);
}

/** Mette il cursore alla fine di un blocco, come con un clic. */
async function allaFine(page: Page, blocco: Locator): Promise<void> {
  await blocco.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(800);
  const p = await punto(blocco, true);
  await page.mouse.click(p.x + 2, p.y);
  await page.keyboard.press('End');
}

/** Apre il menu "/". Dopo uno spazio a fine riga il browser a volte fonde i due tasti: si riprova. */
async function apriSlash(page: Page, scatto?: string, evidenze: Evidenza[] = []): Promise<void> {
  const menu = page.locator('[data-slash-menu]');
  for (let tentativo = 0; tentativo < 4; tentativo++) {
    await page.waitForTimeout(300);
    await page.keyboard.press('Slash');
    try {
      await expect(menu).toBeVisible({ timeout: 2000 });
      // Subito: un aggiornamento della pagina poco dopo puo' chiudere il menu.
      if (scatto) {
        await segna(evidenze);
        await page.screenshot({ path: resolve(CARTELLA, `${scatto}.png`) });
        await togli(page);
      }
      return;
    } catch {
      await page.keyboard.press('Backspace');
    }
  }
  throw new Error('Il menu "/" non si apre');
}

/**
 * Anteprima: il PDF in un iframe non si vede in Chromium headless. Si scarica
 * il PDF, si disegna la prima pagina con `sips` (macOS) e la si mette al
 * posto dell'iframe, nella stessa finestra.
 */
async function anteprima(page: Page, nome: string, evidenze: Evidenza[] = []): Promise<void> {
  await page.locator('[data-preview-open]').click();
  const scarica = page.locator('[data-preview-dialog] a[download]');
  await expect(scarica).toBeVisible({ timeout: 60_000 });
  const base64 = await scarica.evaluate(async (a: HTMLAnchorElement) => {
    const blob = await (await fetch(a.href)).blob();
    const buf = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (const b of buf) s += String.fromCharCode(b);
    return btoa(s);
  });
  const pdf = resolve(tmpdir(), `${nome}.pdf`);
  const png = resolve(tmpdir(), `${nome}-pagina.png`);
  writeFileSync(pdf, Buffer.from(base64, 'base64'));
  execFileSync('sips', ['-s', 'format', 'png', '-Z', '1400', pdf, '--out', png], {
    stdio: 'ignore',
  });
  const immagine = readFileSync(png).toString('base64');
  await page.locator('[data-preview-frame]').evaluate((frame, dati) => {
    const img = document.createElement('img');
    img.src = `data:image/png;base64,${dati}`;
    img.style.cssText =
      'display:block;max-width:820px;width:100%;margin:16px auto;box-shadow:0 2px 12px rgba(0,0,0,.25);background:#fff';
    const box = document.createElement('div');
    box.style.cssText = 'overflow:auto;background:#525659;flex:1;min-height:0;height:100%';
    box.appendChild(img);
    frame.replaceWith(box);
  }, immagine);
  await page.waitForTimeout(500);
  await scatta(page, nome, evidenze);
  await page.locator('[data-preview-dialog]').getByRole('button', { name: 'Chiudi' }).click();
}

const BANDO_SINGOLO = `
<p><strong>BANDO DI CONCORSO PUBBLICO PER TITOLI ED ESAMI</strong></p>
<p>Il Direttore, visto il regolamento del personale e la delibera di programmazione dei fabbisogni, dispone quanto segue.</p>
<p><strong>Art. 1 – Posti messi a concorso</strong></p>
<p>È indetto un concorso pubblico per titoli ed esami per l'assunzione a tempo determinato di personale con profilo di Collaboratore Tecnico E.R.</p>
<p><strong>Art. 2 – Requisiti di ammissione</strong></p>
<p>Per l'ammissione al concorso è richiesto il possesso dei seguenti requisiti:</p>
<ol><li>diploma di scuola secondaria di secondo grado;</li><li>cittadinanza italiana o di uno Stato membro dell'Unione europea;</li><li>godimento dei diritti civili e politici.</li></ol>
<p><strong>Art. 3 – Domanda di partecipazione</strong></p>
<p>La domanda deve essere presentata esclusivamente per via telematica entro trenta giorni dalla pubblicazione del presente bando.</p>
`;

const BANDO_MULTIPLO = `
<p><strong>BANDO DI CONCORSO PUBBLICO – PIÙ PROFILI</strong></p>
<p><strong>Art. 1 – Posti messi a concorso</strong></p>
<p>È indetto un concorso pubblico per titoli ed esami per complessivi posti di Collaboratore Tecnico E.R., articolato nei seguenti sottobandi:</p>
<p>Sottobando codice 367.501-A: n. 2 posti presso la sede di Roma.</p>
<p>Ogni candidato può presentare domanda per un solo sottobando.</p>
<p><strong>Art. 2 – Requisiti di ammissione</strong></p>
<p>Per l'ammissione è richiesto il diploma di scuola secondaria di secondo grado.</p>
`;

test('guida: screenshot del builder', async ({ page }) => {
  await accedi(page, utente);
  await expect(page.locator('a.home-action').first()).toBeVisible();
  await scatta(page, '01-home', [
    [page.locator('a.home-action', { hasText: 'Integrazione servizi' }), 1],
    [page.locator('a.home-action', { hasText: 'Nuovo contesto' }), 2],
    [page.locator('[data-link-documentazione]'), 3],
  ]);

  // Amministratore: contesto e integrazione verificata.
  await page.locator('a.home-action', { hasText: 'Integrazione servizi' }).click();
  await page.getByRole('link', { name: 'Nuovo contesto' }).first().click();
  await page.locator('#codice').fill('GEBAN_DEMO');
  await page.locator('#nome').fill('Bandi di concorso');
  await page.locator('#codiceContesto').fill(contesto);
  await scatta(page, '02-nuovo-contesto', [
    [page.locator('#nome'), 1],
    [page.locator('#codice'), 2],
    [page.locator('#codiceContesto'), 3],
    [page.locator('button[type=submit]'), 4],
  ]);
  await page.locator('button[type=submit]').click();
  await page.locator('#url').fill(DISCOVERY);
  await page.getByRole('button', { name: 'Salva configurazione' }).click();
  await page.getByRole('button', { name: 'Verifica ora', exact: true }).click();
  await expect(page.getByText('Connesso', { exact: true })).toBeVisible();
  await scatta(page, '03-integrazione-verificata', [
    [page.locator('#url'), 1],
    [page.getByRole('button', { name: 'Salva configurazione' }), 2],
    [page.getByRole('button', { name: 'Verifica ora', exact: true }), 3],
    [page.getByText('Connesso', { exact: true }), 4],
    [page.getByRole('link', { name: 'Profilo di accesso' }), 5],
  ]);
  const sourceId = new URL(page.url()).pathname.split('/').at(-2)!;
  await concediAlManager(page);

  // Gestore: elenco modelli e categorizzazione.
  await page.goto(`/contesti/${contesto}/modelli`);
  await expect(page.locator(`a[href^="/builder/${sourceId}"]`)).toBeVisible();
  await scatta(page, '04-elenco-modelli', [[page.locator(`a[href^="/builder/${sourceId}"]`), 1]]);
  await page.locator(`a[href^="/builder/${sourceId}"]`).click();
  await page.locator('#tipo').selectOption('BANDO_CONCORSO');
  await page.locator('#livello-0').selectOption({ label: 'DEMO - Tempo determinato' });
  await page.locator('#livello-1').selectOption({ label: 'DEMO - Collaboratore Tecnico E.R.' });
  await page.locator('label[for="tipo-bando-singolo"]').click();
  await page.locator('#dimensione-lingua').selectOption('IT');
  await page.locator('#dimensione-livello_professionale').selectOption('V');
  await page.locator('#livello-1').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.evaluate(() => window.scrollBy(0, -80));
  await scatta(page, '05-categorizzazione', [
    [page.locator('#livello-1'), 1],
    [page.locator('#dimensione-lingua'), 2],
    [page.locator('[data-tipo-bando]'), 3],
    [page.getByRole('button', { name: 'Genera modello' }), 4],
    [page.getByText('Campi del contratto', { exact: false }).first(), 5],
  ]);
  await page.getByRole('button', { name: 'Genera modello' }).click();
  await expect(page.getByRole('status')).toContainText('BOZZA');
  await page.locator('[data-apri-modello]').click();
  await expect(page.locator('[data-titolo-modello]')).toBeVisible();
  await scatta(page, '06-editor-vuoto', [
    [page.locator('[data-add-section]'), 1],
    [page.locator('[data-add-section-inline]'), 2],
    [page.locator('details:has([data-titolo-segnaposto])'), 3],
    [page.locator('[data-preview-open]'), 4],
    [page.locator('[data-version-action]'), 5],
  ]);

  // Copia e incolla del bando in una sezione.
  await page.locator('[data-add-section-inline]').click();
  const editor = page.locator('[data-section-text]').first();
  await incolla(editor, BANDO_SINGOLO);
  await scatta(page, '07-testo-incollato', [
    [editor, 1],
    [page.getByRole('button', { name: 'Unisci righe in capoversi' }), 2],
  ]);

  // Evidenziare un articolo e spostarlo in una nuova sezione.
  const pm = editor;
  await evidenzia(
    page,
    pm.locator('p', { hasText: 'Art. 2' }),
    pm.locator('li', { hasText: 'godimento' }),
  );
  await expect(page.locator('[data-selezione-sposta]')).toBeVisible();
  await scatta(page, '08-evidenzia-sposta', [[page.locator('[data-selezione-sposta]'), 1]]);
  await page.locator('[data-selezione-sposta]').click();
  await expect(page.locator('[data-section-text]')).toHaveCount(3);
  await scatta(page, '09-sezioni-divise', [
    [page.locator('[data-section-text]').nth(1), 1],
    [page.locator('[data-section-text]').nth(2), 2],
  ]);
  // Segnaposto: con "/" nel testo e dal pannello di destra.
  const art1 = editor.locator('p', { hasText: 'È indetto' });
  await allaFine(page, art1);
  await page.keyboard.type(' Codice del bando: ');
  await apriSlash(page);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Backspace');
  await page.locator('.campo[data-placeholder="codice_bando"]').first().click();
  await page.keyboard.type(', posti disponibili: ');
  await page.locator('.campo[data-placeholder="numero_posti"]').first().click();
  await page.keyboard.type('.');
  await page.locator('[data-salva-documento]').click();
  await expect(page.locator('[data-save-state]')).toHaveText(/Tutte le modifiche salvate/, {
    timeout: 60_000,
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await scatta(page, '11-segnaposto-inseriti', [
    [art1, 1],
    [page.locator('[data-placeholder="codice_bando"] [data-usata]'), 2],
    [page.locator('[data-readiness]'), 3],
    [page.locator('[data-salva-documento]'), 4],
  ]);
  await anteprima(page, '12-anteprima', [[page.locator('[data-preview-dialog] a[download]'), 1]]);

  // Ciclo di vita: il pulsante in alto a destra fa avanzare la versione.
  const nomeSingolo = (await page.locator('[data-titolo-modello]').textContent())!.trim();
  for (const azione of ['Invia in revisione', 'Approva', 'Pubblica']) {
    await expect(page.locator('[data-version-action]')).toHaveText(azione);
    await page.locator('[data-version-action]').click();
    await expect(page.locator('[data-confirm-transition]')).toBeVisible();
    if (azione === 'Invia in revisione') {
      await scatta(page, '13-ciclo-di-vita', [
        [page.locator('[data-confirm-transition-submit]'), 1],
      ]);
    }
    await page.locator('[data-confirm-transition-submit]').click();
    await expect(page.locator('[data-confirm-transition]')).toBeHidden();
  }
  await page
    .getByRole('link', { name: /Modelli/ })
    .first()
    .click();
  await expect(page.getByRole('row').filter({ hasText: nomeSingolo })).toContainText('PUBBLICATO');
  await scatta(page, '14-modello-pubblicato', [
    [page.getByRole('row').filter({ hasText: nomeSingolo }).getByText('PUBBLICATO'), 1],
  ]);

  // Bando multiplo: stessa foglia, tipo "Bando multiplo".
  await page.locator(`a[href^="/builder/${sourceId}"]`).click();
  await page.locator('#tipo').selectOption('BANDO_CONCORSO');
  await page.locator('#livello-0').selectOption({ label: 'DEMO - Tempo determinato' });
  await page.locator('#livello-1').selectOption({ label: 'DEMO - Collaboratore Tecnico E.R.' });
  await page.locator('label[for="tipo-bando-multiplo"]').click();
  await page.locator('#dimensione-lingua').selectOption('IT');
  await page.locator('#dimensione-livello_professionale').selectOption('V');
  await page.locator('[data-tipo-bando]').scrollIntoViewIfNeeded();
  await scatta(page, '15-crea-multiplo', [
    [page.locator('label[for="tipo-bando-multiplo"]'), 1],
    [page.locator('.riepilogo .sotto-campi'), 2],
  ]);
  await page.getByRole('button', { name: 'Genera modello' }).click();
  await expect(page.getByRole('status')).toContainText('BOZZA');
  await page.locator('[data-apri-modello]').click();
  await expect(page.locator('[data-badge-multiplo]')).toBeVisible();

  await page.locator('[data-add-section-inline]').click();
  const multi = page.locator('[data-section-text]').first();
  await incolla(multi, BANDO_MULTIPLO);
  await scatta(page, '16-editor-multiplo', [
    [page.locator('[data-badge-multiplo]'), 1],
    [page.locator('[data-titolo-segnaposto]'), 2],
    [page.locator('[data-titolo-segnaposto-figlio]'), 3],
    [page.locator('[data-readiness]'), 4],
  ]);

  // Evidenziare la parte dei sottobandi e inserirla in una sezione figlio.
  const riga = multi.locator('p', { hasText: 'Sottobando codice' });
  await evidenzia(page, riga, riga);
  await expect(page.locator('[data-selezione-figlio]')).toBeVisible();
  await scatta(page, '17-evidenzia-figlio', [[page.locator('[data-selezione-figlio]'), 1]]);
  await page.locator('[data-selezione-figlio]').first().click();
  await expect(multi.locator('[data-sottosezione]')).toHaveCount(1);
  await scatta(page, '18-sezione-figlio', [
    [multi.locator('[data-sottosezione]'), 1],
    [page.locator('[data-gruppo-multiplo]'), 2],
  ]);

  // Etichette del figlio al posto dei valori del PDF di partenza.
  const nelFiglio = multi.locator('[data-sottosezione] p', { hasText: 'Sottobando codice' });
  // Subito dopo la creazione del riquadro il primo tasto puo' andare perso:
  // si esce e si rientra, come farebbe chi rilegge il testo.
  await allaFine(page, multi.locator('p', { hasText: 'Ogni candidato' }));
  await allaFine(page, nelFiglio);
  // Si tolgono i valori del primo sottobando, resta "Sottobando codice ".
  for (let i = 0; i < ' 367.501-A: n. 2 posti presso la sede di Roma.'.length; i++) {
    await page.keyboard.press('Backspace');
  }
  await expect(nelFiglio).toHaveText('Sottobando codice');
  await multi
    .locator('[data-sottosezione]')
    .evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.keyboard.type(' ');
  await apriSlash(page, '19-segnaposto-figlio', [[page.locator('[data-slash-menu]'), 1]]);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Backspace');
  const gruppo = page.locator('[data-gruppo-multiplo]');
  await gruppo.locator('[data-placeholder="articolazioni.campi.codice_bando"]').click();
  await page.keyboard.type(': n. ');
  await gruppo.locator('[data-placeholder="articolazioni.campi.numero_posti"]').click();
  await page.keyboard.type(' posti presso la sede di ');
  await gruppo.locator('[data-placeholder="articolazioni.campi.sede_lavoro"]').click();
  await page.keyboard.type('.');
  await scatta(page, '20-figlio-compilato', [
    [multi.locator('[data-sottosezione]'), 1],
    [gruppo.locator('[data-placeholder="articolazioni.campi.codice_bando"] [data-usata]'), 2],
  ]);

  // Il "+" sul bordo: una sezione figlio vuota nel punto del cursore.
  await allaFine(page, multi.locator('p', { hasText: "Per l'ammissione" }));
  await expect(page.locator('[data-piu-figlio]')).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await scatta(page, '21-piu-figlio', [[page.locator('[data-piu-figlio]'), 1]]);

  // Tasto destro nel testo: le stesse azioni, nel punto del cursore.
  const fine = await punto(multi.locator('p', { hasText: "Per l'ammissione" }), true);
  await page.mouse.click(fine.x - 40, fine.y, { button: 'right' });
  await expect(page.locator('[data-menu-tasto]')).toBeVisible();
  await scatta(page, '23-tasto-destro', [[page.locator('[data-menu-tasto]'), 1]]);
  await page.keyboard.press('Escape');

  await page.locator('[data-salva-documento]').click();
  await expect(page.locator('[data-save-state]')).toHaveText(/Tutte le modifiche salvate/, {
    timeout: 60_000,
  });
  await anteprima(page, '22-anteprima-multiplo', [[page.locator('[data-preview-note]'), 1]]);
});
