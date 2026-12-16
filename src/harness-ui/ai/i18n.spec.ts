import { type Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';

import {
  HarnessProvidersPage,
  HarnessRunnersPage,
  HarnessUsagePage,
  type HarnessCostRow,
} from '@decaf-ts/for-angular/harness-ui';
import { I18nParser } from '../../lib/i18n/Loader';
import en from '../../lib/i18n/data/en.json';
import pt from '../../lib/i18n/data/pt.json';

type TranslationTree = { [key: string]: string | TranslationTree };

function flatten(tree: TranslationTree, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      result[path] = value;
    } else {
      Object.assign(result, flatten(value, path));
    }
  }
  return result;
}

const EN = flatten((en as unknown as { harness: { ai: TranslationTree } }).harness.ai, 'harness.ai');
const PT = flatten((pt as unknown as { harness: { ai: TranslationTree } }).harness.ai, 'harness.ai');
const CATALOG_EN = flatten(en as unknown as TranslationTree);
const CATALOG_PT = flatten(pt as unknown as TranslationTree);

const ROWS: HarnessCostRow[] = [
  {
    provider: 'openai',
    model: 'gpt-4o',
    projectId: 'project-1',
    taskId: 'task-1',
    agentId: 'agent-1',
    runId: 'run-1',
    sessionId: 'session-1',
    inputTokens: 100,
    outputTokens: 200,
    totalCost: 1.5,
    currency: 'USD',
    createdAt: '2026-01-02T03:04:05.000Z',
  },
];

function setupTranslations(): void {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang('en');
  translate.use('en');
  translate.setTranslation('en', en, true);
  translate.setTranslation('pt', pt, true);
}

function mount<T>(component: Type<T>, inputs: Record<string, unknown> = {}): ComponentFixture<T> {
  const fixture = TestBed.createComponent(component);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function text(fixture: ComponentFixture<unknown>): string {
  return (fixture.nativeElement as HTMLElement).textContent ?? '';
}

describe('harness.ai i18n', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessProvidersPage, HarnessRunnersPage, HarnessUsagePage],
      providers: [provideTranslateService()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('defines the same harness.ai key set in en and pt', () => {
    expect(Object.keys(EN).length).toBeGreaterThan(0);
    expect(Object.keys(PT).sort()).toEqual(Object.keys(EN).sort());
  });

  it('resolves every harness.ai key in en', () => {
    const translate = TestBed.inject(TranslateService);
    translate.use('en');

    for (const [key, value] of Object.entries(EN)) {
      expect([key, translate.instant(key)]).toEqual([key, value]);
      expect(translate.instant(key)).not.toBe(key);
    }
  });

  it('resolves every harness.ai key in pt', () => {
    const translate = TestBed.inject(TranslateService);
    translate.use('pt');

    for (const [key, value] of Object.entries(PT)) {
      expect([key, translate.instant(key)]).toEqual([key, value]);
      expect(translate.instant(key)).not.toBe(key);
    }
  });

  it('uses single-brace placeholders only, never double braces, in en and pt', () => {
    for (const [key, value] of Object.entries(EN)) {
      expect({ key, hasDoubleBrace: /\{\{|\}\}/.test(value) }).toEqual({ key, hasDoubleBrace: false });
    }
    for (const [key, value] of Object.entries(PT)) {
      expect({ key, hasDoubleBrace: /\{\{|\}\}/.test(value) }).toEqual({ key, hasDoubleBrace: false });
    }
  });

  it('uses single-brace placeholders in the whole en and pt catalogs, never double braces', () => {
    const offenders = (catalog: Record<string, string>): string[] =>
      Object.entries(catalog)
        .filter(([, value]) => /\{\{|\}\}/.test(value))
        .map(([key]) => key);
    expect({ key: offenders(CATALOG_EN), hasDoubleBrace: false }).toEqual({ key: [], hasDoubleBrace: false });
    expect({ key: offenders(CATALOG_PT), hasDoubleBrace: false }).toEqual({ key: [], hasDoubleBrace: false });
  });

  it('interpolates the hierarchy delete prompt with the production parser in en and pt', () => {
    const parser = new I18nParser();
    expect(parser.interpolate(CATALOG_EN['harness.studio.hierarchy.delete.prompt'], { name: 'Agent' })).toEqual(
      'Delete "Agent" and all of its nodes? This cannot be undone.'
    );
    expect(parser.interpolate(CATALOG_PT['harness.studio.hierarchy.delete.prompt'], { name: 'Agent' })).toEqual(
      'Eliminar "Agent" e todos os seus nós? Esta ação é irreversível.'
    );
  });

  it('renders no raw harness.ai key on the providers page', () => {
    const fixture = mount(HarnessProvidersPage, {
      modelProviders: [
        {
          id: 'settings-provider',
          label: 'Settings provider',
          models: ['model-a'],
          defaultModel: 'model-a',
          order: 1,
          pluginId: 'plugin.llm',
          settings: {
            fields: [
              {
                key: 'apiKey',
                label: 'API key',
                type: 'secret',
                required: true,
                envVar: 'PROVIDER_API_KEY',
              },
            ],
          },
        },
      ],
    });

    const rendered = text(fixture);
    expect(rendered).not.toContain('harness.ai.');
    expect(rendered).toContain(EN['harness.ai.providers.title']);
    expect(rendered).toContain(EN['harness.ai.providers.secretHint']);
    expect(rendered).toContain(EN['harness.ai.providers.save']);
  });

  it('renders no raw harness.ai key on the runners page', () => {
    const fixture = mount(HarnessRunnersPage, {
      catalog: {
        byKind: {
          agentRunner: [
            {
              id: 'runner',
              label: 'Runner',
              description: 'Runs tasks',
              capabilities: ['execute'],
              order: 1,
            },
          ],
        },
      },
    });

    const rendered = text(fixture);
    expect(rendered).not.toContain('harness.ai.');
    expect(rendered).toContain(EN['harness.ai.runners.title']);
    expect(rendered).toContain(EN['harness.ai.runners.capabilities']);
  });

  it('renders no raw harness.ai key on the usage page', () => {
    const fixture = mount(HarnessUsagePage, {
      rows: ROWS,
      catalog: {
        byKind: {
          usageWidget: [{ id: 'spend-trend', label: 'Spend trend', order: 1 }],
        },
      },
    });

    const rendered = text(fixture);
    expect(rendered).not.toContain('harness.ai.');
    expect(rendered).toContain(EN['harness.ai.usage.title']);
    expect(rendered).toContain(EN['harness.ai.usage.widgets']);
    expect(rendered).toContain(EN['harness.ai.usage.cost']);
  });

  it('renders the translated providers page in pt', () => {
    const translate = TestBed.inject(TranslateService);
    translate.use('pt');

    const fixture = mount(HarnessProvidersPage, { modelProviders: [] });

    const rendered = text(fixture);
    expect(rendered).not.toContain('harness.ai.');
    expect(rendered).toContain(PT['harness.ai.providers.title']);
    expect(rendered).toContain(PT['harness.ai.providers.empty']);
  });
});
