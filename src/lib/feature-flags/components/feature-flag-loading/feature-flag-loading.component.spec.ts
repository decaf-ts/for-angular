/**
 * @module lib/feature-flags/components/feature-flag-loading/feature-flag-loading.component.spec
 * @description Unit specs for the default feature-flag loading component.
 * @summary Proves the host state attribute for loading/unknown/error, the
 * spinner's role=status / aria-live / sr-only translated announcement and the
 * optional message and label inputs.
 */
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import libEn from '../../../i18n/data/en.json';
import { NgxMediaService } from '../../../services/media/media.service';
import { WindowColorSchemes } from '../../../shared/constants';
import type { KeyValue } from '../../../shared/types';
import { FeatureFlagLoadingComponent } from './feature-flag-loading.component';

function resolveTranslation(key: string): string {
  const resolved = key
    .split('.')
    .reduce<unknown>(
      (acc, part) =>
        acc && typeof acc === 'object'
          ? (acc as KeyValue)[part]
          : undefined,
      libEn
    );
  return typeof resolved === 'string' ? resolved : key;
}

function catalogLoadingValue(): string {
  return resolveTranslation('component.spinner.loading');
}

function createTranslateServiceMock(): TranslateService {
  return {
    instant: (key: string | string[]): string =>
      Array.isArray(key)
        ? key.map(resolveTranslation).join(',')
        : resolveTranslation(key),
  } as unknown as TranslateService;
}

describe('FeatureFlagLoadingComponent', () => {
  let fixture: ComponentFixture<FeatureFlagLoadingComponent>;

  const rootOf = (): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [FeatureFlagLoadingComponent],
      providers: [
        { provide: TranslateService, useValue: createTranslateServiceMock() },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(FeatureFlagLoadingComponent);
  });

  afterEach(() => {
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.light);
    TestBed.resetTestingModule();
  });

  it('renders the default loading state with role=status, aria-live and the translated sr-only label', () => {
    fixture.detectChanges();
    const root = rootOf();
    const status = root.querySelector('[role="status"]');

    expect(root.getAttribute('data-feature-flag-state')).toBe('loading');
    expect(root.querySelector('ngx-decaf-spinner')).not.toBeNull();
    expect(status).not.toBeNull();
    expect(status?.getAttribute('aria-live')).toBe('polite');
    expect(root.querySelector('.sr-only')?.textContent?.trim()).toBe(
      catalogLoadingValue()
    );
    expect(root.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it.each(['loading', 'unknown', 'error'] as const)(
    'reflects the %s state on the host while keeping the status announcement',
    (state) => {
      fixture.componentRef.setInput('state', state);
      fixture.detectChanges();
      const root = rootOf();

      expect(root.getAttribute('data-feature-flag-state')).toBe(state);
      expect(root.querySelector('[role="status"]')?.getAttribute('aria-live')).toBe(
        'polite'
      );
      expect(root.querySelector('.sr-only')?.textContent?.trim()).toBe(
        catalogLoadingValue()
      );
    }
  );

  it('omits the optional message by default', () => {
    fixture.detectChanges();

    expect(rootOf().textContent?.trim()).toBe(catalogLoadingValue());
  });

  it('renders the optional message and uses the label input for the sr-only announcement', () => {
    fixture.componentRef.setInput('message', 'Checking feature access...');
    fixture.componentRef.setInput('label', 'Checking feature flag access');
    fixture.detectChanges();
    const root = rootOf();

    expect(root.textContent).toContain('Checking feature access...');
    expect(root.querySelector('.sr-only')?.textContent?.trim()).toBe(
      'Checking feature flag access'
    );
    expect(root.textContent).not.toContain(catalogLoadingValue());
  });
});
