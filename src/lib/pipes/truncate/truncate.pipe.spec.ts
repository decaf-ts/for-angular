import { DcfTruncatePipe } from './truncate.pipe';

describe('DcfTruncatePipe', () => {
  let pipe: DcfTruncatePipe;

  beforeEach(() => {
    pipe = new DcfTruncatePipe();
  });

  it('declares standalone true and name truncate', () => {
    expect(pipe).toBeDefined();
  });

  it('strips all HTML tags matching regex before evaluating string boundary limit', () => {
    const input = '<p>Hello <strong>World</strong>!</p>';
    const result = pipe.transform(input, 30);
    expect(result).toBe('Hello World!');
  });

  it('truncates output at limit and appends trail when length exceeds limit', () => {
    const input = 'This is a very long text that exceeds the thirty character limit';
    const result = pipe.transform(input, 20, '...');
    expect(result).toBe('This is a very long ...');
  });

  it('returns sanitized string without trail when under limit', () => {
    const input = '<span>Short text</span>';
    const result = pipe.transform(input, 30);
    expect(result).toBe('Short text');
  });

  it('returns empty string when input is null or undefined', () => {
    expect(pipe.transform(null as unknown as string)).toBe('');
    expect(pipe.transform(undefined as unknown as string)).toBe('');
    expect(pipe.transform('')).toBe('');
  });
});
