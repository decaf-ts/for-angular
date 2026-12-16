import {
  GanttI18nLocale,
  GanttViewType,
  deDeLocale,
  enUsLocale,
  jaJpLocale,
  ruRuLocale,
  zhHansLocale,
  zhHantLocale,
} from '@worktile/gantt';
import { GANTT_PT_LOCALE, resolveGanttLocale } from './gantt-locale';

describe('gantt-locale', () => {
  it('resolves en, de, ja, ru, zh and zh-Hant to the vendor tables and anything else to en-US', () => {
    expect(resolveGanttLocale('en').id).toBe(enUsLocale.id);
    expect(resolveGanttLocale('de-AT').id).toBe(deDeLocale.id);
    expect(resolveGanttLocale('ja-JP').id).toBe(jaJpLocale.id);
    expect(resolveGanttLocale('ru').id).toBe(ruRuLocale.id);
    expect(resolveGanttLocale('zh-CN').id).toBe(zhHansLocale.id);
    expect(resolveGanttLocale('zh-TW').id).toBe(zhHantLocale.id);
    expect(resolveGanttLocale('zh-Hant').id).toBe(zhHantLocale.id);
    expect(resolveGanttLocale('xx').id).toBe(GanttI18nLocale.enUs);
  });

  it('provides a pt table with every key the vendor en-US table has', () => {
    expect(GANTT_PT_LOCALE.id).toBe('pt');
    expect(Object.keys(GANTT_PT_LOCALE.views).sort()).toEqual(Object.keys(enUsLocale.views).sort());
    expect(GANTT_PT_LOCALE.views[GanttViewType.day].label).toBe('Diário');
    expect(GANTT_PT_LOCALE.views[GanttViewType.hour].tickFormats.unit).toBe('HH:mm');
  });
});
