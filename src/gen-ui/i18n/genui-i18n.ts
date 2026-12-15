import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

/**
 * @description Locales shipped by the GenUI renderer UI strings
 * @typedef {string} GenuiLocale
 * @memberOf module:gen-ui
 */
export type GenuiLocale = 'en' | 'pt';

/**
 * @internal
 * English dictionary; also the per-key fallback for every other locale.
 */
const EN = {
  'block.title': 'Generated interface',
  'block.gateReason': 'Not available yet',
  'block.fallback': 'Unsupported component: {type}',
  'block.empty': 'Nothing to display',
  'block.actionProvenance': 'Action sent',
  'block.actionName': 'Action',
  'block.payload': 'Payload',
  'block.noPayload': 'No payload',
  'block.panelFallback': 'This block is rendered in the session panel.',
  'visual.label': 'Generated visual',
  'visual.invalid': 'This visual could not be rendered: the HTML is empty or exceeds the {max}-character limit.',
  'visual.error': 'The visual reported an error: {message}',
  'copy.button': 'Copy',
  'copy.copied': 'Copied',
  'copy.expand': 'Show more',
  'copy.collapse': 'Show less',
  'table.total': 'Total',
  'table.empty': 'No rows',
  'table.exportMarkdown': 'Copy Markdown',
  'table.exportCsv': 'Copy CSV',
  'image.failed': 'Image unavailable',
  'media.failed': 'Media unavailable',
  'chart.empty': 'No chart data',
  'chart.failed': 'Chart could not be rendered',
  'mermaid.failed': 'Diagram could not be rendered',
  'mermaid.unsupported': 'Unsupported diagram kind: {kind}',
  'plot.failed': 'Plot could not be rendered',
  'map.title': 'Locations',
  'map.canvas': 'Interactive map',
  'map.offline': 'Offline coordinate map. No external requests.',
  'map.empty': 'No valid locations.',
  'map.select': 'Select a location',
  'map.clear': 'Clear selection',
  'map.loading': 'Loading map…',
  'scene3d.failed': '3D scene could not be rendered',
  'scene3d.loading': 'Loading 3D scene…',
  'diagram.empty': 'Empty diagram',
  'quiz.correct': 'Correct',
  'quiz.incorrect': 'Incorrect',
  'quiz.reset': 'Try again',
  'choices.selected': 'selected',
  'steps.current': 'Current step',
  'fileTree.expand': 'Expand folder',
  'fileTree.collapse': 'Collapse folder',
  'audio.label': 'Audio',
  'video.label': 'Video',
  'link.open': 'Open link',
  'entityCard.source': 'Source',
  'panel.title': 'GenUI panel',
  'panel.empty': 'The panel is empty.',
  'panel.close': 'Close panel',
  'panel.badge': 'Panel',
  'provenance.title': 'GenUI action provenance',
  'provenance.pending': 'Sending…',
  'provenance.sent': 'Sent to the model',
  'provenance.failed': 'Action could not be sent',
  'form.required': 'Required',
  'form.submit': 'Submit',
  'form.answered': '{answered} of {total} answered',
  'block.schedule': 'Schedule',
  'block.schedule.time': 'Time',
  'block.schedule.empty': 'No events scheduled.',
  'block.gantt': 'Gantt chart',
  'block.gantt.tasks': 'Task',
  'block.gantt.empty': 'No tasks scheduled.',
  'block.gantt.duration': '{minutes} min',
  'block.gantt.days': '{days} d',
  'block.gantt.taskCount': '{count} tasks',
  'block.gantt.totalDuration': 'Total {duration}',
  'block.gantt.progress': '{percent}% done',
  'block.gantt.milestone': 'Milestone',
  'block.gantt.now': 'Now',
  'block.gantt.toggleGroup': 'Toggle {group}',
  'block.gantt.clickAction': 'Click to select',
  'social.xPost': 'X post preview',
  'social.xThread': 'X thread preview, {count} posts',
  'social.verified': 'Verified account',
  'social.quote': 'Quoted post',
  'social.images': 'Attached images',
  'social.postPosition': 'Post {current} of {total}',
  'social.charCount': '{count} / {limit} characters',
  'social.charOver': '{over} characters over the {limit} limit',
  'social.charOverOne': '1 character over the {limit} limit',
  'social.charInvalid':
    '{count} / {limit} characters: X would reject this post (it contains characters X does not allow)',
  'social.charEmpty': 'Empty post: 0 / {limit} characters',
  'social.threadTotal': '{count} posts · X would reject {rejected}',
  'social.linkedinPost': 'LinkedIn post preview',
  'social.seeMore': '…see more',
  'social.seeLess': 'show less',
  'social.desktop': 'Desktop',
  'social.mobile': 'Mobile',
  'social.device': 'Feed layout',
  'social.foldCut':
    '≈ First {visible} of {total} characters visible before “see more” on {device} (estimate; LinkedIn doesn’t publish the cut-off. Modeled on about {budget} characters or 3 lines: {reason}).',
  'social.foldByLines': 'cut by the 3-line limit',
  'social.foldByChars': 'cut by the character budget',
  'social.foldFits':
    '≈ Whole post visible on {device} ({total} characters, no “see more”; estimate, LinkedIn doesn’t publish the cut-off).',
  'social.linkedinOver': '{total} / {limit} characters: over LinkedIn’s limit',
  'social.like': 'Like',
  'social.comment': 'Comment',
  'social.repost': 'Repost',
  'social.send': 'Send',
} as const;

