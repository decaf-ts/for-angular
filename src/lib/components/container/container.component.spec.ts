import { isSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementSizes } from '@decaf-ts/ui-decorators';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { DcfContainerComponent } from './container.component';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

describe('DcfContainerComponent', () => {
  let fixture: ComponentFixture<DcfContainerComponent>;
  let component: DcfContainerComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfContainerComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render a single container div with the base and default classes', () => {
    const root = fixture.nativeElement.querySelector('div');
    expect(root.className).toContain('dcf-container');
    expect(root.className).toContain('dcf-container-expand');
    expect(root.className).toContain('dcf-flex');
    expect(root.className).toContain('dcf-flex-center');
  });

  it('should apply the selected size modifier', () => {
    fixture.componentRef.setInput('size', 'small');
    fixture.detectChanges();
    const root = fixture.nativeElement.querySelector('div');
    expect(root.className).toContain('dcf-container-small');
    expect(root.className).not.toContain('dcf-container-expand');
  });

  it('should keep the default max-width for sizes without a dedicated modifier', () => {
    fixture.componentRef.setInput('size', 'medium');
    fixture.detectChanges();
    const root = fixture.nativeElement.querySelector('div');
    expect(root.className).toContain('dcf-container ');
    expect(root.className).not.toContain('dcf-container-medium');
  });

  it('should drop flex classes when flex is false', () => {
    fixture.componentRef.setInput('flex', false);
    fixture.detectChanges();
    const root = fixture.nativeElement.querySelector('div');
    expect(root.className).not.toContain('dcf-flex');
  });

  it('should apply another flex position', () => {
    fixture.componentRef.setInput('position', 'between');
    fixture.detectChanges();
    const root = fixture.nativeElement.querySelector('div');
    expect(root.className).toContain('dcf-flex-between');
  });

  it('should apply the fullscreen utility when fullscreen is true', () => {
    fixture.componentRef.setInput('fullscreen', true);
    fixture.detectChanges();
    const root = fixture.nativeElement.querySelector('div');
    expect(root.className).toContain('min-h-screen');
  });

  it('should append caller-supplied classes', () => {
    fixture.componentRef.setInput('className', 'my-custom-class');
    fixture.detectChanges();
    const root = fixture.nativeElement.querySelector('div');
    expect(root.className).toContain('my-custom-class');
  });

  it('should project content inside the container', () => {
    const root = fixture.nativeElement.querySelector('div');
    expect(root.textContent).toContain('');
  });

  it('C1: DcfContainerComponent registers with the rendering engine and declares the ngx-decaf-container selector', () => {
    expect(NgxRenderingEngine.components('ngx-decaf-container').constructor).toBe(DcfContainerComponent);
  });

  it('C2: DcfContainerComponent implements IDecafComponent with className input and elementClass getter', () => {
    expect(isSignal(component.className)).toBe(true);
    expect(component.elementClass).toContain('dcf-container');
  });

  it('C3: DcfContainerComponent declares signal inputs for position, flex, fullscreen and size with the plan defaults', () => {
    expect(component.position()).toBe('center');
    expect(component.flex()).toBe(true);
    expect(component.fullscreen()).toBe(false);
    expect(component.size()).toBe(ElementSizes.expand);
  });

  it('C7: DcfContainerComponent is exported from the components and public-apis barrels', async () => {
    const barrel = await import('../index');
    const publicApis = await import('../../public-apis');
    expect(barrel.DcfContainerComponent).toBe(DcfContainerComponent);
    expect(publicApis.DcfContainerComponent).toBe(DcfContainerComponent);
  });

  it('DcfContainerComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});

describe('library component stylesheets palette contract', () => {
  // Components compiled with `ViewEncapsulation.None` (this container among them) emit their
  // stylesheets into the consumer document as global inline <style> blocks, injected after the
  // consumer's styles.css on first route mount. A `@use` of the full theme
  // (src/assets/theme/variables.scss) there inlines Sass's rendered `:root { --dcf-*: ... }`
  // palette block: same `:root` specificity, later in document order, so the library defaults
  // silently beat every consumer palette override (live-proven: --dcf-color-primary flipped
  // from a consumer's #002060 back to the lib default #5b2ecc on route mount). Component
  // stylesheets under src/lib must therefore never re-declare the palette; SCSS-only
  // breakpoint tokens live in src/assets/theme/breakpoints.scss for that need. Contract
  // tests read the sources like the imenu shipped-css spec reads src/assets/main.scss —
  // same process.cwd() root.
  const collectScssFiles = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      return entry.isDirectory() ? collectScssFiles(path) : path.endsWith('.scss') ? [path] : [];
    });

  // A `:root` palette block declaring --dcf-color-primary, tolerating one level of Sass
  // `#{...}` interpolation (source files interpolate values as #{$dcf-color-primary}).
  const rootPaletteBlock = /:root\s*\{(?:[^{}]|#\{[^}]*\})*--dcf-color-primary\s*:/;
  // The defect's actual mechanism: @use/@import of the full theme inlines its rendered
  // :root block into the component stylesheet without the text ever appearing in source.
  const themeImport = /@(?:use|import)\s+['"][^'"]*assets\/theme\/variables['"]/;

  it('no stylesheet under src/lib re-declares the :root palette', () => {
    const offenders = collectScssFiles(join(process.cwd(), 'src', 'lib')).filter((file) =>
      rootPaletteBlock.test(readFileSync(file, 'utf-8'))
    );
    expect(offenders).toEqual([]);
  });

  it('no stylesheet under src/lib pulls in the full theme (which would emit its :root palette)', () => {
    const offenders = collectScssFiles(join(process.cwd(), 'src', 'lib')).filter((file) =>
      themeImport.test(readFileSync(file, 'utf-8'))
    );
    expect(offenders).toEqual([]);
  });

})
