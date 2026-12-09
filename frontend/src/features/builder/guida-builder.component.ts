// SPDX-FileCopyrightText: 2026 Consiglio Nazionale delle Ricerche
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Component, ElementRef, computed, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

import { GUIDE_BUILDER, type GuidaBuilder } from './guida-builder.contenuti';

/** Un pezzo di frase, in grassetto se era fra `**`. */
interface Pezzo {
  testo: string;
  forte: boolean;
}

function pezzi(frase: string): Pezzo[] {
  return frase
    .split('**')
    .map((testo, i) => ({ testo, forte: i % 2 === 1 }))
    .filter((p) => p.testo);
}

/**
 * Guida passo passo dentro il builder: un pulsante "Guida" che apre una
 * finestra con quattro percorsi (creare, compilare, convertire da PDF/Word,
 * bando multiplo), un passo alla volta, con la schermata corrispondente.
 * La versione completa e' la pagina /documentazione/utenti-guida (docs/utenti/guida.md).
 */
@Component({
  selector: 'app-guida-builder',
  standalone: true,
  imports: [RouterLink],
  styleUrl: './guida-builder.component.scss',
  template: `
    <button
      type="button"
      class="btn btn-sm btn-outline-primary guida-apri"
      data-guida-apri
      title="Guida passo passo: creare un modello, convertire un PDF o Word, bando multiplo"
      (click)="apri()"
    >
      ? Guida
    </button>
    <dialog #finestra class="guida" aria-labelledby="guida-titolo" data-guida>
      <header class="guida-testata">
        <h2 id="guida-titolo" class="h5 mb-0">Guida passo passo</h2>
        <button type="button" class="btn btn-sm btn-outline-secondary" (click)="finestra.close()">
          Chiudi
        </button>
      </header>
      <div class="guida-schede" role="tablist" aria-label="Percorsi della guida">
        @for (g of guide; track g.codice) {
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="g === guida()"
            [attr.data-guida-scheda]="g.codice"
            [class.attiva]="g === guida()"
            (click)="scegli(g)"
          >
            {{ g.titolo }}
          </button>
        }
      </div>
      @if (passo(); as p) {
        <section class="guida-corpo" role="tabpanel" aria-live="polite">
          <p class="guida-sommario">{{ guida().sommario }}</p>
          <ol class="guida-punti" aria-label="Passi">
            @for (q of guida().passi; track $index) {
              <li>
                <button
                  type="button"
                  [class.attivo]="$index === indice()"
                  [attr.aria-current]="$index === indice() ? 'step' : null"
                  [title]="q.titolo"
                  (click)="indice.set($index)"
                >
                  {{ $index + 1 }}
                </button>
              </li>
            }
          </ol>
          <h3 class="h6" data-guida-passo>
            Passo {{ indice() + 1 }} di {{ guida().passi.length }}: {{ p.titolo }}
          </h3>
          <ul class="guida-testo">
            @for (frase of frasi(); track $index) {
              <li>
                @for (pz of frase; track $index) {
                  @if (pz.forte) {
                    <strong>{{ pz.testo }}</strong>
                  } @else {
                    {{ pz.testo }}
                  }
                }
              </li>
            }
          </ul>
          @if (p.immagine) {
            <a [href]="'/manuale/img/guida/' + p.immagine + '.png'" target="_blank" rel="noopener">
              <img
                class="guida-immagine"
                [src]="'/manuale/img/guida/' + p.immagine + '.png'"
                [alt]="p.titolo"
                loading="lazy"
              />
            </a>
          }
        </section>
        <footer class="guida-piede">
          <a
            [routerLink]="['/documentazione', 'utenti-guida']"
            [fragment]="guida().ancora"
            target="_blank"
            >Guida completa</a
          >
          <span class="flex-grow-1"></span>
          <button
            type="button"
            class="btn btn-sm btn-outline-primary"
            data-guida-indietro
            [disabled]="indice() === 0"
            (click)="indice.set(indice() - 1)"
          >
            ← Indietro
          </button>
          @if (indice() < guida().passi.length - 1) {
            <button
              type="button"
              class="btn btn-sm btn-primary"
              data-guida-avanti
              (click)="indice.set(indice() + 1)"
            >
              Avanti →
            </button>
          } @else {
            <button type="button" class="btn btn-sm btn-primary" (click)="finestra.close()">
              Fatto
            </button>
          }
        </footer>
      }
    </dialog>
  `,
})
export class GuidaBuilderComponent {
  /** Il percorso proposto all'apertura, per esempio "multiplo" in un bando multiplo. */
  readonly iniziale = input<GuidaBuilder['codice']>('crea');

  protected readonly guide = GUIDE_BUILDER;
  private readonly finestra = viewChild.required<ElementRef<HTMLDialogElement>>('finestra');
  private readonly scelta = signal<GuidaBuilder | null>(null);
  protected readonly indice = signal(0);

  protected readonly guida = computed(
    () => this.scelta() ?? this.guide.find((g) => g.codice === this.iniziale()) ?? this.guide[0],
  );
  protected readonly passo = computed(() => this.guida().passi[this.indice()]);
  protected readonly frasi = computed(() => this.passo()?.testo.map(pezzi) ?? []);

  protected apri(): void {
    this.finestra().nativeElement.showModal();
  }

  protected scegli(guida: GuidaBuilder): void {
    this.scelta.set(guida);
    this.indice.set(0);
  }
}
