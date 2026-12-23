/**
 * @module lib/components/theme-regression.spec
 * @description Regression specs for the theme-input-signal contract across entries.
 * @summary Covers the `colorScheme` global rename (no `theme` forwarding), the public `theme`
 * class map on representative secondary-entry components (still rendering default classes), and
 * backwards-compatible binding of `[theme]` to a plain partial object.
 */
import { Component, EnvironmentInjector, ViewChild, ViewContainerRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { GLOBAL_CONTEXT_KEYS } from '../engine/types';
import { NgxRenderingEngine } from '../engine/NgxRenderingEngine';
import { DcfChatIconComponent } from '../../agent/components/chat-icon/chat-icon.component';
import { chatIconTheme } from '../../agent/components/chat-icon/theme';
import { PrimitiveBadgeComponent } from '../../primitives/primitive-badge/primitive-badge.component';
import { primitiveBadgeTheme } from '../../primitives/primitive-badge/theme';
import { TerminalApprovalComponent } from '../../terminal/components/terminal-approval/terminal-approval.component';
import { terminalApprovalTheme } from '../../terminal/components/terminal-approval/theme';
import { DcfTextComponent } from '../text/text.component';
import { textTheme } from '../text/theme';
import {
  FixtureNodeComponent,
  FixturePlainComponent,
  FixtureThemeProbeComponent,
} from './renderer/testing/fixture-components';

@Component({
  template: '<ng-template #host></ng-template>',
  standalone: true,
})
class ThemeRegressionHostComponent {
  /** @description Anchor view container used by the engine to materialize the tree. */
  @ViewChild('host', { read: ViewContainerRef }) vcr!: ViewContainerRef;
}

@Component({
  imports: [DcfTextComponent],
  template: `<ngx-decaf-text [theme]="{ base: 'theme-plain-base', color: { primary: 'theme-plain-color' } }"
    >Plain partial</ngx-decaf-text
  >`,
  standalone: true,
})
class PlainThemeHostComponent {}

describe('theme regression', () => {
  describe('colorScheme global rename', () => {
    it('declares the renamed global context keys', () => {
      expect([...GLOBAL_CONTEXT_KEYS]).toEqual(['locale', 'colorScheme', 'context']);
    });

    it('forwards colorScheme but never a global named theme', () => {
      TestBed.configureTestingModule({
        imports: [ThemeRegressionHostComponent],
        providers: [
          provideRouter([]),
          { provide: TranslateService, useValue: { instant: (key: string) => key, get: (key: string) => key } },
        ],
      });
      const hostFixture: ComponentFixture<ThemeRegressionHostComponent> =
        TestBed.createComponent(ThemeRegressionHostComponent);
      hostFixture.detectChanges();
      NgxRenderingEngine.registerComponent('ngx-decaf-fixture-plain', FixturePlainComponent, true);
      NgxRenderingEngine.registerComponent('ngx-decaf-fixture-node', FixtureNodeComponent, true);
      NgxRenderingEngine.registerComponent('ngx-decaf-fixture-theme-probe', FixtureThemeProbeComponent, true);
      const engine = NgxRenderingEngine.instance();
      const result = engine.renderRequest({
        source: {
          kind: 'component',
          component: FixtureNodeComponent,
          props: {},
          children: [
            { tag: 'ngx-decaf-fixture-plain', props: {} } as never,
            { tag: 'ngx-decaf-fixture-theme-probe', props: {} } as never,
          ],
        },
        globals: { colorScheme: 'dark', theme: 'legacy-dark' },
        injector: TestBed.inject(EnvironmentInjector),
        vcr: hostFixture.componentInstance.vcr,
      });
      hostFixture.detectChanges();
      const plain = hostFixture.debugElement
        .query(By.directive(FixturePlainComponent))
        .injector.get(FixturePlainComponent);
      const probe = hostFixture.debugElement
        .query(By.directive(FixtureThemeProbeComponent))
        .injector.get(FixtureThemeProbeComponent);
      expect(plain.colorScheme()).toBe('dark');
      expect(probe.theme()).toBeUndefined();
      result.session.destroy();
    });
  });

  describe('secondary-entry public theme class maps', () => {
    it('keeps agent chat icon default theme classes', async () => {
      await TestBed.configureTestingModule({
        imports: [DcfChatIconComponent, TranslateModule.forRoot()],
      }).compileComponents();
      const fixture = TestBed.createComponent(DcfChatIconComponent);
      fixture.detectChanges();
      expect(typeof (fixture.componentInstance as unknown as { theme: unknown }).theme).toBe('object');
      const tokens = chatIconTheme.root.split(/\s+/).filter(Boolean);
      const root = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('*')).find((element) =>
        tokens.every((token) => element.classList.contains(token))
      );
      expect(root, 'chat icon root classes rendered').toBeTruthy();
    });

    it('keeps primitive badge default theme classes', async () => {
      await TestBed.configureTestingModule({
        imports: [PrimitiveBadgeComponent, TranslateModule.forRoot()],
      }).compileComponents();
      const fixture = TestBed.createComponent(PrimitiveBadgeComponent);
      fixture.componentRef.setInput('label', 'Status');
      fixture.componentRef.setInput('value', 'Live');
      fixture.detectChanges();
      expect(typeof (fixture.componentInstance as unknown as { theme: unknown }).theme).toBe('object');
      const root = fixture.nativeElement.querySelector('span[data-tone]') as HTMLElement;
      expect(root).toBeTruthy();
      for (const token of primitiveBadgeTheme.root.split(/\s+/).filter(Boolean)) {
        expect(root.classList.contains(token), token).toBe(true);
      }
    });

    it('keeps terminal approval default theme classes', async () => {
      await TestBed.configureTestingModule({
        imports: [TerminalApprovalComponent, TranslateModule.forRoot()],
        providers: [provideRouter([])],
      }).compileComponents();
      const fixture = TestBed.createComponent(TerminalApprovalComponent);
      fixture.detectChanges();
      expect(typeof (fixture.componentInstance as unknown as { theme: unknown }).theme).toBe('function');
      const root = fixture.nativeElement.querySelector('[data-terminal-approval]') as HTMLElement;
      expect(root).toBeTruthy();
      for (const token of terminalApprovalTheme.root.split(/\s+/).filter(Boolean)) {
        expect(root.classList.contains(token), token).toBe(true);
      }
    });
  });

  describe('plain partial object binding', () => {
    it('applies a template-bound partial object and keeps sibling defaults', async () => {
      await TestBed.configureTestingModule({
        imports: [PlainThemeHostComponent],
      }).compileComponents();
      const fixture = TestBed.createComponent(PlainThemeHostComponent);
      fixture.detectChanges();
      const root = fixture.nativeElement.querySelector('span') as HTMLElement;
      expect(root.classList.contains('theme-plain-base')).toBe(true);
      expect(root.classList.contains('theme-plain-color')).toBe(true);
      expect(textTheme.base).not.toBe('theme-plain-base');
      expect(root.classList.contains(textTheme.base)).toBe(false);
      for (const token of textTheme.color.primary.split(/\s+/).filter(Boolean)) {
        expect(root.classList.contains(token)).toBe(false);
      }
      expect(textTheme.size.none).toBe('');
    });
  });
});
