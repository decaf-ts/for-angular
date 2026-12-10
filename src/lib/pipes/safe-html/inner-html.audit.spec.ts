import { Component, SecurityContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { DcfSafeHtmlPipe } from './safe-html.pipe';

/** Recursively collects every .html template under src/lib. */
function collectTemplates(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectTemplates(full));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

/** Resolves a dot-separated key against the loaded i18n catalog. */
function catalogValue(catalog: Record<string, unknown>, key: string): string {
  const value = key.split('.').reduce<unknown>((acc, part) => (acc as Record<string, unknown>)?.[part], catalog);
  expect(value, `i18n key "${key}" missing from catalog`).toBeTypeOf('string');
  return value as string;
}

@Component({
  standalone: true,
  imports: [DcfSafeHtmlPipe],
  template: `<div id="plain" [innerHTML]="value"></div>
    <div id="trusted" [innerHTML]="value | safeHtml"></div>`,
})
class InnerHtmlHost {
  value = '';
}

describe('innerHTML sanitization audit (TICKET-22-09-2026-01)', () => {
  let sanitizer: DomSanitizer;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [InnerHtmlHost], providers: [DcfSafeHtmlPipe] });
    sanitizer = TestBed.inject(DomSanitizer);
  });

  it('plain [innerHTML] strips a <script> payload', () => {
    const fixture = TestBed.createComponent(InnerHtmlHost);
    fixture.componentInstance.value = '<span>ok</span><script>window.__pwned = true;</script>';
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector('#plain') as HTMLElement;
    expect(el.querySelector('script')).toBeNull();
    expect(el.textContent).toContain('ok');
  });

  it('plain [innerHTML] strips an onerror attribute payload', () => {
    const fixture = TestBed.createComponent(InnerHtmlHost);
    fixture.componentInstance.value = '<img src="x" onerror="window.__pwned = true">';
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector('#plain') as HTMLElement;
    const img = el.querySelector('img') as HTMLImageElement;
    expect(img).toBeTruthy();
    expect(img.getAttribute('onerror')).toBeNull();
  });

  it('safeHtml bypasses the sanitizer, so only developer markup may enter it', () => {
    const fixture = TestBed.createComponent(InnerHtmlHost);
    fixture.componentInstance.value = '<svg onload="window.__pwned = true"></svg>';
    fixture.detectChanges();
    const trusted = fixture.nativeElement.querySelector('#trusted') as HTMLElement;
    const plain = fixture.nativeElement.querySelector('#plain') as HTMLElement;
    // the bypass renders the payload as-is; this is why the pipe is documented as
    // trusted-markup-only and restricted to the icon inputs
    expect(trusted.querySelector('svg')).toBeTruthy();
    expect(trusted.querySelector('svg')?.getAttribute('onload')).toBe('window.__pwned = true');
    // while the same value through plain [innerHTML] is stripped
    expect(plain.querySelector('svg')).toBeNull();
  });

  it('safeHtml is bound only on the button/badge startIcon/endIcon icon inputs', () => {
    for (const file of collectTemplates(join(process.cwd(), 'src/lib'))) {
      const lines = readFileSync(file, 'utf-8').split('\n');
      lines.forEach((line, index) => {
        if (!line.includes('safeHtml')) return;
        expect(
          line.includes('startIcon') || line.includes('endIcon'),
          `${file}:${index + 1} pipes safeHtml outside the icon inputs`
        ).toBe(true);
      });
    }
  });

  it('markup-bearing i18n strings keep their span/strong after sanitization', () => {
    // App-level keys live in the app catalog; component keys live in the bundled lib catalog.
    const appCatalog = JSON.parse(readFileSync(join(process.cwd(), 'src/assets/i18n/en.json'), 'utf-8')) as Record<
      string,
      unknown
    >;
    const libCatalog = JSON.parse(readFileSync(join(process.cwd(), 'src/lib/i18n/data/en.json'), 'utf-8')) as Record<
      string,
      unknown
    >;
    const keys = [
      'errors.not_found',
      'component.list.pagination',
      'component.list.search.subtitle',
      'component.empty_state.search.subtitle',
      'component.pagination.resume',
      'component.modal.confirm.code.message',
      'component.modal.confirm.operations.delete.message',
    ];
    for (const key of keys) {
      const raw = catalogValue(key.startsWith('component.') ? libCatalog : appCatalog, key);
      const clean = sanitizer.sanitize(SecurityContext.HTML, raw) as string;
      // what the catalog intends to style must survive the default sanitizer
      if (raw.includes('text-bold')) expect(clean).toContain('text-bold');
      if (raw.includes('<strong>')) expect(clean).toContain('<strong>');
      // and nothing attacker-shaped survives either
      expect(clean).not.toContain('<script');
      expect(clean).not.toContain('onerror');
    }
  });
});
