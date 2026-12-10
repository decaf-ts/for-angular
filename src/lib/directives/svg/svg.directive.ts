/**
 * @module lib/directives/svg
 * @description Standalone directive that inlines SVG assets into the host element.
 * @summary Provides {@link DcfSvgDirective}, a lightweight Angular directive that resolves
 * an SVG file path from either its input signal binding or the host element's `src` attribute and
 * delegates the HTTP fetch and DOM injection to {@link NgxMediaService}.
 */
import { HttpClient } from '@angular/common/http';
import { Directive, ElementRef, inject, input, OnInit } from '@angular/core';
import { NgxMediaService } from '../../services/media/media.service';

@Directive({
  selector: '[ngx-decaf-svg]',
  standalone: true,
})
export class DcfSvgDirective implements OnInit {
  /**
   * @description URL or asset path to the SVG file to inline.
   */
  readonly path = input<string>('', { alias: 'ngx-decaf-svg' });

  /**
   * @description Injected NgxMediaService responsible for fetching and injecting SVG markup.
   */
  mediaService: NgxMediaService = inject(NgxMediaService);

  /**
   * @description Injected reference to host DOM element.
   */
  element: ElementRef<HTMLElement> = inject(ElementRef);

  /**
   * @description Injected HttpClient for SVG fetching.
   */
  http: HttpClient = inject(HttpClient);

  /**
   * @description Resolves the SVG path and triggers the inline load.
   */
  ngOnInit(): void {
    const resolvedPath = this.path()?.trim() || this.element?.nativeElement?.getAttribute('src')?.trim() || '';
    if (this.isLocalAsset(resolvedPath)) {
      this.mediaService.loadSvgObserver(this.http, resolvedPath, this.element.nativeElement);
    }
  }

  /**
   * @description Allows only local SVG asset paths, never remote or traversal paths.
   */
  private isLocalAsset(path: string): boolean {
    return (
      /^\/?[\w./-]+\.svg(?:\?[\w=&.-]*)?$/i.test(path) &&
      !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(path) &&
      !path.startsWith('//') &&
      !path.includes('..') &&
      !path.includes('\\')
    );
  }
}
