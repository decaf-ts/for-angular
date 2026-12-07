import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular/standalone';
import { TranslateLoader, TranslateModule, TranslateParser } from '@ngx-translate/core';
import { ForAngularCommonModule } from '../../for-angular-common.module';
import { I18nFakeLoader, I18nParser } from '../../i18n';
import { KeyValue } from '../../engine/types';
import { LayoutComponent } from './layout.component';

const navControllerMock = {
  navigateRoot: jest.fn(),
  navigateForward: jest.fn(),
  navigateBack: jest.fn(),
};

const imports = [
  ForAngularCommonModule,
  LayoutComponent,
  TranslateModule.forRoot({
    loader: { provide: TranslateLoader, useClass: I18nFakeLoader },
    parser: { provide: TranslateParser, useClass: I18nParser },
  }),
];

function childWithVisibility(hidden: unknown): KeyValue {
  return { props: { visibility: { hidden } } } as KeyValue;
}

function childWithAuthoredHidden(
  hidden: unknown,
  visibility?: { hidden: unknown }
): KeyValue {
  const props: Record<string, unknown> = { hidden };
  if (visibility !== undefined) props['visibility'] = visibility;
  return { props } as KeyValue;
}

describe('LayoutComponent isHidden (contract v2)', () => {
  let component: LayoutComponent;
  let fixture: ComponentFixture<LayoutComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports,
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(LayoutComponent);
    component = fixture.componentInstance;
  }));

  it('reads only the resolved props.visibility.hidden boolean', () => {
    expect(component.isHidden(childWithVisibility(true))).toBe(true);
    expect(component.isHidden(childWithVisibility(false))).toBe(false);
  });

  it('treats a missing/undefined visibility or non-boolean hidden as visible', () => {
    expect(component.isHidden(childWithVisibility(undefined))).toBe(false);
    expect(component.isHidden(childWithVisibility(null))).toBe(false);
    expect(component.isHidden(childWithVisibility('true'))).toBe(false);
    expect(component.isHidden(childWithVisibility(1))).toBe(false);
  });

  it('treats a missing child/props as visible', () => {
    expect(component.isHidden(undefined as unknown as KeyValue)).toBe(false);
    expect(component.isHidden({} as KeyValue)).toBe(false);
    expect(component.isHidden({ props: {} } as KeyValue)).toBe(false);
  });

  it('never evaluates the authored hidden union (arrays, strings, mappers)', () => {
    // Contract v2: the engine, not the layout, resolves authored metadata. An
    // authored shape alone must never hide a column and must never be invoked.
    const mapper = jest.fn(() => true);
    const throwing = jest.fn(() => {
      throw new Error('mapper should not be called by the layout');
    });
    const authoredShapes = [
      true,
      false,
      ['create'],
      'create',
      mapper,
      throwing,
      null,
      undefined,
      42,
      {},
    ];

    authoredShapes.forEach((hidden) => {
      expect(component.isHidden(childWithAuthoredHidden(hidden))).toBe(false);
    });
    expect(mapper).not.toHaveBeenCalled();
    expect(throwing).not.toHaveBeenCalled();
  });

  it('lets the resolved visibility override any authored hidden value', () => {
    // Authored says hidden, resolved says visible.
    expect(component.isHidden(childWithAuthoredHidden(true, { hidden: false }))).toBe(false);
    // Authored says visible, resolved says hidden.
    expect(component.isHidden(childWithAuthoredHidden(false, { hidden: true }))).toBe(true);
    // Authored operation array for the current op but resolved visible.
    expect(component.isHidden(childWithAuthoredHidden(['create'], { hidden: false }))).toBe(false);
  });

  it('does not throw for any authored hidden shape', () => {
    const throwing = () => {
      throw new Error('mapper failure');
    };
    [true, false, ['create'], 'create', throwing, null, undefined, 42, {}].forEach((hidden) => {
      expect(() => component.isHidden(childWithAuthoredHidden(hidden))).not.toThrow();
    });
  });
});
