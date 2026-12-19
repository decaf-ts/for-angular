import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfThemeToggleButtonComponent } from '@decaf-ts/for-angular';
import { DcfChatKnowledgeBaseSelectorComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatKnowledgeBaseEntry, AgentChatKnowledgeSource } from '@decaf-ts/for-angular/agent';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const ENTRIES: AgentChatKnowledgeBaseEntry[] = [
  {
    id: 'kb-handbook',
    label: 'Employee handbook',
    fileName: 'employee-handbook.pdf',
    mime: 'application/pdf',
    size: 248320,
    fileCount: 3,
    status: 'ready',
    updatedAt: '2026-10-24T16:10:00.000Z',
  },
  {
    id: 'kb-price-list',
    label: 'Price list 2026',
    fileName: 'price-list-2026.xlsx',
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    size: 84211,
    status: 'ready',
    updatedAt: '2026-10-22T09:00:00.000Z',
  },
  {
    id: 'kb-policies',
    label: 'Security policies',
    fileName: 'security-policies.md',
    mime: 'text/markdown',
    size: 12288,
    status: 'ready',
    updatedAt: '2026-10-20T11:30:00.000Z',
  },
];
const SOURCES: AgentChatKnowledgeSource[] = [
  { id: 'kb-handbook', label: 'Employee handbook' },
  { id: 'kb-price-list', label: 'Price list 2026' },
];

const meta: Meta<DcfChatKnowledgeBaseSelectorComponent> = {
  title: 'Libraries/Agent/Chat Knowledge Base Selector',
  component: DcfChatKnowledgeBaseSelectorComponent,
  ...getStoryMeta([DcfChatKnowledgeBaseSelectorComponent, DcfThemeToggleButtonComponent], [], {
    args: {
      open: true,
      entries: ENTRIES,
      sources: null,
      selectedIds: [],
      loading: false,
      uploadEnabled: true,
      deleteEnabled: true,
      skeletonRows: 3,
      title: null,
      uid: 'chat-knowledge-base-selector-story',
      locale: 'en',
      refreshing: false,
      enableDarkMode: true,
      className: '',
      selectionChangeEvent: fn(),
      countChangeEvent: fn(),
      openChange: fn(),
      entriesChange: fn(),
      uploadEvent: fn(),
      removeEvent: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<DcfChatKnowledgeBaseSelectorComponent>;

function render(args: Story['args']) {
  const selectedIds = signal(args?.selectedIds ?? []);
  const selectionChangeEvent = (ids: string[]) => {
    (args?.selectionChangeEvent as unknown as ((value: string[]) => void) | undefined)?.(ids);
    selectedIds.set(ids);
  };
  return {
    props: { ...args, selectedIds, selectionChangeEvent },
    template: `<ngx-decaf-chat-knowledge-base-selector [open]="open" [entries]="entries" [sources]="sources"
      [selectedIds]="selectedIds()" [loading]="loading" [uploadEnabled]="uploadEnabled" [deleteEnabled]="deleteEnabled"
      [skeletonRows]="skeletonRows" [title]="title" [uid]="uid" [locale]="locale" [(refreshing)]="refreshing"
      [enableDarkMode]="enableDarkMode" [className]="className" (selectionChangeEvent)="selectionChangeEvent($event)"
      (countChangeEvent)="countChangeEvent($event)" (openChange)="openChange($event)" (entriesChange)="entriesChange($event)"
      (uploadEvent)="uploadEvent($event)" (removeEvent)="removeEvent($event)" />`,
  };
}

export const documents: Story = { render: (args) => render(args) };
export const preselected: Story = {
  args: { selectedIds: ['kb-handbook', 'kb-policies'] },
  render: (args) => render(args),
};
export const loading: Story = { args: { loading: true, skeletonRows: 3 }, render: (args) => render(args) };
export const empty: Story = { args: { entries: [], selectedIds: [] }, render: (args) => render(args) };
export const sourcesCompatibility: Story = {
  args: { entries: null, sources: SOURCES },
  render: (args) => render(args),
};
export const readOnly: Story = { args: { uploadEnabled: false, deleteEnabled: false }, render: (args) => render(args) };
export const closed: Story = { args: { open: false }, render: (args) => render(args) };
export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => {
    const story = render(args);
    return { props: story.props, ...darkModeTemplate(story.template, 'Chat knowledge base selector') };
  },
};
