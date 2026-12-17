/**
 * @module app/pages/harness/memory-skills/memory-skills.page
 * @description Memory skills management demo page.
 * @summary Hosts `HarnessMemorySkillsComponent` with deterministic skills, discovery links,
 * settings and ledger entries, plus local page state to exercise available/skills/links/settings/
 * history, busy/error, apply (rename/merge), undo, settings save, history and discovery refresh
 * without a backend.
 */
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal, viewChild } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { HarnessMemorySkillsComponent } from '../../../../harness-ui/memory/harness-memory-skills/harness-memory-skills.component';
import type {
  HarnessMemoryApplyRequest,
  HarnessMemoryDiscoveryLink,
  HarnessMemoryHistoryEntry,
  HarnessMemorySkillSettings,
  HarnessMemorySkillSettingsUpdate,
  HarnessMemorySkillView,
} from '../../../../harness-ui/memory/harness-memory.types';
import { DcfButtonComponent } from '../../../../lib/components/button/button.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';

const DEMO_NOW = 1_700_000_000_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

/** Deterministic discovered skills. */
function initialSkills(): HarnessMemorySkillView[] {
  return [
    {
      id: 'memory-ops-runbook-search',
      name: 'ops-runbook-search',
      layer: 'project',
      source: 'project',
      root: 'builtin',
      scope: 'Search ops runbooks',
      outOfScope: ['secrets', 'customer data'],
      evolutionDisabled: false,
      version: 3,
      linkCount: 2,
      evalCaseCount: 4,
      updatedAt: DEMO_NOW - HOUR,
    },
    {
      id: 'memory-ops-policy-lookup',
      name: 'ops-policy-lookup',
      layer: 'cross-session',
      source: 'user',
      root: 'custom',
      scope: 'Answer ops policy questions with citations',
      outOfScope: ['legal advice'],
      evolutionDisabled: true,
      version: 2,
      linkCount: 2,
      evalCaseCount: 2,
      updatedAt: DEMO_NOW - 2 * HOUR,
    },
    {
      id: 'memory-ops-tone-guide',
      name: 'ops-tone-guide',
      layer: 'project',
      source: 'project',
      root: 'builtin',
      scope: 'Match the ops reply tone',
      outOfScope: [],
      evolutionDisabled: false,
      version: 1,
      linkCount: 1,
      evalCaseCount: 0,
      updatedAt: DEMO_NOW - 3 * HOUR,
    },
  ];
}

/** Deterministic discovery links for the demo skills. */
function initialLinks(): HarnessMemoryDiscoveryLink[] {
  return [
    {
      id: 'ops-link-1',
      skill: 'ops-runbook-search',
      path: 'memory://project/ops-runbook-search',
      root: 'builtin',
      writable: true,
    },
    {
      id: 'ops-link-2',
      skill: 'ops-runbook-search',
      path: '/skills/ops-runbook-search/SKILL.md',
      root: 'builtin',
      writable: true,
    },
    {
      id: 'ops-link-3',
      skill: 'ops-policy-lookup',
      path: '/custom/ops-policy-lookup/SKILL.md',
      root: 'custom',
      writable: true,
    },
    {
      id: 'ops-link-4',
      skill: 'ops-policy-lookup',
      path: '/read-only/ops-policy-lookup.md',
      root: 'user',
      writable: false,
    },
  ];
}

/** Deterministic memory skill settings. */
function initialSettings(): HarnessMemorySkillSettings {
  return {
    customRoot: '/srv/harness/ops-skills',
    customLinks: ['/srv/harness/ops-links'],
    evolutionEnabled: true,
    dedupedRoots: ['/srv/harness/ops-skills'],
  };
}

/** Deterministic reversible history ledger. */
function initialHistory(): HarnessMemoryHistoryEntry[] {
  return [
    {
      id: 'ops-hist-1',
      op: 'rename',
      targetName: 'ops-runbook-search',
      sourceNames: [],
      at: DEMO_NOW - HOUR,
      reversible: true,
      actor: 'operator',
    },
    {
      id: 'ops-hist-2',
      op: 'merge',
      targetName: 'ops-policy-lookup',
      sourceNames: ['ops-policy-faq'],
      at: DEMO_NOW - 2 * DAY,
      reversible: false,
    },
  ];
}

