export const RAW_SECRET_VALUE =
  /^(sk-|sk_live_|sk_test_|rk_live_|ghp_|gho_|ghu_|ghs_|ghr_|github_pat_|glpat-|xox[baprs]-|AKIA|ASIA|AIza|ya29\.|npm_|pypi-|eyJ|-----BEGIN |Bearer )/i;

export const HIGH_ENTROPY_SECRET =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z0-9+/=_-]{40,}$/;

export const MAX_CREDENTIAL_KEY_LENGTH = 120;

export const MAX_PROVIDER_LENGTH = 120;

const CREDENTIAL_TOKEN = /^\$\{credential:([^}]*)\}$/;
const SECRET_REF_TOKEN = /^secretRef:(.*)$/i;
const PLAIN_REFERENCE_NAME = /^[^\s${}]+$/;
const CREDENTIAL_KEY = /^[A-Za-z0-9._:-]+$/;
const PROVIDER = /^[a-z0-9._-]+$/;

export function looksLikeRawSecret(value: string): boolean {
  const trimmed = value.trim();
  return RAW_SECRET_VALUE.test(trimmed) || HIGH_ENTROPY_SECRET.test(trimmed);
}

export function extractSecretReferenceName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed.length) return null;
  const credential = CREDENTIAL_TOKEN.exec(trimmed);
  if (credential) return credential[1].trim();
  const secretRef = SECRET_REF_TOKEN.exec(trimmed);
  if (secretRef) return secretRef[1].trim();
  return null;
}

export function isSecretReference(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed.length) return false;
  const name = extractSecretReferenceName(trimmed);
  if (name === null || !name.length) return false;
  if (!PLAIN_REFERENCE_NAME.test(name)) return false;
  return !looksLikeRawSecret(name);
}

export function isValidCredentialKey(value: string): boolean {
  const trimmed = value.trim();
  return (
    trimmed.length > 0 &&
    trimmed.length <= MAX_CREDENTIAL_KEY_LENGTH &&
    CREDENTIAL_KEY.test(trimmed)
  );
}

export function isValidProvider(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return (
    normalized.length > 0 &&
    normalized.length <= MAX_PROVIDER_LENGTH &&
    PROVIDER.test(normalized)
  );
}
