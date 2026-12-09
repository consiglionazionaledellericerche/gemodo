// SPDX-FileCopyrightText: 2026 Consiglio Nazionale delle Ricerche
// SPDX-License-Identifier: AGPL-3.0-or-later

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { GuidaBuilderComponent } from './guida-builder.component';
import { GUIDE_BUILDER } from './guida-builder.contenuti';

describe('GuidaBuilderComponent', () => {
  function crea(iniziale?: 'crea' | 'compila' | 'converti' | 'multiplo') {
    TestBed.configureTestingModule({
      imports: [GuidaBuilderComponent],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(GuidaBuilderComponent);
    if (iniziale) fixture.componentRef.setInput('iniziale', iniziale);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const dialog = root.querySelector('dialog') as HTMLDialogElement;
    // jsdom non implementa showModal.
    dialog.showModal = vi.fn();
    return { fixture, root, dialog };
  }

  const passo = (root: HTMLElement) =>
    root.querySelector('[data-guida-passo]')!.textContent!.trim();

  it('opens on the path chosen by the page, one step at a time', () => {
    const { fixture, root, dialog } = crea('multiplo');
    (root.querySelector('[data-guida-apri]') as HTMLButtonElement).click();
    expect(dialog.showModal).toHaveBeenCalled();

    const multiplo = GUIDE_BUILDER.find((g) => g.codice === 'multiplo')!;
    expect(
      root.querySelector('[data-guida-scheda="multiplo"]')!.getAttribute('aria-selected'),
    ).toBe('true');
    expect(passo(root)).toBe(`Passo 1 di ${multiplo.passi.length}: ${multiplo.passi[0].titolo}`);
    expect((root.querySelector('[data-guida-indietro]') as HTMLButtonElement).disabled).toBe(true);

    (root.querySelector('[data-guida-avanti]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(passo(root)).toContain(`Passo 2 di ${multiplo.passi.length}`);
    expect(root.querySelector('img')!.getAttribute('src')).toBe(
      `/manuale/img/guida/${multiplo.passi[1].immagine}.png`,
    );
  });

  it('restarts from the first step when another path is chosen', () => {
    const { fixture, root } = crea();
    (root.querySelector('[data-guida-avanti]') as HTMLButtonElement).click();
    fixture.detectChanges();
    (root.querySelector('[data-guida-scheda="converti"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(passo(root)).toContain('Passo 1 di');
    expect(passo(root)).toContain('Incolla tutto il bando');
  });

  it('shows command names in bold, without the markdown asterisks', () => {
    const { root } = crea('crea');
    const testo = root.querySelector('.guida-testo')!;
    expect(testo.textContent).not.toContain('**');
    expect([...testo.querySelectorAll('strong')].map((s) => s.textContent)).toContain(
      'Crea modello',
    );
  });
});
