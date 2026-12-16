import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import {
  GenuiAssetLoaderService,
  GenuiScene3dComponent,
  type GenuiNode,
  type GenuiScene3D,
} from '@decaf-ts/for-angular/gen-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/gen-ui/genui-scene3d
 * @description Storybook stories for `GenuiScene3dComponent` (`ngx-decaf-genui-scene3d`).
 * @summary Covers the rendered 3D scene with every mesh shape (`box`, `sphere`, `cone`, `cylinder`,
 * `torus`), explicit position/rotation/scale/size, background and ambient lighting, a minimal scene
 * relying on the mesh and title defaults, the localized `scene3d.failed` error state for a failing
 * engine, renderer disposal on destroy through a story toggle, and the closing `Dark mode` story —
 * it enters in dark and carries the in-canvas theme toggle. The Three.js engine is injected through
 * `GenuiAssetLoaderService` so no network asset is fetched.
 */
const stubState = { disposed: 0 };

const stubVector = () => ({
  x: 0,
  y: 0,
  z: 0,
  set(x: number, y: number, z: number): void {
    this.x = x;
    this.y = y;
    this.z = z;
  },
});

class StubScene {
  background: unknown = null;
  children: unknown[] = [];
  add(object: unknown): void {
    this.children.push(object);
  }
}

class StubPerspectiveCamera {
  position = stubVector();
  lookAt(x: number, y: number, z: number): void {
    void [x, y, z];
  }
}

class StubWebGLRenderer {
  domElement = document.createElement('canvas');
  size: [number, number] = [0, 0];
  setSize(width: number, height: number): void {
    this.size = [width, height];
    this.domElement.width = width;
    this.domElement.height = height;
  }
  render(scene: unknown, camera: unknown): void {
    void [scene, camera];
  }
  dispose(): void {
    stubState.disposed += 1;
  }
}

class StubColor {
  constructor(readonly value: string | number) {}
}

class StubAmbientLight {
  constructor(color: number, intensity: number) {
    void [color, intensity];
  }
}

class StubDirectionalLight {
  position = stubVector();
  constructor(color: number, intensity: number) {
    void [color, intensity];
  }
}

class StubBoxGeometry {
  constructor(width: number, height: number, depth: number) {
    void [width, height, depth];
  }
}

class StubSphereGeometry {
  constructor(radius: number, widthSegments: number, heightSegments: number) {
    void [radius, widthSegments, heightSegments];
  }
}

class StubConeGeometry {
  constructor(radius: number, height: number, segments: number) {
    void [radius, height, segments];
  }
}

class StubCylinderGeometry {
  constructor(radiusTop: number, radiusBottom: number, height: number, segments: number) {
    void [radiusTop, radiusBottom, height, segments];
  }
}

class StubTorusGeometry {
  constructor(radius: number, tube: number, radialSegments: number, tubularSegments: number) {
    void [radius, tube, radialSegments, tubularSegments];
  }
}

class StubMeshStandardMaterial {
  constructor(options: { color: number }) {
    void options;
  }
}

class StubMesh {
  position = stubVector();
  rotation = stubVector();
  scale = stubVector();
  constructor(geometry: unknown, material: unknown) {
    void [geometry, material];
  }
}

const threeStub = {
  Scene: StubScene,
  PerspectiveCamera: StubPerspectiveCamera,
  WebGLRenderer: StubWebGLRenderer,
  Color: StubColor,
  AmbientLight: StubAmbientLight,
  DirectionalLight: StubDirectionalLight,
  BoxGeometry: StubBoxGeometry,
  SphereGeometry: StubSphereGeometry,
  ConeGeometry: StubConeGeometry,
  CylinderGeometry: StubCylinderGeometry,
  TorusGeometry: StubTorusGeometry,
  MeshStandardMaterial: StubMeshStandardMaterial,
  Mesh: StubMesh,
};

const threeLoader = { provide: GenuiAssetLoaderService, useValue: { load: async () => threeStub } };
const failingLoader = {
  provide: GenuiAssetLoaderService,
  useValue: { load: async () => Promise.reject(new globalThis.Error('Three.js asset unavailable')) },
};

const scene: GenuiScene3D = {
  type: 'scene3d',
  title: 'Primitive showcase',
  background: '#eef2ff',
  ambient: 0.7,
  meshes: [
    { shape: 'box', size: [1.2, 1.2, 1.2], position: [-3.2, 0, 0], rotation: [0, 0.6, 0], scale: 1 },
    { shape: 'sphere', size: 0.7, position: [-1.6, 0.4, 0], scale: [1, 1.2, 1] },
    { shape: 'cone', size: [0.7, 1.4, 0.7], position: [0, 0, 0], rotation: [0, 0, 0] },
    { shape: 'cylinder', size: [0.5, 1.3, 0.5], position: [1.6, 0, 0] },
    { shape: 'torus', size: [0.6, 1.2, 0], position: [3.2, 0, 0], rotation: [0.4, 0.8, 0] },
  ],
};

const meta: Meta<GenuiScene3dComponent> = {
  title: 'Components/Gen UI/Scene 3D',
  component: GenuiScene3dComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [threeLoader], {
    argTypes: {
      node: { control: false },
    },
    args: {
      node: scene as GenuiNode,
    },
  }),
};
export default meta;
type Story = StoryObj<GenuiScene3dComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const caption = canvasElement.querySelector('.genui-scene__title') as HTMLElement | null;
      expect(caption?.textContent).toContain('Primitive showcase');
      expect(canvasElement.querySelector('.genui-scene canvas')).not.toBeNull();
    });
  },
};

export const MinimalScene: Story = {
  name: 'Minimal scene',
  args: {
    node: {
      type: 'scene3d',
      meshes: [{ shape: 'box' }, { shape: 'sphere' }],
    } as GenuiScene3D as GenuiNode,
  },
};

export const Error: Story = {
  name: 'Error',
  decorators: [
    applicationConfig({
      providers: [failingLoader],
    }),
  ],
};

export const Dispose: Story = {
  name: 'Dispose',
  render: (args) => ({
    props: { ...args, visible: signal(true) },
    template: `
      <div class="space-y-3">
        <button
          type="button"
          class="rounded border border-gray-300 px-3 py-1 text-sm"
          (click)="visible.set(false)"
        >
          Dispose scene
        </button>
        @if (visible()) {
          <ngx-decaf-genui-scene3d [node]="node"></ngx-decaf-genui-scene3d>
        }
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const before = stubState.disposed;
    const button = canvasElement.querySelector('button') as HTMLButtonElement | null;
    expect(button).not.toBeNull();
    await userEvent.click(button as HTMLButtonElement);
    await waitFor(() => expect(canvasElement.querySelector('ngx-decaf-genui-scene3d')).toBeNull());
    await waitFor(() => expect(stubState.disposed).toBeGreaterThan(before));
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
      '<ngx-decaf-genui-scene3d [node]="node"></ngx-decaf-genui-scene3d>',
      'Gen UI Scene 3D Theme Colors'
    ),
    props: { ...args },
  }),
};
