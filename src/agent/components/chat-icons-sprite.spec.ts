import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NgxMediaService } from '@decaf-ts/for-angular';
import { DcfChatAgentStepComponent } from './chat-agent-step/chat-agent-step.component';
import { DcfChatApprovalComponent } from './chat-approval/chat-approval.component';
import { DcfChatArtifactEditorComponent } from './chat-artifact-editor/chat-artifact-editor.component';
import { DcfChatCodeBlockComponent } from './chat-code-block/chat-code-block.component';
import { DcfChatHistoryItemComponent } from './chat-history-item/chat-history-item.component';
import { DcfChatNestedAgentComponent } from './chat-nested-agent/chat-nested-agent.component';
import { DcfChatNotificationComponent } from './chat-notification/chat-notification.component';
import { DcfChatTelemetryComponent } from './chat-telemetry/chat-telemetry.component';
import { DcfChatToolTrackerComponent } from './chat-tool-tracker/chat-tool-tracker.component';

const sprite = readFileSync(join(process.cwd(), 'src/assets/icons-sprites.svg'), 'utf8');

/** Symbol ids referenced by every rendered svg `use`, each asserted to exist in the sprite. */
function symbols(host: HTMLElement): string[] {
  return Array.from(host.querySelectorAll('svg use')).map((use) => {
    const id = (use.getAttribute('href') ?? '').split('#').pop() ?? '';
    expect(sprite, `symbol ${id} missing from the sprite`).toContain(`id="${id}"`);
    return id;
  });
}

function mount<T>(type: Type<T>, inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(type);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

describe('agent chat icons resolve to existing sprite symbols', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        { provide: NgxMediaService, useValue: { isDarkModeSignal: () => false, toggleClass: () => undefined } },
      ],
    });
  });
  afterEach(() => TestBed.resetTestingModule());

  it('history item shows the robot avatar', () => {
    const host = mount(DcfChatHistoryItemComponent, {
      entry: {
        id: 'c1',
        title: 'T',
        preview: 'p',
        updatedAt: '2026-10-25T10:30:00.000Z',
        messageCount: 1,
        visibility: 'private',
      },
    }).nativeElement;
    expect(symbols(host)).toContain('tabler-robot');
  });

  it('nested agent shows the robot avatar and the info status', () => {
    expect(symbols(mount(DcfChatNestedAgentComponent, { status: 'success' }).nativeElement)).toEqual(
      expect.arrayContaining(['tabler-robot', 'tabler-check'])
    );
    expect(symbols(mount(DcfChatNestedAgentComponent, { status: 'suspended' }).nativeElement)).toEqual(
      expect.arrayContaining(['tabler-robot', 'tabler-info-circle'])
    );
  });

  it('telemetry trigger shows the info icon', () => {
    expect(symbols(mount(DcfChatTelemetryComponent).nativeElement)).toContain('tabler-info-circle');
  });

  it('approval header shows the info icon', () => {
    expect(symbols(mount(DcfChatApprovalComponent, { payload: { a: 1 } }).nativeElement)).toContain(
      'tabler-info-circle'
    );
  });

  it('notification shows the info and success severity icons', () => {
    const host = mount(DcfChatNotificationComponent, {
      notifications: [
        { id: 'n1', severity: 'info', message: 'm' },
        { id: 'n2', severity: 'success', message: 'm' },
      ],
      autoDismissMs: 0,
    }).nativeElement;
    expect(symbols(host)).toEqual(expect.arrayContaining(['tabler-info-circle', 'tabler-check']));
  });

  it('agent step shows the info icon when suspended', () => {
    expect(symbols(mount(DcfChatAgentStepComponent, { status: 'suspended' }).nativeElement)).toContain(
      'tabler-info-circle'
    );
  });

  it('tool tracker draws the map pin in the header and the in-transit node', () => {
    const ids = symbols(mount(DcfChatToolTrackerComponent, { status: 'shipped' }).nativeElement);
    expect(ids.filter((id) => id === 'tabler-map-pin')).toHaveLength(2);
    expect(ids).toEqual(expect.arrayContaining(['tabler-box', 'tabler-home']));
  });

  it('code block swaps the copy icon for check after a click and keeps the label', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.resolve() },
    });
    const fixture = mount(DcfChatCodeBlockComponent, { code: 'const x = 1;' });
    const host: HTMLElement = fixture.nativeElement;
    expect(symbols(host)).toContain('tabler-copy');
    expect(host.querySelector('button')?.textContent).toContain('component.agent.codeBlock.copy');
    host.querySelector<HTMLButtonElement>('button')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(symbols(host)).toContain('tabler-check');
    expect(symbols(host)).not.toContain('tabler-copy');
    expect(host.querySelector('button')?.textContent).toContain('component.agent.codeBlock.copied');
  });

  it('artifact editor image empty state shows the photo icon', () => {
    expect(symbols(mount(DcfChatArtifactEditorComponent, { kind: 'image' }).nativeElement)).toContain('tabler-photo');
  });
});
