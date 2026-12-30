/**
 * @module for-angular/graph/components/graph-node-template/graph-node-menu.service.spec
 * @summary Shared node actions menu open-state contract.
 * @description Proves only one node's "..." menu is open at a time: opening another
 * node closes the previous one and closing a node only clears its own state.
 */
import { TestBed } from '@angular/core/testing';

import { GraphNodeMenuService } from './graph-node-menu.service';

describe('GraphNodeMenuService', () => {
  let service: GraphNodeMenuService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [GraphNodeMenuService] });
    service = TestBed.inject(GraphNodeMenuService);
  });

  it('opens one node menu and closes the previous one when another opens', () => {
    service.open('node-a');
    expect(service.isOpen('node-a')).toBe(true);
    expect(service.isOpen('node-b')).toBe(false);

    service.open('node-b');
    expect(service.isOpen('node-a')).toBe(false);
    expect(service.isOpen('node-b')).toBe(true);
  });

  it('closes only the node that owns the open menu', () => {
    service.open('node-a');
    service.close('node-b');
    expect(service.isOpen('node-a')).toBe(true);

    service.close('node-a');
    expect(service.isOpen('node-a')).toBe(false);
  });
});
