import { AppError } from "./http.js";

const USERNAME_REGEX = /^[A-Za-z0-9_-]{3,24}$/;
const MIN_PASSWORD_CODEPOINTS = 8;
const MAX_PASSWORD_UTF16_LENGTH = 1024;
const PBKDF2_STAGE_ITERATIONS = 100000;

export function toBase64(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  for (let i = 0; i < arr.length; i += 1) {
    binary += String.fromCharCode(arr[i]);
  }
  return btoa(binary);
}

export function toBase64Url(bytes) {
  return toBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function fromBase64(value) {
  if (typeof value !== "string" || !value.trim()) {
    throw new AppError("invalid_encoding", "編碼資料無效。", 400);
  }
  const normalized = value.trim().replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  try {
    return Uint8Array.from(atob(padded), ch => ch.charCodeAt(0));
  } catch {
    throw new AppError("invalid_encoding", "編碼資料無效。", 400);
  }
}

export function randomToken(byteLength = 32) {
  return toBase64Url(crypto.getRandomValues(new Uint8Array(byteLength)));
}

export async function sha256Bytes(value) {
  const data = typeof value === "string" ? new TextEncoder().encode(value) : value;
  const digest = await crypto.subtle.digest("SHA-256", data);
  return new Uint8Array(digest);
}

export async function sha256Base64(value) {
  return toBase64(await sha256Bytes(value));
}

export async function hmacSha256Bytes(secret, message) {
  const keyBytes = typeof secret === "string" ? new TextEncoder().encode(secret) : secret;
  if (!keyBytes || keyBytes.byteLength === 0) {
    throw new AppError("server_misconfigured", "內部驗證金鑰未設定。", 503);
  }
  const msgBytes = typeof message === "string" ? new TextEncoder().encode(message) : message;
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, msgBytes);
  return new Uint8Array(sig);
}

export function constantTimeEqualBytes(left, right) {
  const a = left instanceof Uint8Array ? left : new Uint8Array(left || []);
  const b = right instanceof Uint8Array ? right : new Uint8Array(right || []);
  if (a.length === b.length && typeof crypto?.subtle?.timingSafeEqual === "function") {
    return crypto.subtle.timingSafeEqual(a, b);
  }
  let diff = a.length ^ b.length;
  const maxLen = Math.max(a.length, b.length);
  for (let i = 0; i < maxLen; i += 1) {
    diff |= (a[i] || 0) ^ (b[i] || 0);
  }
  return diff === 0;
}

export function constantTimeEqualStrings(left, right) {
  if (typeof left !== "string" || typeof right !== "string") return false;
  const encoder = new TextEncoder();
  return constantTimeEqualBytes(encoder.encode(left), encoder.encode(right));
}

// Hash both secrets to fixed 32-byte digests first so length differences never leak timing
export async function constantTimeEqualSecrets(left, right) {
  if (typeof left !== "string" || typeof right !== "string") return false;
  const [leftDigest, rightDigest] = await Promise.all([sha256Bytes(left), sha256Bytes(right)]);
  return constantTimeEqualBytes(leftDigest, rightDigest);
}

export function validateUsername(rawUsername) {
  if (typeof rawUsername !== "string") {
    throw new AppError(
      "invalid_username",
      "用 3–24 個英文字母、數字、底線或連字號作為用戶名。",
      400
    );
  }
  const clean = rawUsername.trim();
  if (!USERNAME_REGEX.test(clean)) {
    throw new AppError(
      "invalid_username",
      "用 3–24 個英文字母、數字、底線或連字號作為用戶名。",
      400
    );
  }
  return clean;
}

export function validatePassword(rawPassword, fieldMessage = "密碼至少需要 8 個字元，且不可超過 1024 個字元。") {
  if (typeof rawPassword !== "string" || !rawPassword.trim()) {
    throw new AppError("invalid_password", fieldMessage, 400);
  }
  const codepointLength = [...rawPassword].length;
  if (codepointLength < MIN_PASSWORD_CODEPOINTS || rawPassword.length > MAX_PASSWORD_UTF16_LENGTH) {
    throw new AppError("invalid_password", fieldMessage, 400);
  }
  return rawPassword;
}

export async function hashPasswordV2(password, salt) {
  const saltBytes = salt instanceof Uint8Array ? salt : new Uint8Array(salt);
  if (saltBytes.length !== 32) {
    throw new AppError(
      "password_upgrade_required",
      "此帳戶需先升級密碼，請開啟 /api/auth/upgrade。",
      409
    );
  }
  const passwordKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const firstStage = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes.subarray(0, 16),
      iterations: PBKDF2_STAGE_ITERATIONS,
      hash: "SHA-256"
    },
    passwordKey,
    256
  );
  const secondKey = await crypto.subtle.importKey("raw", firstStage, "PBKDF2", false, ["deriveBits"]);
  const secondStage = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes.subarray(16, 32),
      iterations: PBKDF2_STAGE_ITERATIONS,
      hash: "SHA-256"
    },
    secondKey,
    256
  );
  return new Uint8Array(secondStage);
}

export async function createUpgradeChallengeToken(secret, username, now = Date.now()) {
  const normalized = String(username || "").trim().toLowerCase();
  const expiresAt = now + 10 * 60 * 1000;
  const payload = `${normalized}|${expiresAt}`;
  const sig = toBase64Url(await hmacSha256Bytes(secret, `upgrade-challenge:${payload}`));
  return `${expiresAt}.${sig}`;
}

export async function verifyUpgradeChallengeToken(secret, username, token, now = Date.now()) {
  if (typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [expiresRaw, sig] = parts;
  if (!/^\d{1,16}$/.test(expiresRaw)) return false;
  const expiresAt = Number(expiresRaw);
  if (!Number.isSafeInteger(expiresAt) || expiresAt < now) return false;
  const normalized = String(username || "").trim().toLowerCase();
  const expectedSig = toBase64Url(
    await hmacSha256Bytes(secret, `upgrade-challenge:${normalized}|${expiresAt}`)
  );
  return constantTimeEqualStrings(sig, expectedSig);
}

export async function deriveDummyLegacySaltBase64(secret, username) {
  const bytes = await hmacSha256Bytes(
    secret,
    `dummy-legacy-salt:${String(username || "").trim().toLowerCase()}`
  );
  return toBase64(bytes.subarray(0, 16));
}

const RESET_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 chars (5 bits/char, no 0/O/1/I)

export function generateResetCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  let raw = "";
  for (let i = 0; i < 12; i += 1) {
    raw += RESET_CODE_ALPHABET[bytes[i] & 31];
  }
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

export function normalizeResetCode(value) {
  return String(value ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

export async function hashResetCode(rawCode, requestId) {
  return sha256Base64(`chatdog-reset-code:${requestId}:${normalizeResetCode(rawCode)}`);
}