/**
 * @description Key domain of the GenUI dictionaries
 * @typedef {string} GenuiTextKey
 * @memberOf module:gen-ui
 */
export type GenuiTextKey = keyof typeof EN;

/**
 * @internal
 * Portuguese dictionary; complete for every key in {@link EN}.
 */
const PT: Record<GenuiTextKey, string> = {
  'block.title': 'Interface gerada',
  'block.gateReason': 'Ainda não disponível',
  'block.fallback': 'Componente não suportado: {type}',
  'block.empty': 'Nada a mostrar',
  'block.actionProvenance': 'Ação enviada',
  'block.actionName': 'Ação',
  'block.payload': 'Conteúdo',
  'block.noPayload': 'Sem conteúdo',
  'block.panelFallback': 'Este bloco é apresentado no painel da sessão.',
  'visual.label': 'Visual gerado',
  'visual.invalid':
    'Não foi possível apresentar este visual: o HTML está vazio ou excede o limite de {max} caracteres.',
  'visual.error': 'O visual reportou um erro: {message}',
  'copy.button': 'Copiar',
  'copy.copied': 'Copiado',
  'copy.expand': 'Mostrar mais',
  'copy.collapse': 'Mostrar menos',
  'table.total': 'Total',
  'table.empty': 'Sem linhas',
  'table.exportMarkdown': 'Copiar Markdown',
  'table.exportCsv': 'Copiar CSV',
  'image.failed': 'Imagem indisponível',
  'media.failed': 'Multimédia indisponível',
  'chart.empty': 'Sem dados para o gráfico',
  'chart.failed': 'Não foi possível desenhar o gráfico',
  'mermaid.failed': 'Não foi possível desenhar o diagrama',
  'mermaid.unsupported': 'Tipo de diagrama não suportado: {kind}',
  'plot.failed': 'Não foi possível desenhar o gráfico',
  'map.title': 'Localizações',
  'map.canvas': 'Mapa interativo',
  'map.offline': 'Mapa de coordenadas offline. Sem pedidos externos.',
  'map.empty': 'Sem localizações válidas.',
  'map.select': 'Selecionar uma localização',
  'map.clear': 'Limpar seleção',
  'map.loading': 'A carregar mapa…',
  'scene3d.failed': 'Não foi possível desenhar a cena 3D',
  'scene3d.loading': 'A carregar cena 3D…',
  'diagram.empty': 'Diagrama vazio',
  'quiz.correct': 'Correto',
  'quiz.incorrect': 'Incorreto',
  'quiz.reset': 'Tentar novamente',
  'choices.selected': 'selecionado',
  'steps.current': 'Passo atual',
  'fileTree.expand': 'Expandir pasta',
  'fileTree.collapse': 'Colapsar pasta',
  'audio.label': 'Áudio',
  'video.label': 'Vídeo',
  'link.open': 'Abrir ligação',
  'entityCard.source': 'Fonte',
  'panel.title': 'Painel GenUI',
  'panel.empty': 'O painel está vazio.',
  'panel.close': 'Fechar painel',
  'panel.badge': 'Painel',
  'provenance.title': 'Proveniência da ação GenUI',
  'provenance.pending': 'A enviar…',
  'provenance.sent': 'Enviado ao modelo',
  'provenance.failed': 'Não foi possível enviar a ação',
  'form.required': 'Obrigatório',
  'form.submit': 'Submeter',
  'form.answered': '{answered} de {total} respondidos',
  'block.schedule': 'Agenda',
  'block.schedule.time': 'Hora',
  'block.schedule.empty': 'Sem eventos agendados.',
  'block.gantt': 'Gráfico de Gantt',
  'block.gantt.tasks': 'Tarefa',
  'block.gantt.empty': 'Sem tarefas agendadas.',
  'block.gantt.duration': '{minutes} min',
  'block.gantt.days': '{days} d',
  'block.gantt.taskCount': '{count} tarefas',
  'block.gantt.totalDuration': 'Total {duration}',
  'block.gantt.progress': '{percent}% concluído',
  'block.gantt.milestone': 'Marco',
  'block.gantt.now': 'Agora',
  'block.gantt.toggleGroup': 'Alternar {group}',
  'block.gantt.clickAction': 'Clique para selecionar',
  'social.xPost': 'Pré-visualização de publicação X',
  'social.xThread': 'Pré-visualização de thread X, {count} publicações',
  'social.verified': 'Conta verificada',
  'social.quote': 'Publicação citada',
  'social.images': 'Imagens anexadas',
  'social.postPosition': 'Publicação {current} de {total}',
  'social.charCount': '{count} / {limit} caracteres',
  'social.charOver': '{over} caracteres acima do limite de {limit}',
  'social.charOverOne': '1 caractere acima do limite de {limit}',
  'social.charInvalid': '{count} / {limit} caracteres: X rejeitaria esta publicação (contém caracteres não permitidos)',
  'social.charEmpty': 'Publicação vazia: 0 / {limit} caracteres',
  'social.threadTotal': '{count} publicações · X rejeitaria {rejected}',
  'social.linkedinPost': 'Pré-visualização de publicação LinkedIn',
  'social.seeMore': '…ver mais',
  'social.seeLess': 'mostrar menos',
  'social.desktop': 'Desktop',
  'social.mobile': 'Móvel',
  'social.device': 'Layout do feed',
  'social.foldCut':
    '≈ Primeiros {visible} de {total} caracteres visíveis antes de “ver mais” em {device} (estimativa; o LinkedIn não publica o corte. Modelado em cerca de {budget} caracteres ou 3 linhas: {reason}).',
  'social.foldByLines': 'cortado pelo limite de 3 linhas',
  'social.foldByChars': 'cortado pelo orçamento de caracteres',
  'social.foldFits':
    '≈ Publicação completa visível em {device} ({total} caracteres, sem “ver mais”; estimativa, o LinkedIn não publica o corte).',
  'social.linkedinOver': '{total} / {limit} caracteres: acima do limite do LinkedIn',
  'social.like': 'Gosto',
  'social.comment': 'Comentar',
  'social.repost': 'Repartilhar',
  'social.send': 'Enviar',
};

