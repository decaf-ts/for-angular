/**
 * @module lib/components/modal/testing/theme
 * @description Test constants for the modal component specs.
 * @summary Holds the deterministic English catalog fragment and the shared TestBed providers
 * consumed by the modal specs at `lib/components/modal`.
 */
import { EnvironmentProviders, Provider, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import type { KeyValue } from '../../../shared/types';
import { createTranslateServiceMock } from './modal-testing';

/**
 * @description Verbatim `component.modal` translation fragment used by modal specs.
 * @summary Mirrors the shipped English catalog so interpolation assertions compare against real
 * values; `component.modal.test.title` is a spec-only key used to observe the title translation.
 */
export const TestModalCatalog: KeyValue = {
  component: {
    modal: {
      test: {
        title: 'Translated Modal Title',
      },
      confirm: {
        code: {
          message: 'Type confirm code <strong>{0}</strong> to allow submit.',
          label: 'Type confirm code',
        },
        operations: {
          delete: {
            title: 'Confirm Deletion of {0}',
            message:
              'Are you sure you want to delete the item {0} from {1}? <p class="font-bold text-error-500">This action cannot be undone.</p>',
          },
        },
        buttons: {
          confirm: 'Confirm',
          cancel: 'Cancel',
          close: 'Close',
          expand: 'Toggle Fullscreen',
        },
      },
      buttons: {
        confirm: 'Confirm',
        cancel: 'Cancel',
        close: 'Close',
        expand: 'Toggle Fullscreen',
        collapse: 'Collapse',
      },
    },
  },
};

/**
 * @description Shared providers for every modal spec TestBed.
 * @summary Zoneless change detection (as the demo app), a blank router for the base directive's
 * Router injection, and the deterministic translation mock.
 */
export const ModalTestProviders: (Provider | EnvironmentProviders)[] = [
  provideZonelessChangeDetection(),
  provideRouter([]),
  { provide: TranslateService, useValue: createTranslateServiceMock() },
];
