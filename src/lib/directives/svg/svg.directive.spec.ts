import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxMediaService } from '../../services/media/media.service';
import { DcfSvgDirective } from './svg.directive';

@Component({
  standalone: true,
  imports: [DcfSvgDirective],
  template: `
    <div id="with-input" [ngx-decaf-svg]="iconPath"></div>
    <img id="with-src" ngx-decaf-svg src="/assets/icons/arrow.svg" />
    <div id="with-query" ngx-decaf-svg="assets/icons/search.svg?theme=dark"></div>
    <div id="remote" ngx-decaf-svg="https://example.com/icon.svg"></div>
    <div id="protocol-relative" ngx-decaf-svg="//example.com/icon.svg"></div>
    <div id="traversal" ngx-decaf-svg="/assets/../private.svg"></div>
    <div id="backslash" ngx-decaf-svg="assets\\private.svg"></div>
    <div id="empty" ngx-decaf-svg></div>
  `,
})
class TestHostComponent {
  iconPath = '/assets/icons/logo.svg';
}

describe('DcfSvgDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let mockMediaService: { loadSvgObserver: ReturnType<typeof vi.fn> };
  let mockHttpClient: HttpClient;

  beforeEach(() => {
    mockMediaService = {
      loadSvgObserver: vi.fn(),
    };
    mockHttpClient = {} as HttpClient;

    TestBed.configureTestingModule({
      imports: [TestHostComponent, DcfSvgDirective],
      providers: [
        { provide: NgxMediaService, useValue: mockMediaService },
        { provide: HttpClient, useValue: mockHttpClient },
      ],
    });

    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
  });

  it('binds to selector ngx-decaf-svg via input signal', () => {
    const directiveEl = fixture.nativeElement.querySelector('#with-input');
    expect(directiveEl).toBeDefined();
  });

  it('calls loadSvgObserver with resolved path on init', () => {
    expect(mockMediaService.loadSvgObserver).toHaveBeenCalledWith(
      mockHttpClient,
      '/assets/icons/logo.svg',
      expect.any(HTMLElement)
    );
    expect(mockMediaService.loadSvgObserver).toHaveBeenCalledWith(
      mockHttpClient,
      '/assets/icons/arrow.svg',
      expect.any(HTMLElement)
    );
    expect(mockMediaService.loadSvgObserver).toHaveBeenCalledWith(
      mockHttpClient,
      'assets/icons/search.svg?theme=dark',
      expect.any(HTMLElement)
    );
  });

  it('ignores remote, protocol-relative, traversal and backslash paths', () => {
    expect(mockMediaService.loadSvgObserver).toHaveBeenCalledTimes(3);
  });

  it('does not call loadSvgObserver when path is empty', () => {
    // Only the three local SVG assets trigger a load; invalid and empty paths are ignored.
    expect(mockMediaService.loadSvgObserver).toHaveBeenCalledTimes(3);
  });
});
