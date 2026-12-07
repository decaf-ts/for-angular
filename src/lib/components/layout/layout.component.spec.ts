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

function childWithHidden(hidden: unknown): KeyValue {
  return { props: { hidden } } as KeyValue;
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

  it('treats hidden = true as hidden for any operation', () => {
    expect(component.isHidden(childWithHidden(true), 'create')).toBe(true);
    expect(component.isHidden(childWithHidden(true), 'update')).toBe(true);
    expect(component.isHidden(childWithHidden(true), undefined)).toBe(true);
  });

  it('treats hidden = false as visible', () => {
    expect(component.isHidden(childWithHidden(false), 'create')).toBe(false);
  });

  it('treats hidden = undefined as visible', () => {
    expect(component.isHidden(childWithHidden(undefined), 'create')).toBe(false);
  });

  it('treats hidden = null as visible', () => {
    expect(component.isHidden(childWithHidden(null), 'create')).toBe(false);
  });

  it('treats a missing child/props as visible', () => {
    expect(component.isHidden(undefined as unknown as KeyValue, 'create')).toBe(false);
    expect(component.isHidden({} as KeyValue, 'create')).toBe(false);
    expect(component.isHidden({ props: {} } as KeyValue, 'create')).toBe(false);
  });

  it('matches an array of operations via includes', () => {
    const child = childWithHidden(['create']);
    expect(component.isHidden(child, 'create')).toBe(true);
    expect(component.isHidden(child, 'update')).toBe(false);
  });

  it('matches an exact string operation via equality', () => {
    const child = childWithHidden('create');
    expect(component.isHidden(child, 'create')).toBe(true);
    expect(component.isHidden(child, 'update')).toBe(false);
  });

  it('invokes a mapper function and coerces the result to boolean', () => {
    const child = childWithHidden((operation: string) => operation === 'create');
    expect(component.isHidden(child, 'create')).toBe(true);
    expect(component.isHidden(child, 'update')).toBe(false);
  });

  it('returns false instead of throwing when the mapper function throws', () => {
    const child = childWithHidden(() => {
      throw new Error('mapper failure');
    });
    expect(() => component.isHidden(child, 'create')).not.toThrow();
    expect(component.isHidden(child, 'create')).toBe(false);
  });

  it('treats an unknown hidden shape as visible', () => {
    expect(component.isHidden(childWithHidden(42), 'create')).toBe(false);
    expect(component.isHidden(childWithHidden({}), 'create')).toBe(false);
  });
});
