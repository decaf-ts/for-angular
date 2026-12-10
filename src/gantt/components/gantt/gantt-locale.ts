/**
 * @module gantt/components/gantt/gantt-locale
 * @description Resolves the vendor timeline locale from the active application language.
 */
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
import type { GanttI18nLocaleConfig } from '@worktile/gantt';
import { ptBR } from 'date-fns/locale';

/** Portuguese translations for the timeline's vendor calendar labels. */
const ptLocale: GanttI18nLocaleConfig = {
  id: 'pt',
  dateLocale: ptBR,
  views: {
    [GanttViewType.hour]: { label: 'Por hora', tickFormats: { period: 'd MMM', unit: 'HH:mm' } },
    [GanttViewType.day]: { label: 'Diário', tickFormats: { period: 'MMM yyyy', unit: 'd' } },
    [GanttViewType.week]: { label: 'Semanal', tickFormats: { period: 'yyyy', unit: "wo 'semana'" } },
    [GanttViewType.month]: { label: 'Mensal', tickFormats: { period: "yyyy 'T'Q", unit: 'MMM' } },
    [GanttViewType.quarter]: { label: 'Trimestral', tickFormats: { period: 'yyyy', unit: "yyyy 'T'Q" } },
    [GanttViewType.year]: { label: 'Anual', tickFormats: { unit: 'yyyy' } },
  },
};

/** Resolves supported app-language tags to the vendor's locale table. */
export function resolveGanttLocale(language: string): GanttI18nLocaleConfig {
  const tag = language.trim().replace('_', '-').toLowerCase();
  if (tag === 'pt' || tag.startsWith('pt-')) return ptLocale;
  if (tag === 'de' || tag.startsWith('de-')) return deDeLocale;
  if (tag === 'ja' || tag.startsWith('ja-')) return jaJpLocale;
  if (tag === 'ru' || tag.startsWith('ru-')) return ruRuLocale;
  if (tag === 'zh-tw' || tag === 'zh-hant' || tag.startsWith('zh-hant-')) return zhHantLocale;
  if (tag === 'zh' || tag === 'zh-cn' || tag === 'zh-hans' || tag.startsWith('zh-hans-')) return zhHansLocale;
  return enUsLocale;
}

/** Portuguese table used to verify the vendor's required view keys. */
export const GANTT_PT_LOCALE = ptLocale;
