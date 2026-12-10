import { webcrypto } from 'crypto';
import { DCF_SECURE_STORAGE_KEY_DB, DCF_SECURE_STORAGE_KEY_RECORD, DCF_SECURE_STORAGE_KEY_STORE } from './constants';
import type { IDcfKeyProvider, IDcfStorageBackend } from './interfaces';
import { NgxStorage } from './NgxStorage';
import { NgxIndexedDbKeyProvider } from './NgxIndexedDbKeyProvider';

class MemoryStorageDriver implements IDcfStorageBackend {
  readonly values = new Map<string, string>();
  reads = 0;
  writes = 0;

  async get(key: string): Promise<string | null> {
    this.reads++;
    return this.values.get(key) ?? null;
  }

  async set(key: string, value: string): Promise<boolean> {
    this.writes++;
    this.values.set(key, value);
    return true;
  }

  async remove(key: string): Promise<void> {
    this.values.delete(key);
  }

  async clear(): Promise<void> {
    this.values.clear();
  }
}

class MemoryIdbFactory {
  readonly records = new Map<string, unknown>();
  private created = false;

  open(name: string): IDBOpenDBRequest {
    const request: Record<string, unknown> = {};
    setTimeout(() => {
      if (name !== DCF_SECURE_STORAGE_KEY_DB) return;
      request['result'] = this.database();
      if (!this.created) {
        this.created = true;
        (request['onupgradeneeded'] as (() => void) | undefined)?.();
      }
      (request['onsuccess'] as (() => void) | undefined)?.();
    }, 0);
    return request as unknown as IDBOpenDBRequest;
  }

  private database(): IDBDatabase {
    const factory = this;
    return {
      objectStoreNames: {
        contains: (name: string) => name === DCF_SECURE_STORAGE_KEY_STORE,
      } as unknown as DOMStringList,
      createObjectStore: () => ({}) as IDBObjectStore,
      close: () => undefined,
      transaction: () => {
        const transaction = { error: null } as IDBTransaction;
        const makeRequest = <T>(run: () => T): IDBRequest<T> => {
          const request = { result: undefined, error: null, onsuccess: null } as unknown as {
            result: T;
            error: DOMException | null;
            onsuccess: ((event: Event) => void) | null;
          };
          setTimeout(() => {
            request.result = run();
            request.onsuccess?.(new Event('success'));
            setTimeout(() => transaction.oncomplete?.(new Event('complete')), 0);
          }, 0);
          return request as unknown as IDBRequest<T>;
        };
        transaction.objectStore = (() => ({
          get: (key: IDBValidKey) =>
            makeRequest(() => factory.records.get(`${DCF_SECURE_STORAGE_KEY_STORE}:${String(key)}`)),
          put: (value: unknown, key: IDBValidKey) =>
            makeRequest(() => {
              factory.records.set(`${DCF_SECURE_STORAGE_KEY_STORE}:${String(key)}`, value);
              return key;
            }),
          delete: (key: IDBValidKey) =>
            makeRequest(() => void factory.records.delete(`${DCF_SECURE_STORAGE_KEY_STORE}:${String(key)}`)),
        })) as unknown as IDBTransaction['objectStore'];
        return transaction;
      },
    } as unknown as IDBDatabase;
  }
}

class TestKeyProvider implements IDcfKeyProvider {
  calls = 0;
  resets = 0;
  constructor(private readonly key: CryptoKey) {}
  async getKey(): Promise<CryptoKey> {
    this.calls++;
    return this.key;
  }
  async reset(): Promise<void> {
    this.resets++;
  }
}

