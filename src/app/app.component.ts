import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DcfShellComponent } from '../lib/components/structure/shell/shell.component';
import { ShellMenu, ShellModel } from '../lib/components/structure/shell/ShellModel';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DcfShellComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  /**
   * @description Shell configuration of the demo app: the page is full-bleed on desktop, and the menu is
   * only open or closed, with no hover expansion.
   */
  readonly shell = new ShellModel({ menu: new ShellMenu({ hoverable: false }) });
}
