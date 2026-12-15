import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import {
  GenuiBlockComponent,
  GenuiFenceComponent,
  isGenuiSpec,
  splitGenuiFences,
  type GenuiRenderContext,
  type GenuiSpec,
} from '@decaf-ts/for-angular/gen-ui';
import type {
  AgentChatAttachment,
  AgentChatAttachmentPart,
  AgentChatCodePart,
  AgentChatMessagePart,
  AgentChatReasoningPart,
  AgentChatRole,
  AgentChatTextPart,
  AgentChatToolPart,
} from '../../types';
import { DcfChatCodeBlockComponent } from '../chat-code-block/chat-code-block.component';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { DcfChatReasoningComponent } from '../chat-reasoning/chat-reasoning.component';
import { DcfChatReferenceTextComponent } from '../chat-reference-text/chat-reference-text.component';
import { hasReferenceTokens } from '../chat-reference-text/reference-tokens';
import { DcfChatSkillRowComponent } from '../chat-skill-row/chat-skill-row.component';
import { chatMessageTheme } from './theme';
import type { IChatMessageTheme } from './theme';

/** Single chat message: role avatar/label, text content, nested message parts (text, attachments, tools, reasoning, code), and an optional action list. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-message',
  templateUrl: './chat-message.component.html',
  styleUrl: './chat-message.component.scss',
  imports: [
    DcfChatIconComponent,
    DcfChatReasoningComponent,
    DcfChatCodeBlockComponent,
    DcfChatReferenceTextComponent,
    DcfChatSkillRowComponent,
    GenuiFenceComponent,
    GenuiBlockComponent,
    CommonModule,
    TranslatePipe,
  ],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatMessageComponent implements IDecafComponent {
  protected readonly theme: IChatMessageTheme = chatMessageTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  /** Author role driving the avatar and default styling. */
  readonly role = input<AgentChatRole>('assistant');
  /** Plain text content of the message. */
  readonly content = input<string>('');
  /** ISO timestamp rendered under the message. */
  readonly createdAt = input<string | null>(null);
  /** Attachments attached directly to the message. */
  readonly attachments = input<AgentChatAttachment[]>([]);
  /** Structured parts rendered in order inside the message. */
  readonly parts = input<AgentChatMessagePart[]>([]);
  /** Action ids offered for the message. */
  readonly actions = input<string[]>([]);
  /** Whether the message is still streaming. */
  readonly streaming = input<boolean>(false);
  /** Whether the message is queued and not yet rendered as final. */
  readonly pending = input<boolean>(false);
  /** Avatar display mode. */
  readonly avatar = input<'default' | 'none'>('default');
  /** Explicit avatar icon override. */
  readonly avatarIcon = input<string | null>(null);
  /** Optional role label override. */
  readonly roleLabel = input<string | null>(null);
  /**
   * @description Conversation session id used as the GenUI action/provenance scope
   * @summary Forwarded into every {@link GenuiRenderContext} built by
   * {@link DcfChatMessageComponent.genuiContext}, so inline GenUI blocks and the
   * session panel resolve the same interaction state and action provenance.
   */
  readonly sessionId = input<string>('');
  readonly className = input('');
  readonly uid = input(`dcf-chat-message-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);

  /** Whether structured parts are present. */
  readonly hasParts = computed(() => this.parts().length > 0);
  readonly elementClass = computed(() => `${chatMessageTheme.root} ${this.className()}`);
  /** Whether the standalone attachment list is shown (no attachment part present). */
  readonly showsAttachmentList = computed(
    () => this.attachments().length > 0 && !this.parts().some((part) => part.kind === 'attachment')
  );
  /** Resolved avatar icon name for the role. */
  readonly avatarName = computed(() => {
    const override = this.avatarIcon();
    if (override) return override;
    switch (this.role()) {
      case 'user':
        return 'user';
      case 'assistant':
        return 'bot';
      case 'system':
        return 'info';
      default:
        return 'x';
    }
  });

  /** Narrows a message part to its text shape for the template. */
  asText(part: AgentChatMessagePart): AgentChatTextPart {
    return part as AgentChatTextPart;
  }

  /**
   * @description Whether a text part contains at least one `dsh-ui` fence
   * @summary Cheaply skips plain text (no triple backticks) before splitting
   * fences, then reports whether any segment parsed as GenUI. The template uses
   * this to choose the fence renderer over the plain text renderer.
   * @param {string} text The message part text.
   * @returns {boolean} `true` when at least one GenUI fence is present.
   */
  hasGenui(text: string): boolean {
    return text.includes('```') && splitGenuiFences(text).some((segment) => segment.kind === 'genui');
  }

  /** Narrows a message part to its attachment shape for the template. */
  asAttachment(part: AgentChatMessagePart): AgentChatAttachmentPart {
    return part as AgentChatAttachmentPart;
  }

  /** Narrows a message part to its tool shape for the template. */
  asTool(part: AgentChatMessagePart): AgentChatToolPart {
    return part as AgentChatToolPart;
  }

  /** Narrows a message part to its reasoning shape for the template. */
  asReasoning(part: AgentChatMessagePart): AgentChatReasoningPart {
    return part as AgentChatReasoningPart;
  }

  /** Narrows a message part to its code shape for the template. */
  asCode(part: AgentChatMessagePart): AgentChatCodePart {
    return part as AgentChatCodePart;
  }

  /**
   * @description Whether a text part contains file/folder/skill references
   * @summary Only user-authored text renders inline reference chips; assistant
   * text is left as prose so a model that quotes `@path` is not mistaken for a
   * real workspace reference.
   * @param {string} text The message part text.
   * @returns {boolean} `true` when the user text carries at least one reference.
   */
  hasReferences(text: string): boolean {
    return this.role() === 'user' && hasReferenceTokens(text);
  }

  /**
   * @description Whether a tool part is a skill invocation
   * @summary A `skill` call gets the dedicated, keyboard-operable skill row
   * instead of the generic tool card.
   * @param {AgentChatToolPart} tool The tool part.
   * @returns {boolean} `true` for a skill invocation.
   */
  isSkill(tool: AgentChatToolPart): boolean {
    return tool.name === 'skill';
  }

  /**
   * @description Build the GenUI render context for one inline part
   * @summary Uses the message part id as the block id and derives a stable
   * inline spec id, keeping each fence's interaction state independent.
   * @param {AgentChatMessagePart} part The part being rendered.
   * @returns {GenuiRenderContext} The context for the inline fence.
   */
  genuiContext(part: AgentChatMessagePart): GenuiRenderContext {
    return {
      sessionId: this.sessionId(),
      blockId: part.id,
      specId: `${part.id}:inline`,
    };
  }

  /**
   * @description Read the repaired spec carried by a `render_ui` tool result
   * @summary Accepts either a spec directly in `meta` or a spec under
   * `meta.presentationMeta`. Returns `null` when the tool carried no valid spec,
   * in which case the tool row renders without a presentation.
   * @param {AgentChatToolPart} tool The tool part.
   * @returns {GenuiSpec | null} The presentation spec, or `null`.
   */
  presentationSpec(tool: AgentChatToolPart): GenuiSpec | null {
    const meta = tool.meta;
    if (meta === null || typeof meta !== 'object') return null;
    if (isGenuiSpec(meta)) return meta;
    if (!('presentationMeta' in meta)) return null;
    const spec = (meta as { presentationMeta?: unknown }).presentationMeta;
    return isGenuiSpec(spec) ? spec : null;
  }

  /** Tracks message parts by id. */
  trackPart(_: number, part: AgentChatMessagePart): string {
    return part.id;
  }

  /** Serializes a tool payload for display, falling back to `String` on cyclic values. */
  stringify(value: unknown): string {
    try {
      return JSON.stringify(value, null, 2) ?? String(value);
    } catch {
      return String(value);
    }
  }

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }
}
