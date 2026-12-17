import type { Mock } from 'vitest';

import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { NgxMediaService, NgxRenderingEngine } from '@decaf-ts/for-angular';
import { GenuiAssetLoaderService } from '../../genui-asset-loader.service';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { GENUI_LIMITS } from '../../limits';
import type { GenuiNode, GenuiScene3D } from '../../types';
import { GenuiScene3dComponent } from './genui-scene3d.component';
import { genuiScene3dTheme } from './theme';

interface StubVector {
  x: number;
  y: number;
  z: number;
  set(x: number, y: number, z: number): void;
}

interface StubMeshInstance {
  geometry: { kind: string };
  position: StubVector;
  rotation: StubVector;
  scale: StubVector;
}

interface ThreeRecord {
  colors: unknown[];
  ambient: Array<[number, number]>;
  directional: Array<[number, number]>;
  geometries: string[];
  geometryArgs: number[][];
  materials: number[];
  meshes: StubMeshInstance[];
  scenes: unknown[];
  cameras: unknown[];
  renderArgs: unknown[];
  rendered: number;
  disposed: number;
  size: [number, number];
}

let record: ThreeRecord;

function resetRecord(): void {
  record = {
    colors: [],
    ambient: [],
    directional: [],
    geometries: [],
    geometryArgs: [],
    materials: [],
    meshes: [],
    scenes: [],
    cameras: [],
    renderArgs: [],
    rendered: 0,
    disposed: 0,
    size: [0, 0],
  };
}

resetRecord();

function stubVector(): StubVector {
  return {
    x: 0,
    y: 0,
    z: 0,
    set(x: number, y: number, z: number): void {
      this.x = x;
      this.y = y;
      this.z = z;
    },
  };
}

/** Deterministic geometry stub; records the kind and the constructor arguments. */
function geometry(kind: string) {
  return class {
    readonly kind = kind;
    constructor(...sizes: number[]) {
      record.geometries.push(kind);
      record.geometryArgs.push(sizes);
    }
  };
}

/** Deterministic Three.js API stub; no engine is loaded and nothing renders. */
const THREE = {
  Scene: class {
    background: unknown = null;
    children: unknown[] = [];
    constructor() {
      record.scenes.push(this);
    }
    add(object: unknown): void {
      this.children.push(object);
    }
  },
  PerspectiveCamera: class {
    position = stubVector();
    constructor(fov: number, aspect: number, near: number, far: number) {
      void [fov, aspect, near, far];
      record.cameras.push(this);
    }
    lookAt(x: number, y: number, z: number): void {
      void [x, y, z];
    }
  },
  WebGLRenderer: class {
    domElement = document.createElement('canvas');
    constructor(options: { antialias: boolean; alpha: boolean }) {
      void options;
    }
    setSize(width: number, height: number): void {
      record.size = [width, height];
      this.domElement.width = width;
      this.domElement.height = height;
    }
    render(scene: unknown, camera: unknown): void {
      record.rendered += 1;
      record.renderArgs = [scene, camera];
    }
    dispose(): void {
      record.disposed += 1;
    }
  },
  Color: class {
    constructor(value: string | number) {
      record.colors.push(value);
    }
  },
  AmbientLight: class {
    constructor(color: number, intensity: number) {
      record.ambient.push([color, intensity]);
    }
  },
  DirectionalLight: class {
    position = stubVector();
    constructor(color: number, intensity: number) {
      record.directional.push([color, intensity]);
    }
  },
  BoxGeometry: geometry('box'),
  SphereGeometry: geometry('sphere'),
  ConeGeometry: geometry('cone'),
  CylinderGeometry: geometry('cylinder'),
  TorusGeometry: geometry('torus'),
  MeshStandardMaterial: class {
    constructor(options: { color: number }) {
      record.materials.push(options.color);
    }
  },
  Mesh: class {
    position = stubVector();
    rotation = stubVector();
    scale = stubVector();
    geometry: { kind: string };
    constructor(geometry: { kind: string }, material: unknown) {
      void material;
      this.geometry = geometry;
      record.meshes.push(this);
    }
  },
};

let mediaDark: WritableSignal<boolean>;
let loadSpy: Mock;

