import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { NgxMediaService } from '../../src/lib/services/media/media.service';

describe('[SECURITY-POC] FA-2 SVG sanitizer bypass attempt (NgxMediaService.loadSvgObserver)', () => {
  let service: NgxMediaService;
  let httpMock: { get: ReturnType<typeof vi.fn> };

  const fetchInto = async (svg: string): Promise<HTMLElement> => {
    const target = document.createElement('div');
    httpMock.get.mockReturnValue(of(svg));
    service.loadSvgObserver(httpMock as unknown as HttpClient, '/mock.svg', target);
    await Promise.resolve();
    await Promise.resolve();
    return target;
  };

  const noHostileContent = (html: string): boolean =>
    !/<\s*(script|img|iframe|foreignobject|animate|set|style|body|p|embed|object|video|audio|form|input|button|link|meta|base)\b/i.test(
      html
    ) &&
    !/on\w+\s*=/i.test(html) &&
    !/(javascript|vbscript|data)\s*:/i.test(html);

  beforeEach(() => {
    httpMock = { get: vi.fn() };
    TestBed.configureTestingModule({
      providers: [{ provide: HttpClient, useValue: httpMock }],
    });
    service = TestBed.inject(NgxMediaService);
  });

  it('V1: CDATA-smuggled <img onerror> inside allowed <text> does not become markup at the sink', async () => {
    const target = await fetchInto(
      '<svg xmlns="http://www.w3.org/2000/svg"><text><![CDATA[<img src=x onerror="window.__POC_FA2__=1">]]></text></svg>'
    );
    expect(target.querySelector('img')).toBeNull();
    expect(target.querySelector('[onerror]')).toBeNull();
    expect(target.querySelectorAll('*').length).toBe(2);
    expect((window as unknown as Record<string, unknown>)['__POC_FA2__']).toBeUndefined();
  });

  it('V2: CDATA close + real <img> element inside allowed <text> is removed', async () => {
    const target = await fetchInto(
      '<svg xmlns="http://www.w3.org/2000/svg"><text><![CDATA[]]><img src=x onerror="alert(1)"></text></svg>'
    );
    expect(noHostileContent(target.innerHTML)).toBe(true);
    expect(target.querySelector('img')).toBeNull();
  });

  it('V3: double-percent-encoded javascript: xlink:href is removed', async () => {
    const target = await fetchInto(
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><a xlink:href="%256A%61vascript%3Aalert(1)"><rect width="1" height="1"/></a></svg>'
    );
    const a = target.querySelector('a');
    expect(a).toBeTruthy();
    expect(a?.getAttribute('xlink:href') || a?.getAttributeNS('http://www.w3.org/1999/xlink', 'href')).toBeFalsy();
  });

  it('V4: non-ASCII scheme separator (U+00A0) does not smuggle a javascript: href', async () => {
    const target = await fetchInto(
      '<svg xmlns="http://www.w3.org/2000/svg"><a href="java\u00A0script:alert(1)"><rect width="1" height="1"/></a></svg>'
    );
    const a = target.querySelector('a');
    expect(a).toBeTruthy();
    expect(a?.getAttribute('href')).toBeFalsy();
  });

  it('V5: foreignObject subtree with hostile <img> is removed', async () => {
    const target = await fetchInto(
      '<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><body xmlns="http://www.w3.org/1999/xhtml"><img src="x" onerror="alert(1)"/></body></foreignObject><rect width="1" height="1"/></svg>'
    );
    expect(target.querySelector('foreignObject')).toBeNull();
    expect(target.querySelector('img')).toBeNull();
    expect(target.querySelector('rect')).toBeTruthy();
  });

  it('V6: casing tricks (<SVG ONLOAD=...>) are normalized away', async () => {
    const target = await fetchInto('<SVG ONLOAD="alert(1)"><RECT WIDTH="1" HEIGHT="1"/></SVG>');
    expect(target.querySelector('svg')).toBeTruthy();
    expect(target.querySelector('[onload]')).toBeNull();
    expect(/onload/i.test(target.innerHTML)).toBe(false);
  });

  it('V7: HTML namespace breakout (<svg><p><style><!--</style><img onerror>) is stripped', async () => {
    const target = await fetchInto(
      '<svg xmlns="http://www.w3.org/2000/svg"><p><style><!--</style><img src=x onerror="alert(1)">--></style></p></svg>'
    );
    expect(noHostileContent(target.innerHTML)).toBe(true);
    expect(target.querySelector('img')).toBeNull();
    expect(target.querySelector('style')).toBeNull();
    expect(target.querySelector('p')).toBeNull();
  });

  it('V8: data: URI in <use xlink:href> is removed; in-document #ref survives', async () => {
    const target = await fetchInto(
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><defs><rect id="r1" width="1" height="1"/></defs><use xlink:href="data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="></use><use xlink:href="#r1"></use></svg>'
    );
    const uses = target.querySelectorAll('use');
    expect(uses.length).toBe(2);
    expect(uses[0].getAttribute('xlink:href')).toBeFalsy();
    expect(uses[1].getAttribute('xlink:href') || uses[1].getAttributeNS('http://www.w3.org/1999/xlink', 'href')).toBe(
      '#r1'
    );
  });

  it('V9: <animate>/<set> targeting href are removed', async () => {
    const target = await fetchInto(
      '<svg xmlns="http://www.w3.org/2000/svg"><a href="#x"><animate attributeName="href" values="javascript:alert(1)"/><set attributeName="href" to="javascript:alert(1)"/><rect width="1" height="1"/></a></svg>'
    );
    expect(target.querySelector('animate')).toBeNull();
    expect(target.querySelector('set')).toBeNull();
    expect(target.querySelector('a')).toBeTruthy();
  });

  it('V10: malformed XML (undefined entity) fails closed to empty output', async () => {
    const target = await fetchInto('<svg xmlns="http://www.w3.org/2000/svg"><text>&unknownentity;</text></svg>');
    expect(target.innerHTML).toBe('');
  });

  it('V11: non-SVG root fails closed to empty output', async () => {
    const target = await fetchInto('<html><body><img src=x onerror="alert(1)"/></body></html>');
    expect(target.innerHTML).toBe('');
  });

  it('V12 BENIGN CONTROL: defs/symbol/use #ref structure still renders after sanitization', async () => {
    const target = await fetchInto(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs><symbol id="ic" viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></symbol></defs><use href="#ic"/><circle cx="12" cy="12" r="10"/></svg>'
    );
    expect(target.querySelector('symbol')).toBeTruthy();
    expect(target.querySelector('path')).toBeTruthy();
    expect(target.querySelector('use')).toBeTruthy();
    expect(target.querySelector('circle')).toBeTruthy();
    expect(target.querySelector('use')?.getAttribute('href')).toBe('#ic');
  });
});
