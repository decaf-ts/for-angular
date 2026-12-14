import { Component, computed, input } from "@angular/core";
import { ChatIconComponent } from "../chat-icon/chat-icon.component";
import {
  parseReferenceTokens,
  type ReferenceChipToken,
  type ReferenceToken,
} from "./reference-tokens";

/**
 * @description Render user-authored text with inline file, folder and skill references
 * @summary Splits a user message into plain text runs and reference chips so a
 * `@relative/path`, a `@folder/`, or a `/skill` mention is visually distinct from
 * surrounding prose. Chips are non-interactive labels here (navigation belongs
 * to the sidebar/file surface); the original spelling is exposed as the title so
 * the exact referenced path survives truncation. A screen reader reads the chip
 * label inline with the text, so no extra focus target is introduced.
 * @class ChatReferenceTextComponent
 * @example
 * ```html
 * <ngx-decaf-chat-reference-text text="compare @src/index.ts with /summarize" />
 * ```
 */
@Component({
  selector: "ngx-decaf-chat-reference-text",
  templateUrl: "./chat-reference-text.component.html",
  styleUrls: ["./chat-reference-text.component.scss"],
  imports: [ChatIconComponent],
  standalone: true,
})
export class ChatReferenceTextComponent {
  /** User-authored text to split into text runs and reference chips. */
  readonly text = input<string>("");

  /** Parsed text/reference segments. */
  readonly tokens = computed<ReferenceToken[]>(() =>
    parseReferenceTokens(this.text()),
  );

  /** Narrows a token to its chip shape for the template. */
  asReference(token: ReferenceToken): ReferenceChipToken {
    return token as ReferenceChipToken;
  }
}
