# Form Architecture & Directives

Guidelines for building extensible, type-safe, and consistent form elements, directives, and controls in Angular 21+ applications.

---

## 1. Separation of Concerns: Base Directives vs. Concrete Controls

When designing reusable form field systems, split responsibilities strictly between generic base directives and concrete component controls:

### Base Form Directives (Abstract Contracts)
The base directive (e.g., `BaseFormFieldDirective` or `BaseFormSelectorDirective`) must contain **only** universal form infrastructure:
- **Validation Constraints**: `min`, `max`, `step`, `minlength`, `maxlength`, `pattern`, `required`, custom validation properties.
- **Reactive Forms Integration**: `formControl`, `formGroup`, dirty/touched tracking, and synchronization with `AbstractControl`.
- **Validation State Signals**: `error`, `success`, `errorMessage`, `syncErrorState()`.
- **Universal Layout & Accessibility**: `label`, `placeholder`, `disabled`, `readonly`, `hint`, `helperText`, `id`/`for` associations.
- **Standardized Event Outputs**: `changeEvent`, `inputEvent`, `blurEvent`, `focusEvent`.

### Concrete Components (Specific Implementations)
Properties and methods unique to a specific control type belong **exclusively** in the concrete component:
- **Textarea**: `rows`, `cols`, `autoGrow`, `wrap`.
- **Select / Dropdown**: `interface`, `cancelText`, `okText`, `selectedText`, `open()`, `close()`.
- **Checkbox / Switch**: `indeterminate`, `toggleChecked()`.
- **Radio / Radio Group**: `allowEmptySelection`, option tracking.
- **File Input**: `accept`, file handling specifics.
- **Password Input**: `showPassword` signal, `togglePasswordVisibility()`, visibility toggle button.

> **Anti-Pattern**: Never add component-specific properties (e.g. `cols`, `rows`, `cancelText`, `indeterminate`) to an abstract base form directive. It pollutes all other components inheriting from that directive.

---

## 2. Standardized Event Contracts & Naming Conventions

### Method & Output Naming Rules:
- **Event capture/handling methods must start with `handle`, never `on`**:
  - ❌ `onInput(event)`, `onChange(event)`, `onSelect(val)`, `onToggle()`
  - ✅ `handleInput(event)`, `handleChange(event)`, `handleSelect(val)`, `handleToggle()`
- **Component outputs (`output()`) must always end with `Event`**:
  - ❌ `dismiss = output()`, `selectionChange = output()`, `dateChange = output()`
  - ✅ `dismissEvent = output()`, `selectionChangeEvent = output()`, `dateChangeEvent = output()`

### Standard Event Payloads:
Form controls must emit consistent event structures matching standard UI library and Angular conventions:

```typescript
export interface InputChangeEventDetail<T = unknown> {
  value?: T;
  event?: Event;
}

export interface InputInputEventDetail<T = unknown> {
  value?: T;
  event?: Event;
}
```

### Event Output Conventions:
- `changeEvent = output<InputChangeEventDetail>();` — emitted when value change is committed.
- `inputEvent = output<InputInputEventDetail>();` — emitted on every keystroke / input interaction.
- `blurEvent = output<FocusEvent>();` — emitted on focus loss.
- `focusEvent = output<FocusEvent>();` — emitted on focus gain.

> **Anti-Pattern**: Do not invent ad-hoc custom outputs when an inherited standard output (`changeEvent`) already fulfills the contract.

---

## 3. Strict TypeScript Inheritance with Angular Signals

When deriving from a base directive that declares Angular Signal inputs (`input()`, `model()`) or methods:

### Rule 1: Always use `override` for Redeclared Signals
When a child component redeclares an input to provide a new default value or specialized type, TypeScript with strict `noImplicitOverride` (`TS4114`) requires the `override` keyword:

```typescript
// Base Directive
@Directive()
export abstract class BaseFormFieldDirective {
  autocomplete = input<string>('off');
  clearInput = input<boolean>(false);
  readonly = input<boolean>(false);
}

// Child Component
@Component({...})
export class PasswordFieldComponent extends BaseFormFieldDirective {
  // CORRECT: override keyword declared
  override autocomplete = input<string>('current-password');
  override clearInput = input<boolean>(false);
  override readonly = input<boolean>(false);
}
```

### Rule 2: Input Signals are Read-Only
- An `input<T>()` cannot be mutated with `.set()`.
- For mutable internal component state, use `signal<T>()`.
- For two-way bindable properties, use `model<T>()`.

---

## 4. Safe Reactive Form Group Binding (`NG01052`)

Angular Forms throws `NG01052: formGroup expects a FormGroup instance` when `undefined` or `null` is passed to `[formGroup]`.

### Pattern: Guard with Modern Control Flow (`@if` / `@else`)

```html
@if (resolvedFormGroup) {
  <div [formGroup]="resolvedFormGroup" class="form-field-wrapper">
    <!-- Form field with reactive control integration -->
    <input
      [id]="uid()"
      [name]="name()"
      [formControlName]="name()"
      [class]="elementClass"
      (input)="handleInput($event)"
      (change)="handleChange($event)"
    />
  </div>
} @else {
  <div class="form-field-wrapper">
    <!-- Standalone form field without parent form group -->
    <input
      [id]="uid()"
      [name]="name()"
      [value]="value() ?? ''"
      [class]="elementClass"
      (input)="handleInput($event)"
      (change)="handleChange($event)"
    />
  </div>
}
```

---

## 5. File Naming & Selector Prefix Alignment

### Angular Native Artifact File Naming
All Angular native files must explicitly include the artifact type in the filename suffix:
- Components: `*.component.ts`, `*.component.html`, `*.component.scss`, `*.component.spec.ts`
- Directives: `*.directive.ts`, `*.directive.spec.ts`
- Services: `*.service.ts`, `*.service.spec.ts`
- Pipes: `*.pipe.ts`, `*.pipe.spec.ts`
- Guards: `*.guard.ts`, `*.guard.spec.ts`
- Interceptors: `*.interceptor.ts`, `*.interceptor.spec.ts`
- Pages (Ionic/Routing): `*.page.ts`, `*.page.html`, `*.page.scss`, `*.page.spec.ts`

### ESLint Selector Prefix Alignment
Component and directive selectors must match the project's ESLint configuration (`eslint.config.*`):
- Check the active ESLint configuration for `@angular-eslint/component-selector` and `@angular-eslint/directive-selector`.
- Ensure application components use the configured app prefix, while library components use the library prefix (e.g. `kebab-case` with the exact declared prefix).
