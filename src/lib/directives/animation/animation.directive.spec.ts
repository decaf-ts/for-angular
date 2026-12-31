/**
 * @module lib/directives/animation/animation.directive.spec
 * @description Specs for {@link DcfAnimationDirective} and its preset catalog.
 * @summary Locks the preset to class-name mapping (host and child classes, both directions), the
 * fallback rules, the late class resolution of the host bindings, and the contract between the
 * generated class names and the global `src/assets/theme/utils/animation.scss` sheet.
 */
import { readFileSync } from 'fs';
import { join } from 'path';
import { Component, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DcfAnimationDirective } from './animation.directive';
import {
  ANIMATION_CLASS_PREFIX,
  ANIMATION_DEFAULT_PRESET,
  ANIMATION_DIRECTIONS,
  ANIMATION_DIRECTIONAL_PRESETS,
  ANIMATION_PRESETS,
  animationChildClasses,
  animationClasses,
  isAnimationDirection,
  isAnimationPreset,
} from './config';
import type { AnimationDirection, AnimationPreset } from './config';

@Component({
  standalone: true,
  imports: [DcfAnimationDirective],
  template: `
    @if (shown()) {
      <div
        data-testid="target"
        [dcfAnimation]="preset()"
        [animationDefault]="fallback()"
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
  readonly preset = signal<AnimationPreset | ''>('rise');
  readonly fallback = signal<AnimationPreset>('fade');
  readonly direction = signal<AnimationDirection>('forward');
  readonly child = signal<AnimationPreset | ''>('');
}

const SHEET = readFileSync(join('src', 'assets', 'theme', 'utils', 'animation.scss'), 'utf8');
const NO_CORE = readFileSync(join('src', 'assets', 'main.no-core.scss'), 'utf8');
const ENTRIES = readFileSync(join('src', 'lib', 'directives', 'index.ts'), 'utf8');

describe('animation config', () => {
  it('exports every preset and direction as a guardable literal union', () => {
    expect(ANIMATION_PRESETS).toEqual(['fade', 'rise', 'fade-up', 'scale', 'slide', 'push', 'pull']);
    expect(ANIMATION_DIRECTIONS).toEqual(['forward', 'back']);
    expect(ANIMATION_DIRECTIONAL_PRESETS).toEqual(['slide', 'push', 'pull']);
    for (const preset of ANIMATION_PRESETS) expect(isAnimationPreset(preset)).toBe(true);
    for (const direction of ANIMATION_DIRECTIONS) expect(isAnimationDirection(direction)).toBe(true);
    expect(isAnimationPreset('')).toBe(false);
    expect(isAnimationPreset('bogus')).toBe(false);
    expect(isAnimationPreset(undefined)).toBe(false);
    expect(isAnimationDirection('sideways')).toBe(false);
  });

  it('maps symmetric presets to one class pair and directional presets to a pair per direction', () => {
    expect(animationClasses('fade', 'forward')).toEqual({ enter: 'dcf-anim-fade-enter', leave: 'dcf-anim-fade-leave' });
    expect(animationClasses('fade', 'back')).toEqual({ enter: 'dcf-anim-fade-enter', leave: 'dcf-anim-fade-leave' });
    expect(animationClasses('rise', 'back')).toEqual({ enter: 'dcf-anim-rise-enter', leave: 'dcf-anim-rise-leave' });
    expect(animationClasses('fade-up', 'back')).toEqual({
      enter: 'dcf-anim-fade-up-enter',
      leave: 'dcf-anim-fade-up-leave',
    });
    expect(animationClasses('scale', 'back')).toEqual({ enter: 'dcf-anim-scale-enter', leave: 'dcf-anim-scale-leave' });
    expect(animationClasses('slide', 'forward')).toEqual({
      enter: 'dcf-anim-slide-forward-enter',
      leave: 'dcf-anim-slide-forward-leave',
    });
    expect(animationClasses('slide', 'back')).toEqual({
      enter: 'dcf-anim-slide-back-enter',
      leave: 'dcf-anim-slide-back-leave',
    });
    expect(animationClasses('push', 'forward')).toEqual({
      enter: 'dcf-anim-push-forward-enter',
      leave: 'dcf-anim-push-forward-leave',
    });
    expect(animationClasses('pull', 'back')).toEqual({
      enter: 'dcf-anim-pull-back-enter',
      leave: 'dcf-anim-pull-back-leave',
    });
    expect(animationChildClasses('rise', 'forward')).toEqual({
      enter: 'dcf-anim-child-rise-enter',
      leave: 'dcf-anim-child-rise-leave',
    });
    expect(animationChildClasses('push', 'back')).toEqual({
      enter: 'dcf-anim-child-push-back-enter',
      leave: 'dcf-anim-child-push-back-leave',
    });
  });

  it('declares every generated host and child class in the global sheet, loaded by main.no-core.scss', () => {
    for (const preset of ANIMATION_PRESETS) {
      const directions = ANIMATION_DIRECTIONAL_PRESETS.includes(preset)
        ? ANIMATION_DIRECTIONS
        : [ANIMATION_DIRECTIONS[0]];
      for (const direction of directions) {
        const host = animationClasses(preset, direction);
        const child = animationChildClasses(preset, direction);
        for (const klass of [host.enter, host.leave]) {
          expect(SHEET.includes(`.${klass},`), `${preset}/${direction}: .${klass}`).toBe(true);
        }
        for (const klass of [child.enter, child.leave]) {
          expect(SHEET.includes(`.${klass} > *`), `${preset}/${direction}: .${klass} > *`).toBe(true);
        }
        expect(klassStarts(host.enter)).toBe(true);
        expect(klassStarts(host.leave)).toBe(true);
      }
    }
    expect(NO_CORE).toContain('@use "./theme/utils/animation.scss";');
    expect(ENTRIES).toContain("export * from './animation/animation.directive';");
    expect(ENTRIES).toContain("export * from './animation/config';");
  });

  it('moves with the standalone translate/scale properties and keeps no fill after enter', () => {
    expect(SHEET).not.toContain('transform:');
    for (const klass of ['dcf-anim-rise-in', 'dcf-anim-fade-up-in', 'dcf-anim-scale-in']) {
      expect(SHEET).toContain(`@keyframes ${klass}`);
    }
    expect(SHEET).toContain('translate: 0 0.625rem;');
    expect(SHEET).toContain('scale: 1.5;');
    expect(SHEET).not.toMatch(/\bboth;/);
    expect(SHEET).toContain(' backwards;');
    expect(SHEET).toContain(' forwards;');
  });
});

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

  it('takes signal inputs for preset, default, direction and child preset', () => {
    const dir = directive();
    for (const key of ['dcfAnimation', 'animationDefault', 'animationDirection', 'animationChild'] as const) {
      expect(isSignal(dir[key]), key).toBe(true);
    }
  });

  it('binds the resolved preset classes as strings read through getters', () => {
    const dir = directive();
    expect(typeof dir.enterAnimation).toBe('string');
    expect(typeof dir.leaveAnimation).toBe('string');
    expect(dir.enterAnimation).toBe('dcf-anim-rise-enter');
    expect(dir.leaveAnimation).toBe('dcf-anim-rise-leave');
    const descriptor = Object.getOwnPropertyDescriptor(DcfAnimationDirective.prototype, 'enterAnimation');
    expect(typeof descriptor?.get).toBe('function');
  });

  it('resolves a new preset after mount, so the host binding sees the current value', () => {
    const dir = directive();
    for (const preset of ANIMATION_PRESETS) {
      const directions = ANIMATION_DIRECTIONAL_PRESETS.includes(preset)
        ? ANIMATION_DIRECTIONS
        : [ANIMATION_DIRECTIONS[0]];
      for (const direction of directions) {
        host.preset.set(preset);
        host.direction.set(direction);
        fixture.detectChanges();
        const expected = animationClasses(preset, direction);
        expect(dir.enterAnimation, `${preset}/${direction} enter`).toBe(expected.enter);
        expect(dir.leaveAnimation, `${preset}/${direction} leave`).toBe(expected.leave);
      }
    }
  });

  it('falls back to animationDefault when the preset is empty or unknown, then to fade', () => {
    const dir = directive();
    host.preset.set('');
    host.fallback.set('rise');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-anim-rise-enter');

    host.preset.set('bogus' as AnimationPreset);
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-anim-rise-enter');

    host.fallback.set('also-bogus' as AnimationPreset);
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe(`dcf-anim-${ANIMATION_DEFAULT_PRESET}-enter`);
    expect(dir.leaveAnimation).toBe(`dcf-anim-${ANIMATION_DEFAULT_PRESET}-leave`);
  });

  it('falls back to forward for an unknown direction and ignores direction on symmetric presets', () => {
    const dir = directive();
    host.preset.set('push');
    host.direction.set('sideways' as AnimationDirection);
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-anim-push-forward-enter');

    host.preset.set('fade');
    host.direction.set('back');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-anim-fade-enter');
  });

  it('appends the child preset classes to the host classes and omits them when empty or unknown', () => {
    const dir = directive();
    host.preset.set('fade');
    host.child.set('rise');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-anim-fade-enter dcf-anim-child-rise-enter');
    expect(dir.leaveAnimation).toBe('dcf-anim-fade-leave dcf-anim-child-rise-leave');

    host.child.set('slide');
    host.direction.set('back');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-anim-fade-enter dcf-anim-child-slide-back-enter');

    host.child.set('');
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-anim-fade-enter');
    expect(dir.leaveAnimation).toBe('dcf-anim-fade-leave');

    host.child.set('bogus' as AnimationPreset);
    fixture.detectChanges();
    expect(dir.enterAnimation).toBe('dcf-anim-fade-enter');
  });

  it('still removes and recreates the host element when the browser has no animation support', () => {
    host.shown.set(false);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[data-testid="target"]')).toBeNull();

    host.shown.set(true);
    host.preset.set('fade-up');
    fixture.detectChanges();
    const element = (fixture.nativeElement as HTMLElement).querySelector('[data-testid="target"]');
    expect(element).not.toBeNull();
    expect(directive().enterAnimation).toBe('dcf-anim-fade-up-enter');
  });
});
