#!/usr/bin/env node
// SPDX-FileCopyrightText: 2026 Consiglio Nazionale delle Ricerche
// SPDX-License-Identifier: AGPL-3.0-or-later

// Copia in public/manuale/ le pagine di docs/ mostrate dalla voce "Documentazione"
// e ne scrive l'indice. La fonte resta docs/ (anche per mkdocs): il frontend si
// costruisce con contesto Docker `frontend/`, che non vede ../docs, quindi le
// copie sono versionate e questo script le riallinea.
//
//   node scripts/sync-documentazione.mjs           riallinea
//   node scripts/sync-documentazione.mjs --check   esce con 1 se le copie sono vecchie

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const qui = dirname(fileURLToPath(import.meta.url));
const DOCS = resolve(qui, '../../docs');
const USCITA = resolve(qui, '../public/manuale');

// Ordine e titoli del menu. `sorgente` e' relativo a docs/; lo slug e' il nome
// del file pubblicato e l'ultimo pezzo dell'indirizzo /documentazione/<slug>.
const CONTRATTI = [
  ['catalogo-generazione', 'Catalogo e generazione (sistemi esterni)'],
  ['generazione-documenti', 'Generazione documenti'],
  ['storage-documenti', 'Registro di una generazione'],
  ['discovery', 'Discovery da esporre (sistema esterno)'],
  ['builder-modelli', 'Builder: modelli e versioni'],
  ['builder-discovery', 'Builder: struttura dal discovery'],
  ['integrazioni', 'Amministrazione integrazioni'],
  ['configurazione-cataloghi', 'Struttura attesa e contratto'],
  ['registro-attivita-admin', 'Registro attivita'],
];

const SEZIONI = [
  {
    codice: 'introduzione',
    titolo: 'Introduzione',
    pagine: [
      ['cos-e-gemodo.md', "Cos'è GEMODO"],
      ['linee-guida-agid.md', 'Linee guida AgID, trasparenza e accessibilità'],
      ['open-data.md', 'Open data e accesso via software'],
    ],
  },
  {
    codice: 'utenti',
    titolo: 'Per gli utenti',
    pagine: [
      ['utenti/guida.md', 'Guida illustrata passo passo'],
      ['utenti/introduzione.md', 'Accesso, permessi e menu'],
      ['utenti/modelli.md', 'Creare e pubblicare un modello'],
      ['utenti/amministrazione.md', 'Amministrare integrazioni e contesti'],
    ],
  },
  {
    codice: 'sviluppatori',
    titolo: 'Per gli sviluppatori',
    pagine: [
      ['installazione.md', 'Installare e configurare'],
      ['sviluppatori/flusso-generazione.md', 'Integrare GEMODO in un flusso di generazione'],
      ['architettura.md', 'Architettura e modularita'],
      ['integrazione-sistema-esterno.md', 'Integrare un sistema esterno'],
      ['contratto-dati.md', 'Contratto dati'],
      ['matrice-flussi-integrazione.md', 'Matrice flussi integrazione'],
      ['formato-documentale.md', 'Formato documentale'],
      ['riferimento-api.md', 'Riferimento API'],
    ],
    collegamenti: [
      { titolo: 'Indice dei contratti', href: '/docs' },
      ...CONTRATTI.map(([codice, titolo]) => ({ titolo: `Swagger: ${titolo}`, href: `/docs/${codice}` })),
    ],
  },
  // Documentazione interna di un ente: nel menu solo dove GEMODO_DOCUMENTAZIONE_ENTE
  // vale `ente` (src/features/documentazione/manuale.ts, perEnte). Le altre
  // installazioni vedono solo le sezioni generiche qui sopra.
  {
    codice: 'cnr',
    titolo: 'CNR: bandi di concorso con GEBAN',
    ente: 'cnr',
    pagine: [
      ['cnr/guida-bandi.md', 'Guida: i modelli dei bandi'],
      ['cnr/geban.md', 'GEBAN: dati tecnici'],
      ['cnr/presa-atto-geban-dimensioni-catalogo.md', 'GEBAN: dimensioni nel catalogo'],
    ],
  },
];

const slug = (sorgente) => sorgente.replace(/\.md$/, '').replaceAll('/', '-');

// Le immagini delle pagine (`![testo](img/...)`), relative a docs/: si copiano
// con lo stesso percorso, e il manuale le chiede a /manuale/<percorso>.
function immagini(sorgente, md) {
  const senzaCodice = md.replace(/^```[\s\S]*?^```/gm, '');
  return [...senzaCodice.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)]
    .map(([, src]) => src)
    .filter((src) => !/^[a-z]+:/i.test(src) && !src.startsWith('/'))
    .map((src) => join(dirname(sorgente), src).replaceAll('\\', '/'));
}

function attesi() {
  const file = new Map();
  const indice = {
    sezioni: SEZIONI.map((sezione) => ({
      codice: sezione.codice,
      titolo: sezione.titolo,
      pagine: sezione.pagine.map(([sorgente, titolo]) => {
        const md = readFileSync(join(DOCS, sorgente), 'utf8');
        file.set(`${slug(sorgente)}.md`, md);
        for (const percorso of immagini(sorgente, md)) {
          if (!existsSync(join(DOCS, percorso))) throw new Error(`immagine inesistente: ${sorgente}: ${percorso}`);
          file.set(percorso, readFileSync(join(DOCS, percorso)));
        }
        return { slug: slug(sorgente), titolo, sorgente };
      }),
      ...(sezione.collegamenti ? { collegamenti: sezione.collegamenti } : {}),
      ...(sezione.ente ? { ente: sezione.ente } : {}),
    })),
  };
  file.set('indice.json', JSON.stringify(indice, null, 2) + '\n');
  return file;
}

