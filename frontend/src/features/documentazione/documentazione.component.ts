// SPDX-FileCopyrightText: 2026 Consiglio Nazionale delle Ricerche
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  Component,
  DestroyRef,
  ElementRef,
  SecurityContext,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { combineLatest } from 'rxjs';

import { RUNTIME_CONFIG } from '../../app/runtime-config';
import {
  BASE_MANUALE,
  ROTTA_MANUALE,
  type IndiceManuale,
  type PaginaManuale,
  perEnte,
  rendiPagina,
} from './manuale';

/**
 * Voce "Documentazione" dell'header: guida utenti, sviluppatori e API, piu' le
 * sezioni interne dell'ente se configurate, lette da public/manuale/ (copie di docs/ riallineate da
 * scripts/sync-documentazione.mjs). File statici: niente token, niente backend.
 */
// Menu e pagine hanno nomi fissi: senza ricontrollarli, dopo un deploy il
// browser mostrava la copia vecchia dalla sua cache. Con l'ETag di nginx, se
// non sono cambiati il server risponde 304 senza ritrasmetterli.
const RICONTROLLA: RequestInit = { cache: 'no-cache' };

@Component({
  selector: 'app-documentazione',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './documentazione.component.html',
  styleUrl: './documentazione.component.scss',
})
export class DocumentazioneComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly destroyRef = inject(DestroyRef);
  private readonly contenuto = viewChild<ElementRef<HTMLElement>>('contenuto');
  // Le sezioni interne di un ente (GEMODO_DOCUMENTAZIONE_ENTE) si vedono solo
  // nelle sue installazioni; le altre mostrano la documentazione generica.
  private readonly ente = inject(RUNTIME_CONFIG, { optional: true })?.documentazioneEnte;

  protected readonly indice = signal<IndiceManuale | null>(null);
  protected readonly pagina = signal<PaginaManuale | null>(null);
  protected readonly errore = signal<string | null>(null);
  protected readonly rotta = ROTTA_MANUALE;
  private richiesta = 0;

  constructor() {
    afterNextRender(() => {
      fetch(`${BASE_MANUALE}/indice.json`, RICONTROLLA)
        .then((risposta) => {
          if (!risposta.ok) throw new Error(String(risposta.status));
          return risposta.json() as Promise<IndiceManuale>;
        })
        .then((indice) => {
          this.indice.set(perEnte(indice, this.ente));
          combineLatest([this.route.paramMap, this.route.fragment])
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(([parametri, ancora]) => this.apri(parametri.get('pagina'), ancora));
        })
        .catch(() => this.errore.set('Indice della documentazione non disponibile.'));
    });
  }

  private apri(slug: string | null, ancora: string | null): void {
    const indice = this.indice()!;
    const pagine = indice.sezioni.flatMap((sezione) => sezione.pagine);
    const pagina = pagine.find((p) => p.slug === slug) ?? (slug ? null : pagine[0]);
    if (!pagina) {
      this.pagina.set(null);
      this.errore.set('Pagina non trovata nella documentazione.');
      return;
    }
    if (pagina === this.pagina()) {
      this.scorri(ancora);
      return;
    }
    const numero = ++this.richiesta;
    this.errore.set(null);
    fetch(`${BASE_MANUALE}/${pagina.slug}.md`, RICONTROLLA)
      .then((risposta) => {
        if (!risposta.ok) throw new Error(String(risposta.status));
        return risposta.text();
      })
      .then((md) => {
        if (numero !== this.richiesta) return;
        const html = rendiPagina(
          md,
          pagina,
          indice,
          (grezzo) => this.sanitizer.sanitize(SecurityContext.HTML, grezzo) ?? '',
        );
        this.pagina.set(pagina);
        const elemento = this.contenuto()?.nativeElement;
        if (elemento) elemento.innerHTML = html;
        if (ancora) {
          this.scorri(ancora);
          // Le schermate arrivano dopo e spingono giu' il titolo: si riallinea.
          this.dopoLeImmagini(elemento, () => {
            if (numero === this.richiesta) this.scorri(ancora);
          });
        } else window.scrollTo?.({ top: 0 });
      })
      .catch(() => {
        if (numero === this.richiesta) this.errore.set('Pagina non disponibile.');
      });
  }

  /** `poi` quando tutte le immagini della pagina sono caricate (o fallite). */
  private dopoLeImmagini(elemento: HTMLElement | undefined, poi: () => void): void {
    const attese = Array.from(elemento?.querySelectorAll('img') ?? [])
      .filter((img) => !img.complete)
      .map(
        (img) =>
          new Promise<void>((fatto) => {
            img.addEventListener('load', () => fatto(), { once: true });
            img.addEventListener('error', () => fatto(), { once: true });
          }),
      );
    if (attese.length) void Promise.all(attese).then(poi);
  }

  private scorri(ancora: string | null): void {
    if (!ancora) return;
    const titoli = this.contenuto()?.nativeElement.querySelectorAll<HTMLElement>('[id]') ?? [];
    Array.from(titoli)
      .find((titolo) => titolo.id === ancora)
      ?.scrollIntoView?.();
  }

  /** I link del manuale restano veri href (si aprono in una nuova scheda), ma il clic resta nell'app. */
  protected naviga(evento: MouseEvent): void {
    const link = (evento.target as HTMLElement).closest('a');
    const href = link?.getAttribute('href');
    if (
      !href?.startsWith(`${ROTTA_MANUALE}/`) ||
      evento.ctrlKey ||
      evento.metaKey ||
      evento.shiftKey
    ) {
      return;
    }
    evento.preventDefault();
    void this.router.navigateByUrl(href);
  }
}
