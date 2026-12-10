import { Component } from '@angular/core';
import { provideRouter } from '@angular/router';
import { IonApp } from '@ionic/angular';
import { readFileSync } from 'fs';
import { describe, expect, it } from 'vitest';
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
});
