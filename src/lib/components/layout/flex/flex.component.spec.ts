import { TestBed } from '@angular/core/testing';
import { DcfFlexComponent } from './flex.component';

describe('DcfFlexComponent', () => {
  it('C8: applies only configured flex modifier classes', async () => {
    const fixture = TestBed.createComponent(DcfFlexComponent);
    await fixture.whenStable();
    expect(fixture.nativeElement.className).toBe('dcf-flex');
    fixture.componentRef.setInput('justify', 'between');
    fixture.componentRef.setInput('align', 'middle');
    fixture.componentRef.setInput('direction', 'column');
    fixture.componentRef.setInput('wrap', 'wrap');
    await fixture.whenStable();
    expect(
      ['dcf-flex', 'dcf-flex-between', 'dcf-flex-middle', 'dcf-flex-column', 'dcf-flex-wrap'].every((name) =>
        fixture.nativeElement.classList.contains(name)
      )
    ).toBe(true);
  });
});
