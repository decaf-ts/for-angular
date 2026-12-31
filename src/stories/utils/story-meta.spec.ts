import { Component } from '@angular/core';
import { provideRouter } from '@angular/router';
import { IonApp } from '@ionic/angular';
import { readFileSync } from 'fs';
import { describe, expect, it } from 'vitest';
import { darkModeTemplate, darkStory } from './dark-mode';
import { storySections } from './story-frame';
import { getStoryMeta } from './story-meta';

@Component({ standalone: true, template: '' })
class ComponentA {}

@Component({ standalone: true, template: '' })
class ComponentB {}

describe('story-meta', () => {
  it('provides router and exactly the requested imports', () => {
    const meta = getStoryMeta([ComponentA, ComponentB]);
    expect(meta.decorators).toBeDefined();
    // applicationConfig + moduleMetadata (+ the canvas shell wrapper when shell !== 'none')
    expect(meta.decorators?.length).toBeGreaterThanOrEqual(2);

    const storyFn = () => ({});
    const context: any = {};

    let appConfigResult: any = null;
    let moduleMetaResult: any = null;

    for (const decorator of meta.decorators as any[]) {
      const res = (decorator as any)(storyFn, context);
      if (res?.applicationConfig) {
        appConfigResult = res.applicationConfig;
      }
      if (res?.moduleMetadata) {
        moduleMetaResult = res.moduleMetadata;
      }
    }

    expect(appConfigResult).toBeTruthy();
    expect(appConfigResult.providers).toEqual([provideRouter([])]);

    expect(moduleMetaResult).toBeTruthy();
    // the helper appends the shell components (IonApp, IonContent, DcfContainerComponent)
    // after the story's own imports
    expect(moduleMetaResult.imports.slice(0, 2)).toEqual([ComponentA, ComponentB]);
    expect(moduleMetaResult.imports).toContain(IonApp);
  });

  it('disables the circular form controls', () => {
    const meta = getStoryMeta([]);
    expect(meta.argTypes).toEqual({
      formGroup: { control: false, table: { disable: true } },
      formControl: { control: false, table: { disable: true } },
      parentForm: { control: false, table: { disable: true } },
    });
  });

  it('merges story-level providers after the router provider', () => {
    const marker = { provide: 'STORY_MARKER', useValue: true };
    const meta = getStoryMeta([], [marker]);

    const storyFn = () => ({});
    let providers: any[] = [];
    for (const decorator of meta.decorators as any[]) {
      const res = decorator(storyFn, {} as any);
      if (res?.applicationConfig) providers = res.applicationConfig.providers;
    }

    expect(providers.length).toBe(2);
    expect(providers[0]).toEqual(provideRouter([]));
    expect(providers[1]).toBe(marker);
  });

  it('merges extra meta and composes story argTypes over the shared disables', () => {
    const meta = getStoryMeta([], [], {
      title: 'Components/Extra',
      args: { lines: 'full' },
      argTypes: { lines: { control: 'select', options: ['full', 'inset', 'none'] } },
    });

    expect(meta.title).toBe('Components/Extra');
    expect((meta as any).args).toEqual({ lines: 'full' });
    expect(meta.argTypes).toEqual({
      formGroup: { control: false, table: { disable: true } },
      formControl: { control: false, table: { disable: true } },
      parentForm: { control: false, table: { disable: true } },
      lines: { control: 'select', options: ['full', 'inset', 'none'] },
    });
  });

  it('does not redeclare what preview.ts provides', () => {
    const funcString = readFileSync('src/stories/utils/story-meta.ts', 'utf-8');
    expect(funcString).not.toContain('provideDecafEnvironment');
    expect(funcString).not.toContain('TranslateModule');
    expect(funcString).not.toContain('NgxRenderingEngine');
    expect(funcString).not.toContain('dcf-palette-dark');
  });

  it('marks helper-wrapped metas with dcfShell so preview skips its wrapper', () => {
    expect(getStoryMeta([]).parameters).toEqual({ dcfShell: 'component' });
    expect(getStoryMeta([], [], {}, 'page').parameters).toEqual({ dcfShell: 'page' });
    expect(getStoryMeta([], [], {}, 'none').parameters).toEqual({ dcfShell: 'none' });
    // story parameters compose instead of being replaced
    const meta = getStoryMeta([], [], { parameters: { docs: {} } });
    expect(meta.parameters).toEqual({ docs: {}, dcfShell: 'component' });
  });

  describe('story frame', () => {
    const render = (extra: object, context: object, template = '<x-story></x-story>', shell?: 'page') =>
      (getStoryMeta([], [], extra, shell).decorators as any[]).reduce<any>(
        (story, decorator) => decorator(() => story, { title: 'For Angular/Badge', name: 'Colors', ...context }),
        { template }
      ).template as string;

    it('draws nothing when no width is given', () => {
      expect(render({}, {})).not.toContain('data-story-frame');
    });

    it('frames every story of the file with the component and story names', () => {
      const html = render({ parameters: { dcfFrame: 'small' } }, {});
      expect(html).toContain('data-story-frame="small"');
      expect(html).toMatch(/<h3[^>]*>Badge<\/h3>/);
      expect(html).toMatch(/<p[^>]*>Colors<\/p>/);
      expect(html.indexOf('<ion-app')).toBeLessThan(html.indexOf('data-story-frame'));
    });

    it('lets the parameter of one story win', () => {
      const html = render({ parameters: { dcfFrame: 'small' } }, { parameters: { dcfFrame: 'full' } });
      expect(html).toContain('data-story-frame="full"');
    });

    it('never frames the dark mode template twice and gives it the width of the file', () => {
      const html = render(
        { parameters: { dcfFrame: 'default' } },
        {},
        darkModeTemplate('<x-story></x-story>', 'Badge').template
      );
      expect(html.match(/data-story-frame="/g)).toHaveLength(1);
      expect(html).toContain('data-story-frame="default"');
    });

    it('gives the dark story the same frame, its name and the theme button', () => {
      const story = darkStory('<x-story></x-story>');
      const html = render(
        { parameters: { dcfFrame: 'small' } },
        { name: story.name, parameters: story.parameters },
        story.render().template
      );
      expect(html).toContain('data-story-frame="small"');
      expect(html).toMatch(/<p[^>]*>Dark mode<\/p>/);
      expect(html).toContain('<ngx-decaf-theme-toggle-button');
      expect(story.decorators).toHaveLength(1);
    });

    it('draws no card around the dark story of a surface', () => {
      const story = darkStory('<x-story></x-story>', {}, { frame: false });
      const html = render(
        { parameters: { dcfFrame: 'full' } },
        { name: story.name, parameters: story.parameters },
        story.render().template
      );
      expect(html).not.toContain('data-story-frame');
      expect(html).not.toMatch(/rounded-2xl|\bborder\b|bg-white|\bp-6\b/);
      expect(html).toMatch(/<h3[^>]*>Badge \/ Dark mode<\/h3>/);
      expect(html).toContain('<ngx-decaf-theme-toggle-button');
      expect(story.decorators).toHaveLength(1);
    });

    it('lets the frame shrink with the window', () => {
      const html = render({ parameters: { dcfFrame: 'default' } }, {});
      expect(html).toContain('min-w-0');
      expect(html).toContain('max-sm:p-4');
    });

    it('builds the props of the dark story from the args on each render', () => {
      const story = darkStory('<x-story></x-story>', (args: { a: number }) => ({ doubled: args.a * 2 }));
      expect(story.render({ a: 2 }).props).toEqual({ doubled: 4 });
      expect(darkStory('', { b: 1 }).render().props).toEqual({ b: 1 });
    });

    it('lays the variations out in labelled sections', () => {
      const html = storySections({ Fill: '<x-a></x-a>', Size: '<x-b></x-b>' });
      expect(html.match(/<section>/g)).toHaveLength(2);
      expect(html.indexOf('Fill</h4>')).toBeLessThan(html.indexOf('<x-a>'));
      expect(html.indexOf('<x-a>')).toBeLessThan(html.indexOf('Size</h4>'));
    });

    it('keeps the ion-content of a framed page and scrolls the component shell', () => {
      const page = render({ parameters: { dcfFrame: 'full' } }, {}, '<x-story></x-story>', 'page');
      expect(page).toContain('<ion-content');
      expect(page).not.toContain('ngx-decaf-container');
      expect(render({}, {})).toContain('overflow-y: auto');
    });
  });
});
