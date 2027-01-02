/**
 * @module for-angular/stories/graph-sticky-note
 * @summary Storybook stories for canvas sticky-note annotations (P4-13 / UI12).
 * @description Shows persisted canvas annotations over the graph renderer: the
 * note is written through the canonical document store, so it round-trips with
 * the workflow rather than living as UI-only state.
 */
import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, Input, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import { uielement } from '@decaf-ts/ui-decorators';
import { graph, graphWorkflowDefinitionOf, input, output } from '@decaf-ts/as-graph/shared';
import { GraphNodeCatalogService } from 'src/diagrams/components/graph/catalog/GraphNodeCatalogService';
import { GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT } from 'src/diagrams/components/graph/catalog/GraphNodeManifestSnapshot';
import { GraphRendererComponent } from 'src/diagrams/components/graph/components/graph-renderer/graph-renderer.component';
import { GraphWorkflowDocumentStore } from 'src/diagrams/components/graph/document/GraphWorkflowDocumentStore';
import { graphCanvasAnnotationOf } from 'src/diagrams/components/graph/document/GraphCanvasAnnotations';
import { GRAPH_DEV_MODE } from 'src/diagrams/components/graph/tokens/graph-configuration.tokens';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const MANIFESTS = GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT;
const byKind = (kind: string) => MANIFESTS.find((manifest) => manifest.kind === kind);

const code = (id: string, label: string, title: string, description: string, defaultCode: string) => ({
  id,
  kind: 'core.utility.code',
  label,
  metadata: { title, description, timeoutMs: 1000, defaultCode },
});
const log = (id: string, label: string) => ({ id, kind: 'core.flow.log', label });
const wire = (source: string, sourcePort: string, target: string, targetPort: string, label: string) => ({
  source,
  sourcePort,
  target,
  targetPort,
  label,
});

/** Body of the Foreach node: the canvas draws these nodes too. */
@graph('graph-story-sticky-note-body', {
  kind: 'workflow',
  category: 'Loop Body',
  color: '#eab308',
  icon: 'ti-repeat',
  labels: ['loop', 'body', 'foreach'],
  metadata: {
    title: 'Foreach body',
    description: 'Processes a single item: Switch (even/odd) → Code (log) / Log (discard).',
  },
  nodes: [
    log('LoopItemLogNode', 'Log Item'),
    {
      id: 'EvenOddSwitchNode',
      kind: 'core.flow.switch',
      label: 'Switch',
      metadata: {
        switch: {
          cases: [
            {
              id: 'even',
              label: 'Even',
              condition: { type: 'code', code: 'return $index % 2 === 0;' },
              outputPort: 'even',
            },
          ],
          defaultPort: 'default',
          hasDefault: true,
        },
      } as never,
    },
    code(
      'LogEvenCodeNode',
      'Log Even',
      'Log even item',
      'Logs the even-indexed item and forwards it unchanged.',
      'console.log("Even item:", $input.data); return $input.data;'
    ),
    log('OddLogNode', 'Log Odd'),
  ],
  relations: [
    wire('workflow', 'item', 'LoopItemLogNode', 'value', 'item'),
    wire('LoopItemLogNode', 'value', 'EvenOddSwitchNode', 'value', 'item'),
    wire('EvenOddSwitchNode', 'even', 'LogEvenCodeNode', 'data', 'even'),
    wire('EvenOddSwitchNode', 'default', 'OddLogNode', 'value', 'odd'),
    wire('LogEvenCodeNode', 'result', 'workflow', 'result', 'result'),
    wire('OddLogNode', 'value', 'workflow', 'result', 'result'),
  ],
})
@model()
class StoryForeachBodyWorkflow extends Model {
  @required()
  @uielement('input', { label: 'Item', placeholder: 'Current item' })
  @input({ handle: 'item' })
  item!: unknown;

  @required()
  @uielement('input', { label: 'Processed item', placeholder: 'Processed result' })
  @output({ handle: 'result' })
  result!: unknown;
}

/** The graph the notes sit on: Split, Foreach (with its body) and Log Results. */
@graph('graph-story-sticky-note', {
  kind: 'workflow',
  category: 'Workflow',
  color: '#f59e0b',
  icon: 'ti-sitemap',
  labels: ['workflow', 'root'],
  metadata: {
    title: 'Text pipeline',
    description:
      'Splits text into lines, iterates with Foreach, routes even/odd items through Switch to Code (log) or Log (discard).',
  },
  nodes: [
    code(
      'SplitTextCodeNode',
      'Split',
      'Split text',
      'Splits the input text into chunks of count lines.',
      'const lines = String($input.text ?? "").split("\\n");\n' +
        'const size = Math.max(1, Number($input.count) || 1);\n' +
        'const chunks = [];\n' +
        'for (let i = 0; i < lines.length; i += size) {\n' +
        '  chunks.push(lines.slice(i, i + size).join("\\n"));\n' +
        '}\n' +
        'return chunks;'
    ),
    {
      id: 'GraphForeachLoopNode',
      kind: 'core.loop.foreach',
      label: 'Foreach',
      metadata: {
        loop: {
          body: graphWorkflowDefinitionOf(StoryForeachBodyWorkflow as never),
          maxIterations: 100,
          itemPort: 'item',
          resultPort: 'result',
          slice: 1,
        },
      },
    },
    log('ResultLogNode', 'Log Results'),
  ],
  relations: [
    wire('workflow', 'count', 'SplitTextCodeNode', 'data', 'count'),
    wire('workflow', 'text', 'SplitTextCodeNode', 'data', 'text'),
    wire('SplitTextCodeNode', 'result', 'GraphForeachLoopNode', 'items', 'lines'),
    wire('GraphForeachLoopNode', 'completed', 'ResultLogNode', 'value', 'results'),
    wire('ResultLogNode', 'value', 'workflow', 'result', 'final-result'),
  ],
})
@model()
class StoryStickyNoteWorkflow extends Model {
  @required()
  @uielement('input', { label: 'Count', placeholder: 'Number of items to process', value: 1 })
  @input({ handle: 'count', connectionRules: { allowMultiple: true } })
  count!: number;

