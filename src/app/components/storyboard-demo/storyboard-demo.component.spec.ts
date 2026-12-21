import { ComponentFixture, TestBed } from '@angular/core/testing';
import { isSignal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { StoryboardTutorialService } from 'src/storyboard/public-api';
import { AppStoryboardDemoComponent } from './storyboard-demo.component';
import { appStoryboardDemoTheme } from './theme';

describe('AppStoryboardDemoComponent', () => {
  let fixture: ComponentFixture<AppStoryboardDemoComponent>;
  let component: AppStoryboardDemoComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppStoryboardDemoComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(AppStoryboardDemoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('exposes writable status state and handler registries', () => {
    for (const value of [
      component.confirmedValue,
      component.statusKey,
      component.activeStep,
      component.lastEvent,
      component.handlers,
      component.events,
    ]) {
      expect(isSignal(value)).toBe(true);
    }
    component.confirmedValue.set('storyboardPage.confirmed');
    component.statusKey.set('storyboardPage.status_running');
    component.activeStep.set({ title: 'Name' });
    component.lastEvent.set('storyboardPage.event_started');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('storyboardPage.status_running');
    expect(fixture.nativeElement.textContent).toContain('Name');
    expect(fixture.nativeElement.textContent).toContain('storyboardPage.event_started');
  });

  it('keeps the tutorial playground hook and status test hooks', () => {
    expect(fixture.nativeElement.querySelector('[data-tutorial="playground"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[data-tutorial="confirm"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('[data-testid="storyboard-name"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('[data-testid="storyboard-status"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[data-testid="storyboard-last-event"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[data-testid="storyboard-confirmed"]')).toBeNull();

    component.confirmedValue.set('Ada');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="storyboard-confirmed"]')).toBeTruthy();
  });

  it('renders every theme slot', () => {
    component.confirmedValue.set('Ada');
    fixture.detectChanges();
    for (const className of Object.values(appStoryboardDemoTheme)) {
      const tokens = className.split(/\s+/).filter(Boolean);
      const elements = Array.from(fixture.nativeElement.querySelectorAll('*') as NodeListOf<Element>);
      const rendered = elements.some((element) => tokens.every((token) => element.classList.contains(token)));
      expect(rendered, className).toBe(true);
    }
  });

  it('aborts a running tutorial when the route host is destroyed', () => {
    const tutorial = TestBed.inject(StoryboardTutorialService);
    const abort = vi.spyOn(tutorial, 'abort');
    tutorial.status.set('running');

    fixture.destroy();

    expect(abort).toHaveBeenCalledOnce();
  });
});
