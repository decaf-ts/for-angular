/**
 * @module lib/storage/NgxIndexedDbKeyProvider
 * @description IndexedDB-backed provider for the explicit IndexedDB encryption key.
 * @summary Stores a non-extractable AES-GCM CryptoKey object using structured cloning, never raw key
 * bytes. A readwrite transaction chooses one winner when tabs create a key concurrently.
 */
import { DCF_SECURE_STORAGE_KEY_DB, DCF_SECURE_STORAGE_KEY_RECORD, DCF_SECURE_STORAGE_KEY_STORE } from './constants';
import { getSubtle } from './crypto';
import type { IDcfKeyProvider } from './interfaces';

/**
 * @description Provides a per-browser-profile, non-extractable AES-GCM key from IndexedDB.
 * @summary Rejects when IndexedDB or WebCrypto is unavailable; it has no insecure fallback.
 * @param {IDBFactory} [idbFactory=globalThis.indexedDB] - IndexedDB implementation; defaults to the current global implementation.
 * @class NgxIndexedDbKeyProvider
 * @implements {IDcfKeyProvider}
 * @example
 * ```typescript
 * const provider = new NgxIndexedDbKeyProvider();
 * const cryptoKey = await provider.getKey();
 * await provider.reset();
 * ```
 */
export class NgxIndexedDbKeyProvider implements IDcfKeyProvider {
  private keyPromise: Promise<CryptoKey> | null = null;

  constructor(private readonly idbFactory: IDBFactory | undefined = globalThis.indexedDB) {}

  /**
   * @description Reads the persisted key or creates and persists one non-extractable key.
   * @summary Returns the existing promise or initiates {@link loadOrCreateKey} with memoization to handle concurrent calls.
   * @return {Promise<CryptoKey>} The resolved non-extractable AES-GCM CryptoKey.
   * @throws {Error} When WebCrypto or IndexedDB is unavailable, or storage transaction fails.
   */
  getKey(): Promise<CryptoKey> {
    if (!this.keyPromise) {
      const pending = this.loadOrCreateKey();
      const memoized = pending.catch((error: unknown) => {
        if (this.keyPromise === memoized) this.keyPromise = null;
        throw error;
      });
      this.keyPromise = memoized;
    }
    return this.keyPromise;
  }

  /**
   * @description Clears the in-memory promise and deletes the persisted key record.
   * @summary Deletes the key record from IndexedDB and clears the memoized promise.
   * @return {Promise<void>} Resolves when the key record is deleted and database is closed.
   * @throws {Error} When database opening or transaction aborts/fails.
   */
  async reset(): Promise<void> {
    this.keyPromise = null;
    const database = await this.openDatabase();
    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = database.transaction(DCF_SECURE_STORAGE_KEY_STORE, 'readwrite');
        transaction.objectStore(DCF_SECURE_STORAGE_KEY_STORE).delete(DCF_SECURE_STORAGE_KEY_RECORD);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error ?? new Error('Failed to delete secure-storage key'));
        transaction.onabort = () => reject(transaction.error ?? new Error('Secure-storage key deletion aborted'));
      });
    } finally {
      database.close();
    }
  }

  /**
   * @description Loads the existing key or generates and stores a new AES-GCM key.
   * @summary Inspects IndexedDB object store; if absent, generates a 256-bit AES-GCM key and atomically inserts it via {@link putIfAbsent}.
   * @return {Promise<CryptoKey>} The existing or newly generated CryptoKey.
   * @throws {Error} When WebCrypto is unavailable.
   */
  private async loadOrCreateKey(): Promise<CryptoKey> {
    const subtle = getSubtle();
    const database = await this.openDatabase();
    try {
      const existing = await this.readKey(database);
      if (existing) return existing;

      const candidate = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      return await this.putIfAbsent(database, candidate);
    } finally {
      database.close();
    }
  }

  /**
   * @description Opens the IndexedDB database connection.
   * @summary Requests opening the database and creates the object store on upgrade if missing.
   * @return {Promise<IDBDatabase>} Open IndexedDB database handle.
   * @throws {Error} When IndexedDB is unavailable or opening fails/is blocked.
   */
  private openDatabase(): Promise<IDBDatabase> {
    if (!this.idbFactory) return Promise.reject(new Error('IndexedDB is unavailable'));
    return new Promise((resolve, reject) => {
      const request = this.idbFactory!.open(DCF_SECURE_STORAGE_KEY_DB, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(DCF_SECURE_STORAGE_KEY_STORE)) {
          database.createObjectStore(DCF_SECURE_STORAGE_KEY_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Failed to open secure-storage database'));
      request.onblocked = () => reject(new Error('Secure-storage database open was blocked'));
    });
  }

  /**
   * @description Reads the stored CryptoKey from the object store.
   * @summary Performs a readonly transaction on the configured object store.
   * @param {IDBDatabase} database - Active database instance.
   * @return {Promise<CryptoKey | null>} The persisted CryptoKey or null if missing.
   */
  private readKey(database: IDBDatabase): Promise<CryptoKey | null> {
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(DCF_SECURE_STORAGE_KEY_STORE, 'readonly');
      const request = transaction.objectStore(DCF_SECURE_STORAGE_KEY_STORE).get(DCF_SECURE_STORAGE_KEY_RECORD);
      request.onsuccess = () => resolve((request.result as CryptoKey | undefined) ?? null);
      request.onerror = () => reject(request.error ?? new Error('Failed to read secure-storage key'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Secure-storage key read aborted'));
    });
  }

  /**
   * @description Atomically stores the candidate key or returns the concurrently created winner.
   * @summary Performs a readwrite transaction: if a key already exists, returns it; otherwise puts candidate.
   * @param {IDBDatabase} database - Active database instance.
   * @param {CryptoKey} candidate - Key to insert.
   * @return {Promise<CryptoKey>} The winning CryptoKey.
   */
  private putIfAbsent(database: IDBDatabase, candidate: CryptoKey): Promise<CryptoKey> {
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(DCF_SECURE_STORAGE_KEY_STORE, 'readwrite');
      const store = transaction.objectStore(DCF_SECURE_STORAGE_KEY_STORE);
      const request = store.get(DCF_SECURE_STORAGE_KEY_RECORD);
      let winner: CryptoKey | null = null;
      request.onsuccess = () => {
        if (request.result) {
          winner = request.result as CryptoKey;
          return;
        }
        winner = candidate;
        store.put(candidate, DCF_SECURE_STORAGE_KEY_RECORD);
      };
      request.onerror = () => reject(request.error ?? new Error('Failed to check secure-storage key'));
      transaction.oncomplete = () => {
        if (winner) resolve(winner);
        else reject(new Error('Secure-storage key transaction completed without a key'));
      };
      transaction.onerror = () => reject(transaction.error ?? new Error('Failed to persist secure-storage key'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Secure-storage key transaction aborted'));
    });
  }
}
