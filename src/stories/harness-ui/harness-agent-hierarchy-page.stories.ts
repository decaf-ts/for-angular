import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NEVER, of, throwError } from 'rxjs';
import { HarnessAgentHierarchyPage } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { createHarnessStoryApi, harnessStoryProviders, harnessStoryValue } from '../utils/harness-story-data';

/**
 * @module stories/harness-agent-hierarchy-page
 * @description Storybook stories for `HarnessAgentHierarchyPage` (`ngx-decaf-harness-agent-hierarchy`).
 * @summary Covers the API-backed hierarchy list and selection, the editable graph tree and
 * resolved hierarchy graph, the node side panel, node instructions editing, adding a child,
 * reordering siblings, the create and delete flows, the 422 validation issues, the loading,
 * error and empty states, and the closing `Dark mode` story. The component exposes no inputs or
 * outputs.
 */

const OPS_HIERARCHY = harnessStoryValue(createHarnessStoryApi().hierarchy('hierarchy-ops'));

const REORDERED_HIERARCHY = {
  ...OPS_HIERARCHY,
  nodes: OPS_HIERARCHY.nodes.map((node) => {
    if (node.id === 'hierarchy-ops-triage') return { ...node, order: 1 };
    if (node.id === 'hierarchy-ops-analyst') return { ...node, order: 0 };
    return node;
  }),
};

const meta: Meta<HarnessAgentHierarchyPage> = {
  title: 'Components/Harness/Agent Hierarchy',
  component: HarnessAgentHierarchyPage,
  ...getStoryMeta(
    [DcfThemeToggleButtonComponent],
    harnessStoryProviders(createHarnessStoryApi()),
    {
      args: {},
    },
    'page'
  ),
};

export default meta;
type Story = StoryObj<HarnessAgentHierarchyPage>;

async function selectAddableAgent(canvasElement: HTMLElement): Promise<HTMLButtonElement> {
  const select = await waitFor(() => {
    const element = canvasElement.querySelector('[data-testid="hierarchy-add-agent"]') as HTMLSelectElement | null;
    expect(element).not.toBeNull();
    return element as HTMLSelectElement;
  });
  await userEvent.selectOptions(select, 'hr-benefits');
  return waitFor(() => {
    const button = canvasElement.querySelector('[data-testid="hierarchy-add-child"]') as HTMLButtonElement | null;
    expect(button?.disabled).toBe(false);
    return button as HTMLButtonElement;
  });
}

export const Default: Story = {};

export const SelectHierarchy: Story = {
  name: 'Select hierarchy',
  play: async ({ canvasElement }) => {
    const hr = await waitFor(() => {
      const button = canvasElement.querySelector(
        '[data-testid="hierarchy-item"][data-hierarchy-id="hierarchy-hr"]'
      ) as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(hr);
    await waitFor(() => {
      const name = canvasElement.querySelector('[data-testid="hierarchy-name"]') as HTMLInputElement | null;
      expect(name?.value).toBe('People Pod');
    });
  },
};

export const NodePanel: Story = {
  name: 'Node side panel',
  play: async ({ canvasElement }) => {
    const node = await waitFor(() => {
      const element = canvasElement.querySelector(
        '[data-testid="hierarchy-node"][data-node-id="hierarchy-ops-analyst"]'
      ) as HTMLElement | null;
      expect(element).not.toBeNull();
      return element as HTMLElement;
    });
    await userEvent.click(node);
    await waitFor(() => {
      const panel = canvasElement.querySelector('[data-testid="hierarchy-node-panel"]');
      expect(panel?.textContent).toContain('Analyst');
      expect(panel?.textContent).toContain('Summarize the week and report cost anomalies.');
    });
  },
};

export const ReorderNode: Story = {
  name: 'Reorder node',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({ reorderHierarchyNodes: () => of(REORDERED_HIERARCHY) })
      ),
    }),
  ],
  play: async ({ canvasElement }) => {
    const node = await waitFor(() => {
      const element = canvasElement.querySelector(
        '[data-testid="hierarchy-node"][data-node-id="hierarchy-ops-analyst"]'
      ) as HTMLElement | null;
      expect(element).not.toBeNull();
      return element as HTMLElement;
    });
    await userEvent.click(node);
    const up = await waitFor(() => {
      const button = canvasElement.querySelector(
        '[data-testid="hierarchy-node-up"][data-node-id="hierarchy-ops-analyst"]'
      ) as HTMLButtonElement | null;
      expect(button?.disabled).toBe(false);
      return button as HTMLButtonElement;
    });
    await userEvent.click(up);
    await waitFor(() =>
      expect(
        (canvasElement.querySelector(
          '[data-testid="hierarchy-node-up"][data-node-id="hierarchy-ops-analyst"]'
        ) as HTMLButtonElement | null)?.disabled
      ).toBe(true)
    );
  },
};

