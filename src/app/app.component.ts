import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { DcfShellComponent } from 'src/lib/components/structure/shell/shell.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [IonApp, DcfShellComponent, IonRouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