/**
 * @internal
 * Shipped dictionaries keyed by locale.
 */
const DICTS: Record<GenuiLocale, Record<GenuiTextKey, string>> = { en: EN, pt: PT };

/**
 * @description Resolves localized chrome text for the GenUI renderer
 * @summary Follows the host `TranslateService` current language by default
 * (`pt*` maps to Portuguese, everything else to English) and allows an explicit
 * override through {@link GenuiI18nService.setLocale}. Missing keys fall back to
 * English and then to the key itself, so a partial dictionary can never blank
 * the UI. `{name}` placeholders are interpolated by {@link GenuiI18nService.t}.
 * @class GenuiI18nService
 * @example
 * ```typescript
 * const i18n = inject(GenuiI18nService);
 * i18n.setLocale("pt");
 * console.log(i18n.t("table.empty")); // "Sem linhas"
 * ```
 */
@Injectable({ providedIn: 'root' })
export class GenuiI18nService {
  private readonly translate = inject(TranslateService, { optional: true });
  private readonly localeOverride = signal<GenuiLocale | null>(null);

  /**
   * @description Effective locale for GenUI chrome text
   * @summary An explicit override wins; otherwise the host translate service's
   * current language decides, defaulting to English.
   * @returns {GenuiLocale} The active locale.
   */
  readonly locale = computed<GenuiLocale>(() => {
    const override = this.localeOverride();
    if (override !== null) return override;
    const current = this.translate?.currentLang ?? this.translate?.getCurrentLang?.();
    if (typeof current === 'string' && current.toLowerCase().startsWith('pt')) return 'pt';
    return 'en';
  });

  /**
   * @description Override the locale, or return to host-language detection
   * @param {GenuiLocale|null} locale The locale to force, or `null` to clear.
   * @returns {void}
   */
  setLocale(locale: GenuiLocale | null): void {
    this.localeOverride.set(locale);
  }

  /**
   * @description Resolve a localized string and interpolate placeholders
   * @summary Falls back to English and then to the key when a translation is
   * missing. Unknown placeholder names are left intact as `{name}` so the
   * template remains visible instead of silently disappearing.
   * @param {GenuiTextKey} key The dictionary key.
   * @param {Record<string, string|number>} [params] Placeholder values.
   * @returns {string} The resolved text.
   */
  t(key: GenuiTextKey, params?: Record<string, string | number>): string {
    const template = DICTS[this.locale()][key] ?? EN[key] ?? key;
    if (params === undefined) return template;
    return template.replace(/\{(\w+)\}/g, (_, name: string) =>
      params[name] === undefined ? `{${name}}` : String(params[name])
    );
  }
}
