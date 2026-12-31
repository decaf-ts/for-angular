/**
 * @module lib/directives/animation/animation.directive.spec
 * @description Specs for {@link DcfAnimationDirective} and its preset catalog.
 * @summary Locks the preset to class-name mapping (host and child classes, sizes, speeds and
 * directions), the fallback rules, the late class resolution of the host bindings, and the
 * contract between the generated class names and the `@decaf-ts/styles` animations sheet plus
 * the local `src/assets/theme/utils/animation.scss` sheet.
 */
import { readFileSync } from 'fs';
import { join } from 'path';
import { Component, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DcfAnimationDirective } from './animation.directive';
import {
  ANIMATION_CLASS_PREFIX,
  ANIMATION_CHILD_PREFIX,
  ANIMATION_DEFAULT_DIRECTION,
  ANIMATION_DEFAULT_PRESET,
  ANIMATION_DEFAULT_SIZE,
  ANIMATION_DEFAULT_SPEED,
  ANIMATION_DIRECTIONS,
  ANIMATION_DIRECTIONAL_PRESETS,
  ANIMATION_PRESETS,
  ANIMATION_REVERSE_CLASS,
  ANIMATION_SIZES,
  ANIMATION_SLIDE_PRESETS,
  ANIMATION_SPEEDS,
  animationChildClasses,
  animationClasses,
  isAnimationDirection,
  isAnimationPreset,
  isAnimationSize,
  isAnimationSpeed,
} from './config';
import type { AnimationDirection, AnimationPreset, AnimationSize, AnimationSpeed } from './config';

@Component({
  standalone: true,
  imports: [DcfAnimationDirective],
  template: `
    @if (shown()) {
      <div
        data-testid="target"
        [dcfAnimation]="preset()"
        [animationDefault]="fallback()"
        [animationSize]="size()"
        [animationSpeed]="speed()"
        [animationLeaveSpeed]="leaveSpeed()"
        [animationDirection]="direction()"
        [animationChild]="child()"
      >
        target
      </div>
    }
  `,
})
class HostComponent {
  readonly shown = signal(true);
  readonly preset = signal<AnimationPreset | ''>('fade');
  readonly fallback = signal<AnimationPreset>('fade');
  readonly size = signal<AnimationSize>('small');
  readonly speed = signal<AnimationSpeed>('medium');
  readonly leaveSpeed = signal<AnimationSpeed | ''>('');
  readonly direction = signal<AnimationDirection>('forward');
  readonly child = signal<AnimationPreset | ''>('');
}

const SHEET = readFileSync(join('src', 'assets', 'theme', 'utils', 'animation.scss'), 'utf8');
const STYLES_SHEET = readFileSync(
  join('node_modules', '@decaf-ts', 'styles', 'dist', 'components', 'animations.css'),
  'utf8'
);
const NO_CORE = readFileSync(join('src', 'assets', 'main.no-core.scss'), 'utf8');
const ENTRIES = readFileSync(join('src', 'lib', 'directives', 'index.ts'), 'utf8');

const LOCAL_ONLY_PRESETS = ['scale', 'push', 'pull'];
const STYLES_PRESETS = ANIMATION_PRESETS.filter((preset) => !LOCAL_ONLY_PRESETS.includes(preset));

