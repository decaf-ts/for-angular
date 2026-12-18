import { TestBed } from '@angular/core/testing';
import { DcfFlexComponent } from '../flex/flex.component';
import { DcfGridComponent } from '../grid/grid.component';
import { DcfColComponent } from './col.component';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

describe('DcfColComponent', () => {
  it('C9: maps widths and all named breakpoints', async () => {
    const fixture = TestBed.createComponent(DcfColComponent);
    fixture.componentRef.setInput('width', 'half');
    fixture.componentRef.setInput('breakpoint', 'large');
    await fixture.whenStable();
    expect(fixture.nativeElement.classList.contains('dcf-width-1-2@l')).toBe(true);
    for (const [breakpoint, suffix] of Object.entries({ small: 's', medium: 'm', large: 'l', xlarge: 'xl' })) {
      fixture.componentRef.setInput('breakpoint', breakpoint);
      await fixture.whenStable();
      expect(fixture.nativeElement.classList.contains(`dcf-width-1-2@${suffix}`)).toBe(true);
    }
    fixture.componentRef.setInput('width', '');
    await fixture.whenStable();
    expect(fixture.nativeElement.className).not.toContain('dcf-width-');
  });

  it('C10: applies visibility, first-column and caller classes to every host', async () => {
    const col = TestBed.createComponent(DcfColComponent);
    col.componentRef.setInput('hidden', true);
    col.componentRef.setInput('first', true);
    col.componentRef.setInput('className', 'x y');
    const grid = TestBed.createComponent(DcfGridComponent);
    grid.componentRef.setInput('className', 'x y');
    const flex = TestBed.createComponent(DcfFlexComponent);
    flex.componentRef.setInput('className', 'x y');
    await Promise.all([col.whenStable(), grid.whenStable(), flex.whenStable()]);
    expect(col.nativeElement.className).toContain('dcf-hidden');
    expect(col.nativeElement.className).toContain('dcf-first-column');
    expect([col, grid, flex].every((fixture) => fixture.nativeElement.className.includes('x y'))).toBe(true);
  });

  it('DcfColComponent theme input overrides every theme slot', () => {
    const fixture = TestBed.createComponent(DcfColComponent);
    fixture.detectChanges();
    expectThemeOverrideRendered(fixture);
  });
});
