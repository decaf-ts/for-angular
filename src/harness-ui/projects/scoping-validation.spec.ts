import {
  HIGH_ENTROPY_SECRET,
  MAX_CREDENTIAL_KEY_LENGTH,
  MAX_PROVIDER_LENGTH,
  RAW_SECRET_VALUE,
  extractSecretReferenceName,
  isSecretReference,
  isValidCredentialKey,
  isValidProvider,
  looksLikeRawSecret,
} from "@decaf-ts/for-angular/harness-ui";

/**
 * Mixed-case + digit reference name long enough (42 chars) to be caught by the
 * high-entropy heuristic without matching the well-known-prefix list.
 */
const HIGH_ENTROPY_NAME = "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789ABCDef";

const REJECTED_REFERENCES = [
  "secretRef:" + "ghp_" + "abcdefghijklmnopqrstuvwxyz0123456789",
  "secretRef:sk-live-abcdefghijklmnopqrstuvwxyz",
  "secretRef:" + "sk_" + "live_abcdefghijklmnopqrstuvwxyz",
  "${credential:sk-abcdefghijklmnopqrstuvwxyz}",
  "${credential:AKIAIOSFODNN7EXAMPLE}",
  "secretRef:${credential:X}",
  "${credential:${credential:X}}",
  "secretRef:",
  "secretRef:   ",
  "",
  "   ",
  `secretRef:${HIGH_ENTROPY_NAME}`,
  `\${credential:${HIGH_ENTROPY_NAME}}`,
];

const ACCEPTED_REFERENCES = [
  "secretRef:MY_KEY",
  "${credential:MY_KEY}",
  "  secretRef:MY_KEY  ",
  "${credential:MY.KEY-1:2_3}",
];

describe("scoping-validation", () => {
  describe("isSecretReference", () => {
    it.each(REJECTED_REFERENCES)("rejects %p", (value) => {
      expect(isSecretReference(value)).toBe(false);
    });

    it.each(ACCEPTED_REFERENCES)("accepts %p", (value) => {
      expect(isSecretReference(value)).toBe(true);
    });

    it("rejects non-string input", () => {
      expect(isSecretReference(undefined)).toBe(false);
      expect(isSecretReference(null)).toBe(false);
      expect(isSecretReference(42)).toBe(false);
      expect(isSecretReference({ secretRef: "MY_KEY" })).toBe(false);
    });

    it("rejects a 40+ character mixed-case + digit high-entropy name", () => {
      expect(HIGH_ENTROPY_NAME.length).toBeGreaterThanOrEqual(40);
      expect(HIGH_ENTROPY_SECRET.test(HIGH_ENTROPY_NAME)).toBe(true);
      expect(isSecretReference(`secretRef:${HIGH_ENTROPY_NAME}`)).toBe(false);
      expect(
        isSecretReference(`\${credential:${HIGH_ENTROPY_NAME}}`)
      ).toBe(false);
    });
  });

  describe("extractSecretReferenceName", () => {
    it("extracts the name from both reference syntaxes", () => {
      expect(extractSecretReferenceName("secretRef:MY_KEY")).toBe("MY_KEY");
      expect(extractSecretReferenceName("  ${credential:MY_KEY}  ")).toBe(
        "MY_KEY"
      );
      expect(extractSecretReferenceName("secretRef:   ")).toBe("");
    });

    it("returns null for plain values and non-strings", () => {
      expect(extractSecretReferenceName("plain-value")).toBeNull();
      expect(extractSecretReferenceName("")).toBeNull();
      expect(extractSecretReferenceName("   ")).toBeNull();
      expect(extractSecretReferenceName(undefined)).toBeNull();
    });
  });

  describe("looksLikeRawSecret", () => {
    it.each([
      "ghp_" + "abcdefghijklmnopqrstuvwxyz0123456789",
      "sk-live-abcdefghijklmnopqrstuvwxyz",
      "AKIAIOSFODNN7EXAMPLE",
      "Bearer abcdefghijklmnopqrstuvwxyz",
      "eyJhbGciOiJIUzI1NiJ9.payload.signature",
      "-----BEGIN PRIVATE KEY-----",
      HIGH_ENTROPY_NAME,
    ])("flags %p as a raw secret", (value) => {
      expect(looksLikeRawSecret(value)).toBe(true);
    });

    it.each(["MY_KEY", "openai.api-key_1", "secretref"])(
      "does not flag reference name %p",
      (value) => {
        expect(looksLikeRawSecret(value)).toBe(false);
      }
    );

    it("exposes the raw-secret pattern as a RegExp", () => {
      expect(RAW_SECRET_VALUE).toBeInstanceOf(RegExp);
    });
  });

  describe("isValidCredentialKey", () => {
    it("accepts the 120-character boundary and rejects 121 characters", () => {
      expect(isValidCredentialKey("A".repeat(MAX_CREDENTIAL_KEY_LENGTH))).toBe(
        true
      );
      expect(
        isValidCredentialKey("A".repeat(MAX_CREDENTIAL_KEY_LENGTH + 1))
      ).toBe(false);
    });

    it("rejects shapes outside [A-Za-z0-9._:-]", () => {
      expect(isValidCredentialKey("bad key")).toBe(false);
      expect(isValidCredentialKey("a/b")).toBe(false);
      expect(isValidCredentialKey("a$b")).toBe(false);
      expect(isValidCredentialKey("")).toBe(false);
      expect(isValidCredentialKey("   ")).toBe(false);
    });

    it("accepts dotted, dashed, underscored, and colon-scoped keys", () => {
      expect(isValidCredentialKey("  MY.KEY:1-2_3  ")).toBe(true);
    });
  });

  describe("isValidProvider", () => {
    it("normalizes case and accepts a custom id", () => {
      expect(isValidProvider("Jira")).toBe(true);
      expect(isValidProvider("acme-crm_v2")).toBe(true);
      expect(isValidProvider("MY.Provider")).toBe(true);
    });

    it("rejects whitespace, path separators, and other punctuation", () => {
      expect(isValidProvider("bad provider")).toBe(false);
      expect(isValidProvider("jira/evil")).toBe(false);
      expect(isValidProvider("jira?evil")).toBe(false);
      expect(isValidProvider("")).toBe(false);
    });

    it("accepts the 120-character boundary and rejects 121 characters", () => {
      expect(isValidProvider("P".repeat(MAX_PROVIDER_LENGTH))).toBe(true);
      expect(isValidProvider("P".repeat(MAX_PROVIDER_LENGTH + 1))).toBe(false);
    });
  });
});
