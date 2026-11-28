// Screen lock for the API keys screen: the phone's Face ID / fingerprint (or its PIN) through WebAuthn.
// It only gates the screen; the keys themselves are stored as plain settings on the phone.
import { t } from "./i18n.js";

export function toBase64Url(bytes) {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromBase64Url(text) {
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((text.length + 3) % 4);
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

export function buildCreateOptions(challenge, userId) {
  return {
    challenge,
    rp: { name: "RoTranslator" },
    user: { id: userId, name: "RoTranslator", displayName: "RoTranslator" },
    pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
    authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged" },
    timeout: 60000,
  };
}

export function buildGetOptions(challenge, credentialId) {
  return {
    challenge,
    allowCredentials: [{ type: "public-key", id: credentialId }],
    userVerification: "required",
    timeout: 60000,
  };
}

export function maskKey(key) {
  if (!key) return t("notSet");
  return `${key.slice(0, 7)}…${key.slice(-4)}`;
}

const random = (n) => crypto.getRandomValues(new Uint8Array(n));

export async function isLockAvailable() {
  try {
    return Boolean(await globalThis.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable?.());
  } catch {
    return false;
  }
}

export async function createLock() {
  const credential = await navigator.credentials.create({ publicKey: buildCreateOptions(random(32), random(16)) });
  return toBase64Url(new Uint8Array(credential.rawId));
}

export async function unlock(credentialIdB64) {
  try {
    const credential = await navigator.credentials.get({ publicKey: buildGetOptions(random(32), fromBase64Url(credentialIdB64)) });
    return Boolean(credential);
  } catch {
    return false;
  }
}
