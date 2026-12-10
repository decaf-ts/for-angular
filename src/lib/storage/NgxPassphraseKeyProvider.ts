/**
 * @module lib/storage/NgxPassphraseKeyProvider
 * @description PBKDF2 key provider for applications supplying a secret.
 * @summary Derives a non-extractable AES-GCM key from a caller-supplied passphrase and a random
 * salt persisted through the configured storage driver.
 */
import { DCF_SECURE_STORAGE_KEY_LABEL, DCF_STORAGE_SALT_LENGTH, DCF_STORAGE_PBKDF2_ITERATIONS } from './constants';
import { base64ToBytes, bytesToBase64, getSubtle } from './crypto';
import type { IDcfKeyProvider, IDcfStorageBackend } from './interfaces';

/**
 * @description Derives AES-GCM keys from a caller-supplied passphrase.
 * @summary Derives a non-extractable AES-GCM key using PBKDF2 with 100,000 SHA-256 iterations
 * and a 16-byte random salt persisted through the configured storage driver.
 * @param {string} secret - Passphrase supplied by the application.
 * @param {IDcfStorageBackend} driver - Driver used to persist the random salt.
 * @class NgxPassphraseKeyProvider
 * @implements {IDcfKeyProvider}
 * @example
 * ```typescript
 * // Pass an initialized Ionic Storage instance as driver.
 * const provider = new NgxPassphraseKeyProvider('user-defined-secret', driver);
 * const cryptoKey = await provider.getKey();
 * await provider.reset();
 * ```
 */
export class NgxPassphraseKeyProvider implements IDcfKeyProvider {
  private keyPromise: Promise<CryptoKey> | null = null;
  private saltKeyPromise: Promise<string> | null = null;

  constructor(
    private readonly secret: string,
    private readonly driver: IDcfStorageBackend
  ) {}

  /**
   * @description Resolves the memoized non-extractable key derived from the persisted salt.
   * @summary Returns the existing promise or initiates {@link deriveKey} with memoization.
   * @return {Promise<CryptoKey>} Derived non-extractable AES-GCM CryptoKey.
   * @throws {Error} When WebCrypto is unavailable or salt persistence fails.
   */
  getKey(): Promise<CryptoKey> {
    if (!this.keyPromise) {
      const pending = this.deriveKey();
      const memoized = pending.catch((error: unknown) => {
        if (this.keyPromise === memoized) this.keyPromise = null;
        throw error;
      });
      this.keyPromise = memoized;
    }
    return this.keyPromise;
  }

  /**
   * @description Discards the cached key and removes its persisted salt.
   * @summary Clears memoized keyPromise and removes the salt record from the configured driver.
   * @return {Promise<void>} Resolves when the salt has been removed.
   */
  async reset(): Promise<void> {
    this.keyPromise = null;
    await this.driver.remove(await this.getSaltStorageKey());
  }

  /**
   * @description Derives a 256-bit AES-GCM key using PBKDF2 with SHA-256.
   * @summary Loads or generates a 16-byte salt, imports the raw secret material, and derives a non-extractable CryptoKey.
   * @return {Promise<CryptoKey>} The derived CryptoKey.
   * @throws {Error} When WebCrypto is unavailable or salt persistence fails.
   */
  private async deriveKey(): Promise<CryptoKey> {
    const subtle = getSubtle();
    const saltKey = await this.getSaltStorageKey();
    const storedSalt = await this.driver.get(saltKey);
    let salt = typeof storedSalt === 'string' ? storedSalt : null;
    if (!salt) {
      salt = bytesToBase64(globalThis.crypto.getRandomValues(new Uint8Array(DCF_STORAGE_SALT_LENGTH)));
      await this.driver.set(saltKey, salt);
    }
    const material = await subtle.importKey('raw', new TextEncoder().encode(this.secret), 'PBKDF2', false, [
      'deriveKey',
    ]);
    return subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: base64ToBytes(salt),
        iterations: DCF_STORAGE_PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      material,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * @description Computes the persistent storage key name for the salt.
   * @summary Hashes {@link DCF_SECURE_STORAGE_KEY_LABEL} using SHA-256 and formats it as hex.
   * @return {Promise<string>} Hex-encoded SHA-256 hash string.
   */
  private getSaltStorageKey(): Promise<string> {
    if (!this.saltKeyPromise) {
      this.saltKeyPromise = getSubtle()
        .digest('SHA-256', new TextEncoder().encode(DCF_SECURE_STORAGE_KEY_LABEL))
        .then((digest) => this.bytesToHex(new Uint8Array(digest)));
    }
    return this.saltKeyPromise;
  }

  /**
   * @description Converts a Uint8Array into a lowercase hexadecimal string.
   * @param {Uint8Array} bytes - Raw bytes to convert.
   * @return {string} Hexadecimal string.
   */
  private bytesToHex(bytes: Uint8Array): string {
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  }
}
