import { IonInput } from '@ionic/angular';
import { vi } from 'vitest';
import { GraphBreadcrumbsComponent } from './graph-breadcrumbs.component';

describe('GraphBreadcrumbsComponent', () => {
  it('calls setFocus on the Ionic input query result', async () => {
    const component = Object.create(GraphBreadcrumbsComponent.prototype) as GraphBreadcrumbsComponent;
    const setFocus = vi.fn().mockResolvedValue(undefined);

    component.renameInputRef = { setFocus } as unknown as IonInput;
    await Promise.resolve();

    expect(setFocus).toHaveBeenCalledOnce();
  });
});
