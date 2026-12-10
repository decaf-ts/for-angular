/**
 * @module lib/components/rich-content-channel.contract.spec
 * @description Contract lock for the rich-content `[innerHTML]` channel (round-2 assessment, R2-5).
 * @summary The table cell, list-item title and empty-state subtitle bindings intentionally render
 * host/model-supplied HTML through Angular's **default** sanitizer — never the `safeHtml` bypass.
 *
 * The default sanitizer keeps host markup (images, icons, structure, safe links) while stripping
 * execution vectors (`script`, event-handler attributes, `javascript:` URLs).
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';

const navControllerMock = {
  navigateRoot: vi.fn(),
  navigateForward: vi.fn(),
  navigateBack: vi.fn(),
};

describe('[SECURITY-CONTRACT] R2-5 rich-content [innerHTML] channel', () => {
  /** Channel templates (relative to this spec's directory) and the data bindings they must keep. */
  const channelTemplates: Array<{ file: string; bindings: RegExp[] }> = [
    {
      file: 'table/table.component.html',
      bindings: [/\[innerHTML\]="cell\?\.value"/],
    },
    {
      file: 'list/list-item/list-item.component.html',
      bindings: [/\[innerHTML\]=/],
    },
    {
      file: 'empty-state/empty-state.component.html',
      bindings: [/\[innerHTML\]="subtitle\(\) \| translate:/],
    },
    {
      file: 'crud-field/crud-field.component.html',
      bindings: [/\[value\]="value\(\)"/],
    },
  ];

  it('channel templates keep plain [innerHTML] or value bindings and never use the safeHtml bypass', () => {
    for (const { file, bindings } of channelTemplates) {
      const source = readFileSync(join(process.cwd(), 'src/lib/components', file), 'utf8');
      for (const binding of bindings) {
        expect(source).toMatch(binding);
      }
      expect(source).not.toContain('| safeHtml');
    }
  });

  describe('sanitizer semantics relied upon by hosts', () => {
    let fixture: ComponentFixture<RichContentHost>;

    @Component({
      standalone: true,
      template: `<div #host [innerHTML]="value"></div>`,
    })
    class RichContentHost {
      value = '';
    }

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [RichContentHost],
        providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
      }).compileComponents();
      fixture = TestBed.createComponent(RichContentHost);
    });

    it('markup hosts rely on survives: img with remote src, icons, structural elements, safe links', () => {
      fixture.componentInstance.value =
        '<img src="https://example.com/photo.png" alt="photo">' +
        '<span class="ti ti-qrcode"></span>' +
        '<h4>banner</h4>' +
        '<a href="https://example.com/ok">ok</a>';
      fixture.detectChanges();

      const host: HTMLElement = fixture.nativeElement;
      expect(host.querySelector('img[src="https://example.com/photo.png"]')).toBeTruthy();
      expect(host.querySelector('span.ti-qrcode')).toBeTruthy();
      expect(host.querySelector('h4')).toBeTruthy();
      expect(host.querySelector('a[href="https://example.com/ok"]')).toBeTruthy();
    });

    it('execution vectors are stripped: script element, event-handler attributes, javascript: URLs', () => {
      fixture.componentInstance.value =
        '<script>window.__contractLeak__=true</script>' +
        '<img src="https://example.com/x.png" onerror="window.__contractLeak__=true">' +
        '<a href="javascript:window.__contractLeak__=true">phish</a>';
      fixture.detectChanges();

      const host: HTMLElement = fixture.nativeElement;
      expect(host.querySelector('script')).toBeNull();
      expect(host.querySelector('[onerror], [onclick], [onload]')).toBeNull();
      expect(host.querySelector('a[href^="javascript:"]')).toBeNull();
      expect((window as unknown as Record<string, unknown>)['__contractLeak__']).toBeUndefined();
    });

    it('plain text renders as text only (no element injection)', () => {
      fixture.componentInstance.value = 'just a normal value';
      fixture.detectChanges();
      const host: HTMLElement = fixture.nativeElement;
      expect(host.querySelector('script')).toBeNull();
      expect(host.textContent).toContain('just a normal value');
    });
  });
});
