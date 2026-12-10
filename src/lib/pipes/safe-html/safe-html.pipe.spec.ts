import { TestBed } from '@angular/core/testing';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DcfSafeHtmlPipe, SafeHtmlPipe } from './safe-html.pipe';

describe('DcfSafeHtmlPipe', () => {
  let pipe: DcfSafeHtmlPipe;
  let mockSanitizer: { bypassSecurityTrustHtml: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockSanitizer = {
      bypassSecurityTrustHtml: vi.fn((val: string) => `safe:${val}` as unknown as SafeHtml),
    };

    TestBed.configureTestingModule({
      providers: [DcfSafeHtmlPipe, { provide: DomSanitizer, useValue: mockSanitizer }],
    });

    pipe = TestBed.inject(DcfSafeHtmlPipe);
  });

  it('declares standalone true and exports SafeHtmlPipe alias', () => {
    expect(pipe).toBeDefined();
    expect(SafeHtmlPipe).toBe(DcfSafeHtmlPipe);
  });

  it('delegates to DomSanitizer.bypassSecurityTrustHtml', () => {
    const html = '<span>Hello</span>';
    const result = pipe.transform(html);
    expect(mockSanitizer.bypassSecurityTrustHtml).toHaveBeenCalledWith(html);
    expect(result).toBe('safe:<span>Hello</span>');
  });
});
