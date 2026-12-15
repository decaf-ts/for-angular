import { HarnessShellComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  CustomLabels,
  DarkMode,
  Default,
  DockHidden,
  InspectorHidden,
  MobileDrawer,
  SidebarHidden,
} from './harness-shell.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-shell.stories — Storybook contract', () => {
  it('exposes the Harness/Shell meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Shell');
    expect(stories.component).toBe(HarnessShellComponent);
    expect(Default).toBeDefined();
    expect(SidebarHidden).toBeDefined();
    expect(InspectorHidden).toBeDefined();
    expect(DockHidden).toBeDefined();
    expect(CustomLabels).toBeDefined();
    expect(MobileDrawer).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.showSidebar).toBe(true);
    expect(metaArgs.showInspector).toBe(true);
    expect(metaArgs.showDock).toBe(true);
    expect(metaArgs.sidebarLabel).toBe('Context');
    expect(metaArgs.inspectorLabel).toBe('Inspector');
    expect(metaArgs.inspectorCloseLabel).toBe('Close inspector');
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(SidebarHidden).showSidebar).toBe(false);
    expect(argsOf(InspectorHidden).showInspector).toBe(false);
    expect(argsOf(DockHidden).showDock).toBe(false);
    expect(argsOf(CustomLabels).sidebarLabel).toBe('Sections');
    expect(argsOf(CustomLabels).inspectorLabel).toBe('Details');
    expect(argsOf(CustomLabels).inspectorCloseLabel).toBe('Dismiss inspector');
    expect(typeof (Default as any).render).toBe('function');
    expect(typeof (MobileDrawer as any).play).toBe('function');
  });
});
