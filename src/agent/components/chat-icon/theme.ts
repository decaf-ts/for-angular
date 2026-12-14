/** @module agent/components/chat-icon/theme */

export const AGENT_CHAT_ICON_NAMES = [
  'attachment',
  'arrow-up',
  'bolt',
  'bot',
  'box',
  'check',
  'chevron-down',
  'chevron-up',
  'copy',
  'download',
  'file',
  'gps',
  'home',
  'image',
  'info',
  'invoice',
  'loader',
  'menu',
  'more',
  'pencil',
  'plus',
  'refresh',
  'send',
  'sparkles',
  'stop',
  'trash',
  'unchecked',
  'upload',
  'user',
  'vote-down',
  'vote-up',
  'x',
] as const;
export type AgentChatIconName = (typeof AGENT_CHAT_ICON_NAMES)[number];

/** Names in the root icon sprite that preserve each chat glyph's meaning. */
export const chatIconGlyphs = {
  attachment: 'paperclip',
  'arrow-up': 'arrow-up',
  bolt: 'bolt',
  bot: 'robot',
  box: 'box',
  check: 'check',
  'chevron-down': 'chevron-down',
  'chevron-up': 'chevron-up',
  copy: 'copy',
  download: 'download',
  file: 'file',
  gps: 'map-pin',
  home: 'home',
  image: 'photo',
  info: 'info-circle',
  invoice: 'invoice',
  loader: 'loader',
  menu: 'menu',
  more: 'dots',
  pencil: 'pencil',
  plus: 'plus',
  refresh: 'refresh',
  send: 'send',
  sparkles: 'sparkles',
  stop: 'player-stop',
  trash: 'trash',
  unchecked: 'circle',
  upload: 'upload',
  user: 'user',
  'vote-down': 'thumb-down',
  'vote-up': 'thumb-up',
  x: 'x',
} as const satisfies Record<AgentChatIconName, string>;

export interface IChatIconTheme {
  readonly root: string;
  readonly loader: string;
}

export const chatIconTheme = {
  root: 'dcf-chat-icon inline-flex shrink-0 items-center justify-center',
  loader: 'dcf-chat-icon--loader animate-spin motion-reduce:animate-none',
} as const satisfies IChatIconTheme;
