import { Component, inject } from '@angular/core';
import {
  FeatureFlagDirective,
  FeatureFlagsService,
} from '@decaf-ts/for-angular/feature-flags';

@Component({
  selector: 'ff-harness-root',
  standalone: true,
  imports: [FeatureFlagDirective],
  template: `
    <div class="harness" data-testid="harness-root">
      <header data-testid="service-state">
        <span data-testid="service-status">{{ service.status() }}</span>
        <span data-testid="service-ready">{{ service.ready() }}</span>
        <span data-testid="service-revision">{{ service.revision() }}</span>
        <span data-testid="service-error">{{ service.error() ?? '' }}</span>
        <span data-testid="service-last-event">{{
          service.lastEvent()?.type ?? ''
        }}</span>
      </header>

      <ng-template #alphaElse
        ><div data-testid="alpha-else">Alpha fallback</div></ng-template
      >
      <ng-template #deniedTpl
        ><div data-testid="denied-content">Denied fallback</div></ng-template
      >
      <ng-template #anyElse
        ><div data-testid="any-else">Any fallback</div></ng-template
      >
      <ng-template #allElse
        ><div data-testid="all-else">All fallback</div></ng-template
      >
      <ng-template #liveElse
        ><div data-testid="live-else">Live fallback</div></ng-template
      >
      <ng-template #warmOnElse
        ><div data-testid="warm-on-else">Warm-on fallback</div></ng-template
      >
      <ng-template #warmOffElse
        ><div data-testid="warm-off-else">Warm-off fallback</div></ng-template
      >
      <ng-template #warmHideElse
        ><div data-testid="warm-hide-else">Warm-hide fallback</div></ng-template
      >
      <ng-template #warmCustomElse
        ><div data-testid="warm-custom-else"
          >Warm-custom fallback</div
        ></ng-template
      >
      <ng-template #customLoading
        ><div data-testid="custom-loading">
          Custom loading template
        </div></ng-template
      >

      <section data-testid="gate-alpha">
        <ng-template
          [dcfFeatureFlag]="'alpha'"
          [dcfFeatureFlagElse]="alphaElse"
        >
          <div data-testid="alpha-content">Alpha enabled</div>
        </ng-template>
      </section>

      <section data-testid="gate-denied">
        <ng-template
          [dcfFeatureFlag]="'denied'"
          [dcfFeatureFlagDenied]="deniedTpl"
        >
          <div data-testid="denied-main">Denied gate enabled</div>
        </ng-template>
      </section>

      <section data-testid="gate-plain">
        <ng-template [dcfFeatureFlag]="'plain'">
          <div data-testid="plain-content">Plain enabled</div>
        </ng-template>
      </section>

      <section data-testid="gate-any">
        <ng-template
          [dcfFeatureFlag]="['alpha', 'beta']"
          [dcfFeatureFlagElse]="anyElse"
        >
          <div data-testid="any-content">Any gate enabled</div>
        </ng-template>
      </section>

      <section data-testid="gate-all">
        <ng-template
          [dcfFeatureFlag]="['alpha', 'beta']"
          [dcfFeatureFlagMatch]="'all'"
          [dcfFeatureFlagElse]="allElse"
        >
          <div data-testid="all-content">All gate enabled</div>
        </ng-template>
      </section>

      <section data-testid="gate-live">
        <ng-template
          [dcfFeatureFlag]="'live'"
          [dcfFeatureFlagElse]="liveElse"
        >
          <div data-testid="live-content">Live enabled</div>
        </ng-template>
      </section>

      <section data-testid="gate-loading-default">
        <ng-template
          [dcfFeatureFlag]="'warmOn'"
          [dcfFeatureFlagElse]="warmOnElse"
        >
          <div data-testid="warm-on-content">Warm-on enabled</div>
        </ng-template>
      </section>

      <section data-testid="gate-loading-disabled">
        <ng-template
          [dcfFeatureFlag]="'warmOff'"
          [dcfFeatureFlagElse]="warmOffElse"
        >
          <div data-testid="warm-off-content">Warm-off enabled</div>
        </ng-template>
      </section>

      <section data-testid="gate-loading-hide">
        <ng-template
          [dcfFeatureFlag]="'warmHide'"
          [dcfFeatureFlagHideWhileLoading]="true"
          [dcfFeatureFlagElse]="warmHideElse"
        >
          <div data-testid="warm-hide-content">Warm-hide enabled</div>
        </ng-template>
      </section>

      <section data-testid="gate-loading-custom">
        <ng-template
          [dcfFeatureFlag]="'warmCustom'"
          [dcfFeatureFlagLoading]="customLoading"
          [dcfFeatureFlagElse]="warmCustomElse"
        >
          <div data-testid="warm-custom-content">Warm-custom enabled</div>
        </ng-template>
      </section>

      <section data-testid="gate-unknown">
        <ng-template [dcfFeatureFlag]="'unknownFlag'">
          <div data-testid="unknown-content">Unknown enabled</div>
        </ng-template>
      </section>
    </div>
  `,
})
export class FeatureFlagsHarnessComponent {
  readonly service = inject(FeatureFlagsService);
}
