/**
 * @module app/pages/diagrams/diagrams.page
 * @description Fixture-backed preview of the diagrams renderer.
 */
import { AfterViewInit, ChangeDetectionStrategy, Component, OnInit, ViewChild, inject } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import {
  GRAPH_DEV_MODE,
  GRAPH_NODE_CATALOG_SOURCE,
  GraphNodeCatalogFixtureSource,
  GraphNodeCatalogService,
  GraphNodeCatalogStore,
  GraphRendererComponent,
  GraphWorkflowDocumentStore,
  GraphWorkflowValidateClient,
} from '@decaf-ts/for-angular/diagrams';
import {
  DcfCardComponent,
  DcfCardDescriptionComponent,
  DcfCardMetaComponent,
  DcfCardTitleComponent,
} from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DiagramPreviewWorkflow } from './diagram-preview.workflow';

/** Diagrams renderer demo page. */
@Component({
  selector: 'app-diagrams-page',
  standalone: true,
  imports: [
    IonContent,
    TranslatePipe,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfCardDescriptionComponent,
    DcfCardMetaComponent,
    GraphRendererComponent,
  ],
  providers: [
    GraphWorkflowDocumentStore,
    GraphNodeCatalogStore,
    GraphNodeCatalogFixtureSource,
    GraphNodeCatalogService,
    { provide: GRAPH_NODE_CATALOG_SOURCE, useExisting: GraphNodeCatalogFixtureSource },
    {
      provide: GraphWorkflowValidateClient,
      useValue: {
        async validate() {
          return { valid: true, issues: [] };
        },
      },
    },
    { provide: GRAPH_DEV_MODE, useValue: false },
  ],
  templateUrl: './diagrams.page.html',
  styleUrl: './diagrams.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiagramsPage implements OnInit, AfterViewInit {
  @ViewChild(GraphRendererComponent)
  private renderer?: GraphRendererComponent;

  protected readonly workflowRoot = DiagramPreviewWorkflow;
  protected readonly nodeCount = 2;
  protected readonly edgeCount = 1;

  private readonly catalogService = inject(GraphNodeCatalogService);
  protected readonly manifests = this.catalogService.manifests;

  async ngOnInit(): Promise<void> {
    await this.catalogService.load();
  }

  ngAfterViewInit(): void {
    this.renderer?.toggleInputsPanel();
    this.renderer?.toggleOutputsPanel();
  }
}
