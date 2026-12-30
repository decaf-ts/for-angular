/**
 * @module for-angular/graph/components/graph-node-template/graph-node-menu.service
 * @summary Shared open-state of the canvas node "..." actions menus.
 * @description One node menu may be open at a time: opening a node's "..." menu
 * closes the menu of any other node, and toggling the same trigger closes its own.
 */
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class GraphNodeMenuService {
  /** Id of the node whose "..." actions menu is open, or `null` when closed. */
  private readonly openNodeId = signal<string | null>(null);

  /** Whether the given node's actions menu is currently open. */
  isOpen(nodeId: string): boolean {
    return this.openNodeId() === nodeId;
  }

  /** Opens the given node's actions menu, closing any other node's menu. */
  open(nodeId: string): void {
    this.openNodeId.set(nodeId);
  }

  /**
   * Closes the given node's actions menu when it is the open one.
   * @param nodeId - Node id whose menu should close.
   */
  close(nodeId: string): void {
    if (this.openNodeId() === nodeId) this.openNodeId.set(null);
  }
}
