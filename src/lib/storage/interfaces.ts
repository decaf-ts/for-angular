/** Async backend accepted directly, including an initialized Ionic Storage instance. */
export interface IDcfStorageBackend {
  get(key: string): Promise<unknown>;
  set(key: string, value: string): Promise<unknown>;
  remove(key: string): Promise<unknown>;
  clear(): Promise<void>;
}

/** Supplies a non-extractable AES-GCM 256-bit encryption key. */
export interface IDcfKeyProvider {
  getKey(): Promise<CryptoKey>;
  reset(): Promise<void>;
}

/** Global storage configuration; encryption is opt-in through secret or keyProvider. */
export interface IDcfStorageOptions {
  driver?: IDcfStorageBackend;
  secret?: string;
  /** Takes precedence over secret when both are supplied. */
  keyProvider?: IDcfKeyProvider;
}
