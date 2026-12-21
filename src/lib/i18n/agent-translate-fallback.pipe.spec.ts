import { describe, expect, it, vi } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { AgentTranslateFallbackPipe } from './agent-translate-fallback.pipe';

@Component({
  standalone: true,
  imports: [AgentTranslateFallbackPipe],
  template: `{{ key() | translateFallback: 'the fallback' }}`,
})
class TranslateFallbackHost {
  readonly key = signal<string | undefined>('agent.chat.title');
}

function mountHost(providers: unknown[] = []): ComponentFixture<TranslateFallbackHost> {
  TestBed.configureTestingModule({
    imports: [TranslateFallbackHost],
    providers,
  });
  return TestBed.createComponent(TranslateFallbackHost);
}

describe('AgentTranslateFallbackPipe', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('resolves the key through the translate service', () => {
    const instant = vi.fn().mockReturnValue('translated title');
    const fixture = mountHost([{ provide: TranslateService, useValue: { instant } }]);
    fixture.detectChanges();

    expect(instant).toHaveBeenCalledWith('agent.chat.title');
    expect(fixture.nativeElement.textContent.trim()).toBe('translated title');
  });

  it('returns the fallback when the translate service cannot resolve the key', () => {
    const instant = vi.fn().mockImplementation((key: string) => key);
    const fixture = mountHost([{ provide: TranslateService, useValue: { instant } }]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent.trim()).toBe('the fallback');
  });

  it('returns the fallback for an undefined key without consulting the service', () => {
    const instant = vi.fn();
    const fixture = mountHost([{ provide: TranslateService, useValue: { instant } }]);
    fixture.componentInstance.key.set(undefined);
    fixture.detectChanges();

    expect(instant).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent.trim()).toBe('the fallback');
  });

  it('reacts to key changes (impure pipe)', () => {
    const instant = vi.fn().mockReturnValue('translated title');
    const fixture = mountHost([{ provide: TranslateService, useValue: { instant } }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent.trim()).toBe('translated title');

    fixture.componentInstance.key.set('agent.chat.typing');
    fixture.detectChanges();

    expect(instant).toHaveBeenCalledWith('agent.chat.typing');
    expect(fixture.nativeElement.textContent.trim()).toBe('translated title');
  });

  it('falls back when the application provides no TranslateService', () => {
    const fixture = mountHost();
    fixture.detectChanges();

    expect(TestBed.inject(TranslateService, null)).toBeNull();
    expect(fixture.nativeElement.textContent.trim()).toBe('the fallback');
  });
});
