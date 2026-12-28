import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { provideTestEngine } from '../../../tests/TestEngine';
import { DcfLayoutComponent } from '../layout/layout.component';
import { DcfSectionComponent } from './section.component';
import { sectionTheme } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

describe('DcfSectionComponent', () => {
  async function createSection(inputs: Record<string, unknown> = {}) {
    await TestBed.configureTestingModule({
      imports: [DcfSectionComponent, TranslateModule.forRoot()],
      providers: [provideRouter([]), provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
    const fixture = TestBed.createComponent(DcfSectionComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  const root = (host: HTMLElement) => host.querySelector('[data-testid="section"]') as HTMLElement;

  const has = (el: HTMLElement, classes: string) => classes.split(' ').every((token) => el.classList.contains(token));

  it('renders only the themed root, no frame and no padding by default', async () => {
    const el = root((await createSection()).nativeElement);
    expect(has(el, sectionTheme.root)).toBe(true);
    expect(has(el, 'border')).toBe(false);
    expect(has(el, 'rounded-md')).toBe(false);
    expect(has(el, 'p-3')).toBe(false);
  });

  it('turns the whole frame on with framed and each part off with its own knob', async () => {
    const framed = root((await createSection({ framed: true })).nativeElement);
    expect(has(framed, sectionTheme.outline)).toBe(true);
    expect(has(framed, sectionTheme.rounded)).toBe(true);
    expect(has(framed, sectionTheme.padding('default'))).toBe(true);
    TestBed.resetTestingModule();
    const off = root(
      (await createSection({ framed: true, outline: false, rounded: false, padding: 'blank' })).nativeElement
    );
    expect(has(off, 'border')).toBe(false);
    expect(has(off, 'rounded-md')).toBe(false);
    expect(has(off, 'p-3')).toBe(false);
  });

  it('turns single frame parts on without framed and maps every padding scale', async () => {
    const el = root((await createSection({ outline: true })).nativeElement);
    expect(has(el, sectionTheme.outline)).toBe(true);
    expect(has(el, 'rounded-md')).toBe(false);
    expect(sectionTheme.padding('blank')).toBe('');
    expect(sectionTheme.padding('small')).toBe('p-2');
    expect(sectionTheme.padding('default')).toBe('p-3');
    expect(sectionTheme.padding('large')).toBe('p-6');
  });

  it('appends the caller className to the root', async () => {
    const { nativeElement } = await createSection({ className: 'mt-4 custom-section' });
    expect(root(nativeElement).classList.contains('mt-4')).toBe(true);
    expect(root(nativeElement).classList.contains('custom-section')).toBe(true);
    expect(root(nativeElement).classList.contains('dcf-section')).toBe(true);
  });

  it('forwards the layout slot, centering, match, gap and borders to the inner layout', async () => {
    const fixture = await createSection({ match: true, borders: true, gap: 'large' });
    const layout = fixture.debugElement.query(By.directive(DcfLayoutComponent)).componentInstance as DcfLayoutComponent;
    expect(layout.className()).toBe(`${sectionTheme.layout} ${sectionTheme.match}`);
    expect(layout.match()).toBe(true);
    expect(layout.borders()).toBe(true);
    expect(layout.gap()).toBe('large');
  });

  it('forwards flexMode to the inner layout and falls back to grid when unset', async () => {
    const grid = await createSection();
    const gridLayout = grid.debugElement.query(By.directive(DcfLayoutComponent))
      .componentInstance as DcfLayoutComponent;
    expect(gridLayout.flexMode()).toBe(false);
    TestBed.resetTestingModule();
    const flex = await createSection({ flexMode: true });
    const flexLayout = flex.debugElement.query(By.directive(DcfLayoutComponent))
      .componentInstance as DcfLayoutComponent;
    expect(flexLayout.flexMode()).toBe(true);
  });

  it('applies the flex slot classes only in flex mode and lets a theme override replace them', async () => {
    const tokens = sectionTheme.flex.split(' ').filter(Boolean);
    const classesOf = async (inputs: Record<string, unknown>): Promise<string[]> => {
      const fixture = await createSection(inputs);
      const layout = fixture.debugElement.query(By.directive(DcfLayoutComponent))
        .componentInstance as DcfLayoutComponent;
      const classes = layout.className().split(' ').filter(Boolean);
      TestBed.resetTestingModule();
      return classes;
    };
    const flexClasses = await classesOf({ flexMode: true });
    expect(tokens.every((token) => flexClasses.includes(token))).toBe(true);
    const gridClasses = await classesOf({ flexMode: false });
    expect(tokens.some((token) => gridClasses.includes(token))).toBe(false);
    const noClasses = await classesOf({});
    expect(tokens.some((token) => noClasses.includes(token))).toBe(false);
    const overridden = await classesOf({ flexMode: true, theme: { flex: 'flex-slot-a flex-slot-b' } });
    expect(overridden).toContain('flex-slot-a');
    expect(overridden).toContain('flex-slot-b');
    expect(tokens.some((token) => overridden.includes(token))).toBe(false);
  });

  it('drops the centering class when centered is false', async () => {
    const fixture = await createSection({ centered: false });
    const layout = fixture.debugElement.query(By.directive(DcfLayoutComponent)).componentInstance as DcfLayoutComponent;
    expect(layout.className()).toBe(sectionTheme.layout);
  });

  it('carries the uid on the host only, so no page renders the same id twice', async () => {
    const { nativeElement } = await createSection({ uid: 'S1' });
    expect(nativeElement.id).toBe('S1');
    expect(nativeElement.querySelectorAll('#S1').length).toBe(0);
    expect(root(nativeElement).hasAttribute('id')).toBe(false);
  });

  it('DcfSectionComponent theme input overrides every theme slot', async () => {
    const fixture = await createSection();
    expectThemeOverrideRendered(fixture);
  });
});
