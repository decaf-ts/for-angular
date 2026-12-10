import { NgxRenderingEngine } from '../../lib/engine/NgxRenderingEngine';
import { DashboardLayout } from './DashboardLayout';

describe('DashboardLayout', () => {
  it('C25: preserves upstream rows, titles and five field layout props', () => {
    const definition = NgxRenderingEngine.instance().getDecorators(new DashboardLayout(), {});
    expect(definition.tag).toBe('ngx-decaf-layout');
    // Row titles are now i18n keys (src/assets/i18n/en.json layouts.dashboard.*), not raw
    // English strings — resolved by the translate pipe at render time.
    expect(definition.props?.['rows']).toEqual([
      'layouts.dashboard.first_title',
      'layouts.dashboard.second_title',
      'layouts.dashboard.third_title',
    ]);
    const children = definition.children ?? [];
    expect(children.length).toBe(5);
    expect(children.map((item) => [item.props?.['col'], item.props?.['row']])).toEqual([
      ['full', 1],
      [3, 2],
      [1, 3],
      [1, 3],
      [1, 3],
    ]);
  });
});
