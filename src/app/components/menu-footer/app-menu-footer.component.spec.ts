/**
 * @module app/components/menu-footer/app-menu-footer.component.spec
 * @description Contract spec of the application menu footer.
 * @summary Proves the logout button rendering, the translated label, the logout behavior
 * (window `loggedUser` cleared + navigation to `/login`), the collapsed-rail icon-only mode
 * with its accessible name, and the theme contract (every slot rendered).
 */
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { NgxMenuService } from '../../../lib/services/menu/menu.service';
import { getOnWindow, setOnWindow } from '../../../lib/shared/helpers';
import { AppMenuFooterComponent } from './app-menu-footer.component';
import { appMenuFooterTheme } from './theme';

describe('AppMenuFooterComponent', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<AppMenuFooterComponent>>;

  const innerButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('button') as HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppMenuFooterComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { menu: { logout: 'Logout' } }, true);
    await firstValueFrom(translate.use('en'));
    fixture = TestBed.createComponent(AppMenuFooterComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    setOnWindow('loggedUser', undefined);
  });

  it('renders the kit logout button with the translated label', () => {
    const button = innerButton();
    expect(button).toBeTruthy();
    const label = fixture.nativeElement.querySelector('.dcf-app-menu-footer__label') as HTMLElement | null;
    expect(label?.textContent?.trim()).toBe('Logout');
    // The visible label names the control; no aria-label attribute is needed while expanded.
    expect(button.getAttribute('aria-label')).toBe('Logout');
  });

  it('renders the sprite logout icon inheriting currentColor (no palette color input)', () => {
    const icon = fixture.nativeElement.querySelector('ngx-decaf-icon') as HTMLElement | null;
    expect(icon).toBeTruthy();
    // Without a palette color input the glyph follows the button's currentColor in both palettes.
    expect(icon?.className).toContain('dcf-app-menu-footer__icon');
    expect(icon?.hasAttribute('ng-reflect-color')).toBe(false);
  });

  it('clicking the button clears the logged user and navigates to /login', async () => {
    setOnWindow('loggedUser', 'ada');
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    innerButton().click();
    await vi.waitFor(() => expect(navigate).toHaveBeenCalled());

    expect(navigate).toHaveBeenCalledWith(['/login']);
    expect(getOnWindow('loggedUser')).toBeUndefined();
    navigate.mockRestore();
  });

  it('collapsed rail renders the icon only with the translated accessible name and visible focus ring classes', async () => {
    const menuService = TestBed.inject(NgxMenuService);
    menuService.collapsed.set(true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.dcf-app-menu-footer__label')).toBeNull();
    expect(innerButton().getAttribute('aria-label')).toBe('Logout');
    // Focus visibility comes from the kit button's own focus-visible ring classes.
    expect(innerButton().className).toContain('focus-visible:ring-2');
  });

  it('theme contract: every slot is rendered through the DOM', () => {
    expectSlotRendered(fixture.nativeElement as HTMLElement, appMenuFooterTheme.root);
    expectSlotRendered(fixture.nativeElement as HTMLElement, appMenuFooterTheme.icon);
    expectSlotRendered(fixture.nativeElement as HTMLElement, appMenuFooterTheme.label);
  });
});

/**
 * @description Asserts one element in the rendered tree carries every class token of a slot.
 * @summary Mirrors the repository `expectSlotRendered` helper (filters empty tokens, L-048).
 * @param {HTMLElement} root - Rendered root of the fixture.
 * @param {string} classes - Theme slot class string.
 * @return {void}
 */
function expectSlotRendered(root: HTMLElement, classes: string): void {
  const tokens = classes.split(' ').filter(Boolean);
  const element = Array.from(root.querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(element, `theme slot rendered: ${classes}`).toBeTruthy();
  for (const token of tokens) expect(element?.classList.contains(token), `theme token: ${token}`).toBe(true);
}
