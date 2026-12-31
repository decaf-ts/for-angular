import { expect, test, type Page } from '@playwright/test';
import type { FeatureFlagsHarnessApi } from './main';

type HarnessStatus = 'loading' | 'ready' | 'error';
type FlagValue = Parameters<FeatureFlagsHarnessApi['setFlag']>[1];
type RuntimeEvent = Parameters<FeatureFlagsHarnessApi['emit']>[0];

function trackFailures(page: Page): {
  expectClean: () => void;
} {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedRequests: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) {
      failedRequests.push(
        `${response.status()} ${response.request().method()} ${response.url()}`
      );
    }
  });
  page.on('requestfailed', (request) => {
    failedRequests.push(
      `${request.failure()?.errorText ?? 'failed'} ${request.method()} ${request.url()}`
    );
  });

  return {
    expectClean: (): void => {
      expect(pageErrors, pageErrors.join('\n')).toEqual([]);
      expect(failedRequests, failedRequests.join('\n')).toEqual([]);
      expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
    },
  };
}

function api(page: Page) {
  return {
    bootId: (): Promise<string> =>
      page.evaluate(() => {
        const harness = window.__featureFlagsHarness;
        if (!harness) throw new Error('Harness API is not available');
        return harness.bootId;
      }),
    setFlag: (key: string, value: FlagValue): Promise<void> =>
      page.evaluate(
        ([flagKey, flagValue]) => {
          const harness = window.__featureFlagsHarness;
          if (!harness) throw new Error('Harness API is not available');
          harness.setFlag(flagKey, flagValue);
        },
        [key, value] as [string, FlagValue]
      ),
    setStatus: (status: HarnessStatus): Promise<void> =>
      page.evaluate((nextStatus) => {
        const harness = window.__featureFlagsHarness;
        if (!harness) throw new Error('Harness API is not available');
        harness.setStatus(nextStatus);
      }, status),
    emit: (event: RuntimeEvent): Promise<void> =>
      page.evaluate((runtimeEvent) => {
        const harness = window.__featureFlagsHarness;
        if (!harness) throw new Error('Harness API is not available');
        harness.emit(runtimeEvent);
      }, event),
    change: (changedKeys: string[], reason?: string): Promise<void> =>
      page.evaluate(
        ([keys, why]) => {
          const harness = window.__featureFlagsHarness;
          if (!harness) throw new Error('Harness API is not available');
          harness.change(keys, why);
        },
        [changedKeys, reason] as [string[], string | undefined]
      ),
    refresh: (reason?: string): Promise<void> =>
      page.evaluate(async (why) => {
        const harness = window.__featureFlagsHarness;
        if (!harness) throw new Error('Harness API is not available');
        await harness.refresh(why);
      }, reason),
    resolveReady: (): Promise<void> =>
      page.evaluate(() => {
        const harness = window.__featureFlagsHarness;
        if (!harness) throw new Error('Harness API is not available');
        harness.resolveReady();
      }),
    rejectReady: (message?: string): Promise<void> =>
      page.evaluate((reason) => {
        const harness = window.__featureFlagsHarness;
        if (!harness) throw new Error('Harness API is not available');
        harness.rejectReady(reason);
      }, message),
    snapshot: (): Promise<{
      status: HarnessStatus;
      revision: number;
      ready: boolean;
      error: string | null;
      lastEvent: string | null;
      adapterStatus: HarnessStatus;
      refreshCount: number;
    }> =>
      page.evaluate(() => {
        const harness = window.__featureFlagsHarness;
        if (!harness) throw new Error('Harness API is not available');
        return {
          status: harness.status(),
          revision: harness.revision(),
          ready: harness.ready(),
          error: harness.error(),
          lastEvent: harness.lastEvent(),
          adapterStatus: harness.adapterStatus(),
          refreshCount: harness.refreshCount(),
        };
      }),
  };
}

async function openHarness(page: Page, query = ''): Promise<void> {
  await page.goto(`/${query}`);
  await expect(page.getByTestId('harness-root')).toBeVisible();
  await expect
    .poll(
      () =>
        page.evaluate(() => Boolean(window.__featureFlagsHarness)),
      { timeout: 30_000 }
    )
    .toBe(true);
}