describe('NgxStorage', () => {
  let driver: MemoryStorageDriver;
  let indexedDb: MemoryIdbFactory;

  beforeEach(async () => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.stubGlobal('crypto', webcrypto as unknown as Crypto);
    indexedDb = new MemoryIdbFactory();
    vi.stubGlobal('indexedDB', indexedDb as unknown as IDBFactory);
    driver = new MemoryStorageDriver();
    await NgxStorage.initialize({ driver, secret: 'test-secret' });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('round trips secret shortcut strings and JSON with ciphertext stored in the driver', async () => {
    expect(await NgxStorage.set('message', 'plain needle')).toBe(true);
    expect(await NgxStorage.get('message')).toBe('plain needle');
    expect(await NgxStorage.set('record', { count: 4 })).toBe(true);
    expect(await NgxStorage.get('record')).toBe('{"count":4}');

    const encrypted = driver.values.get('message');
    expect(encrypted).toBeTruthy();
    expect(encrypted).not.toContain('plain needle');
    expect(atob(encrypted!).length).toBeGreaterThanOrEqual(12 + 16);
  });

  it('uses a fresh IV for each encryption of the same value', async () => {
    await NgxStorage.set('first', 'same');
    await NgxStorage.set('second', 'same');
    expect(driver.values.get('first')).not.toBe(driver.values.get('second'));
  });

  it('keeps legacy plaintext readable when encryption is enabled later', async () => {
    await NgxStorage.initialize({ driver });
    expect(await NgxStorage.set('legacy', 'plain legacy value')).toBe(true);
    await NgxStorage.initialize({ driver, secret: 'test-secret' });
    expect(await NgxStorage.get('legacy')).toBe('plain legacy value');
  });

  it('stores plain strings by default', async () => {
    await NgxStorage.initialize({ driver });
    expect(await NgxStorage.set('plain', 'visible')).toBe(true);
    expect(driver.values.get('plain')).toBe('visible');
    expect(await NgxStorage.get('plain')).toBe('visible');
  });

  it('returns ciphertext when a different passphrase is configured', async () => {
    await NgxStorage.set('value', 'secret data');
    const ciphertext = driver.values.get('value');
    await NgxStorage.initialize({ driver, secret: 'different-secret' });
    expect(await NgxStorage.get('value')).toBe(ciphertext);
  });

  it('uses the explicit IndexedDB provider for string and JSON round trips', async () => {
    await NgxStorage.initialize({
      driver,
      keyProvider: new NgxIndexedDbKeyProvider(indexedDb as unknown as IDBFactory),
    });
    expect(await NgxStorage.set('message', 'indexed plaintext')).toBe(true);
    expect(await NgxStorage.get('message')).toBe('indexed plaintext');
    expect(await NgxStorage.set('json', { ok: true })).toBe(true);
    expect(await NgxStorage.get('json')).toBe('{"ok":true}');
    expect(driver.values.get('message')).not.toContain('indexed plaintext');
    expect(indexedDb.records.get(`${DCF_SECURE_STORAGE_KEY_STORE}:${DCF_SECURE_STORAGE_KEY_RECORD}`)).toMatchObject({
      type: 'secret',
      extractable: false,
    });
  });

  it('returns raw ciphertext when the explicit IndexedDB key is reset', async () => {
    await NgxStorage.initialize({
      driver,
      keyProvider: new NgxIndexedDbKeyProvider(indexedDb as unknown as IDBFactory),
    });
    await NgxStorage.set('value', 'secret data');
    const ciphertext = driver.values.get('value');
    await NgxStorage.clear();
    expect(indexedDb.records.has(`${DCF_SECURE_STORAGE_KEY_STORE}:${DCF_SECURE_STORAGE_KEY_RECORD}`)).toBe(false);
    await driver.set('value', ciphertext!);
    expect(await NgxStorage.get('value')).toBe(ciphertext);
  });

  it('fails closed when IndexedDB is unavailable and leaves the driver untouched', async () => {
    const untouched = new MemoryStorageDriver();
    vi.stubGlobal('indexedDB', undefined);
    await NgxStorage.initialize({ driver: untouched, keyProvider: new NgxIndexedDbKeyProvider() });
    expect(await NgxStorage.set('blocked', 'must not persist')).toBe(false);
    expect(untouched.writes).toBe(0);
    expect(await NgxStorage.get('blocked')).toBeNull();
    expect(untouched.reads).toBe(1);
    expect(untouched.writes).toBe(0);
  });

  it('fails closed when WebCrypto is unavailable', async () => {
    const untouched = new MemoryStorageDriver();
    await NgxStorage.initialize({ driver: untouched, keyProvider: new NgxIndexedDbKeyProvider() });
    vi.stubGlobal('crypto', { getRandomValues: webcrypto.getRandomValues.bind(webcrypto) });
    expect(await NgxStorage.set('blocked', 'must not persist')).toBe(false);
    expect(untouched.writes).toBe(0);
    expect(await NgxStorage.get('blocked')).toBeNull();
    expect(untouched.writes).toBe(0);
  });

  it('honors a custom key provider and resets it during clear', async () => {
    const provider = new TestKeyProvider(
      (await webcrypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
        'encrypt',
        'decrypt',
      ])) as unknown as CryptoKey
    );
    await NgxStorage.initialize({ driver, keyProvider: provider });
    expect(await NgxStorage.set('custom', 'provider value')).toBe(true);
    expect(await NgxStorage.get('custom')).toBe('provider value');
    expect(provider.calls).toBeGreaterThan(0);
    await NgxStorage.clear();
    expect(provider.resets).toBe(1);
  });

  it('retains the passphrase salt when initialized again with the same configuration', async () => {
    await NgxStorage.set('stable', 'same config');
    const entries = [...driver.values.entries()];
    await NgxStorage.initialize({ driver, secret: 'test-secret' });
    expect(await NgxStorage.get('stable')).toBe('same config');
    expect([...driver.values.entries()]).toEqual(entries);
  });

  it('round trips a large string', async () => {
    const largeValue = 'large-value-'.repeat(16_667);
    expect(await NgxStorage.set('large', largeValue)).toBe(true);
    expect(await NgxStorage.get('large')).toBe(largeValue);
  });

  it('gives an explicit key provider precedence over the secret', async () => {
    const provider = new TestKeyProvider(
      (await webcrypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
        'encrypt',
        'decrypt',
      ])) as unknown as CryptoKey
    );
    await NgxStorage.initialize({ driver, secret: 'ignored', keyProvider: provider });
    await NgxStorage.set('value', 'custom');
    expect(driver.values.size).toBe(1);
    expect(await NgxStorage.get('value')).toBe('custom');
    expect(provider.calls).toBe(2);
  });

  it('normalizes backend read values and counts every non-throwing write as successful', async () => {
    class IonicStorage {
      readonly values = new Map<string, unknown>();
      // These deliberately match Ionic Storage's published signatures exactly.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      async get(key: string): Promise<any> {
        return this.values.get(key);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      async set(key: string, value: any): Promise<any> {
        this.values.set(key, value);
        return value;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      async remove(key: string): Promise<any> {
        return this.values.delete(key);
      }
      async clear(): Promise<void> {
        this.values.clear();
      }
    }
    expectTypeOf<IonicStorage>().toExtend<IDcfStorageBackend>();
    const ionicStorage = new IonicStorage();
    const compatible: IDcfStorageBackend = ionicStorage;
    expect(compatible).toBe(ionicStorage);
    await NgxStorage.initialize({ driver: ionicStorage });
    expect(await NgxStorage.set('value', '')).toBe(true);
    expect(await NgxStorage.get('value')).toBe('');
    expect(await NgxStorage.set('object', { ok: true })).toBe(true);
    expect(ionicStorage.values.get('object')).toBe('{"ok":true}');
    for (const value of [undefined, null, { ok: true }, 42]) {
      ionicStorage.values.set('raw', value);
      expect(await NgxStorage.get('raw')).toBeNull();
    }
    await NgxStorage.remove('value');
    expect(await NgxStorage.get('value')).toBeNull();
    await NgxStorage.clear();
    expect(ionicStorage.values.size).toBe(0);
    vi.spyOn(ionicStorage, 'set').mockResolvedValue(false);
    expect(await NgxStorage.set('false-result', 'value')).toBe(true);
    vi.restoreAllMocks();
    await NgxStorage.initialize({ driver: ionicStorage, secret: 'ionic-secret' });
    expect(await NgxStorage.set('encrypted', 'secret value')).toBe(true);
    expect(ionicStorage.values.get('encrypted')).not.toBe('secret value');
    expect(await NgxStorage.get('encrypted')).toBe('secret value');
  });

  it('contains serialization and backend errors and resets providers even after clear failure', async () => {
    const cyclic: Record<string, unknown> = {};
    cyclic['self'] = cyclic;
    expect(await NgxStorage.set('cyclic', cyclic)).toBe(false);
    expect(await NgxStorage.set('undefined', { toJSON: () => undefined })).toBe(false);
    vi.spyOn(driver, 'get').mockRejectedValue(new Error('read failed'));
    expect(await NgxStorage.get('key')).toBeNull();
    vi.spyOn(driver, 'set').mockRejectedValue(new Error('write failed'));
    expect(await NgxStorage.set('key', 'value')).toBe(false);
    vi.spyOn(driver, 'remove').mockRejectedValue(new Error('remove failed'));
    await expect(NgxStorage.remove('key')).resolves.toBeUndefined();
    const provider: IDcfKeyProvider = { getKey: vi.fn(), reset: vi.fn().mockRejectedValue(new Error('reset failed')) };
    await NgxStorage.initialize({ driver, keyProvider: provider });
    vi.spyOn(driver, 'clear').mockRejectedValue(new Error('clear failed'));
    await expect(NgxStorage.clear()).resolves.toBeUndefined();
    expect(provider.reset).toHaveBeenCalledOnce();
  });
});

