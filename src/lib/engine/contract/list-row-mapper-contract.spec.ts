/**
 * @module lib/engine/contract/list-row-mapper-contract.spec
 * @description Contract tests for the shared list and table row mapper.
 * @summary Pins the mapper entry shapes, retained parser references and defensive cache copies.
 */
import { Model, model } from '@decaf-ts/decorator-validation';
import { UIKeys, uitablecol, uilistmodel, uilistprop } from '@decaf-ts/ui-decorators';
import { describe, expect, it } from 'vitest';
import { NgxRenderingEngine } from '../NgxRenderingEngine';

const valueParserFn = (): string => 'formatted';
const columnParserFn = (): string => 'column';

@uilistmodel('ngx-decaf-list-item')
@model()
class ListRowMapperFixture extends Model {
  @uilistprop('title')
  title!: string;

  @uilistprop('info', { valueParserFn })
  createdAt!: string;

  @uilistprop('alias')
  aliasValue!: string;

  @uilistprop('sequencedAlias', { sequence: 2 })
  sequenceValue!: string;

  @uilistprop('extra', { class: 'ignored-class', valueParserFn })
  extraValue!: string;

  @uitablecol(UIKeys.FIRST, columnParserFn)
  firstColumn!: string;

  @uitablecol(2)
  secondColumn!: string;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

@uilistmodel('ngx-decaf-list-item')
@model()
class CachedListRowMapperFixture extends Model {
  @uilistprop('title')
  title!: string;

  @uilistprop('info', { valueParserFn })
  createdAt!: string;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

@uilistmodel('ngx-decaf-list-item')
@model()
class LateListRowMapperFixture extends Model {
  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

describe('list row mapper contract', () => {
  it('LRM-C1: keeps plain strings for plain and non-column sequence decorations', () => {
    const mapper = NgxRenderingEngine.toItemDefinition(ListRowMapperFixture.name)?.mapper as Record<string, unknown>;
    expect(mapper['title']).toBe('title');
    expect(mapper['alias']).toBe('aliasValue');
    expect(mapper['sequencedAlias']).toBe('sequenceValue');
  });

  it('LRM-C2: stores parser entries with their source property and parser reference', () => {
    const mapper = NgxRenderingEngine.toItemDefinition(ListRowMapperFixture.name)?.mapper as Record<string, unknown>;
    expect(mapper['info']).toEqual({ property: 'createdAt', valueParserFn });
  });

  it('LRM-C3: stores table columns with sequence and optional parser only', () => {
    const mapper = NgxRenderingEngine.toItemDefinition(ListRowMapperFixture.name)?.mapper as Record<string, unknown>;
    expect(mapper['firstColumn']).toEqual({ sequence: UIKeys.FIRST, valueParserFn: columnParserFn });
    expect(mapper['firstColumn']).not.toHaveProperty('property');
    expect(mapper['secondColumn']).toEqual({ sequence: 2 });
    expect(mapper['secondColumn']).not.toHaveProperty('valueParserFn');
  });

  it('LRM-C4: drops mapper props outside the row entry contract', () => {
    const mapper = NgxRenderingEngine.toItemDefinition(ListRowMapperFixture.name)?.mapper as Record<string, unknown>;
    const entry = mapper['extra'] as Record<string, unknown>;
    expect(entry).toEqual({ property: 'extraValue', valueParserFn });
    expect(Object.keys(entry).sort()).toEqual(['property', 'valueParserFn']);
  });

  it('LRM-C5: reuses the cached read and returns independent mapper copies', () => {
    uilistprop('late')(LateListRowMapperFixture.prototype, 'late');
    const lateMapper = NgxRenderingEngine.toItemDefinition(LateListRowMapperFixture.name)?.mapper as Record<
      string,
      unknown
    >;
    expect(lateMapper['late']).toBe('late');

    const first = NgxRenderingEngine.toItemDefinition(CachedListRowMapperFixture.name)!;
    const firstMapper = first.mapper as Record<string, unknown>;
    const originalMapper = Object.fromEntries(
      Object.entries(firstMapper).map(([key, entry]) => [
        key,
        typeof entry === 'object' && entry !== null ? { ...entry } : entry,
      ])
    );
    const firstEntry = firstMapper['info'];
    if (firstEntry && typeof firstEntry === 'object') {
      (firstEntry as Record<string, unknown>)['property'] = 'mutated';
    } else {
      firstMapper['info'] = 'mutated';
    }
    firstMapper['title'] = 'mutated';
    firstMapper['newSlot'] = 'extra';
    uilistprop('late')(CachedListRowMapperFixture.prototype, 'late');

    const second = NgxRenderingEngine.toItemDefinition(CachedListRowMapperFixture.name)!;

    expect(second.mapper).toEqual(originalMapper);
    expect((second.mapper as Record<string, unknown>)['late']).toBeUndefined();
    if (firstEntry && typeof firstEntry === 'object') {
      expect((second.mapper as Record<string, unknown>)['info']).not.toBe(firstEntry);
    }
  });
});
