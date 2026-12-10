import { webcrypto } from 'crypto';
import { DCF_SECURE_STORAGE_KEY_LABEL } from './constants';
import type { IDcfStorageBackend } from './interfaces';
import { NgxPassphraseKeyProvider } from './NgxPassphraseKeyProvider';

class MemoryStorageDriver implements IDcfStorageBackend {
  readonly values = new Map<string, string>();
  reads = 0;

  async get(key: string): Promise<string | null> {
    this.reads++;
    return this.values.get(key) ?? null;
  }

  async set(key: string, value: string): Promise<boolean> {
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

async function saltStorageKey(): Promise<string> {
  const digest = await webcrypto.subtle.digest('SHA-256', new TextEncoder().encode(DCF_SECURE_STORAGE_KEY_LABEL));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

describe('NgxPassphraseKeyProvider', () => {
  let driver: MemoryStorageDriver;

  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.stubGlobal('crypto', webcrypto as unknown as Crypto);
    driver = new MemoryStorageDriver();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('persists and reuses its salt across provider instances', async () => {
    const provider = new NgxPassphraseKeyProvider('application secret', driver);
    const key = await provider.getKey();
    const saltKey = await saltStorageKey();
    const salt = driver.values.get(saltKey);
    const nextProvider = new NgxPassphraseKeyProvider('application secret', driver);

    expect(key.extractable).toBe(false);
    expect(key.algorithm).toMatchObject({ name: 'AES-GCM', length: 256 });
    expect(driver.values.get(saltKey)).toBeTruthy();
    expect(driver.values.get(saltKey)).toBe(salt);
    const nextKey = await nextProvider.getKey();
    const iv = webcrypto.getRandomValues(new Uint8Array(12));
    const encrypted = await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode('match'));
    await expect(webcrypto.subtle.decrypt({ name: 'AES-GCM', iv }, nextKey, encrypted)).resolves.toBeTruthy();
  });

  it('memoizes concurrent derivation and resets the persisted salt', async () => {
    const provider = new NgxPassphraseKeyProvider('application secret', driver);
    const keys = await Promise.all(Array.from({ length: 5 }, () => provider.getKey()));
    expect(new Set(keys).size).toBe(1);
    const saltKey = await saltStorageKey();
    const previousSalt = driver.values.get(saltKey);

    await provider.reset();
    expect(driver.values.has(saltKey)).toBe(false);
    const nextKey = await provider.getKey();
    expect(nextKey).not.toBe(keys[0]);
    expect(driver.values.get(saltKey)).not.toBe(previousSalt);
  });

  it('rejects when the salt cannot be persisted', async () => {
    vi.spyOn(driver, 'set').mockRejectedValue(new Error('Failed to persist encryption salt'));
    await expect(new NgxPassphraseKeyProvider('application secret', driver).getKey()).rejects.toThrow(
      'Failed to persist encryption salt'
    );
  });
});
