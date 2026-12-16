/**
 * @module stories/model-builder.page.stories
 * @description Storybook stories for the model-builder route.
 * @summary Hosts the default page with the route model and builder preview disabled, matching
 * the app's current route wiring. The page already renders its own `ion-content` chrome, so the
 * helper's bare `ion-app` frame is the routed habitat. The dark story enters with the dark
 * palette enabled.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { ModelBuilderPageModel } from '../app/models/ModelBuilderPageModel';
import { DcfPageComponent } from '../lib/components/page/page.component';
import { DcfModelBuilderComponent } from '../lib/components/builders/model/model-builder.component';
import { provideDecafDbAdapter, SessionRamAdapter } from '../lib/engine';
import { getStoryMeta } from './utils/story-meta';

const meta: Meta<DcfPageComponent> = {
  title: 'For Angular/Pages/Model Builder',
  component: DcfPageComponent,
  ...getStoryMeta([DcfModelBuilderComponent], [provideDecafDbAdapter(SessionRamAdapter)], {
    render: () => ({
      props: { modelName: ModelBuilderPageModel.name, pageProps: { preview: false } },
      template: `<ngx-decaf-page [modelName]="modelName" [props]="pageProps" class="ion-page h-full" />`,
    }),
  }),
};

export default meta;
type Story = StoryObj<DcfPageComponent>;

export const Default: Story = {
  name: 'Builder with live preview',
};

/**
 * Dark mode: the routed model-builder page under the dark palette. Enters in dark — the story
 * decorator applies `dcf-palette-dark` on mount (the same contract the toolbar global uses). The
 * page fills the canvas, so it renders without the `darkModeTemplate` frame; the toolbar Theme
 * global flips back to light.
 */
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
    props: { modelName: ModelBuilderPageModel.name, pageProps: { preview: false } },
    template: `<ngx-decaf-page [modelName]="modelName" [props]="pageProps" class="ion-page h-full" />`,
  }),
};