function createStorage(): Storage {
  const entries = new Map<string, string>();
  return {
    get length() {
      return entries.size;
    },
    clear: vi.fn(() => entries.clear()),
    key: vi.fn((index: number) => Array.from(entries.keys())[index] ?? null),
    getItem: vi.fn((key: string) => entries.get(key) ?? null),
    removeItem: vi.fn((key: string) => void entries.delete(key)),
    setItem: vi.fn((key: string, value: string) => void entries.set(key, value)),
  };
}

describe('NgxStorage browser default', () => {
  beforeEach(async () => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    await NgxStorage.initialize({ driver: new MemoryStorageDriver() });
    await NgxStorage.initialize();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('reads, writes, removes and clears lazy local storage', async () => {
    const storage = createStorage();
    vi.stubGlobal('localStorage', storage);
    expect(await NgxStorage.get('missing')).toBeNull();
    expect(await NgxStorage.set('key', 'value')).toBe(true);
    expect(await NgxStorage.get('key')).toBe('value');
    expect(await NgxStorage.set('record', { count: 3 })).toBe(true);
    expect(storage.getItem('record')).toBe('{"count":3}');
    await NgxStorage.remove('key');
    expect(storage.getItem('key')).toBeNull();
    await NgxStorage.clear();
    expect(storage.length).toBe(0);
  });

  it('resolves storage again for each call', async () => {
    const first = createStorage();
    const second = createStorage();
    vi.stubGlobal('localStorage', first);
    await NgxStorage.set('key', 'first');
    vi.stubGlobal('localStorage', second);
    expect(await NgxStorage.get('key')).toBeNull();
    await NgxStorage.set('key', 'second');
    expect(first.getItem('key')).toBe('first');
    expect(second.getItem('key')).toBe('second');
  });

  it('contains SSR, denied property access, quota and operation errors', async () => {
    vi.stubGlobal('localStorage', undefined);
    expect(await NgxStorage.get('key')).toBeNull();
    expect(await NgxStorage.set('key', 'value')).toBe(false);
    await expect(NgxStorage.remove('key')).resolves.toBeUndefined();
    await expect(NgxStorage.clear()).resolves.toBeUndefined();
    const storage = createStorage();
    vi.stubGlobal('localStorage', storage);
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get: () => {
        throw new Error('blocked');
      },
    });
    expect(await NgxStorage.get('key')).toBeNull();
    expect(await NgxStorage.set('key', 'value')).toBe(false);
    vi.unstubAllGlobals();
    vi.stubGlobal('localStorage', storage);
    for (const operation of ['getItem', 'setItem', 'removeItem', 'clear'] as const) {
      vi.spyOn(storage, operation).mockImplementation(() => {
        throw new Error('storage failed');
      });
    }
    expect(await NgxStorage.get('key')).toBeNull();
    expect(await NgxStorage.set('key', 'value')).toBe(false);
    await expect(NgxStorage.remove('key')).resolves.toBeUndefined();
    await expect(NgxStorage.clear()).resolves.toBeUndefined();
  });
});
