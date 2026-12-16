import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { GenuiDiagramComponent, type GenuiNode } from '@decaf-ts/for-angular/gen-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/gen-ui/genui-diagram
 * @description Storybook stories for `GenuiDiagramComponent` (`ngx-decaf-genui-diagram`).
 * @summary Covers the rendered SVG diagram with nodes, zones, labeled edges and a title (the
 * `Default` play asserts the svg aria-label and the seven node categories), every node type
 * palette entry, every diagram variant (`light`, `dark`, `editorial`), the localized empty state
 * when there are no nodes (the component exposes no loading or error surface), long bilingual
 * labels, and the closing `Dark mode` story — it enters in dark and carries the in-canvas theme
 * toggle.
 */
const diagram: GenuiNode = {
  type: 'diagram',
  id: 'release-flow',
  title: 'Release pipeline',
  variant: 'light',
  nodes: [
    { id: 'client', label: 'Web client', sub: 'Angular 21', type: 'input' },
    { id: 'gateway', label: 'API gateway', sub: 'REST + SSE', type: 'backend' },
    { id: 'engine', label: 'Workflow engine', type: 'focal', tag: 'core' },
    { id: 'db', label: 'Postgres', sub: 'primary + replica', type: 'store' },
    { id: 'mail', label: 'Mail provider', type: 'external' },
    { id: 'audit', label: 'Audit log', type: 'optional' },
    { id: 'auth', label: 'Auth service', type: 'security' },
  ],
  edges: [
    { from: 'client', to: 'gateway', label: 'HTTPS' },
    { from: 'gateway', to: 'engine', label: 'runs', kind: 'accent' },
    { from: 'engine', to: 'db', label: 'writes', kind: 'link' },
    { from: 'engine', to: 'mail', label: 'notifies', kind: 'dashed' },
    { from: 'gateway', to: 'auth', label: 'tokens' },
  ],
  zones: [{ label: 'Cluster', x: 4, y: 73.5, w: 434, h: 136.5 }],
} as GenuiNode;

const meta: Meta<GenuiDiagramComponent> = {
  title: 'Libraries/Gen UI/Diagram',
  component: GenuiDiagramComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      node: { control: false },
    },
    args: {
      node: diagram,
    },
  }),
};
export default meta;
type Story = StoryObj<GenuiDiagramComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('svg[role="img"]');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('aria-label')).toBe('Release pipeline');
    const categories = Array.from(canvasElement.querySelectorAll('.genui-diagram__node')).map((node) =>
      node.getAttribute('data-type')
    );
    for (const type of ['focal', 'backend', 'store', 'external', 'input', 'optional', 'security']) {
      expect(categories).toContain(type);
    }
  },
};

export const Empty: Story = {
  name: 'Empty',
  args: {
    node: { type: 'diagram', title: 'No nodes yet', nodes: [] } as GenuiNode,
  },
};

export const Variants: Story = {
  name: 'Variants',
  render: () => {
    const variants = ['light', 'dark', 'editorial'] as const;
    return {
      props: {
        nodes: variants.map((variant) => ({
          variant,
          node: {
            type: 'diagram',
            title: `${variant[0].toUpperCase()}${variant.slice(1)} variant`,
            variant,
            nodes: [
              { id: 'client', label: 'Client', type: 'input' },
              { id: 'api', label: 'API', type: 'focal' },
              { id: 'db', label: 'Data store', type: 'store' },
            ],
            edges: [
              { from: 'client', to: 'api', label: 'HTTPS' },
              { from: 'api', to: 'db', label: 'writes', kind: 'link' },
            ],
            zones: [],
          } as GenuiNode,
        })),
      },
      template: `
        <div class="grid gap-4">
          @for (entry of nodes; track entry.variant) {
            <div>
              <ngx-decaf-genui-diagram [node]="entry.node" />
            </div>
          }
        </div>
      `,
    };
  },
};

export const NodeTypes: Story = {
  name: 'Node types',
  args: {
    node: {
      type: 'diagram',
      title: 'Node categories',
      nodes: [
        { id: 'focal', label: 'Focal', type: 'focal' },
        { id: 'backend', label: 'Backend', type: 'backend' },
        { id: 'store', label: 'Store', type: 'store' },
        { id: 'external', label: 'External', type: 'external' },
        { id: 'input', label: 'Input', type: 'input' },
        { id: 'optional', label: 'Optional', type: 'optional' },
        { id: 'security', label: 'Security', type: 'security' },
      ],
      edges: [],
    } as GenuiNode,
  },
};

export const LongLabels: Story = {
  name: 'Long labels',
  args: {
    node: {
      type: 'diagram',
      title: 'Long labels and bilingual text',
      nodes: [
        { id: 'a', label: 'Orquestrador de workflows com rótulo extenso', sub: 'subtexto longo', type: 'backend' },
        { id: 'b', label: 'Persistent event store with replication', type: 'store' },
      ],
      edges: [{ from: 'a', to: 'b', label: 'eventos persistidos', kind: 'accent' }],
    } as GenuiNode,
  },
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
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-genui-diagram [node]="node"></ngx-decaf-genui-diagram>',
      'Gen UI Diagram Theme Colors'
    ),
    props: { ...args },
  }),
};
