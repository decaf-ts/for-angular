import { vi } from 'vitest';
import { Component, ElementRef, input, isSignal, model, signal, computed } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { of } from 'rxjs';
import { DcfBaseDirective } from './base.directive';
import { CrudOperationRoles } from '../../shared/constants';
import type { IDcfRenderSession } from '../../engine/interfaces';

@Component({
  template: '',
  standalone: true,
})
class TestBaseDirectiveComponent extends DcfBaseDirective {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});
}

@Component({
  template: '',
  standalone: true,
})
class MapperTargetComponent extends DcfBaseDirective {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  writable = model<string>('initial');
  readOnly = input<string>('initial');
  plain = 'initial';
}

describe('DcfBaseDirective', () => {
  let fixture: ComponentFixture<TestBaseDirectiveComponent>;
  let component: TestBaseDirectiveComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestBaseDirectiveComponent],
      providers: [
        provideRouter([]),
        {
          provide: TranslateService,
          useValue: { instant: (k: string) => k, get: (k: string) => of(k) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestBaseDirectiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('initializes with default signal values', () => {
    expect(component.uid()).toBeDefined();
    expect(component.locale()).toBe('');
    expect(component.refreshing()).toBe(false);
    expect(component.className()).toBe('');
  });

  it('updates signals reactively when inputs change', () => {
    fixture.componentRef.setInput('className', 'custom-class');
    fixture.componentRef.setInput('refreshing', true);
    fixture.detectChanges();

    expect(component.className()).toBe('custom-class');
    expect(component.refreshing()).toBe(true);
  });

  it('carries the uid as the host element id, so inner elements must derive their ids from it', () => {
    expect(fixture.nativeElement.getAttribute('id')).toBe(component.uid());
    fixture.componentRef.setInput('uid', 'explicit-uid');
    fixture.detectChanges();
    expect(fixture.nativeElement.getAttribute('id')).toBe('explicit-uid');
  });

  it('rejects blocked operations and keeps the existing check when no operations are blocked', () => {
    fixture.componentRef.setInput('operations', CrudOperationRoles);
    expect(component.isAllowed(OperationKeys.DELETE)).toBe(true);

    fixture.componentRef.setInput('blockOperations', [OperationKeys.DELETE]);
    expect(component.withoutBlocked(CrudOperationRoles)).toEqual(
      CrudOperationRoles.filter((operation) => operation !== OperationKeys.DELETE)
    );
    expect(component.isAllowed(OperationKeys.DELETE)).toBe(false);

    fixture.componentRef.setInput('blockOperations', []);
    expect(component.isAllowed(OperationKeys.DELETE)).toBe(true);
    fixture.componentRef.setInput('blockOperations', ['unknown-operation']);
    expect(component.withoutBlocked(CrudOperationRoles)).toEqual(CrudOperationRoles);
  });

  it('handles lifecycle methods initialize and ngOnDestroy without errors', async () => {
    await expect(component.initialize()).resolves.toBeUndefined();
    await expect(component.ngOnDestroy()).resolves.toBeUndefined();
  });

  describe('findElement', () => {
    const element = (marker: string): HTMLElement => {
      const host = document.createElement('div');
      host.dataset['marker'] = marker;
      return host;
    };

    const sessionWith = (entries: Array<{ instance: unknown; element: HTMLElement }>): IDcfRenderSession =>
      ({
        componentRefs: entries.map(({ instance, element }) => ({
          instance,
          location: new ElementRef(element),
        })),
      }) as unknown as IDcfRenderSession;

    const named = (name: string): { name: () => string } => ({ name: signal(name) });

    it('resolves the host element of the entry whose name signal matches a string target', () => {
      const alpha = element('alpha');
      const beta = element('beta');
      fixture.componentRef.setInput(
        'session',
        sessionWith([
          { instance: named('alpha'), element: alpha },
          { instance: named('beta'), element: beta },
        ])
      );
      expect(component.findElement('beta')).toBe(beta);
      expect(component.findElement('alpha')).toBe(alpha);
    });

    it('resolves the host element of an instance target by identity', () => {
      const instance = {};
      const host = element('instance');
      fixture.componentRef.setInput('session', sessionWith([{ instance, element: host }]));
      expect(component.findElement(instance)).toBe(host);
    });

    it('returns undefined without a session', () => {
      expect(component.findElement('anything')).toBeUndefined();
      expect(component.findElement({})).toBeUndefined();
    });

    it('returns undefined for an empty session or a non-matching target', () => {
      fixture.componentRef.setInput('session', sessionWith([]));
      expect(component.findElement('anything')).toBeUndefined();
      fixture.componentRef.setInput('session', sessionWith([{ instance: named('alpha'), element: element('alpha') }]));
      expect(component.findElement('missing')).toBeUndefined();
      expect(component.findElement({})).toBeUndefined();
    });

    it('does not match a string target against an instance without a name signal', () => {
      const host = element('unnamed');
      fixture.componentRef.setInput('session', sessionWith([{ instance: { name: 'not-a-signal' }, element: host }]));
      expect(component.findElement('not-a-signal')).toBeUndefined();
    });
  });

  describe('beforeInitialize propsMapperFn writes', () => {
    let mapped: MapperTargetComponent;
    let mappedFixture: ComponentFixture<MapperTargetComponent>;

    beforeEach(() => {
      mappedFixture = TestBed.createComponent(MapperTargetComponent);
      mapped = mappedFixture.componentInstance;
      mappedFixture.detectChanges();
    });

    it('updates a writable signal through set() and keeps the same signal reference', async () => {
      const before = mapped.writable;
      mappedFixture.componentRef.setInput('propsMapperFn', { writable: () => 'mapped' });
      await mapped.beforeInitialize(mapped);

      expect(mapped.writable).toBe(before);
      expect(isSignal(mapped.writable)).toBe(true);
      expect(mapped.writable()).toBe('mapped');
    });

    it('awaits asynchronous mapper results before writing the signal', async () => {
      mappedFixture.componentRef.setInput('propsMapperFn', {
        writable: async () => 'async-mapped',
      });
      await mapped.beforeInitialize(mapped);
      expect(mapped.writable()).toBe('async-mapped');
    });

    it('skips input-only signals (no set) and keeps their value', async () => {
      const before = mapped.readOnly;
      const fn = vi.fn(() => 'ignored');
      mappedFixture.componentRef.setInput('propsMapperFn', { readOnly: fn });
      await mapped.beforeInitialize(mapped);

      expect(mapped.readOnly).toBe(before);
      expect(isSignal(mapped.readOnly)).toBe(true);
      expect(mapped.readOnly()).toBe('initial');
      expect(fn).not.toHaveBeenCalled();
    });

    it('still assigns non-signal props', async () => {
      mappedFixture.componentRef.setInput('propsMapperFn', { plain: () => 'assigned' });
      await mapped.beforeInitialize(mapped);
      expect(mapped.plain).toBe('assigned');
    });
  });
});
