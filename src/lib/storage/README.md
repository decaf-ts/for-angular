# Storage

`NgxStorage` is the single async, static storage API. It uses browser `localStorage` by default,
resolved from `globalThis` on every call. Missing storage, SSR, blocked access, quota errors and
backend failures are contained: reads return `null`, writes return `false`, and removal/clearing
resolve without throwing.

```typescript
await NgxStorage.initialize(); // optional: default is plain localStorage
await NgxStorage.set('language', 'en');
await NgxStorage.set('account', { id: 1 }); // JSON serialized
const language = await NgxStorage.get('language'); // string | null
const raw = await NgxStorage.get('account');
// Parse structured values at the consumer boundary with its own validation/error handling.
await NgxStorage.remove('language');
await NgxStorage.clear();
```

Every operation returns a Promise. `set(key, value: string | object)` returns `true` whenever the
backend write completes without throwing, regardless of its return value. Non-string backend reads
(including objects, `undefined`, and `null`) normalize to `null`.

## Ionic Storage directly

Applications using `@ionic/storage-angular` pass their real `Storage` instance directly. The app
must call `storage.create()` first so Ionic has selected and initialized its backend. This library
does not depend on or install Ionic Storage.

```typescript
import { Storage } from '@ionic/storage-angular';
import { NgxStorage } from '@decaf-ts/for-angular';

const storage = new Storage();
await storage.create();
await NgxStorage.initialize({ driver: storage });
await NgxStorage.set('account', { id: 1 });
```

`IDcfStorageBackend` accepts `get`, `set`, and `remove` with `Promise<unknown>` results, plus
`clear(): Promise<void>`. No adapter or wrapper is required. The surviving storage spec includes
an assignability check and a runtime fixture with Ionic's exact four method signatures.

## Optional encryption

Plain storage is the default. Providing `secret` selects `NgxPassphraseKeyProvider`; providing
`keyProvider` enables encryption with that provider and takes precedence over `secret`.

```typescript
await NgxStorage.initialize({ secret: applicationSuppliedSecret });
// Or explicitly persist a per-browser, non-extractable key in IndexedDB:
await NgxStorage.initialize({ keyProvider: new NgxIndexedDbKeyProvider() });
```

Encryption uses AES-GCM 256 with a fresh 12-byte IV and stores `base64(iv12 || ciphertext-and-tag)`.
Crypto failures never fall back to plaintext writes. Decryption failures return the raw stored
string, preserving legacy plaintext and unreadable ciphertext. Passphrase salt is persisted in the
same backend and reused across provider instances. Clearing removes backend values and resets the
active key provider, even if backend clearing fails.

Configuration is global; initialize it before consumers start. Reinitializing changes configuration
without deleting previous key material. IndexedDB keys require browser support for structured cloning
of `CryptoKey`. Encryption does not protect against scripts running in the page. Supply passphrases
at runtime rather than embedding them in the bundle.

Storage is a leaf module: it imports no shared, component, or rendering-engine code. Crypto and
base64 primitives live in the internal crypto helper; key providers remain available explicitly.

## Usage examples

### Plain storage, no setup

Nothing to configure: the first call uses `localStorage`.

```typescript
import { NgxStorage } from '@decaf-ts/for-angular';

await NgxStorage.set('theme', 'dark');
const theme = await NgxStorage.get('theme'); // 'dark' | null
```

### Storing and reading an object

`set` serializes objects; `get` always returns a string, so parse it where you read it.

```typescript
await NgxStorage.set('prefs', { dense: true, pageSize: 20 });

const raw = await NgxStorage.get('prefs');
let prefs: { dense: boolean; pageSize: number } | null = null;
try {
  prefs = raw ? JSON.parse(raw) : null;
} catch {
  prefs = null; // corrupted value
}
```

### Checking a write

`set` returns `false` when the backend is unavailable or the write throws (quota, blocked storage).

```typescript
if (!(await NgxStorage.set('draft', text))) {
  // keep the draft in memory and warn the user
}
```

### Configuring it in `app.config.ts`

Configuration is global, so run it once in an app initializer, before the consumers read.

