/**
 * @module lib/components/dialog-section/dialog-section.component.spec
 * @summary Contract coverage for {@link DcfDialogSectionComponent}.
 * @description Ports the `harness-modal-section` contract spec to the library component and adds
 * the `theme.ts` contract (theme input signal, one-level merge and rendered override).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Component, ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { NgxMediaService } from '../../services/media/media.service';
import { AngularEngineKeys } from '../../shared/constants';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';
import { DcfDialogSectionComponent } from './dialog-section.component';
import type { IDialogSectionTheme } from './theme';
import { dialogSectionTheme } from './theme';

@Component({
  imports: [DcfDialogSectionComponent],
  template: `<ngx-decaf-dialog-section
    className="max-h-60 caller"
    [theme]="theme()"
  ><p id="content">text</p></ngx-decaf-dialog-section>`,
})
class HostComponent {
  readonly theme = signal<Partial<IDialogSectionTheme> | undefined>(undefined);
}

describe('DcfDialogSectionComponent', () => {
  let mediaDark: WritableSignal<boolean>;

  beforeEach(() => {
    mediaDark = signal(false);
    TestBed.configureTestingModule({
      providers: [
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: mediaDark,
            toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
              host.nativeElement.classList.toggle(name, enabled),
          },
        },
      ],
    });
  });

  afterEach(() => TestBed.resetTestingModule());

  it('[C19] renders its content in a wrapping block that scrolls only vertically', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const block = (fixture.nativeElement as HTMLElement).querySelector('#content')!.parentElement!;
    const expected = `${dialogSectionTheme.section} max-h-60 caller`.split(' ');
    for (const token of [...expected, 'overflow-x-hidden', 'overflow-y-auto']) {
      expect(block.classList.contains(token), `class ${token}`).toBe(true);
    }
    expect(dialogSectionTheme.section).toMatch(/\bwrap-/);
    expect(block.hasAttribute('data-dialog-scroll')).toBe(true);
    expect(block.getAttribute('data-testid')).toBe('dialog-section');
  });

  it('exposes the IDecafComponent surface and follows the dark palette', () => {
    const fixture = TestBed.createComponent(DcfDialogSectionComponent);
    const component = fixture.componentInstance;
    const surface = [component.className, component.uid, component.locale, component.refreshing, component.enableDarkMode];
    for (const member of surface) expect(isSignal(member)).toBe(true);
    const host = fixture.nativeElement as HTMLElement;
    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('exposes the theme input as a signal and merges one level over the defaults', () => {
    const fixture = TestBed.createComponent(DcfDialogSectionComponent);
    fixture.detectChanges();
    expect(isSignal(fixture.componentInstance.theme)).toBe(true);
    expectThemeOverrideRendered(fixture);
  });

  it('applies a partial theme override to the rendered block', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const block = (): HTMLElement => host.querySelector('#content')!.parentElement as HTMLElement;
    fixture.componentInstance.theme.set({ section: 'probe-section' });
    fixture.detectChanges();
    expect(block().classList.contains('probe-section')).toBe(true);
    expect(block().classList.contains('caller')).toBe(true);
    fixture.componentInstance.theme.set(undefined);
    fixture.detectChanges();
    expect(block().classList.contains('probe-section')).toBe(false);
    for (const token of dialogSectionTheme.section.split(' ')) {
      expect(block().classList.contains(token), `class ${token}`).toBe(true);
    }
  });
});