describe('animation config', () => {
  it('exports every preset, size, speed and direction as a guardable literal union', () => {
    expect(ANIMATION_PRESETS).toEqual([
      'fade',
      'slide-top',
      'slide-bottom',
      'slide-left',
      'slide-right',
      'scale',
      'scale-up',
      'scale-down',
      'push',
      'pull',
    ]);
    expect(ANIMATION_SIZES).toEqual(['small', 'medium', 'full']);
    expect(ANIMATION_SPEEDS).toEqual(['fast', 'medium', 'slow']);
    expect(ANIMATION_DIRECTIONS).toEqual(['forward', 'back']);
    expect(ANIMATION_SLIDE_PRESETS).toEqual(['slide-top', 'slide-bottom', 'slide-left', 'slide-right']);
    expect(ANIMATION_DIRECTIONAL_PRESETS).toEqual(['push', 'pull']);
    for (const preset of ANIMATION_PRESETS) expect(isAnimationPreset(preset)).toBe(true);
    for (const size of ANIMATION_SIZES) expect(isAnimationSize(size)).toBe(true);
    for (const speed of ANIMATION_SPEEDS) expect(isAnimationSpeed(speed)).toBe(true);
    for (const direction of ANIMATION_DIRECTIONS) expect(isAnimationDirection(direction)).toBe(true);
    expect(isAnimationPreset('rise')).toBe(false);
    expect(isAnimationPreset('fade-up')).toBe(false);
    expect(isAnimationPreset('slide')).toBe(false);
    expect(isAnimationPreset('')).toBe(false);
    expect(isAnimationPreset(undefined)).toBe(false);
    expect(isAnimationSize('large')).toBe(false);
    expect(isAnimationSpeed('slowest')).toBe(false);
    expect(isAnimationDirection('sideways')).toBe(false);
  });

  it('maps presets to the dcf-animation classes of the styles vocabulary', () => {
    expect(animationClasses('fade', { speed: 'fast' })).toEqual({
      enter: 'dcf-animation-fade dcf-animation-fast',
      leave: 'dcf-animation-fade dcf-animation-fast dcf-animation-reverse',
    });
    expect(animationClasses('fade', { direction: 'back' })).toEqual({
      enter: 'dcf-animation-fade dcf-animation-medium',
      leave: 'dcf-animation-fade dcf-animation-medium dcf-animation-reverse',
    });
    expect(animationClasses('slide-top', { size: 'small', speed: 'slow' })).toEqual({
      enter: 'dcf-animation-slide-top-small dcf-animation-slow',
      leave: 'dcf-animation-slide-top-small dcf-animation-slow dcf-animation-reverse',
    });
    expect(animationClasses('slide-bottom', { size: 'medium' }).enter).toBe(
      'dcf-animation-slide-bottom-medium dcf-animation-medium'
    );
    expect(animationClasses('slide-left', { size: 'full' }).enter).toBe(
      'dcf-animation-slide-left dcf-animation-medium'
    );
    expect(animationClasses('slide-right', { size: 'full', direction: 'back' }).leave).toBe(
      'dcf-animation-slide-right dcf-animation-medium dcf-animation-reverse'
    );
    expect(animationClasses('scale', { size: 'full', speed: 'fast' })).toEqual({
      enter: 'dcf-animation-scale dcf-animation-fast',
      leave: 'dcf-animation-scale dcf-animation-fast dcf-animation-reverse',
    });
    expect(animationClasses('scale-up').enter).toBe('dcf-animation-scale-up dcf-animation-medium');
    expect(animationClasses('scale-down').enter).toBe('dcf-animation-scale-down dcf-animation-medium');
    expect(animationClasses('push', { direction: 'forward', speed: 'medium' })).toEqual({
      enter: 'dcf-animation-push-forward dcf-animation-medium',
      leave: 'dcf-animation-push-forward-leave dcf-animation-medium',
    });
    expect(animationClasses('push', { direction: 'back', speed: 'fast' })).toEqual({
      enter: 'dcf-animation-push-back dcf-animation-fast',
      leave: 'dcf-animation-push-back-leave dcf-animation-fast',
    });
    expect(animationClasses('pull', { direction: 'forward', speed: 'slow' })).toEqual({
      enter: 'dcf-animation-pull-forward dcf-animation-slow',
      leave: 'dcf-animation-pull-forward-leave dcf-animation-slow',
    });
    expect(animationClasses('pull', { direction: 'back' })).toEqual({
      enter: 'dcf-animation-pull-back dcf-animation-medium',
      leave: 'dcf-animation-pull-back-leave dcf-animation-medium',
    });
  });

  it('maps child classes with the same size, speed and direction rules under the child prefix', () => {
    expect(animationChildClasses('fade', { speed: 'fast' })).toEqual({
      enter: 'dcf-animation-child-fade dcf-animation-fast',
      leave: 'dcf-animation-child-fade dcf-animation-fast dcf-animation-reverse',
    });
    expect(animationChildClasses('slide-top', { size: 'medium' })).toEqual({
      enter: 'dcf-animation-child-slide-top-medium dcf-animation-medium',
      leave: 'dcf-animation-child-slide-top-medium dcf-animation-medium dcf-animation-reverse',
    });
    expect(animationChildClasses('slide-left', { size: 'full' }).enter).toBe(
      'dcf-animation-child-slide-left dcf-animation-medium'
    );
    expect(animationChildClasses('scale', { speed: 'slow' }).enter).toBe(
      'dcf-animation-child-scale dcf-animation-slow'
    );
    expect(animationChildClasses('push', { direction: 'back', speed: 'fast' })).toEqual({
      enter: 'dcf-animation-child-push-back dcf-animation-fast',
      leave: 'dcf-animation-child-push-back-leave dcf-animation-fast',
    });
    expect(animationChildClasses('pull', { direction: 'forward' }).leave).toBe(
      'dcf-animation-child-pull-forward-leave dcf-animation-medium'
    );
  });

  it('falls back to the defaults for invalid option values', () => {
    expect(
      animationClasses('slide-top', { size: 'huge' as AnimationSize, speed: 'slowest' as AnimationSpeed })
    ).toEqual({
      enter: 'dcf-animation-slide-top-small dcf-animation-medium',
      leave: 'dcf-animation-slide-top-small dcf-animation-medium dcf-animation-reverse',
    });
    expect(animationClasses('push', { direction: 'sideways' as AnimationDirection })).toEqual({
      enter: `dcf-animation-push-${ANIMATION_DEFAULT_DIRECTION} dcf-animation-${ANIMATION_DEFAULT_SPEED}`,
      leave: `dcf-animation-push-${ANIMATION_DEFAULT_DIRECTION}-leave dcf-animation-${ANIMATION_DEFAULT_SPEED}`,
    });
  });

  it('uses classes declared by the styles sheet or the local sheet, loaded in that order', () => {
    for (const preset of ANIMATION_PRESETS) {
      const sizes = ANIMATION_SLIDE_PRESETS.includes(preset) ? ANIMATION_SIZES : [ANIMATION_DEFAULT_SIZE];
      const directions = ANIMATION_DIRECTIONAL_PRESETS.includes(preset)
        ? ANIMATION_DIRECTIONS
        : [ANIMATION_DEFAULT_DIRECTION];
      for (const size of sizes) {
        for (const direction of directions) {
          for (const speed of ANIMATION_SPEEDS) {
            const host = animationClasses(preset, { size, speed, direction });
            const child = animationChildClasses(preset, { size, speed, direction });
            const label = `${preset}/${size}/${direction}/${speed}`;
            const presetToken = host.enter.split(' ')[0];
            const sheet = LOCAL_ONLY_PRESETS.includes(preset) ? SHEET : STYLES_SHEET;
            expect(sheet, `${label}: .${presetToken}`).toContain(`.${presetToken}`);
            if (ANIMATION_DIRECTIONAL_PRESETS.includes(preset)) {
              expect(SHEET, `${label}: leave class`).toContain(`.${presetToken}-leave`);
              expect(SHEET, `${label}: child class`).toContain(`.${child.enter.split(' ')[0]} > *`);
              expect(SHEET, `${label}: child leave class`).toContain(`.${child.leave.split(' ')[0]} > *`);
            } else {
              expect(host.leave).toContain(ANIMATION_REVERSE_CLASS);
              expect(STYLES_SHEET).toContain(`.${ANIMATION_REVERSE_CLASS}`);
              expect(SHEET, `${label}: child class`).toContain(`.${child.enter.split(' ')[0]} > *`);
            }
            expect(host.enter).toContain(`dcf-animation-${speed}`);
            expect(host.leave).toContain(`dcf-animation-${speed}`);
            expect(child.enter).toContain(`dcf-animation-${speed}`);
            expect(child.leave).toContain(`dcf-animation-${speed}`);
            expect(presetToken.startsWith(`${ANIMATION_CLASS_PREFIX}-`)).toBe(true);
            expect(child.enter.split(' ')[0].startsWith(`${ANIMATION_CHILD_PREFIX}-`)).toBe(true);
            expect(klassStarts(presetToken)).toBe(true);
          }
        }
      }
    }
    for (const preset of STYLES_PRESETS) {
      expect(STYLES_SHEET, `styles sheet declares ${preset}`).toContain(`.${ANIMATION_CLASS_PREFIX}-${preset}`);
    }
    for (const preset of LOCAL_ONLY_PRESETS) {
      expect(SHEET, `local sheet declares ${preset}`).toContain(`.${ANIMATION_CLASS_PREFIX}-${preset}`);
    }
  });

  it('loads the styles animations sheet before the local sheet and never main.css, in the named order', () => {
    const stylesUse = NO_CORE.indexOf('@use "@decaf-ts/styles/dist/components/animations.css";');
    const localUse = NO_CORE.indexOf('@use "./theme/utils/animation.scss";');
    expect(stylesUse).toBeGreaterThan(-1);
    expect(localUse).toBeGreaterThan(stylesUse);
    const activeNoCore = NO_CORE.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(activeNoCore).not.toContain('@decaf-ts/styles/dist/main');
    expect(ENTRIES).toContain("export * from './animation/animation.directive';");
    expect(ENTRIES).toContain("export * from './animation/config';");
  });

  it('declares local slow and leave durations without redefining styles keyframes', () => {
    expect(SHEET).toContain('--dcf-animation-duration: 0.4s;');
    expect(SHEET).toContain('--dcf-animation-duration: 0.1s;');
    expect(SHEET).toContain('--dcf-animation-duration: 0.15s;');
    expect(SHEET).toContain('--dcf-animation-duration: 0.25s;');
    expect(SHEET).toContain('animation-duration: 0.1s;');
    expect(SHEET).not.toMatch(/@keyframes\s+dcf-fade\b/);
    expect(SHEET).not.toMatch(/@keyframes\s+dcf-slide-/);
    expect(SHEET).not.toMatch(/@keyframes\s+dcf-scale-/);
    const stylesKeyframes = keyframesOf(STYLES_SHEET);
    const localKeyframes = keyframesOf(SHEET);
    expect(localKeyframes).toEqual([
      'dcf-animation-scale',
      'dcf-animation-push-enter',
      'dcf-animation-push-leave',
      'dcf-animation-pull-enter',
      'dcf-animation-pull-leave',
    ]);
    for (const name of localKeyframes) {
      expect(stylesKeyframes.includes(name), `${name} collides with styles`).toBe(false);
    }
    expect(SHEET).not.toMatch(/\bdcf-anim-/);
  });
});