// Stesso slug di mkdocs e di src/features/documentazione/manuale.ts.
const slugTitolo = (testo) =>
  testo
    .normalize('NFKD')
    .replace(/[^\x00-\x7F]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, '-');

function ancore(md) {
  const senzaCodice = md.replace(/^```[\s\S]*?^```/gm, '');
  const usati = new Map();
  const ids = new Set();
  for (const [, titolo] of senzaCodice.matchAll(/^#{1,6} +(.+?) *#*$/gm)) {
    const base = slugTitolo(titolo.replace(/[`*_]/g, ''));
    const volte = usati.get(base) ?? 0;
    usati.set(base, volte + 1);
    ids.add(volte ? `${base}_${volte}` : base);
  }
  return ids;
}

// Un link fra pagine del manuale verso un'ancora che non esiste e' un errore:
// lo si scopre qui, non navigando l'app.
function linkRotti() {
  const pagine = SEZIONI.flatMap((sezione) => sezione.pagine.map(([sorgente]) => sorgente));
  const testi = new Map(pagine.map((sorgente) => [sorgente, readFileSync(join(DOCS, sorgente), 'utf8')]));
  const enteDi = new Map(
    SEZIONI.flatMap((sezione) => sezione.pagine.map(([sorgente]) => [sorgente, sezione.ente])),
  );
  const rotti = [];
  for (const [sorgente, md] of testi) {
    const senzaCodice = md.replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]*`/g, '');
    for (const [, href] of senzaCodice.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/i.test(href) || href.startsWith('/')) continue;
      const [percorso, ancora] = href.split('#');
      const destinazione = percorso ? join(dirname(sorgente), percorso).replaceAll('\\', '/') : sorgente;
      if (!testi.has(destinazione)) continue; // fuori dal manuale: diventa testo
      // Le pagine di un ente mancano nelle altre installazioni: una pagina
      // generica che le richiama avrebbe un link verso il nulla.
      if (enteDi.get(destinazione) && enteDi.get(destinazione) !== enteDi.get(sorgente)) {
        rotti.push(`${sorgente}: ${href} (pagina interna di un ente, da una pagina generica)`);
        continue;
      }
      if (ancora && !ancore(testi.get(destinazione)).has(ancora)) rotti.push(`${sorgente}: ${href}`);
    }
  }
  return rotti;
}

// La guida passo passo del builder (src/features/builder/guida-builder.contenuti.ts)
// rimanda a docs/utenti/guida.md per ancora e mostra le sue schermate: entrambe devono
// esistere, o il collegamento si rompe senza che nessuno se ne accorga.
function guidaBuilderRotta() {
  const sorgente = readFileSync(resolve(qui, '../src/features/builder/guida-builder.contenuti.ts'), 'utf8');
  const guida = readFileSync(join(DOCS, 'utenti/guida.md'), 'utf8');
  const ids = ancore(guida);
  const rotti = [];
  for (const [, ancora] of sorgente.matchAll(/ancora: '([^']+)'/g)) {
    if (!ids.has(ancora)) rotti.push(`guida-builder: ancora inesistente in docs/utenti/guida.md: #${ancora}`);
  }
  for (const [, immagine] of sorgente.matchAll(/immagine: '([^']+)'/g)) {
    const percorso = `img/guida/${immagine}.png`;
    if (!immagini('utenti/guida.md', guida).includes(percorso)) {
      rotti.push(`guida-builder: schermata non usata da docs/utenti/guida.md, quindi non copiata: ${percorso}`);
    }
  }
  return rotti;
}

const rotti = [...linkRotti(), ...guidaBuilderRotta()];
if (rotti.length) {
  for (const link of rotti) console.error(link.startsWith('guida-builder') ? link : `ancora inesistente: ${link}`);
  process.exit(1);
}

// Tutti i file sotto public/manuale, con il percorso relativo.
function presenti(cartella = USCITA, prefisso = '') {
  if (!existsSync(cartella)) return [];
  return readdirSync(cartella, { withFileTypes: true }).flatMap((voce) =>
    voce.isDirectory()
      ? presenti(join(cartella, voce.name), `${prefisso}${voce.name}/`)
      : [`${prefisso}${voce.name}`],
  );
}

const uguale = (nome, contenuto) => {
  const percorso = join(USCITA, nome);
  if (!existsSync(percorso)) return false;
  return typeof contenuto === 'string'
    ? readFileSync(percorso, 'utf8') === contenuto
    : readFileSync(percorso).equals(contenuto);
};

const voluti = attesi();
if (process.argv.includes('--check')) {
  const diversi = [...voluti].filter(([nome, contenuto]) => !uguale(nome, contenuto));
  const superflui = presenti().filter((nome) => !voluti.has(nome));
  if (diversi.length || superflui.length) {
    for (const [nome] of diversi) console.error(`non allineato: public/manuale/${nome}`);
    for (const nome of superflui) console.error(`superfluo: public/manuale/${nome}`);
    console.error('Eseguire: node scripts/sync-documentazione.mjs');
    process.exit(1);
  }
  console.log(`public/manuale allineato (${voluti.size} file)`);
} else {
  rmSync(USCITA, { recursive: true, force: true });
  mkdirSync(USCITA, { recursive: true });
  for (const [nome, contenuto] of voluti) {
    mkdirSync(dirname(join(USCITA, nome)), { recursive: true });
    writeFileSync(join(USCITA, nome), contenuto);
  }
  console.log(`public/manuale riallineato (${voluti.size} file)`);
}
