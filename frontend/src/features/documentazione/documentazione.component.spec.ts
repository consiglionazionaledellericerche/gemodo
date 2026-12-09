// SPDX-FileCopyrightText: 2026 Consiglio Nazionale delle Ricerche
// SPDX-License-Identifier: AGPL-3.0-or-later

import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { RUNTIME_CONFIG } from '../../app/runtime-config';
import { DocumentazioneComponent } from './documentazione.component';
import type { IndiceManuale } from './manuale';

const indice: IndiceManuale = {
  sezioni: [
    {
      codice: 'utenti',
      titolo: 'Per gli utenti',
      pagine: [
        { slug: 'utenti-introduzione', titolo: 'Introduzione', sorgente: 'utenti/introduzione.md' },
      ],
    },
    {
      codice: 'api',
      titolo: 'API',
      pagine: [{ slug: 'contratto-dati', titolo: 'Contratto dati', sorgente: 'contratto-dati.md' }],
      collegamenti: [{ titolo: 'Swagger: catalogo', href: '/docs/catalogo-generazione' }],
    },
    {
      codice: 'cnr',
      titolo: 'CNR: bandi',
      ente: 'cnr',
      pagine: [{ slug: 'cnr-guida-bandi', titolo: 'Guida CNR', sorgente: 'cnr/guida-bandi.md' }],
    },
  ],
};
const pagine: Record<string, string> = {
  '/manuale/indice.json': JSON.stringify(indice),
  '/manuale/utenti-introduzione.md':
    '# Introduzione\n\nVedi il [contratto](../contratto-dati.md#regole).\n',
  '/manuale/contratto-dati.md': '# Contratto dati\n\n## Regole\n\nTesto.\n',
  '/manuale/cnr-guida-bandi.md': '# Guida CNR\n',
};

async function apri(url: string, documentazioneEnte?: string) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (percorso: string) =>
      percorso in pagine
        ? new Response(pagine[percorso], { status: 200 })
        : new Response('', { status: 404 }),
    ),
  );
  TestBed.configureTestingModule({
    providers: [
      {
        provide: RUNTIME_CONFIG,
        useValue: { keycloakIssuerUrl: '', keycloakClientId: '', documentazioneEnte },
      },
      provideRouter([
        { path: 'documentazione', component: DocumentazioneComponent },
        { path: 'documentazione/:pagina', component: DocumentazioneComponent },
      ]),
    ],
  });
  const harness = await RouterTestingHarness.create();
  const router = TestBed.inject(Router);
  await harness.navigateByUrl(url, DocumentazioneComponent);
  const attendi = async () => {
    for (let i = 0; i < 5; i++) {
      harness.detectChanges();
      await harness.fixture.whenStable();
      await new Promise((r) => setTimeout(r));
    }
  };
  await attendi();
  return { root: harness.routeNativeElement as HTMLElement, router, attendi };
}

describe('Documentazione', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows the index sections and their external Swagger links', async () => {
    const { root } = await apri('/documentazione');
    const titoli = [...root.querySelectorAll('.manuale-sezione-titolo')].map((h) => h.textContent);
    expect(titoli).toEqual(['Per gli utenti', 'API']);
    const swagger = root.querySelector('.manuale-sezione a[href="/docs/catalogo-generazione"]')!;
    expect(swagger.getAttribute('target')).toBe('_blank');
  });

  it("hides another body's internal sections, and shows them where that body is configured", async () => {
    const generica = await apri('/documentazione/cnr-guida-bandi');
    const titoli = (root: HTMLElement) =>
      [...root.querySelectorAll('.manuale-sezione-titolo')].map((h) => h.textContent);
    expect(titoli(generica.root)).not.toContain('CNR: bandi');
    expect(generica.root.querySelector('.alert')!.textContent).toContain('Pagina non trovata');

    TestBed.resetTestingModule();
    const cnr = await apri('/documentazione/cnr-guida-bandi', ' CNR ');
    expect(titoli(cnr.root)).toContain('CNR: bandi');
    expect(cnr.root.querySelector('.manuale-contenuto h1')!.textContent).toBe('Guida CNR');
  });

  it('revalidates the menu and the pages with the server, never a stale browser copy', async () => {
    await apri('/documentazione');
    const chiamate = vi.mocked(fetch).mock.calls;
    expect(chiamate.map(([url]) => url)).toEqual(
      expect.arrayContaining(['/manuale/indice.json', '/manuale/utenti-introduzione.md']),
    );
    for (const [, opzioni] of chiamate) expect(opzioni).toEqual({ cache: 'no-cache' });
  });

  it('opens the first user page by default and rewrites its links to the app', async () => {
    const { root } = await apri('/documentazione');
    const contenuto = root.querySelector('.manuale-contenuto')!;
    expect(contenuto.querySelector('h1')!.textContent).toBe('Introduzione');
    expect(contenuto.querySelector('a')!.getAttribute('href')).toBe(
      '/documentazione/contratto-dati#regole',
    );
  });

  it('follows an in-manual link without leaving the app', async () => {
    const { root, router, attendi } = await apri('/documentazione');
    const naviga = vi.spyOn(router, 'navigateByUrl');
    (root.querySelector('.manuale-contenuto a') as HTMLAnchorElement).click();
    await attendi();
    expect(naviga).toHaveBeenCalledWith('/documentazione/contratto-dati#regole');
  });

  it('shows the requested page and says so when a page does not exist', async () => {
    const { root, router, attendi } = await apri('/documentazione/contratto-dati');
    expect(root.querySelector('.manuale-contenuto h2')!.id).toBe('regole');
    await router.navigateByUrl('/documentazione/non-esiste');
    await attendi();
    expect(root.querySelector('.alert')!.textContent).toContain('Pagina non trovata');
  });
});