test.describe('feature-flags library browser harness', () => {
  test('shows, removes from the DOM, and falls back across single, multi-key, any and all gates', async ({
    page,
  }) => {
    const failures = trackFailures(page);
    await openHarness(page);
    await expect(page.getByTestId('service-status')).toHaveText('ready');

    const harness = api(page);
    const bootId = await harness.bootId();
    const initial = await harness.snapshot();
    expect(initial.status).toBe('ready');
    expect(initial.ready).toBe(true);

    // Flag on renders projected content; the else template is absent.
    await expect(page.getByTestId('alpha-content')).toHaveText('Alpha enabled');
    await expect(page.getByTestId('alpha-else')).toHaveCount(0);

    // Denied fallback alias renders while its flag is off.
    await expect(page.getByTestId('denied-content')).toHaveText(
      'Denied fallback'
    );
    await expect(page.getByTestId('denied-main')).toHaveCount(0);

    // No fallback and flag off leaves the gate empty (no rendered elements).
    await expect(page.getByTestId('gate-plain').locator('*')).toHaveCount(0);

    // Flip alpha off: content is removed from the DOM entirely, not hidden.
    await harness.setFlag('alpha', false);
    await harness.change(['alpha']);
    await expect(page.getByTestId('alpha-content')).toHaveCount(0);
    await expect(page.getByTestId('alpha-else')).toHaveText('Alpha fallback');
    expect(
      await page.evaluate(
        () => document.querySelector('[data-testid="alpha-content"]') === null
      )
    ).toBe(true);
    expect(
      await page.evaluate(
        () =>
          document.querySelector('[data-testid="gate-alpha"]')?.getAttribute(
            'hidden'
          ) ?? null
      )
    ).toBeNull();

    // Flip back on: content returns and fallback disappears.
    await harness.setFlag('alpha', true);
    await harness.change(['alpha']);
    await expect(page.getByTestId('alpha-content')).toHaveText('Alpha enabled');
    await expect(page.getByTestId('alpha-else')).toHaveCount(0);

    // Denied alias swaps to main content when enabled.
    await harness.setFlag('denied', true);
    await harness.change(['denied']);
    await expect(page.getByTestId('denied-main')).toHaveText(
      'Denied gate enabled'
    );
    await expect(page.getByTestId('denied-content')).toHaveCount(0);

    // No-fallback gate renders content then removes it completely.
    await harness.setFlag('plain', true);
    await harness.change(['plain']);
    await expect(page.getByTestId('plain-content')).toHaveText(
      'Plain enabled'
    );
    await harness.setFlag('plain', false);
    await harness.change(['plain']);
    await expect(page.getByTestId('plain-content')).toHaveCount(0);
    await expect(page.getByTestId('gate-plain').locator('*')).toHaveCount(0);

    // Multi-key default match any: alpha on, beta off -> content visible.
    await expect(page.getByTestId('any-content')).toHaveText(
      'Any gate enabled'
    );
    await expect(page.getByTestId('any-else')).toHaveCount(0);

    // Multi-key match all: beta is off so the fallback renders.
    await expect(page.getByTestId('all-else')).toHaveText('All fallback');
    await expect(page.getByTestId('all-content')).toHaveCount(0);

    // Enable beta: all now passes; the directive recomputes both gates.
    await harness.setFlag('beta', true);
    await harness.change(['alpha', 'beta']);
    await expect(page.getByTestId('all-content')).toHaveText(
      'All gate enabled'
    );
    await expect(page.getByTestId('all-else')).toHaveCount(0);
    await expect(page.getByTestId('any-content')).toHaveText(
      'Any gate enabled'
    );

    // Disable alpha: all fails, any stays enabled through beta.
    await harness.setFlag('alpha', false);
    await harness.change(['alpha', 'beta']);
    await expect(page.getByTestId('all-content')).toHaveCount(0);
    await expect(page.getByTestId('all-else')).toHaveText('All fallback');
    await expect(page.getByTestId('any-content')).toHaveText(
      'Any gate enabled'
    );
    await expect(page.getByTestId('alpha-content')).toHaveCount(0);
    await expect(page.getByTestId('alpha-else')).toHaveText('Alpha fallback');

    // Disable beta too: any now fails and renders its fallback.
    await harness.setFlag('beta', false);
    await harness.change(['alpha', 'beta']);
    await expect(page.getByTestId('any-content')).toHaveCount(0);
    await expect(page.getByTestId('any-else')).toHaveText('Any fallback');

    // Re-enable beta: default match any restores content.
    await harness.setFlag('beta', true);
    await harness.change(['alpha', 'beta']);
    await expect(page.getByTestId('any-content')).toHaveText(
      'Any gate enabled'
    );
    await expect(page.getByTestId('any-else')).toHaveCount(0);

    const final = await harness.snapshot();
    expect(final.status).toBe('ready');
    expect(final.revision).toBeGreaterThan(initial.revision);
    await expect(page.getByTestId('service-revision')).toHaveText(
      String(final.revision)
    );
    expect(await harness.bootId()).toBe(bootId);
    failures.expectClean();
  });

  test('shows loading UI while pending and resolves to enabled/disabled states', async ({
    page,
  }) => {
    const failures = trackFailures(page);
    await openHarness(page, '?mode=loading');
    await expect(page.getByTestId('service-status')).toHaveText('loading');

    const harness = api(page);
    const bootId = await harness.bootId();
    const initial = await harness.snapshot();
    expect(initial.status).toBe('loading');
    expect(initial.ready).toBe(false);
    expect(initial.adapterStatus).toBe('loading');

    const defaultLoading = page
      .getByTestId('gate-loading-default')
      .locator('ngx-decaf-feature-flag-loading');
    await expect(defaultLoading).toHaveAttribute(
      'data-feature-flag-state',
      'loading'
    );
    await expect(defaultLoading.locator('[role="status"]')).toHaveAttribute(
      'aria-live',
      'polite'
    );
    await expect(defaultLoading.locator('ngx-decaf-spinner')).toHaveCount(1);
    await expect(defaultLoading).toContainText(
      'Checking feature flag access...'
    );
    await expect(defaultLoading.locator('.sr-only')).toHaveText(
      'Checking feature flag access'
    );
    await expect(page.getByTestId('warm-on-content')).toHaveCount(0);
    await expect(page.getByTestId('warm-on-else')).toHaveCount(0);

    // Disabled-at-ready gate also shows loading, not its fallback, while pending.
    const disabledLoading = page
      .getByTestId('gate-loading-disabled')
      .locator('ngx-decaf-feature-flag-loading');
    await expect(disabledLoading).toHaveAttribute(
      'data-feature-flag-state',
      'loading'
    );
    await expect(page.getByTestId('warm-off-content')).toHaveCount(0);
    await expect(page.getByTestId('warm-off-else')).toHaveCount(0);

    // hideWhileLoading suppresses the built-in loading component and content.
    const hiddenGate = page.getByTestId('gate-loading-hide');
    await expect(
      hiddenGate.locator('ngx-decaf-feature-flag-loading')
    ).toHaveCount(0);
    await expect(hiddenGate.locator('*')).toHaveCount(0);

    // A custom dcfFeatureFlagLoading template replaces the built-in component.
    const customGate = page.getByTestId('gate-loading-custom');
    await expect(customGate.getByTestId('custom-loading')).toHaveText(
      'Custom loading template'
    );
    await expect(
      customGate.locator('ngx-decaf-feature-flag-loading')
    ).toHaveCount(0);
    await expect(page.getByTestId('warm-custom-content')).toHaveCount(0);
    await expect(page.getByTestId('warm-custom-else')).toHaveCount(0);

    // Unknown evaluations render the loading component in its unknown state.
    const unknownGate = page.getByTestId('gate-unknown');
    await expect(
      unknownGate.locator('ngx-decaf-feature-flag-loading')
    ).toHaveAttribute('data-feature-flag-state', 'unknown');
    await expect(page.getByTestId('unknown-content')).toHaveCount(0);

    // Resolve warm-up: enabled gate renders content; disabled gate renders else.
    await harness.resolveReady();
    await expect(page.getByTestId('service-status')).toHaveText('ready');
    await expect(page.getByTestId('warm-on-content')).toHaveText(
      'Warm-on enabled'
    );
    await expect(defaultLoading).toHaveCount(0);
    await expect(page.getByTestId('warm-on-else')).toHaveCount(0);

    await expect(page.getByTestId('warm-off-else')).toHaveText(
      'Warm-off fallback'
    );
    await expect(disabledLoading).toHaveCount(0);
    await expect(page.getByTestId('warm-off-content')).toHaveCount(0);

    await expect(page.getByTestId('warm-hide-content')).toHaveText(
      'Warm-hide enabled'
    );
    await expect(
      hiddenGate.locator('ngx-decaf-feature-flag-loading')
    ).toHaveCount(0);

    await expect(page.getByTestId('warm-custom-content')).toHaveText(
      'Warm-custom enabled'
    );
    await expect(customGate.getByTestId('custom-loading')).toHaveCount(0);

    // Unknown status persists after ready and never renders gated content.
    await expect(
      unknownGate.locator('ngx-decaf-feature-flag-loading')
    ).toHaveAttribute('data-feature-flag-state', 'unknown');
    await expect(page.getByTestId('unknown-content')).toHaveCount(0);

    const resolved = await harness.snapshot();
    expect(resolved.ready).toBe(true);
    expect(resolved.revision).toBeGreaterThan(initial.revision);
    expect(resolved.lastEvent).toBe('refresh');
    await expect(page.getByTestId('service-revision')).toHaveText(
      String(resolved.revision)
    );
    expect(await harness.bootId()).toBe(bootId);
    failures.expectClean();

    // Warm-up rejection drives the error state, then a warm refresh recovers.
    await harness.setFlag('warmOn', true);
    await page.reload();
    await expect(page.getByTestId('harness-root')).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => Boolean(window.__featureFlagsHarness))
      )
      .toBe(true);
    await expect(page.getByTestId('service-status')).toHaveText('loading');

    const rejectedHarness = api(page);
    await expect(
      page
        .getByTestId('gate-loading-default')
        .locator('ngx-decaf-feature-flag-loading')
    ).toHaveAttribute('data-feature-flag-state', 'loading');
    await rejectedHarness.rejectReady('Feature flag warm-up exploded');
    await expect(page.getByTestId('service-status')).toHaveText('error');
    await expect(page.getByTestId('service-error')).toHaveText(
      'Feature flag warm-up exploded'
    );
    await expect(page.getByTestId('service-ready')).toHaveText('false');
    await expect(
      page
        .getByTestId('gate-loading-default')
        .locator('ngx-decaf-feature-flag-loading')
    ).toHaveAttribute('data-feature-flag-state', 'error');
    await expect(page.getByTestId('warm-on-content')).toHaveCount(0);
    await expect(page.getByTestId('warm-on-else')).toHaveCount(0);

    await rejectedHarness.setStatus('ready');
    await rejectedHarness.emit({
      type: 'refresh',
      provider: 'browser-harness-fake',
      reason: 'warm',
      refreshedAt: Date.now(),
    });
    await expect(page.getByTestId('service-status')).toHaveText('ready');
    await expect(page.getByTestId('service-error')).toHaveText('');
    await expect(page.getByTestId('warm-on-content')).toHaveText(
      'Warm-on enabled'
    );
    await expect(
      page
        .getByTestId('gate-loading-default')
        .locator('ngx-decaf-feature-flag-loading')
    ).toHaveCount(0);
    const recovered = await rejectedHarness.snapshot();
    expect(recovered.lastEvent).toBe('refresh');
    expect(recovered.error).toBeNull();
    failures.expectClean();
  });

  test('updates the DOM live from change events, refresh events and the service refresh path without reload', async ({
    page,
  }) => {
    const failures = trackFailures(page);
    await openHarness(page);
    await expect(page.getByTestId('service-status')).toHaveText('ready');

    const harness = api(page);
    const bootId = await harness.bootId();
    const start = await harness.snapshot();

    await expect(page.getByTestId('live-content')).toHaveCount(0);
    await expect(page.getByTestId('live-else')).toHaveText('Live fallback');

    // Change event: off -> on renders content and removes fallback.
    await harness.setFlag('live', true);
    await harness.change(['live'], 'invalidation');
    await expect(page.getByTestId('live-content')).toHaveText('Live enabled');
    await expect(page.getByTestId('live-else')).toHaveCount(0);
    const afterChange = await harness.snapshot();
    expect(afterChange.lastEvent).toBe('change');
    expect(afterChange.revision).toBeGreaterThan(start.revision);
    expect(afterChange.status).toBe('ready');
    await expect(page.getByTestId('service-revision')).toHaveText(
      String(afterChange.revision)
    );
    await expect(page.getByTestId('service-last-event')).toHaveText('change');
    expect(await harness.bootId()).toBe(bootId);

    // Service refresh path: on -> off removes content and restores fallback.
    await harness.setFlag('live', false);
    await harness.refresh('poll');
    await expect(page.getByTestId('live-content')).toHaveCount(0);
    await expect(page.getByTestId('live-else')).toHaveText('Live fallback');
    const afterRefresh = await harness.snapshot();
    expect(afterRefresh.refreshCount).toBeGreaterThan(start.refreshCount);
    expect(afterRefresh.revision).toBeGreaterThan(afterChange.revision);
    expect(afterRefresh.status).toBe('ready');
    await expect(page.getByTestId('service-revision')).toHaveText(
      String(afterRefresh.revision)
    );
    expect(await harness.bootId()).toBe(bootId);

    // Runtime refresh event: off -> on restores content without reload.
    await harness.setFlag('live', true);
    await harness.emit({
      type: 'refresh',
      provider: 'browser-harness-fake',
      reason: 'ttl-expired',
      refreshedAt: Date.now(),
    });
    await expect(page.getByTestId('live-content')).toHaveText('Live enabled');
    await expect(page.getByTestId('live-else')).toHaveCount(0);
    const afterEvent = await harness.snapshot();
    expect(afterEvent.lastEvent).toBe('refresh');
    expect(afterEvent.revision).toBeGreaterThan(afterRefresh.revision);
    await expect(page.getByTestId('service-last-event')).toHaveText('refresh');
    await expect(page.getByTestId('service-revision')).toHaveText(
      String(afterEvent.revision)
    );
    expect(await harness.bootId()).toBe(bootId);

    failures.expectClean();
  });
});