  @required()
  @uielement('textarea', {
    label: 'Text',
    placeholder: 'Text to split by newlines',
    value: 'Hello\nWorld\nFoo\nBar\nBaz',
  })
  @input({ handle: 'text', connectionRules: { allowMultiple: true } })
  text!: string;

  @required()
  @uielement('input', { label: 'Results', placeholder: 'Processed results' })
  @output({ handle: 'result', connectionRules: { allowMultiple: true } })
  result!: unknown[];
}

function catalogMock() {
  return {
    manifests: signal(MANIFESTS),
    status: signal('ready'),
    failure: signal(null),
    reader: () => ({
      all: () => MANIFESTS,
      get: byKind,
      resolve: (instance: { kind: string }) => byKind(instance.kind),
    }),
    get: byKind,
    load: async () => undefined,
    refresh: async () => undefined,
  };
}

/**
 * Host wrapper: mounts the demo workflow canvas and writes sticky notes into
 * the document store once the canvas has seeded its canonical document.
 */
@Component({
  selector: 'story-graph-sticky-note-host',
  standalone: true,
  imports: [CommonModule, GraphRendererComponent],
  providers: [
    GraphWorkflowDocumentStore,
    { provide: GraphNodeCatalogService, useFactory: catalogMock },
    { provide: GRAPH_DEV_MODE, useFactory: () => false },
  ],
  template: `
    <div style="height: 560px; width: 100%; background: #0b1220">
      <ngx-decaf-graph-renderer [graphRoot]="graphRoot" [availableNodes]="manifests" />
    </div>
  `,
})
class GraphStickyNoteHostComponent implements AfterViewInit {
  @Input() noteCount = 1;
  @Input() noteText = 'Remember to validate the branch conditions before running.';

  readonly graphRoot = StoryStickyNoteWorkflow;
  readonly manifests = MANIFESTS;
  private readonly store = inject(GraphWorkflowDocumentStore);

  ngAfterViewInit(): void {
    if (this.noteCount > 0) this.seedWhenReady(0);
  }

  private seedWhenReady(attempt: number): void {
    if (this.store.document()) {
      for (let index = 0; index < this.noteCount; index += 1) {
        const used = new Set(
          (this.store.document()?.ui?.['annotations'] as { id?: string }[] | undefined)?.map(
            (entry) => entry.id ?? ''
          ) ?? []
        );
        this.store.addAnnotation(
          graphCanvasAnnotationOf(
            {
              text: `${this.noteText}${this.noteCount > 1 ? ` (${index + 1})` : ''}`,
              x: 64 + index * 40,
              y: 48 + index * 32,
            },
            used
          )
        );
      }
      return;
    }
    if (attempt > 40) return;
    setTimeout(() => this.seedWhenReady(attempt + 1), 50);
  }
}

const component = getStoryMeta<GraphStickyNoteHostComponent>([], [], { parameters: { dcfFrame: 'full' } });
const meta: Meta<GraphStickyNoteHostComponent> = {
  title: 'Libraries/Diagrams/Canvas/Sticky note',
  component: GraphStickyNoteHostComponent,
  ...component,
};
export default meta;
type Story = StoryObj<GraphStickyNoteHostComponent>;

/** A persisted sticky note rendered over the demo workflow canvas. */
export const stickyNote: Story = {
  args: { noteCount: 1 },
  play: async ({ canvasElement }) => {
    const annotations = () => canvasElement.querySelectorAll('.graph-annotation');
    const textAreas = () =>
      Array.from(canvasElement.querySelectorAll<HTMLTextAreaElement>('textarea.graph-annotation__text'));

    // The host seeds one note through the document store on init.
    await waitFor(() => expect(annotations().length).toBeGreaterThanOrEqual(1), { timeout: 5000 });

    // The canvas stays hidden until its first reveal pass finishes; wait until
    // the rail control is in the accessibility tree before clicking it.
    let addNote: HTMLElement | undefined;
    await waitFor(
      () => {
        addNote = within(canvasElement).getByRole('button', {
          name: /add sticky note/i,
        });
        expect(addNote).toBeTruthy();
      },
      { timeout: 5000 }
    );
    await userEvent.click(addNote!);

    await waitFor(() => expect(annotations().length).toBe(2), {
      timeout: 5000,
    });

    // Editing a note persists through the store: the change event writes the
    // textarea value into `document.ui.annotations[].text`.
    const notes = textAreas();
    const last = notes[notes.length - 1];
    const persisted = 'Persisted from a play interaction.';
    await userEvent.clear(last);
    await userEvent.type(last, persisted);
    await userEvent.tab();

    await waitFor(() => expect(last.value).toBe(persisted), {
      timeout: 5000,
    });
  },
};

/** Multiple notes on the canvas, demonstrating canvas organisation. */
export const multipleNotes: Story = {
  args: { noteCount: 3 },
};