function root(fixture: ComponentFixture<GenuiScene3dComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function host(fixture: ComponentFixture<GenuiScene3dComponent>): HTMLElement | null {
  return root(fixture).querySelector(`div.${genuiScene3dTheme.root}`);
}

function caption(fixture: ComponentFixture<GenuiScene3dComponent>): HTMLElement | null {
  return root(fixture).querySelector(`.${genuiScene3dTheme.title}`);
}

function failure(fixture: ComponentFixture<GenuiScene3dComponent>): HTMLElement | null {
  return root(fixture).querySelector(`p.${genuiScene3dTheme.empty}`);
}

function scene(overrides: Partial<GenuiScene3D> = {}): GenuiScene3D {
  return { type: 'scene3d', meshes: [], ...overrides };
}

function mount(node: GenuiScene3D): ComponentFixture<GenuiScene3dComponent> {
  const fixture = TestBed.createComponent(GenuiScene3dComponent);
  fixture.componentRef.setInput('node', node as GenuiNode);
  fixture.detectChanges();
  return fixture;
}

async function rendered(fixture: ComponentFixture<GenuiScene3dComponent>, frames = 1): Promise<void> {
  await vi.waitFor(() => {
    fixture.detectChanges();
    expect(record.rendered).toBe(frames);
  });
}

describe('GenuiScene3dComponent', () => {
  beforeEach(() => {
    resetRecord();
    mediaDark = signal(false);
    loadSpy = vi.fn(async () => THREE);
    TestBed.configureTestingModule({
      imports: [GenuiScene3dComponent],
      providers: [
        { provide: GenuiAssetLoaderService, useValue: { load: loadSpy } },
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: mediaDark,
            toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
              host.nativeElement.classList.toggle(name, enabled),
          },
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  describe('render pipeline', () => {
    it('attaches the engine canvas to the themed host and renders one frame', async () => {
      const fixture = mount(scene({ title: 'Primitive showcase', meshes: [{ shape: 'box' }] }));

      await rendered(fixture);

      const element = host(fixture);
      expect(element).not.toBeNull();
      expect(element!.classList.contains(genuiScene3dTheme.root)).toBe(true);
      expect(element!.querySelector('canvas')).not.toBeNull();
      expect(record.rendered).toBe(1);
      expect(record.renderArgs[0]).toBe(record.scenes[0]);
      expect(record.renderArgs[1]).toBe(record.cameras[0]);
      expect(record.size).toEqual([320, 280]);
    });

    it('sets a string background through the engine Color and skips an absent one', async () => {
      const withBackground = mount(scene({ background: '#eef2ff' }));
      await rendered(withBackground);
      expect(record.colors).toEqual(['#eef2ff']);

      const withoutBackground = mount(scene());
      await rendered(withoutBackground, 2);
      expect(record.colors).toEqual(['#eef2ff']);
    });

    it.each([
      ['above the ceiling', 5, 2],
      ['below zero', -1, 0],
      ['absent, defaulting to 0.8', undefined, 0.8],
    ])('clamps the ambient light %s', async (_label, ambient, expected) => {
      const fixture = mount(scene({ ambient }));

      await rendered(fixture);

      expect(record.ambient).toEqual([[0xffffff, expected]]);
      expect(record.directional).toEqual([[0xffffff, 1.1]]);
    });

    it('caps the mesh count at GENUI_LIMITS.maxMeshes', async () => {
      const meshes = Array.from({ length: GENUI_LIMITS.maxMeshes + 3 }, () => ({ shape: 'box' as const }));
      const fixture = mount(scene({ meshes }));

      await rendered(fixture);

      expect(record.meshes).toHaveLength(GENUI_LIMITS.maxMeshes);
    });

    it('builds the five geometry kinds with default sizing, transforms and material', async () => {
      const fixture = mount(
        scene({
          meshes: [
            { shape: 'box' },
            { shape: 'sphere' },
            { shape: 'cone' },
            { shape: 'cylinder' },
            { shape: 'torus' },
          ],
        })
      );

      await rendered(fixture);

      expect(record.geometries).toEqual(['box', 'sphere', 'cone', 'cylinder', 'torus']);
      expect(record.geometryArgs).toEqual([
        [1, 1, 1],
        [1, 24, 16],
        [1, 1, 24],
        [1, 1, 1, 24],
        [1, 0.25, 16, 48],
      ]);
      expect(record.materials).toEqual([0x6c8cff, 0x6c8cff, 0x6c8cff, 0x6c8cff, 0x6c8cff]);
      const first = record.meshes[0]!;
      expect([first.position.x, first.position.y, first.position.z]).toEqual([-3.2, 0, 0]);
      expect(record.meshes[1]!.position.x).toBe(-1.6);
      expect([first.rotation.x, first.rotation.y, first.rotation.z]).toEqual([0, 0, 0]);
      expect([first.scale.x, first.scale.y, first.scale.z]).toEqual([1, 1, 1]);
    });

    it('honours explicit size tuples and transforms', async () => {
      const fixture = mount(
        scene({
          meshes: [
            {
              shape: 'box',
              size: [2, 3, 4],
              position: [1, 2, 3],
              rotation: [0.1, 0.2, 0.3],
              scale: [2, 2, 2],
            },
          ],
        })
      );

      await rendered(fixture);

      expect(record.geometryArgs[0]).toEqual([2, 3, 4]);
      const mesh = record.meshes[0]!;
      expect([mesh.position.x, mesh.position.y, mesh.position.z]).toEqual([1, 2, 3]);
      expect([mesh.rotation.x, mesh.rotation.y, mesh.rotation.z]).toEqual([0.1, 0.2, 0.3]);
      expect([mesh.scale.x, mesh.scale.y, mesh.scale.z]).toEqual([2, 2, 2]);
    });
  });

  describe('failure and lifecycle', () => {
    it('shows the localized failure and no canvas when the load rejects', async () => {
      loadSpy.mockRejectedValue(new Error('Three.js asset unavailable'));
      const fixture = mount(scene());

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.componentInstance.failed()).toBe(true);
      });

      expect(host(fixture)).toBeNull();
      expect(failure(fixture)?.textContent?.trim()).toBe(
        TestBed.inject(GenuiI18nService).t('scene3d.failed')
      );
    });

    it('localizes the failure into Portuguese', async () => {
      TestBed.inject(GenuiI18nService).setLocale('pt');
      loadSpy.mockRejectedValue(new Error('boom'));
      const fixture = mount(scene());

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.componentInstance.failed()).toBe(true);
      });

      expect(failure(fixture)?.textContent?.trim()).toBe('Não foi possível desenhar a cena 3D');
    });

    it('disposes the renderer on destroy', async () => {
      const fixture = mount(scene({ meshes: [{ shape: 'box' }] }));
      await rendered(fixture);

      expect(record.disposed).toBe(0);
      fixture.destroy();
      expect(record.disposed).toBe(1);
    });

    it('re-renders when the node changes', async () => {
      const fixture = mount(scene({ meshes: [{ shape: 'box' }] }));
      await rendered(fixture);
      expect(record.meshes).toHaveLength(1);

      fixture.componentRef.setInput(
        'node',
        scene({ meshes: [{ shape: 'sphere' }, { shape: 'torus' }] }) as GenuiNode
      );
      await rendered(fixture, 2);

      expect(record.meshes).toHaveLength(3);
      expect(host(fixture)?.querySelectorAll('canvas')).toHaveLength(1);
    });
  });

  describe('title, locale and theme', () => {
    it('renders the title caption and the 3D scene aria fallback', async () => {
      const titled = mount(scene({ title: 'Primitive showcase' }));
      await rendered(titled);
      expect(caption(titled)?.textContent?.trim()).toBe('Primitive showcase');
      expect(host(titled)?.getAttribute('aria-label')).toBe('Primitive showcase');

      const untitled = mount(scene());
      await rendered(untitled, 2);
      expect(caption(untitled)).toBeNull();
      expect(host(untitled)?.getAttribute('aria-label')).toBe('3D scene');
    });

    it('renders every theme slot through the DOM from the theme constant', async () => {
      const fixture = mount(scene({ title: 'Slot walk' }));
      await rendered(fixture);

      expect(host(fixture)?.classList.contains(genuiScene3dTheme.root), `root ${genuiScene3dTheme.root}`).toBe(
        true
      );
      expect(
        caption(fixture)?.classList.contains(genuiScene3dTheme.title),
        `title ${genuiScene3dTheme.title}`
      ).toBe(true);

      loadSpy.mockRejectedValue(new Error('boom'));
      const failedFixture = mount(scene());
      await vi.waitFor(() => {
        failedFixture.detectChanges();
        expect(failedFixture.componentInstance.failed()).toBe(true);
      });
      expect(
        failure(failedFixture)?.classList.contains(genuiScene3dTheme.empty),
        `empty ${genuiScene3dTheme.empty}`
      ).toBe(true);
    });
  });

  describe('component contract', () => {
    it('exposes the IDecafComponent surface, merges caller classes and toggles the dark palette', async () => {
      const fixture = mount(scene());
      const component = fixture.componentInstance;

      for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
        expect(isSignal(component[name]), name).toBe(true);
      }
      expect(isSignal(component.elementClass)).toBe(true);
      expect(component.uid()).toMatch(/^dcf-genui-scene3d-/);
      expect(component.elementClass()).toContain(genuiScene3dTheme.root);

      await rendered(fixture);
      fixture.componentRef.setInput('className', 'caller-class');
      fixture.detectChanges();
      expect(host(fixture)?.classList.contains('caller-class')).toBe(true);

      const hostElement = root(fixture);
      expect(hostElement.classList.contains('dcf-palette-dark')).toBe(false);
      mediaDark.set(true);
      fixture.detectChanges();
      expect(hostElement.classList.contains('dcf-palette-dark')).toBe(true);
      fixture.componentRef.setInput('enableDarkMode', false);
      fixture.detectChanges();
      expect(hostElement.classList.contains('dcf-palette-dark')).toBe(false);
    });

    it('registers under its selector in the dynamic engine registry', () => {
      expect(NgxRenderingEngine.components('ngx-decaf-genui-scene3d').constructor).toBe(
        GenuiScene3dComponent
      );
    });
  });
});
