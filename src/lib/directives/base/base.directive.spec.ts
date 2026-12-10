import { vi } from 'vitest';
import { Component, input, isSignal, model } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { of } from 'rxjs';
import { DcfBaseDirective } from './base.directive';
import { CrudOperationRoles } from '../../shared/constants';

@Component({
  template: '',
  standalone: true,
})
class TestBaseDirectiveComponent extends DcfBaseDirective {}

@Component({
  template: '',
  standalone: true,
})
class MapperTargetComponent extends DcfBaseDirective {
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
