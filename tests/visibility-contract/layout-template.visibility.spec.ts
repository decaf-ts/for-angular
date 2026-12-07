import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular/standalone';
import { TranslateLoader, TranslateModule, TranslateParser } from '@ngx-translate/core';
import { ForAngularCommonModule } from '../../src/lib/for-angular-common.module';
import { I18nFakeLoader, I18nParser } from '../../src/lib/i18n';
import { LayoutComponent } from '../../src/lib/components/layout/layout.component';
import { KeyValue } from '../../src/lib/engine/types';

/**
 * SAA-3061 item 1 — real `ngx-decaf-layout` template rendering against the
 * contract-v2 workspace build.
 *
 * The template binds `[class.dcf-hidden]="isHidden(child)"`, and `isHidden`
 * reads only the engine-resolved `child.props.visibility.hidden`. Authored
 * `props.hidden` unions are no longer evaluated here (those now belong to the
 * engine-level assertions); the layout must never invoke an authored mapper.
 */

const navControllerMock = {
  navigateRoot: jest.fn(),
  navigateForward: jest.fn(),
  navigateBack: jest.fn(),
  navigate: jest.fn(),
};

const IMPORTED = [
  ForAngularCommonModule,
  LayoutComponent,
  TranslateModule.forRoot({
    loader: { provide: TranslateLoader, useClass: I18nFakeLoader },
    parser: { provide: TranslateParser, useClass: I18nParser },
  }),
];

function iconChild(
  visibility: { hidden?: unknown } | undefined,
  authoredHidden?: unknown
): KeyValue {
  const props: Record<string, unknown> = { name: 'ti-eye' };
  if (visibility !== undefined) props['visibility'] = visibility;
  if (authoredHidden !== undefined) props['hidden'] = authoredHidden;
  return { tag: 'ngx-decaf-icon', props } as KeyValue;
}

async function renderLayout(children: KeyValue[]): Promise<ComponentFixture<LayoutComponent>> {
  const fixture = TestBed.createComponent(LayoutComponent);
  const component = fixture.componentInstance;
  component.children = children;
  component.rows = 1;
  component.cols = 1;

  fixture.detectChanges(); // ngOnInit builds rows synchronously
  await fixture.whenStable();
  await Promise.resolve();
  fixture.detectChanges();
  return fixture;
}

function columns(fixture: ComponentFixture<LayoutComponent>): HTMLElement[] {
  return Array.from(fixture.nativeElement.querySelectorAll('.dcf-grid-col')) as HTMLElement[];
}

describe('ngx-decaf-layout visibility template binding (contract v2)', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: IMPORTED,
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    }).compileComponents();
  }));

  it('renders dcf-hidden from props.visibility.hidden only', async () => {
    const fixture = await renderLayout([
      iconChild({ hidden: true }),
      iconChild({ hidden: false }),
      iconChild(undefined),
      iconChild({ hidden: 'true' }),
    ]);

    const cols = columns(fixture);
    expect(cols).toHaveLength(4);
    expect(cols.map((col) => col.classList.contains('dcf-hidden'))).toEqual([
      true,
      false,
      false,
      false,
    ]);
    expect(cols.every((col) => !!col.querySelector('ngx-decaf-icon'))).toBe(true);
  });

  it('ignores authored hidden shapes and never invokes an authored mapper', async () => {
    const mapper = jest.fn(() => true);
    const throwing = jest.fn(() => {
      throw new Error('layout must not evaluate authored hidden');
    });

    const fixture = await renderLayout([
      iconChild({ hidden: false }, true),
      iconChild({ hidden: false }, ['create']),
      iconChild({ hidden: false }, 'create'),
      iconChild({ hidden: false }, mapper),
      iconChild({ hidden: false }, throwing),
      iconChild({ hidden: true }, false),
    ]);

    const cols = columns(fixture);
    expect(cols.map((col) => col.classList.contains('dcf-hidden'))).toEqual([
      false,
      false,
      false,
      false,
      false,
      true,
    ]);
    expect(mapper).not.toHaveBeenCalled();
    expect(throwing).not.toHaveBeenCalled();
  });

  it('does not throw and never emits a hidden.includes TypeError for any authored shape', async () => {
    const componentFixture = await renderLayout([iconChild({ hidden: false }, undefined)]);
    const component = componentFixture.componentInstance;
    const authoredShapes: unknown[] = [
      true,
      false,
      undefined,
      null,
      ['create'],
      'create',
      () => true,
      () => {
        throw new Error('mapper failure');
      },
      42,
      {},
    ];
    authoredShapes.forEach((hidden) => {
      expect(() => component.isHidden(iconChild(undefined, hidden))).not.toThrow();
    });
  });

  it('batch-create: hidden fields never truncate the row and later columns still render', async () => {
    // PTP product-create shape: a hidden field must not abort change detection
    // or drop any later column.
    const children = [
      iconChild({ hidden: false }),
      iconChild({ hidden: true }),
      iconChild({ hidden: false }),
      iconChild({ hidden: false }),
      iconChild({ hidden: true }),
      iconChild({ hidden: false }),
    ];

    const fixture = await renderLayout(children);
    const cols = columns(fixture);
    expect(cols).toHaveLength(children.length);

    const hiddenCount = cols.filter((col) => col.classList.contains('dcf-hidden')).length;
    expect(hiddenCount).toBe(2);
    cols.forEach((col, index) => {
      expect({ index, rendered: !!col.querySelector('ngx-decaf-icon') }).toEqual({
        index,
        rendered: true,
      });
    });
  });
});
