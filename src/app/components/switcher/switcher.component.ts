/**
 * @module app/components/switcher/switcher.component
 * @description App-level tab and child switcher.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, input, model, output, inject, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfCrudFormComponent } from '../../../lib/components/crud-form/crud-form.component';
import { DcfFieldsetComponent } from '../../../lib/components/fieldset/fieldset.component';
import { DcfIconComponent } from '../../../lib/components/icon/icon.component';
import { DcfListComponent } from '../../../lib/components/list/list.component';
import { DcfRendererComponent } from '../../../lib/components/renderer/renderer.component';
import { DcfTabComponent } from '../../../lib/components/tab/tab.component';
import { Dynamic } from '../../../lib/engine/decorators';
import type { RenderDefinition } from '../../../lib/engine/types';
import type { IDcfRenderSession } from '../../../lib/engine/interfaces';
import type { FormParent, KeyValue } from '../../../lib/shared/types';
import type { AppSwitcherType, IAppSwitcherItem } from './theme';
import { appSwitcherTheme } from './theme';

/**
 * @description Renders child definitions as selectable tabs, routed tabs, or stacked columns.
 * @summary Extends the library tab behavior and reuses the owning renderer session for nested children.
 * @class AppSwitcherComponent
 */
@Dynamic()
@Component({
  selector: 'app-switcher',
  standalone: true,
  imports: [CommonModule, TranslatePipe, DcfIconComponent, DcfRendererComponent],
  providers: [DcfRendererComponent, DcfCrudFormComponent, DcfFieldsetComponent, DcfListComponent],
  templateUrl: './switcher.component.html',
  styleUrl: './switcher.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppSwitcherComponent extends DcfTabComponent {
  /** @description Tab items, or items derived from each child definition's props. */
  override readonly items = model<IAppSwitcherItem[]>([]);

  /** @description Dynamic children owned by the parent rendering session. */
  readonly children = input<RenderDefinition[]>([]);

  /** @description Shared render session supplied by the parent renderer. */
  readonly session = input<IDcfRenderSession | undefined>();

  /** @description Parent form context forwarded to each nested renderer. */
  readonly parentForm = input<FormParent | undefined>();

  /** @description Operation forwarded to every child renderer. */
  readonly operation = input<string>('create');

  /** @description Presentation strategy for children. */
  readonly type = input<AppSwitcherType>('switcher');

  /** @description Bubbled event emitted by rendered child components. */
  readonly listenEvent = output<unknown>();

  /** @description Styling class hooks for the switcher template. */
  protected readonly appSwitcherTheme = appSwitcherTheme;

  private readonly router = inject(Router);

  constructor() {
    super();
    effect(() => {
      const children = this.children();
      const current = this.items();
      if (current.length >= children.length) return;
      const derived = children.map((child, index) => {
        const props = (child.props ?? {}) as KeyValue;
        const supplied = current[index] as IAppSwitcherItem | undefined;
        const source = supplied ?? (props as IAppSwitcherItem);
        return {
          title: source.title ?? '',
          icon: source.icon,
          description: source.description,
          value: source.value,
          url: source.url,
          disabled: source.disabled,
          showTitle: source.showTitle ?? true,
          index,
        } satisfies IAppSwitcherItem;
      });
      untracked(() => this.items.set(derived));
    });
    effect(() => {
      if (this.type() !== 'tabs') return;
      const index = this.items().findIndex((item) => item.url && this.router.url.includes(item.url));
      if (index >= 0 && index !== this.activeIndex()) untracked(() => this.activeIndex.set(index));
    });
  }

  /** @description Root classes combining switcher hooks with caller classes. */
  override get elementClass(): string {
    const orientation = this.position() === 'left' ? 'flex flex-row gap-4' : 'flex flex-col';
    return `${orientation} ${appSwitcherTheme.root} ${this.className()}`.trim();
  }

  /** @description Activates a tab and applies switcher events or route navigation. */
  override handleClick(index: number): void {
    const item = this.items()[index];
    const selectedIndex = this.selectedIndex();
    if (!item || item.disabled || index === selectedIndex) return;
    super.handleClick(index);

    if (this.type() === 'tabs') {
      if (item.url) void this.navigateToUrl(item.url, selectedIndex);
      return;
    }
    if (this.type() !== 'switcher' || item.url || item.value === this.selectedValue) return;
    this.selectedValue = item.value;
    this.listenEvent.emit({ name: ComponentEventNames.Change, data: item.value, component: 'AppSwitcherComponent' });
  }

  /** @description Navigates to a tab URL and reconciles the active index with the resulting route. */
  private async navigateToUrl(url: string, previousIndex: number): Promise<void> {
    const navigated = await this.router.navigateByUrl(url);
    if (!navigated) {
      this.activeIndex.set(previousIndex);
      return;
    }
    const matchingIndex = this.items().findIndex((item) => item.url && this.router.url.includes(item.url));
    if (matchingIndex >= 0) this.activeIndex.set(matchingIndex);
  }

  /** @description Forwards events emitted by a rendered child. */
  handleChildEvent(event: unknown): void {
    this.listenEvent.emit(event);
  }

  /** @description Derives a stable DOM id for a rendered child. */
  childId(child: RenderDefinition, index: number): string {
    const name = child.props?.['name'];
    return `${typeof name === 'string' ? name.toLowerCase() : `${this.uid()}-${index}`}-switcher`;
  }

  private selectedValue: unknown;
}
