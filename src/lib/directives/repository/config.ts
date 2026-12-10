/**
 * @module lib/directives/repository/config
 * @description Theme and contract types for {@link DcfRepositoryDirective}.
 * @summary Holds the repository observer payload tuple and the page-result contract consumed by
 * {@link DcfRepositoryDirective}.
 */
import type { Model } from '@decaf-ts/decorator-validation';
import type { OperationKeys } from '@decaf-ts/db-decorators';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';

/**
 * @description Typed payload of the repository observation pipeline.
 * @summary The argument tuple a repository observer receives on every change, in emission order:
 * the reporting model constructor, the performed operation, the affected primary key and the
 * operation payload (a model instance when the repository carried one).
 * @typedef RepositoryObserverPayload
 * @memberOf module:lib/directives/repository/config
 */
export type RepositoryObserverPayload = [
  model: UIFunctionLike | undefined,
  action: OperationKeys | undefined,
  uid: string | number | undefined,
  data: unknown,
];

/**
 * @description One page of records read from the repository.
 * @summary Returned by {@link DcfRepositoryDirective.page}: the records for the requested page
 * plus the pagination markers observed on the underlying paginator — `total` is a RECORD total,
 * normalized from the paginator's `_recordCount` when present and from `total` otherwise (note:
 * cursor-flavoured adapters like RAM report a page count in `total`, so the record count wins),
 * and `bookmark` carries the cursor for bookmark-style paginators. Offset paginators report
 * `total`, cursor paginators report `bookmark`.
 * @interface IPageResult
 * @memberOf module:lib/directives/repository/config
 * @template M - Model type contained in the page.
 */
export interface IPageResult<M extends Model> {
  /**
   * @description The records for the requested page.
   * @type {M[]}
   */
  records: M[];

  /**
   * @description Normalized total number of records, when the paginator exposes one.
   * @type {number | undefined}
   */
  total?: number;

  /**
   * @description Cursor for bookmark-style paginators; empty or undefined means no next page.
   * @type {string | undefined}
   */
  bookmark?: string;
}