```typescript
import { ApplicationConfig, provideAppInitializer } from '@angular/core';
import { NgxStorage } from '@decaf-ts/for-angular';

export const appConfig: ApplicationConfig = {
  providers: [
    // 1. Default: plain localStorage. Nothing to register.

    // 2. Encrypted with a secret you obtain at runtime (user PIN/password or a value from the backend).
    provideAppInitializer(() => NgxStorage.initialize({ secret: getRuntimeSecret() })),
  ],
};
```

### Ionic Storage in `app.config.ts`

Pass the real `Storage` instance. There is no wrapper, and the library does not import Ionic.

```typescript
import { inject, provideAppInitializer } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { NgxStorage } from '@decaf-ts/for-angular';

providers: [
  // register Ionic Storage the way your app already does (for example importProvidersFrom(IonicStorageModule.forRoot()))
  provideAppInitializer(async () => {
    const storage = inject(Storage);
    await storage.create(); // required by Ionic before first use
    await NgxStorage.initialize({ driver: storage });
  }),
];
```

Ionic Storage plus encryption: add `secret` or `keyProvider` to the same call.

```typescript
await NgxStorage.initialize({ driver: storage, secret: getRuntimeSecret() });
```

### Any other backend

Anything with these four methods is accepted. Return values are ignored; a write counts as
successful when the call does not throw.

```typescript
import { IDcfStorageBackend, NgxStorage } from '@decaf-ts/for-angular';

class MemoryBackend implements IDcfStorageBackend {
  private readonly data = new Map<string, string>();
  async get(key: string) {
    return this.data.get(key);
  }
  async set(key: string, value: string) {
    this.data.set(key, value);
  }
  async remove(key: string) {
    this.data.delete(key);
  }
  async clear() {
    this.data.clear();
  }
}

await NgxStorage.initialize({ driver: new MemoryBackend() });
```

### Encrypting with the IndexedDB key

A random, non-extractable AES-GCM key is generated once per browser profile and kept in IndexedDB.
Nothing secret lives in the bundle, but anything running in the page can still call `get`.

```typescript
import { NgxIndexedDbKeyProvider, NgxStorage } from '@decaf-ts/for-angular';

await NgxStorage.initialize({ keyProvider: new NgxIndexedDbKeyProvider() });
```

### Your own key provider

For example a Keychain/Keystore based key on native builds.

```typescript
import { IDcfKeyProvider, NgxStorage } from '@decaf-ts/for-angular';

class KeystoreKeyProvider implements IDcfKeyProvider {
  async getKey(): Promise<CryptoKey> {
    // return an AES-GCM 256 CryptoKey with encrypt/decrypt usages
  }
  async reset(): Promise<void> {
    // drop the cached key and any persisted key material
  }
}

await NgxStorage.initialize({ keyProvider: new KeystoreKeyProvider() });
```

### Back to plain storage

```typescript
await NgxStorage.initialize(); // no secret, no keyProvider: values are stored as given
```

Values written while encryption was on are not decrypted afterwards; `get` returns the stored
ciphertext as is.

### Sign-out

`clear()` removes every value in the backend and resets the key provider.

```typescript
await NgxStorage.clear();
```

## Testing

State is static and shared by a spec file. Initialize it in `beforeEach` with a fresh backend, and
fake the platform when you need to.

```typescript
beforeEach(async () => {
  await NgxStorage.initialize({ driver: new MemoryBackend() });
});

afterEach(() => vi.unstubAllGlobals());

it('survives a blocked localStorage', async () => {
  await NgxStorage.initialize(); // default backend
  vi.stubGlobal('localStorage', undefined);
  expect(await NgxStorage.get('k')).toBeNull();
  expect(await NgxStorage.set('k', 'v')).toBe(false);
});
```

The test runner has no real IndexedDB able to clone a `CryptoKey`: pass a fake `IDBFactory` to
`new NgxIndexedDbKeyProvider(factory)` or use a custom `keyProvider`. The storage spec shows both.

## Files

| File | Role |
| ---- | ---- |
| `NgxStorage.ts` | The async static storage API |
| `NgxPassphraseKeyProvider.ts` | Key derived from a secret you supply (PBKDF2) |
| `NgxIndexedDbKeyProvider.ts` | Non-extractable key kept in IndexedDB |
| `crypto.ts` | Internal WebCrypto and base64 helpers |
| `interfaces.ts` | `IDcfStorageBackend`, `IDcfKeyProvider`, `IDcfStorageOptions` |
| `constants.ts` | Salt label, IV length and IndexedDB names |
