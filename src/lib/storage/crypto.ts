/** @module lib/storage/crypto Shared WebCrypto and binary conversion helpers. */
import { DCF_STORAGE_BASE64_CHUNK_SIZE } from './constants';

/** Resolves WebCrypto or fails closed when it is unavailable. */
export function getSubtle(): SubtleCrypto {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new DOMException('WebCrypto is unavailable', 'NotSupportedError');
  return subtle;
}

/** Encodes bytes without exceeding the argument limit for large stored values. */
export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += DCF_STORAGE_BASE64_CHUNK_SIZE) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + DCF_STORAGE_BASE64_CHUNK_SIZE));
  }
  return btoa(binary);
}

/** Decodes a base64 payload to bytes. */
export function base64ToBytes(value: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}
