/**
 * @module for-angular/stories/primitives
 * @summary Storybook stories for the decorated-model UI primitives.
 * @description Covers {@link PrimitiveModelComponent} (decorated projection and
 * the translated empty state) plus the tone galleries of
 * {@link PrimitiveTextComponent} and {@link PrimitiveBadgeComponent} and the
 * {@link PrimitiveSurfaceComponent}/{@link PrimitiveStackComponent} layout
 * pair. Hardware: none.
 */
import { model } from '@decaf-ts/decorator-validation';
import { uielement } from '@decaf-ts/ui-decorators';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import {
  PrimitiveBadgeComponent,
  PrimitiveModelComponent,
  PrimitiveStackComponent,
  type PrimitiveTone,
} from '@decaf-ts/for-angular/primitives';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/** Story fixture projecting through the primitives. */
@model()
class PrimitiveStoryModel {
  constructor(args: Partial<PrimitiveStoryModel> = {}) {
    Object.assign(this, args);
  }

  /** Service display name. */
  @uielement('input', { label: 'Service' })
  name!: string;

  /** Current lifecycle status. */
  @uielement('badge', { label: 'Status', tone: 'accent' })
  status!: string;

  /** Whether the service is healthy. */
  @uielement('badge', { label: 'Healthy', tone: 'success' })
  healthy!: boolean;
}

const TONES: PrimitiveTone[] = ['neutral', 'accent', 'success', 'warning', 'danger', 'muted'];

const meta: Meta<PrimitiveModelComponent> = {
  title: 'Components/Primitives/Model',
  component: PrimitiveModelComponent,
  ...getStoryMeta(
    [PrimitiveBadgeComponent, PrimitiveStackComponent],
    [],
    {
      args: {
        title: 'Story service',
        subtitle: 'Projected from decoration metadata',
        tone: 'neutral',
      },
    }
  ),
};
export default meta;
type Story = StoryObj<PrimitiveModelComponent>;

/** A decorated model projected onto the primitives. */
export const Default: Story = {
  args: {
    model: new PrimitiveStoryModel({ name: 'ingest-api', status: 'live', healthy: true }),
  },
};

/** A model with no decorated UI properties renders the translated empty state. */
export const Empty: Story = {
  args: { model: new PrimitiveStoryModel({}) },
};

/** The text primitive across every tone, plus the code and strong variants. */
export const TextTones: Story = {
  name: 'Text tones',
  render: () => ({
    template: `
      <ngx-decaf-primitive-stack direction="column" gap="0.75rem">
        @for (tone of tones; track tone) {
          <ngx-decaf-primitive-text [label]="tone" [value]="'Sample value (' + tone + ')'" [tone]="tone" />
        }
        <ngx-decaf-primitive-text label="Code" value="npm run build:lib" variant="code" />
        <ngx-decaf-primitive-text label="Strong" value="Highlighted value" variant="strong" />
      </ngx-decaf-primitive-stack>
    `,
    props: { tones: TONES },
  }),
};

/** The badge primitive across every tone. */
export const BadgeTones: Story = {
  name: 'Badge tones',
  render: () => ({
    template: `
      <ngx-decaf-primitive-stack direction="row" gap="0.5rem" wrap="true">
        @for (tone of tones; track tone) {
          <ngx-decaf-primitive-badge [label]="'Status'" [value]="tone" [tone]="tone" />
        }
      </ngx-decaf-primitive-stack>
    `,
    props: { tones: TONES },
  }),
};

/** The surface and stack layout pair composing projected children. */
export const SurfaceAndStack: Story = {
  name: 'Surface and stack',
  render: () => ({
    template: `
      <ngx-decaf-primitive-surface title="Cluster" subtitle="eu-west-1" tone="accent">
        <ngx-decaf-primitive-stack direction="row" gap="1rem">
          <ngx-decaf-primitive-badge label="Region" value="eu-west-1" tone="accent" />
          <ngx-decaf-primitive-badge label="Nodes" value="12" tone="neutral" />
        </ngx-decaf-primitive-stack>
      </ngx-decaf-primitive-surface>
    `,
    props: {},
  }),
};

/** The primitives in dark palette, with the in-canvas theme toggle. */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [
    (story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return story();
    },
  ],
  render: () => ({
    ...darkModeTemplate(
      '<ngx-decaf-primitive-stack direction="row" gap="0.5rem" wrap="true">' +
        '@for (tone of tones; track tone) {' +
        '<ngx-decaf-primitive-badge [value]="tone" [tone]="tone" />' +
        '}' +
        '</ngx-decaf-primitive-stack>',
      'Primitives'
    ),
    props: { tones: TONES },
  }),
};