function keyframesOf(css: string): string[] {
  return [...css.matchAll(/@keyframes\s+([A-Za-z0-9_-]+)/g)].map((match) => match[1]);
}

function klassStarts(klass: string): boolean {
  return klass.startsWith(`${ANIMATION_CLASS_PREFIX}-`);
}

describe('DcfAnimationDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  const directive = (): DcfAnimationDirective => {
    const debug = fixture.debugElement.query(By.directive(DcfAnimationDirective));
    return debug.injector.get(DcfAnimationDirective);
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('takes signal inputs for preset, default, size, speed, leave speed, direction and child preset', () => {
    const dir = directive();
    for (const key of [
      'dcfAnimation',
      'animationDefault',
      'animationSize',
      'animationSpeed',
      'animationLeaveSpeed',
      'animationDirection',
      'animationChild',
    ] as const) {
      expect(isSignal(dir[key]), key).toBe(true);
    }
    expect(dir.animationSize()).toBe(ANIMATION_DEFAULT_SIZE);
    expect(dir.animationSpeed()).toBe(ANIMATION_DEFAULT_SPEED);
    expect(dir.animationLeaveSpeed()).toBe('');
    expect(dir.animationDirection()).toBe(ANIMATION_DEFAULT_DIRECTION);
    expect(dir.animationDefault()).toBe(ANIMATION_DEFAULT_PRESET);
  });

  it('binds the resolved preset classes as strings read through getters', () => {
    const dir = directive();
    expect(typeof dir.enterAnimation).toBe('string');
    expect(typeof dir.leaveAnimation).toBe('string');
    expect(dir.enterAnimation).toBe('dcf-animation-fade dcf-animation-medium');
    expect(dir.leaveAnimation).toBe('dcf-animation-fade dcf-animation-medium dcf-animation-reverse');
    const descriptor = Object.getOwnPropertyDescriptor(DcfAnimationDirective.prototype, 'enterAnimation');
    expect(typeof descriptor?.get).toBe('function');
  });

  it('resolves a new preset, size, speed and direction after mount', () => {
    const dir = directive();
    for (const preset of ANIMATION_PRESETS) {
      const sizes = ANIMATION_SLIDE_PRESETS.includes(preset) ? ANIMATION_SIZES : [ANIMATION_DEFAULT_SIZE];
      const directions = ANIMATION_DIRECTIONAL_PRESETS.includes(preset)
        ? ANIMATION_DIRECTIONS
        : [ANIMATION_DEFAULT_DIRECTION];
      for (const size of sizes) {
        for (const direction of directions) {
          for (const speed of ANIMATION_SPEEDS) {
            host.preset.set(preset);
            host.size.set(size);
            host.direction.set(direction);
            host.speed.set(speed);
            fixture.detectChanges();
            const expected = animationClasses(preset, { size, speed, direction });
            const label = `${preset}/${size}/${direction}/${speed}`;
            expect(dir.enterAnimation, `${label} enter`).toBe(expected.enter);
            expect(dir.leaveAnimation, `${label} leave`).toBe(expected.leave);
          }
        }
      }
    }
  });

  it('falls back to animationDefault when the preset is empty or unknown, then to fade', () => {
    const dir = directive();
    host.preset.set('');
    host.fallback.set('scale');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-animation-scale dcf-animation-medium');

    host.preset.set('bogus' as AnimationPreset);
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-animation-scale dcf-animation-medium');

    host.fallback.set('also-bogus' as AnimationPreset);
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe(
      `dcf-animation-${ANIMATION_DEFAULT_PRESET} dcf-animation-${ANIMATION_DEFAULT_SPEED}`
    );
    expect(dir.leaveAnimation).toBe(
      `dcf-animation-${ANIMATION_DEFAULT_PRESET} dcf-animation-${ANIMATION_DEFAULT_SPEED} dcf-animation-reverse`
    );
  });

  it('falls back to the default size, speed and direction on invalid runtime values', () => {
    const dir = directive();
    host.preset.set('slide-top');
    host.size.set('huge' as AnimationSize);
    host.speed.set('slowest' as AnimationSpeed);
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-animation-slide-top-small dcf-animation-medium');

    host.preset.set('push');
    host.direction.set('sideways' as AnimationDirection);
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-animation-push-forward dcf-animation-medium');
    expect(dir.leaveAnimation).toBe('dcf-animation-push-forward-leave dcf-animation-medium');

    host.preset.set('scale');
    host.direction.set('back');
    host.size.set('full');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-animation-scale dcf-animation-medium');
  });

  it('appends the child preset classes to the host classes and omits them when empty or unknown', () => {
    const dir = directive();
    host.preset.set('fade');
    host.child.set('scale');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-animation-fade dcf-animation-medium dcf-animation-child-scale');
    expect(dir.leaveAnimation).toBe(
      'dcf-animation-fade dcf-animation-medium dcf-animation-reverse dcf-animation-child-scale'
    );

    host.preset.set('slide-top');
    host.size.set('medium');
    host.speed.set('fast');
    host.child.set('slide-bottom');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe(
      'dcf-animation-slide-top-medium dcf-animation-fast dcf-animation-child-slide-bottom-medium'
    );
    expect(dir.leaveAnimation).toBe(
      'dcf-animation-slide-top-medium dcf-animation-fast dcf-animation-reverse dcf-animation-child-slide-bottom-medium'
    );

    host.preset.set('fade');
    host.size.set('small');
    host.speed.set('medium');
    host.direction.set('back');
    host.child.set('push');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-animation-fade dcf-animation-medium dcf-animation-child-push-back');
    expect(dir.leaveAnimation).toBe(
      'dcf-animation-fade dcf-animation-medium dcf-animation-reverse dcf-animation-child-push-back-leave'
    );

    host.child.set('');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-animation-fade dcf-animation-medium');
    expect(dir.leaveAnimation).toBe('dcf-animation-fade dcf-animation-medium dcf-animation-reverse');

    host.child.set('bogus' as AnimationPreset);
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-animation-fade dcf-animation-medium');
  });

  it('applies animationLeaveSpeed to the leave classes only and follows animationSpeed when empty or invalid', () => {
    const dir = directive();
    host.preset.set('slide-bottom');
    host.size.set('medium');
    host.speed.set('fast');
    host.leaveSpeed.set('slow');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-animation-slide-bottom-medium dcf-animation-fast');
    expect(dir.leaveAnimation).toBe(
      'dcf-animation-slide-bottom-medium dcf-animation-slow dcf-animation-reverse'
    );

    host.leaveSpeed.set('');
    fixture.detectChanges();
    expect(dir.leaveAnimation).toBe(
      'dcf-animation-slide-bottom-medium dcf-animation-fast dcf-animation-reverse'
    );

    host.leaveSpeed.set('slowest' as AnimationSpeed);
    fixture.detectChanges();
    expect(dir.leaveAnimation).toBe(
      'dcf-animation-slide-bottom-medium dcf-animation-fast dcf-animation-reverse'
    );
  });

  it('applies animationLeaveSpeed to the child leave classes and ignores it for push/pull', () => {
    const dir = directive();
    host.preset.set('fade');
    host.child.set('scale');
    host.speed.set('fast');
    host.leaveSpeed.set('slow');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-animation-fade dcf-animation-fast dcf-animation-child-scale');
    expect(dir.leaveAnimation).toBe(
      'dcf-animation-fade dcf-animation-slow dcf-animation-reverse dcf-animation-child-scale'
    );

    for (const preset of ['push', 'pull'] as const) {
      host.preset.set(preset);
      host.child.set('');
      host.speed.set('fast');
      host.leaveSpeed.set('slow');
      fixture.detectChanges();
      expect(dir.enterAnimation, preset).toBe(`dcf-animation-${preset}-forward dcf-animation-fast`);
      expect(dir.leaveAnimation, preset).toBe(`dcf-animation-${preset}-forward-leave dcf-animation-fast`);
    }

    host.preset.set('fade');
    host.child.set('push');
    host.speed.set('fast');
    host.leaveSpeed.set('slow');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-animation-fade dcf-animation-fast dcf-animation-child-push-forward');
    expect(dir.leaveAnimation).toBe(
      'dcf-animation-fade dcf-animation-fast dcf-animation-reverse dcf-animation-child-push-forward-leave'
    );
  });

  it('still removes and recreates the host element when the browser has no animation support', () => {
    host.shown.set(false);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[data-testid="target"]')).toBeNull();

    host.shown.set(true);
    host.preset.set('slide-top');
    fixture.detectChanges();
    const element = (fixture.nativeElement as HTMLElement).querySelector('[data-testid="target"]');
    expect(element).not.toBeNull();
    expect(directive().enterAnimation).toBe('dcf-animation-slide-top-small dcf-animation-medium');
  });
});