/** Memory skills management demo page. */
@Component({
  selector: 'app-memory-skills-page',
  templateUrl: './memory-skills.page.html',
  styleUrl: './memory-skills.page.scss',
  imports: [
    IonContent,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfButtonComponent,
    HarnessMemorySkillsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemorySkillsPage {
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly memorySkills = viewChild(HarnessMemorySkillsComponent);
  private destroyed = false;

  /** Whether the memory plugin surface is available. */
  protected readonly available = signal(true);
  /** Discovered skills rendered in the table. */
  protected readonly skills = signal<HarnessMemorySkillView[]>(initialSkills());
  /** Writable discovery links used by rename/merge previews. */
  protected readonly links = signal<HarnessMemoryDiscoveryLink[]>(initialLinks());
  /** Custom root and evolution settings. */
  protected readonly settings = signal<HarnessMemorySkillSettings | null>(initialSettings());
  /** Reversible history ledger. */
  protected readonly history = signal<HarnessMemoryHistoryEntry[]>(initialHistory());
  /** Whether a skill operation is in flight. */
  protected readonly busy = signal(false);
  /** Last failed operation message. */
  protected readonly error = signal<string | null>(null);
  /** Last page action confirmation. */
  protected readonly status = signal<string | null>(null);

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
    });
  }

  /**
   * Toggle the plugin available surface.
   * @returns {void}
   */
  handleToggleAvailable(): void {
    this.available.update((value) => !value);
  }

  /**
   * Toggle the busy lockout state.
   * @returns {void}
   */
  handleToggleBusy(): void {
    this.busy.update((value) => !value);
  }

  /**
   * Toggle the error alert state.
   * @returns {void}
   */
  handleToggleError(): void {
    this.error.update((message) => (message ? null : 'Discovery failed: permission denied'));
  }

  /**
   * Restore the deterministic demo state.
   * @returns {void}
   */
  handleReset(): void {
    this.available.set(true);
    this.skills.set(initialSkills());
    this.links.set(initialLinks());
    this.settings.set(initialSettings());
    this.history.set(initialHistory());
    this.busy.set(false);
    this.error.set(null);
    this.status.set(this.translate.instant('harnessDemo.memorySkills.resetDone'));
    this.memorySkills()?.close();
  }

  /**
   * Apply a confirmed rename or merge and sync skills, links and history.
   * @param {HarnessMemoryApplyRequest} request - Confirmed apply request.
   * @returns {void}
   */
  handleApply(request: HarnessMemoryApplyRequest): void {
    const sourceNames = request.sourceSkillIds
      .map((id) => this.skills().find((skill) => skill.id === id)?.name)
      .filter((name): name is string => Boolean(name));
    const rewrites = new Map(
      request.rewrites.filter((rewrite) => rewrite.changed).map((rewrite) => [rewrite.linkId, rewrite])
    );
    this.skills.update((skills) =>
      skills
        .filter((skill) => !request.sourceSkillIds.includes(skill.id))
        .map((skill) =>
          skill.id === request.targetSkillId
            ? { ...skill, name: request.targetName, version: skill.version + 1 }
            : skill
        )
    );
    this.links.update((links) =>
      links.map((link) => {
        const rewrite = rewrites.get(link.id);
        return rewrite ? { ...link, skill: rewrite.to, path: rewrite.after } : link;
      })
    );
    this.history.update((history) => [
      ...history,
      {
        id: `ops-hist-${history.length + 1}`,
        op: request.op,
        targetName: request.targetName,
        sourceNames,
        at: DEMO_NOW,
        reversible: true,
        actor: 'operator',
      },
    ]);
    this.error.set(null);
    this.status.set(
      this.translate.instant('harnessDemo.memorySkills.applied', {
        op: request.op,
        name: request.targetName,
      })
    );
    this.memorySkills()?.close();
  }

  /**
   * Record a history request from the component.
   * @param {string} skillId - Skill whose ledger was requested.
   * @returns {void}
   */
  handleHistoryRequest(skillId: string): void {
    const name = this.skills().find((skill) => skill.id === skillId)?.name ?? skillId;
    this.status.set(this.translate.instant('harnessDemo.memorySkills.historyOpened', { name }));
  }

  /**
   * Save the custom root and evolution settings.
   * @param {HarnessMemorySkillSettingsUpdate} update - Settings patch emitted by the form.
   * @returns {void}
   */
  handleSettingsSave(update: HarnessMemorySkillSettingsUpdate): void {
    const current = this.settings();
    this.settings.set({
      customRoot: update.customRoot !== undefined ? update.customRoot : (current?.customRoot ?? null),
      customLinks: update.customLinks ?? current?.customLinks ?? [],
      evolutionEnabled:
        update.evolutionEnabled !== undefined ? update.evolutionEnabled : (current?.evolutionEnabled ?? true),
      dedupedRoots: current?.dedupedRoots ?? [],
    });
    this.error.set(null);
    this.status.set(this.translate.instant('harnessDemo.memorySkills.settingsSaved'));
    this.memorySkills()?.close();
  }

  /**
   * Acknowledge a discovery refresh request.
   * @returns {void}
   */
  handleDiscoveryRefresh(): void {
    this.error.set(null);
    this.status.set(this.translate.instant('harnessDemo.memorySkills.refreshed'));
  }

  /**
   * Undo a reversible ledger entry.
   * @param {string} entryId - Ledger entry id.
   * @returns {void}
   */
  handleUndoRequest(entryId: string): void {
    const entry = this.history().find((item) => item.id === entryId);
    if (!entry) return;
    this.history.update((history) =>
      history.map((item) => (item.id === entryId ? { ...item, reversible: false } : item))
    );
    this.status.set(
      this.translate.instant('harnessDemo.memorySkills.undone', { op: entry.op, name: entry.targetName })
    );
  }
}
