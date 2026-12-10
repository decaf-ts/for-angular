/**
 * @module lib/storage/NgxStorage
 * @description Async storage with optional AES-GCM encryption and a lazy localStorage default.
 */
import { DCF_STORAGE_IV_LENGTH } from './constants';
import { base64ToBytes, bytesToBase64, getSubtle } from './crypto';
import type { IDcfKeyProvider, IDcfStorageBackend, IDcfStorageOptions } from './interfaces';
import { NgxPassphraseKeyProvider } from './NgxPassphraseKeyProvider';

/**
 * Static async storage. Strings are read as strings; objects are serialized on write.
 * Encryption is enabled only by an explicit secret or key provider. Public operations
 * contain storage and crypto failures; encrypted reads return the raw value if decryption fails.
 */
export class NgxStorage {
  private static readonly defaultDriver: IDcfStorageBackend = {
    async get(key) {
      return NgxStorage.resolveStorage()?.getItem(key) ?? null;
    },
    async set(key, value) {
      const storage = NgxStorage.resolveStorage();
      if (!storage) throw new DOMException('Storage is unavailable', 'NotSupportedError');
      storage.setItem(key, value);
    },
    async remove(key) {
      NgxStorage.resolveStorage()?.removeItem(key);
    },
    async clear() {
      NgxStorage.resolveStorage()?.clear();
    },
  };
  private static driver: IDcfStorageBackend = NgxStorage.defaultDriver;
  private static keyProvider: IDcfKeyProvider | undefined;
  private static configuredSecret: string | undefined;
  private static configuredKeyProvider: IDcfKeyProvider | undefined;

  /** Configures one global backend and optional encryption. Does not erase stored key material. */
  static async initialize(options: IDcfStorageOptions = {}): Promise<void> {
    try {
      const driver = options.driver ?? this.defaultDriver;
      if (
        this.driver === driver &&
        this.configuredSecret === options.secret &&
        this.configuredKeyProvider === options.keyProvider
      )
        return;
      this.driver = driver;
      this.configuredSecret = options.secret;
      this.configuredKeyProvider = options.keyProvider;
      this.keyProvider =
        options.keyProvider ??
        (options.secret !== undefined ? new NgxPassphraseKeyProvider(options.secret, driver) : undefined);
    } catch {
      // Configuration access is best-effort, like all public storage operations.
    }
  }

  /** Reads a string, null for absent/non-string values, or raw ciphertext on decrypt failure. */
  static async get(key: string): Promise<string | null> {
    try {
      const value = await this.driver.get(key);
      if (typeof value !== 'string') return null;
      if (!this.keyProvider) return value;
      try {
        return await this.decrypt(value, this.keyProvider);
      } catch {
        return value;
      }
    } catch {
      return null;
    }
  }

  /** Serializes objects and reports success when the backend write completes without throwing. */
  static async set(key: string, value: string | object): Promise<boolean> {
    try {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      if (serialized === undefined) return false;
      await this.driver.set(key, this.keyProvider ? await this.encrypt(serialized, this.keyProvider) : serialized);
      return true;
    } catch {
      return false;
    }
  }

  /** Removes a value; unavailable or failing storage is ignored. */
  static async remove(key: string): Promise<void> {
    try {
      await this.driver.remove(key);
    } catch {
      // Storage removal is best-effort.
    }
  }

  /** Clears the backend and resets the encryption provider, even if backend clearing fails. */
  static async clear(): Promise<void> {
    try {
      await this.driver.clear();
    } catch {
      // Provider reset must still run when clearing storage fails.
    }
    try {
      await this.keyProvider?.reset();
    } catch {
      // Provider reset is best-effort.
    }
  }

  /** Resolves the current global storage on each operation, including in restricted browsers. */
  private static resolveStorage(): Storage | null {
    try {
      return globalThis.localStorage ?? null;
    } catch {
      return null;
    }
  }

  /** Encrypts UTF-8 text as base64(iv12 || ciphertext-and-tag). */
  private static async encrypt(value: string, keyProvider: IDcfKeyProvider): Promise<string> {
    const subtle = getSubtle();
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(DCF_STORAGE_IV_LENGTH));
    const ciphertext = await subtle.encrypt(
      { name: 'AES-GCM', iv },
      await keyProvider.getKey(),
      new TextEncoder().encode(value)
    );
    const combined = new Uint8Array(iv.length + ciphertext.byteLength);
    combined.set(iv);
    combined.set(new Uint8Array(ciphertext), iv.length);
    return bytesToBase64(combined);
  }

  /** Decrypts the compatible IV-prefixed AES-GCM payload. */
  private static async decrypt(value: string, keyProvider: IDcfKeyProvider): Promise<string> {
    const subtle = getSubtle();
    const combined = base64ToBytes(value);
    if (combined.length < DCF_STORAGE_IV_LENGTH + 16) throw new DOMException('Invalid ciphertext', 'DataError');
    const plaintext = await subtle.decrypt(
      { name: 'AES-GCM', iv: combined.slice(0, DCF_STORAGE_IV_LENGTH) },
      await keyProvider.getKey(),
      combined.slice(DCF_STORAGE_IV_LENGTH)
    );
    return new TextDecoder().decode(plaintext);
  }
}
