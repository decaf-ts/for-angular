import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { vi } from 'vitest';
import { I18nFakeLoader } from '@decaf-ts/for-angular';
import { DcfCronBuilderComponent } from './cron-builder.component';

describe('DcfCronBuilderComponent lazy cronstrue loading', () => {
  let component: DcfCronBuilderComponent;
  let fixture: ComponentFixture<DcfCronBuilderComponent>;

  function importer(): { importCronstrue(): Promise<typeof import('cronstrue/i18n')> } {
    return component as unknown as { importCronstrue(): Promise<typeof import('cronstrue/i18n')> };
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DcfCronBuilderComponent,
        TranslateModule.forRoot({
          loader: { provide: TranslateLoader, useClass: I18nFakeLoader },
        }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DcfCronBuilderComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('describeCron', false);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.restoreAllMocks();
  });

  it('does not import cronstrue when descriptions are off and no chip needs one', () => {
    const importModule = vi.spyOn(importer(), 'importCronstrue');

    fixture.detectChanges();

    expect(importModule).not.toHaveBeenCalled();
    expect(component.displayedSchedule()).toBe('0 9 * * *');
  });

  it('falls back to the raw expression after import failure and retries on the next description', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const importModule = vi
      .spyOn(importer(), 'importCronstrue')
      .mockRejectedValueOnce(new Error('cronstrue import failed'))
      .mockImplementation(() => import('cronstrue/i18n'));
    fixture.componentRef.setInput('describeCron', true);
    fixture.detectChanges();
    component.displayedSchedule.set('pending');
    component.applyDailyAt(9);

    await vi.waitFor(() => expect(importModule).toHaveBeenCalledTimes(1));
    await vi.waitFor(() => expect(component.displayedSchedule()).toBe('0 9 * * *'));

    component.applyDailyAt(10);
    await vi.waitFor(() => expect(component.displayedSchedule()).toBe('At 10:00'));
    expect(importModule).toHaveBeenCalledTimes(2);
  });

  it('updates accumulated chips after their synchronous raw fallback', async () => {
    fixture.componentRef.setInput('multiple', true);
    fixture.detectChanges();
    component.applyDailyAt(14);
    component.handleAddAnother();
    const importModule = vi.spyOn(importer(), 'importCronstrue');
    fixture.detectChanges();

    expect(component.describeAccumulatedCron(component.accumulatedCrons()[0])).toBe('0 14 * * *');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('At 14:00');
    });
    expect(importModule).toHaveBeenCalledTimes(1);
  });

  it('drops stale refresh results and ignores a result after destruction', async () => {
    const pending = new Map<string, (description: string) => void>();
    const describer = component as unknown as {
      describeCronExpression(cron: string): Promise<string>;
    };
    vi.spyOn(describer, 'describeCronExpression').mockImplementation(
      (cron) => new Promise((resolve) => pending.set(cron, resolve))
    );
    fixture.componentRef.setInput('describeCron', true);

    component.applyDailyAt(9);
    component.applyDailyAt(10);
    pending.get('0 10 * * *')?.('newest description');
    await vi.waitFor(() => expect(component.displayedSchedule()).toBe('newest description'));
    pending.get('0 9 * * *')?.('stale description');
    await vi.waitFor(() => expect(component.displayedSchedule()).toBe('newest description'));

    component.applyDailyAt(11);
    fixture.destroy();
    pending.get('0 11 * * *')?.('after destroy');
    await Promise.resolve();
    expect(component.displayedSchedule()).toBe('newest description');
  });
});
