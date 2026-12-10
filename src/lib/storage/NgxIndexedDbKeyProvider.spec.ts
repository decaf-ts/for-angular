import { webcrypto } from 'crypto';
import { DCF_SECURE_STORAGE_KEY_DB, DCF_SECURE_STORAGE_KEY_RECORD, DCF_SECURE_STORAGE_KEY_STORE } from './constants';
import { NgxIndexedDbKeyProvider } from './NgxIndexedDbKeyProvider';

class MemoryIdbFactory {
  readonly records = new Map<string, unknown>();
  private created = false;
  private transactionTail: Promise<void> = Promise.resolve();

  open(name: string): IDBOpenDBRequest {
    const request: Record<string, unknown> = {};
    setTimeout(() => {
      if (name !== DCF_SECURE_STORAGE_KEY_DB) {
        (request['onerror'] as (() => void) | undefined)?.();
        return;
      }
      const database = this.createDatabase();
      request['result'] = database;
      if (!this.created) {
        this.created = true;
        (request['onupgradeneeded'] as (() => void) | undefined)?.();
      }
      (request['onsuccess'] as (() => void) | undefined)?.();
    }, 0);
    return request as unknown as IDBOpenDBRequest;
  }

  storedKey(): unknown {
    return this.records.get(`${DCF_SECURE_STORAGE_KEY_STORE}:${DCF_SECURE_STORAGE_KEY_RECORD}`);
  }

  private createDatabase(): IDBDatabase {
    const factory = this;
    const database: Record<string, unknown> = {
      objectStoreNames: { contains: (name: string) => name === DCF_SECURE_STORAGE_KEY_STORE },
      createObjectStore: () => ({}),
      close: () => undefined,
      transaction: (_storeName: string, _mode: IDBTransactionMode) => {
        const transaction: Record<string, unknown> = { error: null, pending: 0, completeQueued: false };
        const ready = factory.transactionTail;
        let releaseTransaction: () => void = () => undefined;
        factory.transactionTail = new Promise<void>((resolve) => (releaseTransaction = resolve));
        const completeIfReady = () => {
          if ((transaction['pending'] as number) !== 0 || transaction['completeQueued']) return;
          transaction['completeQueued'] = true;
          setTimeout(() => {
            (transaction['oncomplete'] as (() => void) | undefined)?.();
            releaseTransaction();
          }, 0);
        };
        const enqueue = <T>(action: () => T): IDBRequest<T> => {
          transaction['pending'] = (transaction['pending'] as number) + 1;
          const request: Record<string, unknown> = { result: undefined, error: null };
          setTimeout(
            () =>
              void ready.then(() => {
                try {
                  request['result'] = action();
                  (request['onsuccess'] as (() => void) | undefined)?.();
                } catch (error) {
                  request['error'] = error;
                  (request['onerror'] as (() => void) | undefined)?.();
                  transaction['error'] = error;
                  (transaction['onerror'] as (() => void) | undefined)?.();
                } finally {
                  transaction['pending'] = (transaction['pending'] as number) - 1;
                  completeIfReady();
                }
              }),
            0
          );
          return request as unknown as IDBRequest<T>;
        };
        transaction['objectStore'] = () => ({
          get: (key: IDBValidKey) =>
            enqueue(() => factory.records.get(`${DCF_SECURE_STORAGE_KEY_STORE}:${String(key)}`)),
          put: (value: unknown, key: IDBValidKey) =>
            enqueue(() => {
              factory.records.set(`${DCF_SECURE_STORAGE_KEY_STORE}:${String(key)}`, value);
              return key;
            }),
          delete: (key: IDBValidKey) =>
            enqueue(() => {
              factory.records.delete(`${DCF_SECURE_STORAGE_KEY_STORE}:${String(key)}`);
            }),
        });
        return transaction as unknown as IDBTransaction;
      },
    };
    return database as unknown as IDBDatabase;
  }
}

describe('NgxIndexedDbKeyProvider', () => {
  let factory: MemoryIdbFactory;

  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.stubGlobal('crypto', webcrypto as unknown as Crypto);
    factory = new MemoryIdbFactory();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('creates one non-extractable key and reuses the stored CryptoKey object across providers', async () => {
    const firstProvider = new NgxIndexedDbKeyProvider(factory as unknown as IDBFactory);
    const key = await firstProvider.getKey();
    const secondProvider = new NgxIndexedDbKeyProvider(factory as unknown as IDBFactory);

    expect(key.extractable).toBe(false);
    expect(key.algorithm).toMatchObject({ name: 'AES-GCM', length: 256 });
    expect(key.usages).toEqual(['encrypt', 'decrypt']);
    expect(factory.storedKey()).toBe(key);
    expect(await secondProvider.getKey()).toBe(key);
    await expect(webcrypto.subtle.exportKey('raw', key)).rejects.toThrow();
  });

  it('memoizes concurrent first calls into one key creation', async () => {
    const provider = new NgxIndexedDbKeyProvider(factory as unknown as IDBFactory);
    const keys = await Promise.all(Array.from({ length: 6 }, () => provider.getKey()));

    expect(new Set(keys).size).toBe(1);
    expect(factory.storedKey()).toBe(keys[0]);
  });

  it('chooses the transaction winner across concurrent provider instances', async () => {
    const providers = Array.from({ length: 2 }, () => new NgxIndexedDbKeyProvider(factory as unknown as IDBFactory));
    const keys = await Promise.all(providers.map((provider) => provider.getKey()));
    const stored = factory.storedKey();

    expect(stored).toBe(keys[0]);
    expect(stored).toBe(keys[1]);
  });

  it('deletes persisted key material on reset so the next key is new', async () => {
    const provider = new NgxIndexedDbKeyProvider(factory as unknown as IDBFactory);
    const previous = await provider.getKey();
    await provider.reset();
    expect(factory.storedKey()).toBeUndefined();

    const next = await provider.getKey();
    expect(next).not.toBe(previous);
    expect(factory.storedKey()).toBe(next);
  });

  it('rejects if IndexedDB is unavailable', async () => {
    const provider = new NgxIndexedDbKeyProvider(undefined);
    await expect(provider.getKey()).rejects.toThrow('IndexedDB is unavailable');
  });

  it('rejects if WebCrypto is unavailable', async () => {
    vi.stubGlobal('crypto', { getRandomValues: webcrypto.getRandomValues.bind(webcrypto) });
    const provider = new NgxIndexedDbKeyProvider(factory as unknown as IDBFactory);
    await expect(provider.getKey()).rejects.toThrow('WebCrypto is unavailable');
  });

  it.skipIf(!globalThis.indexedDB)('uses real IndexedDB when the runner provides it', async () => {
    const provider = new NgxIndexedDbKeyProvider(globalThis.indexedDB);
    const key = await provider.getKey();
    expect(await new NgxIndexedDbKeyProvider(globalThis.indexedDB).getKey()).toBe(key);
    await provider.reset();
  });
});
