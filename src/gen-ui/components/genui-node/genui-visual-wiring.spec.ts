import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { provideGenui } from '../../genui.config';
import { GenuiPanelService } from '../../genui-panel.service';
import { GENUI_LIMITS } from '../../limits';
import type { GenuiRenderContext } from '../../render-context';
import type { GenuiSpec } from '../../types';
import { GenuiBlockComponent } from '../genui-block/genui-block.component';
import { GenuiPanelDockComponent } from '../genui-panel-dock/genui-panel-dock.component';

// jsdom's global `getComputedStyle` stub has no `getPropertyValue`, so the
// iframe `load` theme relay would throw during the async load event; stubbing
// it with an empty style lets every token resolve to its fallback. The theme
// helper itself is covered by `visual-document.spec.ts`; here we only prove the
// node/block/panel wiring mounts the isolated iframe.

const CONTEXT: GenuiRenderContext = {
  sessionId: 'session-visual',
  blockId: 'block-visual',
  specId: 'spec-visual',
};

function innerDocument(frame: HTMLIFrameElement): Document {
  const outer = new DOMParser().parseFromString(frame.getAttribute('srcdoc') ?? frame.srcdoc ?? '', 'text/html');
  const inner = outer.querySelector('iframe')?.getAttribute('srcdoc') ?? '';
  return new DOMParser().parseFromString(inner, 'text/html');
}

function mountBlock(spec: GenuiSpec): ComponentFixture<GenuiBlockComponent> {
  const fixture = TestBed.createComponent(GenuiBlockComponent);
  fixture.componentRef.setInput('spec', spec);
  fixture.componentRef.setInput('context', CONTEXT);
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function mountPanel(): ComponentFixture<GenuiPanelDockComponent> {
  const fixture = TestBed.createComponent(GenuiPanelDockComponent);
  fixture.componentRef.setInput('context', CONTEXT);
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

describe('visual node wiring', () => {
  beforeEach(() => {
    localStorage.clear();
    // jsdom's computed style carries no `getPropertyValue`; give the iframe
    // theme relay a stable empty style so it resolves fallback tokens instead
    // of throwing during the async load event.
    vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: () => '' }));
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), provideGenui({ autoRelay: false })],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    TestBed.resetTestingModule();
    localStorage.clear();
  });

  it('renders an inline `visual` node through the block and node path', () => {
    const fixture = mountBlock({
      items: [{ type: 'visual', html: '<p>inline visual</p>', title: 'Inline visual' }],
    });
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('ngx-decaf-genui-visual')).not.toBeNull();
    const frame = host.querySelector('.genui-visual__frame') as HTMLIFrameElement | null;
    expect(frame).not.toBeNull();
    expect(frame?.getAttribute('sandbox')).toContain('allow-scripts');
    expect(innerDocument(frame!).querySelector('p')?.textContent).toBe('inline visual');
    expect(host.querySelector('.genui-visual__title')?.textContent?.trim()).toBe('Inline visual');
  });

  it('renders a blank `visual` node as a rejection without an iframe', () => {
    const fixture = mountBlock({ items: [{ type: 'visual', html: '   ' }] });
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('ngx-decaf-genui-visual')).not.toBeNull();
    expect(host.querySelector('.genui-visual__frame')).toBeNull();
    expect(host.querySelector('.genui-visual__invalid')?.getAttribute('role')).toBe('alert');
  });

  it('renders an oversized `visual` node as a rejection without an iframe', () => {
    const fixture = mountBlock({
      items: [{ type: 'visual', html: 'x'.repeat(GENUI_LIMITS.maxCode + 1) }],
    });
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('.genui-visual__frame')).toBeNull();
    expect(host.querySelector('.genui-visual__invalid')?.textContent).toContain(String(GENUI_LIMITS.maxCode));
  });

  it('renders a published panel visual through the panel/surface path', () => {
    TestBed.inject(GenuiPanelService).publish(CONTEXT.sessionId, {
      title: 'Visual panel',
      items: [{ type: 'visual', html: '<p>panel visual</p>', title: 'Panel visual' }],
    });
    const fixture = mountPanel();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('.genui-panel__title')?.textContent?.trim()).toBe('Visual panel');
    expect(host.querySelector('ngx-decaf-genui-block')).not.toBeNull();
    const frame = host.querySelector('.genui-visual__frame') as HTMLIFrameElement | null;
    expect(frame).not.toBeNull();
    expect(innerDocument(frame!).querySelector('p')?.textContent).toBe('panel visual');
  });
});
