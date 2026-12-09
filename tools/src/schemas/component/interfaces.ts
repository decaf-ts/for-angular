/** Options of the `component` schematic. */
export interface IComponentSchema {
  name: string;
  project?: string;
  path?: string;
  prefix?: string;
  spec?: boolean;
  selector?: string;
  flat?: boolean;
  type?: string;
}
