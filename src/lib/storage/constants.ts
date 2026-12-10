/**
 * @description Fixed label hashed to identify the persisted encryption salt.
 * @summary Used by {@link NgxPassphraseKeyProvider} to derive the storage key under which the random PBKDF2 salt is saved.
 * @const {string} DCF_SECURE_STORAGE_KEY_LABEL
 * @memberOf module:lib/storage/constants
 */
export const DCF_SECURE_STORAGE_KEY_LABEL = '__dcfGK';

/**
 * @description IndexedDB database name for the explicit IndexedDB encryption key.
 * @summary Stores the non-extractable CryptoKey record for {@link NgxIndexedDbKeyProvider}.
 * @const {string} DCF_SECURE_STORAGE_KEY_DB
 * @memberOf module:lib/storage/constants
 */
export const DCF_SECURE_STORAGE_KEY_DB = 'dcf-secure-storage';

/**
 * @description IndexedDB object store name for the explicit IndexedDB encryption key.
 * @summary Name of the single object store managed within {@link DCF_SECURE_STORAGE_KEY_DB}.
 * @const {string} DCF_SECURE_STORAGE_KEY_STORE
 * @memberOf module:lib/storage/constants
 */
export const DCF_SECURE_STORAGE_KEY_STORE = 'dcf-keys';

/**
 * @description IndexedDB record key for the explicit IndexedDB encryption key.
 * @summary Primary key under which the non-extractable CryptoKey is saved in {@link DCF_SECURE_STORAGE_KEY_STORE}.
 * @const {string} DCF_SECURE_STORAGE_KEY_RECORD
 * @memberOf module:lib/storage/constants
 */
export const DCF_SECURE_STORAGE_KEY_RECORD = 'dcf-secure-storage-key';

/** AES-GCM nonce length in bytes. */
export const DCF_STORAGE_IV_LENGTH = 12;
/** Maximum byte spread per base64 conversion chunk. */
export const DCF_STORAGE_BASE64_CHUNK_SIZE = 0x8000;
/** PBKDF2 random salt length in bytes. */
export const DCF_STORAGE_SALT_LENGTH = 16;
/** PBKDF2 SHA-256 work factor. */
export const DCF_STORAGE_PBKDF2_ITERATIONS = 100_000;
