import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NgxRenderingEngine } from '../../../engine/NgxRenderingEngine';
import { DcfColComponent } from '../col/col.component';
import { DcfFlexComponent } from '../flex/flex.component';
import { DcfGridComponent } from './grid.component';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

@Component({
  imports: [DcfGridComponent, DcfColComponent],
  template: `<ngx-decaf-grid gap="small" [match]="true"><ngx-decaf-col /></ngx-decaf-grid>`,
})
class GridHostComponent {}

describe('DcfGridComponent', () => {
  it('C6: applies grid classes and keeps projected cols direct', async () => {
    const fixture = TestBed.createComponent(GridHostComponent);
    await fixture.whenStable();
    const grid = fixture.nativeElement.querySelector('ngx-decaf-grid');
    expect(grid.classList.contains('dcf-grid')).toBe(true);
    expect(grid.classList.contains('dcf-grid-small')).toBe(true);
    expect(grid.classList.contains('dcf-grid-match')).toBe(true);
    expect(grid.querySelector(':scope > ngx-decaf-col')).toBeTruthy();
  });

  it('C7: applies optional modifiers and preserves the small default', async () => {
    const fixture = TestBed.createComponent(DcfGridComponent);
    fixture.componentRef.setInput('divider', true);
    fixture.componentRef.setInput('bordered', true);
    fixture.componentRef.setInput('childWidth', '1-3');
    await fixture.whenStable();
    expect(fixture.nativeElement.className).toContain('dcf-grid-small');
    expect(fixture.nativeElement.className).toContain('dcf-grid-divider');
    expect(fixture.nativeElement.className).toContain('dcf-grid-bordered');
    expect(fixture.nativeElement.className).toContain('dcf-child-width-1-3');
    fixture.componentRef.setInput('gap', '');
    await fixture.whenStable();
    expect(fixture.nativeElement.className).not.toMatch(/dcf-grid-(small|collapse|medium|large)/);
  });

  it('C11: registers grid, flex and col under their selectors', () => {
    expect(NgxRenderingEngine.components('ngx-decaf-grid').constructor).toBe(DcfGridComponent);
    expect(NgxRenderingEngine.components('ngx-decaf-flex').constructor).toBe(DcfFlexComponent);
    expect(NgxRenderingEngine.components('ngx-decaf-col').constructor).toBe(DcfColComponent);
  });

  it('DcfGridComponent theme input overrides every theme slot', () => {
    const fixture = TestBed.createComponent(DcfGridComponent);
    fixture.componentRef.setInput('gap', 'small');
    fixture.detectChanges();
    expectThemeOverrideRendered(fixture);
  });
});
