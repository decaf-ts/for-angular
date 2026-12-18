/**
 * @module lib/components/utils/not-found/not-found.component
 * @description Standalone 404 not-found page component.
 * @summary Ported from the @saaskit/utils frontend sample (`pages/not-found`): full-screen
 * error state with the 404 artwork inlined (no external asset dependency), a themed back
 * button and translatable copy. Render it on a `**` wildcard route to handle unknown URLs.
 */
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { DcfButtonComponent } from '../../button/button.component';
import { mergeTheme } from '../../../shared/helpers';
import type { INotFoundTheme } from './theme';
import { notFoundTheme } from './theme';

/**
 * @description Standalone not-found (404) page component.
 * @summary Shows the translatable ERROR heading, the inline 404 artwork painted with the
 * design's danger color, an explanatory message and a back-home {@link DcfButtonComponent}.
 * The footer line only renders when {@link DcfNotFoundComponent.appName} is set.
 * @class DcfNotFoundComponent
 * @example
 * ```typescript
 * { path: '**', loadComponent: () => import('@decaf-ts/for-angular').then((m) => m.DcfNotFoundComponent) }
 * ```
 * @example
 * ```html
 * <ngx-decaf-not-found appName="SaasKit" homeRoute="/dashboard"></ngx-decaf-not-found>
 * ```
 */
@Component({
  selector: 'ngx-decaf-not-found',
  imports: [DcfButtonComponent, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="resolvedTheme().base">
      <div class="mx-auto w-full max-w-[242px] text-center sm:max-w-[472px]">
        <h1 class="mb-8 font-bold text-xl text-gray-800 dark:text-white/90 xl:text-4xl">
          {{ 'notFound.title' | translate }}
        </h1>
        <svg
          class="mx-auto w-full h-auto text-error-500"
          width="472"
          height="158"
          viewBox="0 0 472 158"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="404"
        >
          <rect
            x="203.103"
            y="41.7015"
            width="22.1453"
            height="20.7141"
            rx="2.63433"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="0.752667"
          />
          <rect
            x="246.752"
            y="41.7015"
            width="22.1453"
            height="20.7141"
            rx="2.63433"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="0.752667"
          />
          <rect
            x="258.201"
            y="98.2303"
            width="22.1453"
            height="20.7141"
            rx="2.63433"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="0.752667"
          />
          <rect
            x="191.654"
            y="98.2303"
            width="22.1453"
            height="20.7141"
            rx="2.63433"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="0.752667"
          />
          <rect
            x="207.396"
            y="82.847"
            width="57.5655"
            height="20.7141"
            rx="2.63433"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="0.752667"
          />
          <rect
            x="152.769"
            y="15.167"
            width="166.462"
            height="130.311"
            rx="28"
            stroke="currentColor"
            stroke-width="24"
          />
          <rect x="0.0405273" y="0.522461" width="32.6255" height="77.5957" rx="6.26271" fill="currentColor" />
          <rect x="75.8726" y="3.16748" width="32.6255" height="154.31" rx="6.26271" fill="currentColor" />
          <rect
            x="16.7939"
            y="91.3442"
            width="32.6255"
            height="77.5957"
            rx="6.26271"
            transform="rotate(-90 16.7939 91.3442)"
            fill="currentColor"
          />
          <rect x="363.502" y="0.522461" width="32.6255" height="77.5957" rx="6.26271" fill="currentColor" />
          <rect x="439.334" y="3.16748" width="32.6255" height="154.31" rx="6.26271" fill="currentColor" />
          <rect
            x="380.255"
            y="91.3442"
            width="32.6255"
            height="77.5957"
            rx="6.26271"
            transform="rotate(-90 380.255 91.3442)"
            fill="currentColor"
          />
        </svg>
        <p class="mt-10 mb-6 text-base text-gray-700 dark:text-gray-400 sm:text-lg">
          {{ 'notFound.message' | translate }}
        </p>
        <ngx-decaf-button color="danger" (clickEvent)="goHome()">
          {{ 'notFound.back' | translate }}
        </ngx-decaf-button>
      </div>
      @if (appName()) {
        <p class="absolute text-sm text-center text-gray-500 -translate-x-1/2 bottom-6 left-1/2 dark:text-gray-400">
          &copy; {{ currentYear }} - {{ appName() }}
        </p>
      }
    </div>
  `,
})
export class DcfNotFoundComponent {
  /** @description Consumer theme override input. */
  readonly theme = input<Partial<INotFoundTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<INotFoundTheme>(() => mergeTheme<INotFoundTheme>(notFoundTheme, this.theme()));

  private router = inject(Router);

  /**
   * @description App name rendered in the footer line.
   * @summary The footer is hidden when empty, keeping the page usable without branding.
   */
  appName = input<string>('');

  /**
   * @description Navigation target for the back-to-home button.
   */
  homeRoute = input<string>('/');

  /**
   * @description Current year rendered in the footer line.
   */
  currentYear: number = new Date().getFullYear();

  /**
   * @description Navigates to the configured home route.
   * @param {Event} [_event] Original click event from the back button.
   */
  goHome(_event?: Event): void {
    void this.router.navigateByUrl(this.homeRoute());
  }
}
