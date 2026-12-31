import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { DcfBaseDirective } from '../../directives/base/base.directive';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { DcfCardComponent } from '../card/card.component';
import { DcfContainerComponent } from '../container/container.component';
import { DcfEmptyStateComponent } from './empty-state.component';
import { emptyStateTheme } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

describe('DcfEmptyStateComponent', () => {
  it('C24: projects ordered empty-state content into an input-empty card and registers dynamically', async () => {
    await TestBed.configureTestingModule({
      imports: [DcfEmptyStateComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(DcfEmptyStateComponent);
    fixture.componentRef.setInput('title', 'Nothing here');
    fixture.componentRef.setInput('subtitle', 'Create the first record');
    fixture.componentRef.setInput('icon', 'folder-open');
    fixture.componentRef.setInput('className', 'x');
    await fixture.whenStable();
    const cardElement = fixture.nativeElement.querySelector('ngx-decaf-card');
    expect(
      Array.from<Element>(
        cardElement.querySelectorAll('ngx-decaf-icon, ngx-decaf-card-title, ngx-decaf-card-subtitle')
      ).map((element) => element.tagName)
    ).toEqual(['NGX-DECAF-ICON', 'NGX-DECAF-CARD-TITLE', 'NGX-DECAF-CARD-SUBTITLE']);
    expect(cardElement.querySelector('ngx-decaf-card-title')?.textContent).toContain('Nothing here');
    expect(cardElement.querySelector('ngx-decaf-card-subtitle')?.textContent).toContain('Create the first record');
    const card = fixture.debugElement.query(By.directive(DcfCardComponent)).componentInstance;
    expect(card.title()).toBe('');
    expect(card.description()).toBe('');
    expect(card.className()).toBe('x');
    expect(NgxRenderingEngine.components('ngx-decaf-empty-state').constructor).toBe(DcfEmptyStateComponent);
  });

  it('C1: displays the spinner only while refreshing and emits one button action', async () => {
    await TestBed.configureTestingModule({
      imports: [DcfEmptyStateComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(DcfEmptyStateComponent);
    fixture.componentRef.setInput('refreshing', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-skeleton')).not.toBeNull();
    const status = fixture.nativeElement.querySelector('[role="status"][aria-busy="true"]') as HTMLElement;
    expect(status).not.toBeNull();
    expect(status.getAttribute('aria-label')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ngx-decaf-card')).toBeNull();

    fixture.componentRef.setInput('refreshing', false);
    fixture.componentRef.setInput('buttonText', 'Continue');
    fixture.detectChanges();
    // idle: the live region stays mounted but no longer reports busy
    expect(fixture.nativeElement.querySelector('[role="status"]').getAttribute('aria-busy')).toBe('false');
    expect(fixture.nativeElement.querySelector('ngx-decaf-skeleton')).toBeNull();
    const emitted: void[] = [];
    fixture.componentInstance.buttonEvent.subscribe(() => emitted.push(undefined));
    await fixture.componentInstance.handleButtonClick();
    expect(emitted).toHaveLength(1);
  });

  it('C17: DcfEmptyStateComponent extends DcfBaseDirective', async () => {
    await TestBed.configureTestingModule({
      imports: [DcfEmptyStateComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(DcfEmptyStateComponent);
    expect(fixture.componentInstance instanceof DcfBaseDirective).toBe(true);
  });

  it('C18: DcfEmptyStateComponent declares signal inputs for the empty-state configuration with the shipped defaults', async () => {
    await TestBed.configureTestingModule({
      imports: [DcfEmptyStateComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(DcfEmptyStateComponent);
    expect(fixture.componentInstance.title()).toBe('');
    expect(fixture.componentInstance.subtitle()).toBe('');
    expect(fixture.componentInstance.icon()).toBe('folder-open');
    expect(fixture.componentInstance.showIcon()).toBe(true);
    expect(fixture.componentInstance.buttonText()).toBe('');
    expect(fixture.componentInstance.titleColor()).toBe('');
    expect(fixture.componentInstance.subtitleColor()).toBe('');
    expect(fixture.componentInstance.iconSize()).toBe('large');
    expect(fixture.componentInstance.iconColor()).toBe('medium');
    expect(fixture.componentInstance.fill()).toBe('solid');
    expect(fixture.componentInstance.color()).toBe('primary');
    expect(fixture.componentInstance.size()).toBe('default');
    expect(fixture.componentInstance.searchValue()).toBe('');
    expect(fixture.componentInstance.buttonLink()).toBeUndefined();
  });

  it('C19: DcfEmptyStateComponent interpolates the search term into the translated subtitle and Angular sanitizes the bound HTML', async () => {
    await TestBed.configureTestingModule({
      imports: [DcfEmptyStateComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      'component.empty_state.search_subtitle': 'No results for {{0}} <b onclick="steal()">bold</b>',
    });
    await firstValueFrom(translate.use('en'));
    const fixture = TestBed.createComponent(DcfEmptyStateComponent);
    fixture.componentRef.setInput('subtitle', 'component.empty_state.search_subtitle');
    fixture.componentRef.setInput('searchValue', 'needle');
    await fixture.whenStable();
    fixture.detectChanges();
    const span = fixture.nativeElement.querySelector('ngx-decaf-card-subtitle span');
    expect(span.innerHTML).toContain('No results for');
    expect(span.innerHTML).toContain('needle');
    const bold = span.querySelector('b');
    expect(bold).not.toBeNull();
    expect(bold.getAttribute('onclick')).toBeNull();
  });

  it('search term renders as text: hostile markup is escaped before interpolation (C10)', async () => {
    await TestBed.configureTestingModule({
      imports: [DcfEmptyStateComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      'component.empty_state.search_subtitle': 'No results for {{0}}',
    });
    await firstValueFrom(translate.use('en'));
    const fixture = TestBed.createComponent(DcfEmptyStateComponent);
    fixture.componentRef.setInput('subtitle', 'component.empty_state.search_subtitle');
    fixture.componentRef.setInput('searchValue', '<img src=x onerror=alert(1)>');
    await fixture.whenStable();
    fixture.detectChanges();
    const span = fixture.nativeElement.querySelector('ngx-decaf-card-subtitle span');
    expect(span.querySelector('img')).toBeNull();
    expect(span.querySelector('[onerror]')).toBeNull();
    expect(span.textContent).toContain('<img src=x onerror=alert(1)>');
  });

  it('C21: DcfEmptyStateComponent navigates via the router on button click with a string buttonLink', async () => {
    await TestBed.configureTestingModule({
      imports: [DcfEmptyStateComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(DcfEmptyStateComponent);
    const router = TestBed.inject(Router);
    const spy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.componentRef.setInput('buttonText', 'Go');
    fixture.componentRef.setInput('buttonLink', '/items');
    const emitted: void[] = [];
    fixture.componentInstance.buttonEvent.subscribe(() => emitted.push(undefined));
    await fixture.componentInstance.handleButtonClick();
    expect(spy).toHaveBeenCalledWith(['/items']);
    expect(emitted).toHaveLength(1);
  });

  it('C22: DcfEmptyStateComponent invokes the registered callback on button click with a function buttonLink', async () => {
    await TestBed.configureTestingModule({
      imports: [DcfEmptyStateComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(DcfEmptyStateComponent);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const link = vi.fn();
    fixture.componentRef.setInput('buttonText', 'Go');
    fixture.componentRef.setInput('buttonLink', link);
    await fixture.componentInstance.handleButtonClick();
    expect(link).toHaveBeenCalledTimes(1);
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('C23: DcfEmptyStateComponent is exported from the components and public-apis barrels', async () => {
    const barrel = await import('../index');
    const publicApis = await import('../../public-apis');
    expect(barrel.DcfEmptyStateComponent).toBe(DcfEmptyStateComponent);
    expect(publicApis.DcfEmptyStateComponent).toBe(DcfEmptyStateComponent);
  });

  it('C24: the components barrel re-exports all three Phase 3 components', async () => {
    const barrel = await import('../index');
    expect(barrel.DcfContainerComponent).toBe(DcfContainerComponent);
    expect(barrel.DcfCardComponent).toBe(DcfCardComponent);
    expect(barrel.DcfEmptyStateComponent).toBe(DcfEmptyStateComponent);
  });

  it('C25: public-apis.ts re-exports all three Phase 3 components', async () => {
    const publicApis = await import('../../public-apis');
    expect(publicApis.DcfContainerComponent).toBe(DcfContainerComponent);
    expect(publicApis.DcfCardComponent).toBe(DcfCardComponent);
    expect(publicApis.DcfEmptyStateComponent).toBe(DcfEmptyStateComponent);
  });

  it('C26: Phase 3 Quality Gate - engine registration and barrel resolution for all three Phase 3 components', async () => {
    expect(NgxRenderingEngine.components('ngx-decaf-container').constructor).toBe(DcfContainerComponent);
    expect(NgxRenderingEngine.components('ngx-decaf-card').constructor).toBe(DcfCardComponent);
    expect(NgxRenderingEngine.components('ngx-decaf-empty-state').constructor).toBe(DcfEmptyStateComponent);
    const barrel = await import('../index');
    const publicApis = await import('../../public-apis');
    expect(barrel.DcfContainerComponent).toBe(DcfContainerComponent);
    expect(barrel.DcfCardComponent).toBe(DcfCardComponent);
    expect(barrel.DcfEmptyStateComponent).toBe(DcfEmptyStateComponent);
    expect(publicApis.DcfContainerComponent).toBe(DcfContainerComponent);
    expect(publicApis.DcfCardComponent).toBe(DcfCardComponent);
    expect(publicApis.DcfEmptyStateComponent).toBe(DcfEmptyStateComponent);
  });

  describe('emptyStateTheme contract', () => {
    let fixture: ComponentFixture<DcfEmptyStateComponent>;

    beforeEach(async () => {
      await TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [DcfEmptyStateComponent, TranslateModule.forRoot()],
        providers: [provideRouter([])],
      }).compileComponents();
      fixture = TestBed.createComponent(DcfEmptyStateComponent);
    });

    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the fixture subtree for an element whose class list contains all tokens
     * of the given class string, proving the slot renders token-complete through the DOM.
     * @param {string} classes - The theme slot class string.
     * @return {HTMLElement | null} The matching element, or null when absent.
     */
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ');
      const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
      return all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
    }

    /**
     * @description Asserts a theme slot renders token-complete on a single element.
     * @param {string} classes - The theme slot class string.
     * @return {void} Throws when no element carries every token.
     */
    function expectSlotRendered(classes: string): void {
      const el = elementWithClasses(classes);
      expect(el, `slot not rendered: "${classes}"`).toBeTruthy();
      for (const token of classes.split(' ')) {
        expect(el?.classList.contains(token)).toBe(true);
      }
    }

    it('renders the spinner container slot while refreshing', () => {
      fixture.componentRef.setInput('refreshing', true);
      fixture.detectChanges();
      expectSlotRendered(emptyStateTheme.spinnerContainer);
    });

    it('renders the spinner container slot while the card shows', () => {
      fixture.componentRef.setInput('title', 'Nothing here');
      fixture.detectChanges();
      expectSlotRendered(emptyStateTheme.spinnerContainer);
    });

    it('renders the action button slot for every size so a wrapped label grows the pill (BUG-10-12-2026-01)', () => {
      fixture.componentRef.setInput('buttonText', 'Start new chat');
      const sizes = ['small', 'default', 'large'] as const;
      for (const size of sizes) {
        fixture.componentRef.setInput('size', size);
        fixture.detectChanges();
        const button = fixture.nativeElement.querySelector('ngx-decaf-button button') as HTMLButtonElement;
        expect(button, `action button missing for size "${size}"`).toBeTruthy();
        expectSlotRendered(emptyStateTheme.actionButton[size]);
        for (const token of emptyStateTheme.actionButton[size].split(' ')) {
          expect(button.classList.contains(token), `size "${size}" is missing "${token}"`).toBe(true);
        }
        expect(emptyStateTheme.actionButton[size], `size "${size}" keeps a fixed height`).not.toMatch(
          /(^|\s)h-(10|\[34px\])/
        );
        expect(emptyStateTheme.actionButton[size], `size "${size}" reads the control token`).toContain(
          '--dcf-control-height'
        );
      }
      expect(emptyStateTheme.actionButton.default).toBe('h-auto min-h-(--dcf-control-height)');
      expect(emptyStateTheme.actionButton.small).toBe('h-auto min-h-[calc(var(--dcf-control-height)-0.5rem)]');
      expect(emptyStateTheme.actionButton.large).toBe('h-auto min-h-[calc(var(--dcf-control-height)+0.75rem)]');
    });
  });

  it('DcfEmptyStateComponent theme input overrides every theme slot', async () => {
    await TestBed.configureTestingModule({
      imports: [DcfEmptyStateComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const emptyFixture = TestBed.createComponent(DcfEmptyStateComponent);
    emptyFixture.detectChanges();
    expectThemeOverrideRendered(emptyFixture);
  });
});
