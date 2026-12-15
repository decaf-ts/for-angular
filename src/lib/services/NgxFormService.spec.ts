import { FormControl, FormGroup } from '@angular/forms';
import { HTML5InputTypes } from '@decaf-ts/ui-decorators';
import { NgxFormService } from './NgxFormService';
import { NgxRenderingEngine } from '../engine/NgxRenderingEngine';

describe('NgxFormService', () => {
  beforeAll(() => {
    new NgxRenderingEngine();
  });

  describe('getFormData', () => {
    /**
     * R2-10: outbound form values must be saved RAW — HTML-escaping at storage
     * (the old `escapeHtml(value)?.trim()` in the default case) corrupted data:
     * searches stopped matching stored `&amp;`, edit round-trips accumulated
     * `&amp;amp;`, and raw-text consumers (CSV export, integrations) received
     * entities. Every render sink sanitizes by itself; storage keeps the truth.
     */
    const buildForm = (type: string, value: unknown): FormGroup =>
      new FormGroup({
        field: new FormControl(value),
      });

    it('returns string values unescaped (save raw, escape at render)', () => {
      const form = buildForm(HTML5InputTypes.TEXT, 'R&D <Prototype> "quoted" it\'s');
      const data = NgxFormService.getFormData(form);
      expect(data['field']).toBe('R&D <Prototype> "quoted" it\'s');
    });

    it('does not re-escape already-escaped values (no &amp;amp; accumulation)', () => {
      const form = buildForm(HTML5InputTypes.TEXT, 'R&amp;D');
      const data = NgxFormService.getFormData(form);
      expect(data['field']).toBe('R&amp;D');
    });

    it('still trims string values (kept normalization)', () => {
      const form = buildForm(HTML5InputTypes.TEXT, '  padded  ');
      const data = NgxFormService.getFormData(form);
      expect(data['field']).toBe('padded');
    });

    it('passes non-string values through untouched', () => {
      const objectValue = { nested: 'R&D <x>' };
      const form = buildForm(HTML5InputTypes.TEXT, objectValue);
      const data = NgxFormService.getFormData(form);
      expect(data['field']).toBe(objectValue);
    });
  });

  describe('fromProps', () => {
    it('preserves false for a scalar checkbox instead of turning it into undefined', () => {
      const control = NgxFormService.fromProps({
        name: 'agree',
        type: HTML5InputTypes.CHECKBOX,
        required: true,
        value: false,
      } as any);

      expect(control.value).toBe(false);
      expect(control.hasError('required')).toBe(false);
      expect(control.valid).toBe(true);
    });

    it('preserves 0 for numeric fields and keeps composed validators intact', () => {
      const control = NgxFormService.fromProps({
        name: 'count',
        type: HTML5InputTypes.NUMBER,
        required: true,
        min: 0,
        value: 0,
      } as any);

      expect(control.value).toBe(0);
      expect(control.valid).toBe(true);
    });

    it('preserves empty strings instead of turning them into undefined', () => {
      const control = NgxFormService.fromProps({
        name: 'notes',
        type: HTML5InputTypes.TEXT,
        value: '',
      } as any);

      expect(control.value).toBe('');
    });

    it('keeps checkbox groups as arrays', () => {
      const value = ['opt1', 'opt2'];
      const control = NgxFormService.fromProps({
        name: 'features',
        type: HTML5InputTypes.CHECKBOX,
        options: [
          { value: 'opt1', text: 'One' },
          { value: 'opt2', text: 'Two' },
        ],
        value,
      } as any);

      expect(control.value).toBe(value);
    });
  });
});
