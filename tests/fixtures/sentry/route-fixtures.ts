import { Component } from '@angular/core';
import type { CanActivateFn, CanMatchFn } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { uicanactivate, uicanmatch, uiguard, uipage, uiroutes } from '../../../src/lib/engine/uidecorators';

@Component({
  selector: 'ngx-decaf-sentry-orders-page',
  standalone: true,
  template: '<div data-testid="sentry-orders-page">orders page</div>',
})
export class SentryFixtureOrdersPage {}

@Component({
  selector: 'ngx-decaf-sentry-catalog-page',
  standalone: true,
  template: '<div data-testid="sentry-catalog-page">catalog page</div>',
})
export class SentryFixtureCatalogPage {}

@Component({
  selector: 'ngx-decaf-sentry-secret-page',
  standalone: true,
  template: '<div data-testid="sentry-secret-page">secret page</div>',
})
export class SentryFixtureSecretPage {}

export const sentryFixtureOrdersCanActivate: CanActivateFn = () => true;
export const sentryFixtureCatalogCanMatch: CanMatchFn = () => true;

export const sentryFixtureRouteProps = { defaultRoute: 'orders' };
export const sentryFixtureOrderGuardConfig = { roles: ['orders.reader'], namespaces: ['company'] };
export const sentryFixtureOrdersPageConfig = {
  path: 'orders',
  component: SentryFixtureOrdersPage,
  model: 'OrderRecord',
  operation: OperationKeys.CREATE,
};
export const sentryFixtureCatalogPageConfig = {
  path: 'catalog',
  component: SentryFixtureCatalogPage,
};

export function createSentryRouteFixtures() {
  @uiroutes(sentryFixtureRouteProps)
  class SentryInstrumentedRoutes {
    @uipage(sentryFixtureOrdersPageConfig)
    @uiguard(sentryFixtureOrderGuardConfig, false)
    @uicanactivate(sentryFixtureOrdersCanActivate)
    orders!: unknown;

    @uipage(sentryFixtureCatalogPageConfig)
    @uicanmatch(sentryFixtureCatalogCanMatch)
    catalog!: unknown;
  }

  return { SentryInstrumentedRoutes };
}

export const sentryRouteFixtures = createSentryRouteFixtures();

export type SentryOptOutFlag = 'sentry' | 'instrument';

export function createSentryOptOutFixtures(flag: SentryOptOutFlag) {
  const classProps = { [flag]: false };

  @uiroutes(classProps)
  class SentryOptOutClassRoutes {
    @uipage({ path: `opt-out-class-${flag}`, component: SentryFixtureSecretPage })
    page!: unknown;
  }

  @uiroutes()
  class SentryOptOutPageRoutes {
    @uipage({ path: `opt-out-page-${flag}`, component: SentryFixtureSecretPage, [flag]: false })
    page!: unknown;
  }

  @uiroutes()
  class SentryOptOutGuardRoutes {
    @uipage({ path: `opt-out-guard-${flag}`, component: SentryFixtureSecretPage })
    @uiguard({ roles: ['secret.read'], [flag]: false })
    page!: unknown;
  }

  return { SentryOptOutClassRoutes, SentryOptOutPageRoutes, SentryOptOutGuardRoutes, classProps };
}

export function createSentryOptOutNavigationRoutes() {
  @uiroutes()
  class SentryOptOutNavigationRoutes {
    @uipage({ path: 'opt-out-page-sentry', component: SentryFixtureSecretPage, sentry: false })
    pageSentry!: unknown;

    @uipage({ path: 'opt-out-page-instrument', component: SentryFixtureSecretPage, instrument: false })
    pageInstrument!: unknown;

    @uipage({ path: 'opt-out-guard-sentry', component: SentryFixtureSecretPage })
    @uiguard({ roles: ['secret.read'], sentry: false })
    guardSentry!: unknown;

    @uipage({ path: 'opt-out-guard-instrument', component: SentryFixtureSecretPage })
    @uiguard({ roles: ['secret.read'], instrument: false })
    guardInstrument!: unknown;
  }

  return SentryOptOutNavigationRoutes;
}

export function createSentryOptOutClassRoute(flag: SentryOptOutFlag) {
  @uiroutes({ [flag]: false })
  class SentryOptOutClassRoute {
    @uipage({ path: `opt-out-class-${flag}`, component: SentryFixtureSecretPage })
    page!: unknown;
  }

  return SentryOptOutClassRoute;
}

export function createSentryErrorRouteFixtures(error: Error) {
  const failGuard: CanActivateFn = () => {
    throw error;
  };

  @uiroutes()
  class SentryErrorRouteFixtures {
    @uipage({ path: 'orders', component: SentryFixtureOrdersPage })
    orders!: unknown;

    @uipage({ path: 'explode', component: SentryFixtureOrdersPage })
    @uicanactivate(failGuard)
    explode!: unknown;
  }

  return SentryErrorRouteFixtures;
}
