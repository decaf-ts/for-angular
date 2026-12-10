import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DcfShellComponent } from '../../src/lib/components/structure/shell/shell.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DcfShellComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
