/** Options of the `storybook` schematic. */
export interface IStorybookSchema {
  name: string;
  project?: string;
  path?: string;
}

/** A theme slot whose union resolved to a list of values. */
export interface IResolvedSlot {
  name: string;
  options: string[];
  /** Default value of the input, when it is a text literal. */
  initial?: string;
}

/** A theme slot that could not be turned into options, with the reason. */
export interface IUnresolvedSlot {
  name: string;
  typeName?: string;
  reason?: 'no-input';
}

/** What the parser learned from a component `theme.ts` and `component.ts`. */
export interface IParsedThemeResult {
  componentName: string;
  componentClassName: string;
  componentSelector?: string;
  title: string;
  resolvedSlots: IResolvedSlot[];
  unresolvedSlots: IUnresolvedSlot[];
  hasInteraction: boolean;
}

/** Selector and exported class read from a component file. */
export interface IComponentDeclaration {
  selector: string;
  className: string;
}
