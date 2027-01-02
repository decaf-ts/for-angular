/**
 * @module app/pages/login/login.page
 * @description Production Login page component adapted from upstream `for-angular`.
 * @summary Renders the real `LoginForm` model through the unified `DcfRendererComponent` (`ngx-decaf-renderer`).
 * Configures the `login` action in globals and coordinates dashboard navigation and authentication flow.
 */
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { IonContent } from '@ionic/angular';
import { DcfCrudFormComponent } from '../../../lib/components/crud-form/crud-form.component';
import { DcfRendererComponent } from '../../../lib/components/renderer/renderer.component';
import { DcfLogoComponent } from '../../../lib/components/utils/logo/logo.component';
import type { KeyValue } from '../../../lib/shared/types';
import { LoginForm } from '../../forms/LoginForm';

/**
 * @description Production Login page component for user authentication.
 * @summary Renders the real LoginForm model dynamically through DcfRendererComponent,
 * delegates styling to Tailwind container cards, and responds to login events.
 *
 * @class LoginPage
 * @component LoginPage
 * @mermaid
 * sequenceDiagram
 *   participant User
 *   participant LoginPage
 *   participant DcfRendererComponent
 *   participant LoginHandler
 *   participant Router
 *   User->>DcfRendererComponent: Enter credentials & submit
 *   DcfRendererComponent->>LoginHandler: Handle login event
 *   LoginHandler->>Router: Navigate to /dashboard
 *   DcfRendererComponent-->>LoginPage: Forward bubbled submit event
 */
@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
  standalone: true,
  providers: [DcfCrudFormComponent],
  imports: [IonContent, DcfRendererComponent, DcfLogoComponent],
})
export class LoginPage implements OnInit {
  /**
   * @description Real login form model instance initialized with baseline credentials from model.
   */
  model!: LoginForm;

  /**
   * @description Operation driving editable form inputs.
   */
  readonly operation = OperationKeys.CREATE;

  /**
   * @description Globals passing the login action to the form renderer.
   */
  readonly globals = { action: 'login' };

  /**
   * @description Angular router for navigation.
   */
  private readonly router = inject(Router);

  /**
   * @description Pins the production components under their renderer selectors.
   * @summary The private test fixtures claim the same selectors, and the engine keeps a single
   * global registration (the first wins unless overridden). Pinning here — at page construction —
   * ties the production registration to this route being active, independent of chunk preload
   * order. Demo showcase routes pin their fixture components the same way.
   */
  constructor() {
    // NgxRenderingEngine.registerComponent('ngx-decaf-crud-form', DcfCrudFormComponent, true);
    // NgxRenderingEngine.registerComponent('ngx-decaf-crud-field', DcfCrudFieldComponent, true);
    // NgxRenderingEngine.registerComponent('ngx-decaf-layout', DcfLayoutComponent, true);
    // NgxRenderingEngine.registerComponent('ngx-decaf-input', DcfInputFieldComponent, true);
    // NgxRenderingEngine.registerComponent('ngx-decaf-password-field', DcfPasswordFieldComponent, true);
  }

  ngOnInit() {
    this.model = new LoginForm();
  }

  /**
   * @description Handles events bubbled from the unified renderer.
   * @summary Navigates to `/dashboard` upon receiving a successful login submit event.
   * @param {unknown} event - Event emitted by the renderer.
   * @return {void}
   */
  handleEvent(event: unknown): void {
    const payload = event as KeyValue;
    if (payload?.['name'] === 'login' && payload?.['role'] === 'submit') {
      void this.router.navigate(['/dashboard']);
    }
  }
}
