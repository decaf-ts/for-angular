/**
 * @module terminal/components/terminal-emulator/terminal-theme
 * @description Palette of one xterm screen: the component defaults plus application OSC colors.
 * @summary Ported from the dsh reference (`terminal-theme.ts`) and kept free of Angular and DOM
 * dependencies so it can be tested against a stub terminal. Default colors come from the resolved
 * styles of the screen node; OSC 4/104, 10/11/12 and 110/111/112 overrides are layered on top
 * without replacing application-defined palette entries.
 */
import type { IDisposable, ITheme, Terminal } from '@xterm/xterm';

const ansiKeys = [
  'black',
  'red',
  'green',
  'yellow',
  'blue',
  'magenta',
  'cyan',
  'white',
  'brightBlack',
  'brightRed',
  'brightGreen',
  'brightYellow',
  'brightBlue',
  'brightMagenta',
  'brightCyan',
  'brightWhite',
] as const;

const specialKeys = ['foreground', 'background', 'cursor'] as const;

/** Keep program color overrides separate from the DSH defaults used by OSC resets. */
export class TerminalTheme implements IDisposable {
  private defaults: ITheme = {};
  private readonly indexed = new Map<number, string>();
  private readonly special = new Map<(typeof specialKeys)[number], string>();
  private readonly subscriptions: IDisposable[];

  /**
   * Observe complete OSC commands without consuming xterm's queries or color handling.
   * @param terminal - opened emulator owned by the mounted screen.
   */
  constructor(private readonly terminal: Terminal) {
    const observe = (code: number, change: (data: string) => void): IDisposable =>
      terminal.parser.registerOscHandler(code, (data) => {
        change(data);
        return false;
      });
    this.subscriptions = [
      observe(4, (data) => {
        const parts = data.split(';');
        for (let i = 0; i + 1 < parts.length; i += 2) {
          const index = colorIndex(parts[i] ?? '');
          const color = oscColor(parts[i + 1] ?? '');
          if (index !== undefined && color !== undefined) this.indexed.set(index, color);
        }
      }),
      observe(104, (data) => {
        if (data === '') this.indexed.clear();
        else
          for (const part of data.split(';')) {
            const index = colorIndex(part);
            if (index !== undefined) this.indexed.delete(index);
          }
        this.apply();
      }),
      ...specialKeys.flatMap((key, offset) => [
        observe(10 + offset, (data) => {
          for (const [i, part] of data.split(';').entries()) {
            const target = specialKeys[offset + i];
            const color = oscColor(part);
            if (target !== undefined && color !== undefined) this.special.set(target, color);
          }
        }),
        observe(110 + offset, () => {
          this.special.delete(key);
          this.apply();
        }),
      ]),
    ];
  }

  /**
   * Apply changed DSH colors without replacing application-defined palette entries.
   * @param background - resolved opaque DSH background.
   * @param foreground - resolved DSH text color.
   */
  update(background: string, foreground: string): void {
    if (this.defaults.background === background && this.defaults.foreground === foreground) return;
    this.defaults = {
      background,
      foreground,
      cursor: foreground,
      cursorAccent: background,
      selectionBackground: foreground,
      selectionForeground: background,
      selectionInactiveBackground: foreground,
    };
    this.apply();
  }

  /** Preferred cursor color after the initial DSH update, including OSC 12 overrides. */
  get cursor(): string {
    return this.special.get('cursor') ?? this.defaults.cursor ?? '#ffffff';
  }

  /** Remove parser observers before the emulator is disposed. */
  dispose(): void {
    for (const subscription of this.subscriptions) subscription.dispose();
  }

  private apply(): void {
    const theme: ITheme = { ...this.defaults, ...Object.fromEntries(this.special) };
    for (const [index, color] of this.indexed) {
      const key = ansiKeys[index];
      if (key !== undefined) theme[key] = color;
      else (theme.extendedAnsi ??= [])[index - ansiKeys.length] = color;
    }
    this.terminal.options.theme = theme;
  }
}

function colorIndex(value: string): number | undefined {
  return /^\d+$/u.test(value) && Number(value) < 256 ? Number(value) : undefined;
}

// XParseColor hashes truncate channels; rgb: channels scale. CSS #rgb has different semantics.
function oscColor(value: string): string | undefined {
  const rgb = /^rgb:([\da-f]{1,4})\/([\da-f]{1,4})\/([\da-f]{1,4})$/iu.exec(value);
  let channels: string[];
  if (rgb !== null) {
    channels = rgb.slice(1);
    if (!channels.every((channel) => channel.length === channels[0]?.length)) return undefined;
  } else {
    if (!/^#(?:[\da-f]{3}){1,4}$/iu.test(value)) return undefined;
    const width = (value.length - 1) / 3;
    channels = [value.slice(1, width + 1), value.slice(width + 1, 2 * width + 1), value.slice(2 * width + 1)];
  }
  return `#${channels
    .map((channel) => {
      const n =
        rgb === null
          ? Number.parseInt(channel.padEnd(2, '0').slice(0, 2), 16)
          : Math.round((Number.parseInt(channel, 16) * 255) / (16 ** channel.length - 1));
      return n.toString(16).padStart(2, '0');
    })
    .join('')}`;
}
