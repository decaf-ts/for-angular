import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular/standalone';
import { TranslateLoader, TranslateModule, TranslateParser } from '@ngx-translate/core';
import { ResolvedFieldDefinition } from '@decaf-ts/ui-decorators';
import { ForAngularCommonModule } from '../../for-angular-common.module';
import { I18nFakeLoader, I18nParser } from '../../i18n';
import { AngularFieldDefinition } from '../../engine/types';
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

type LayoutChild = {
  props: ResolvedFieldDefinition<AngularFieldDefinition>['props'];
};

function childWithVisibility(hidden: boolean): LayoutChild {
  return { props: { visibility: { hidden } } } as LayoutChild;
}

function childWithAuthoredHidden(
  hidden: unknown,
  resolved = false
): LayoutChild {
  return {
    props: { hidden, visibility: { hidden: resolved } },
  } as LayoutChild;
}

describe('LayoutComponent isHidden', () => {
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

  it('never evaluates the authored hidden union (arrays, strings, mappers)', () => {
    // The engine, not the layout, resolves authored metadata. An authored
    // shape alone must never hide a column and must never be invoked.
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

  it('returns the resolved visibility regardless of authored hidden', () => {
    expect(component.isHidden(childWithAuthoredHidden(true, false))).toBe(false);
    expect(component.isHidden(childWithAuthoredHidden(false, true))).toBe(true);
    expect(component.isHidden(childWithAuthoredHidden(['create'], false))).toBe(false);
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
