/**
 * @module app/pages/math/math.page
 * @description Math demo page for entering and evaluating LaTeX formulas.
 */
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { ComputeEngine } from '@cortex-js/compute-engine';
import { DcfMathInputComponent as MathInputComponent } from '../../../math/public-api';
import {
  DcfCardComponent,
  DcfCardSubtitleComponent,
  DcfCardTitleComponent,
} from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DcfButtonComponent } from '../../../lib/components/button/button.component';
import { DcfEmptyStateComponent } from '../../../lib/components/empty-state/empty-state.component';

interface MathEvaluation {
  state: 'empty' | 'ok' | 'error';
  result?: string;
}

interface MathExample {
  id: string;
  labelKey: string;
  latex: string;
}

const DEFAULT_LATEX = '\\frac{1}{2} x^{2} + 3';

const EXAMPLES: MathExample[] = [
  { id: 'quadratic', labelKey: 'mathPage.example_quadratic', latex: 'x^{2} - 4x + 4' },
  { id: 'fraction', labelKey: 'mathPage.example_fraction', latex: '\\frac{3}{4} + \\frac{1}{8}' },
  { id: 'integral', labelKey: 'mathPage.example_integral', latex: '\\int_0^1 x^{2} \\, dx' },
];

/** Math demo page. */
@Component({
  selector: 'app-math',
  templateUrl: './math.page.html',
  styleUrl: './math.page.scss',
  imports: [
    IonContent,
    TranslatePipe,
    MathInputComponent,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfCardSubtitleComponent,
    DcfButtonComponent,
    DcfEmptyStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MathPage {
  protected readonly examples = EXAMPLES;
  protected readonly value = signal(DEFAULT_LATEX);
  private readonly engine = new ComputeEngine();

  protected readonly evaluation = computed<MathEvaluation>(() => {
    const latex = this.value().trim();
    if (!latex) {
      return { state: 'empty' };
    }
    try {
      const parsed = this.engine.parse(latex);
      if (!parsed.isValid) {
        return { state: 'error' };
      }
      const evaluated = parsed.evaluate();
      if (!evaluated.isValid) {
        return { state: 'error' };
      }
      const numeric = evaluated.N().valueOf();
      const result =
        typeof numeric === 'number'
          ? String(numeric)
          : typeof numeric === 'boolean'
            ? String(numeric)
            : evaluated.toString();
      return { state: 'ok', result };
    } catch {
      return { state: 'error' };
    }
  });

  protected handleApplyExample(example: MathExample): void {
    this.value.set(example.latex);
  }

  protected handleClear(): void {
    this.value.set('');
  }
}