export const AddChild: Story = {
  name: 'Add child',
  play: async ({ canvasElement }) => {
    const add = await selectAddableAgent(canvasElement);
    await userEvent.click(add);
    await waitFor(() => {
      const status = canvasElement.querySelector('[data-testid="hierarchy-status"]');
      expect(status).not.toBeNull();
      expect(status?.textContent?.trim().length).toBeGreaterThan(0);
    });
  },
};

export const EditInstructions: Story = {
  name: 'Edit instructions',
  play: async ({ canvasElement }) => {
    const node = await waitFor(() => {
      const element = canvasElement.querySelector(
        '[data-testid="hierarchy-node"][data-node-id="hierarchy-ops-analyst"]'
      ) as HTMLElement | null;
      expect(element).not.toBeNull();
      return element as HTMLElement;
    });
    await userEvent.click(node);
    const edit = await waitFor(() => {
      const button = canvasElement.querySelector(
        '[data-testid="hierarchy-node-instructions"][data-node-id="hierarchy-ops-analyst"]'
      ) as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(edit);
    const input = await waitFor(() => {
      const textarea = canvasElement.querySelector(
        '[data-testid="hierarchy-node-instructions-input"][data-node-id="hierarchy-ops-analyst"]'
      ) as HTMLTextAreaElement | null;
      expect(textarea).not.toBeNull();
      return textarea as HTMLTextAreaElement;
    });
    await userEvent.clear(input);
    await userEvent.type(input, 'Keep the digest concise.');
    const save = canvasElement.querySelector(
      '[data-testid="hierarchy-node-save"][data-node-id="hierarchy-ops-analyst"]'
    ) as HTMLButtonElement;
    await userEvent.click(save);
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="hierarchy-status"]')).not.toBeNull());
  },
};

export const ValidationIssues: Story = {
  name: 'Validation issues',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          addHierarchyNode: () =>
            throwError(
              () =>
                ({
                  status: 422,
                  error: { issues: [{ code: 'depth', message: 'Node exceeds max depth.' }] },
                }) as unknown as Error
            ),
        })
      ),
    }),
  ],
  play: async ({ canvasElement }) => {
    const add = await selectAddableAgent(canvasElement);
    await userEvent.click(add);
    await waitFor(() => {
      const issues = canvasElement.querySelector('[data-testid="hierarchy-issues"]');
      expect(issues?.textContent).toContain('Node exceeds max depth.');
      expect(canvasElement.querySelector('[data-testid="hierarchy-error"]')).not.toBeNull();
    });
  },
};

export const CreateHierarchy: Story = {
  name: 'Create hierarchy',
  play: async ({ canvasElement }) => {
    const open = await waitFor(() => {
      const button = canvasElement.querySelector('[data-testid="hierarchy-new"]') as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(open);
    const name = await waitFor(() => {
      const input = canvasElement.querySelector(
        '[data-testid="hierarchy-create-panel"] [data-testid="hierarchy-name"]'
      ) as HTMLInputElement | null;
      expect(input).not.toBeNull();
      return input as HTMLInputElement;
    });
    await userEvent.type(name, 'Support Pod');
    const create = canvasElement.querySelector('[data-testid="hierarchy-create"]') as HTMLButtonElement;
    await waitFor(() => expect(create.disabled).toBe(false));
    await userEvent.click(create);
    await waitFor(() => {
      const metadata = canvasElement.querySelector('[data-testid="hierarchy-metadata"]');
      expect(metadata).not.toBeNull();
      const metadataName = metadata?.querySelector('[data-testid="hierarchy-name"]') as HTMLInputElement | null;
      expect(metadataName?.value).toBe('Support Pod');
    });
  },
};

export const DeleteHierarchy: Story = {
  name: 'Delete hierarchy',
  play: async ({ canvasElement }) => {
    const remove = await waitFor(() => {
      const button = canvasElement.querySelector('[data-testid="hierarchy-delete"]') as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(remove);
    const confirm = await waitFor(() => {
      const button = canvasElement.querySelector('[data-testid="hierarchy-delete-confirm"]') as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(confirm);
    await waitFor(() => {
      const name = canvasElement.querySelector('[data-testid="hierarchy-name"]') as HTMLInputElement | null;
      expect(name?.value).toBe('People Pod');
    });
  },
};

export const Loading: Story = {
  name: 'Loading',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ hierarchies: () => NEVER })),
    }),
  ],
};

export const Error: Story = {
  name: 'Error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          hierarchies: () => throwError(() => new globalThis.Error('Hierarchies unavailable.')),
        })
      ),
    }),
  ],
};

export const Empty: Story = {
  name: 'Empty',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ hierarchies: () => of([]) })),
    }),
  ],
};

export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [
    (Story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return Story();
    },
  ],
  render: () => ({
    template: darkModeTemplate(
      '<ngx-decaf-harness-agent-hierarchy></ngx-decaf-harness-agent-hierarchy>',
      'Agent Hierarchy Theme Colors'
    ).template,
  }),
};
