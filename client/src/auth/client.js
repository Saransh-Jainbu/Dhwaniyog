import { createAuthClient } from "@neon/auth";
import { BetterAuthVanillaAdapter } from "@neon/auth/vanilla/adapters";

const url = import.meta.env.VITE_NEON_AUTH_URL;
if (!url) {
  throw new Error("Neon Auth is not configured. Copy client/.env.example to client/.env and set VITE_NEON_AUTH_URL.");
}

// The app and Neon Auth run on different origins, so the session cookie must be sent cross-origin.
export const authClient = createAuthClient(url, {
  adapter: BetterAuthVanillaAdapter({ fetchOptions: { credentials: "include" } }),
});

// Every SDK call returns { data, error } but may also throw on HTTP errors; normalise to one shape.
export async function call(fn) {
  try {
    const { data, error } = await fn();
    return error ? { error } : { data };
  } catch (error) {
    return { error };
  }
}

const MESSAGES = {
  INVALID_EMAIL_OR_PASSWORD: "Invalid email or password",
  USER_ALREADY_EXISTS: "An account with this email already exists. Sign in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account with this email already exists. Sign in instead.",
  PASSWORD_TOO_SHORT: "Use a password of at least 8 characters.",
  INVALID_OTP: "That code is not right. Check the email and try again.",
  OTP_EXPIRED: "That code has expired. Send a new one.",
  TOO_MANY_ATTEMPTS: "Too many attempts. Send a new code.",
  EMAIL_NOT_VERIFIED: "Verify your email first.",
};
// Raw Better Auth code lives on error.error.code when the SDK throws; on error.code otherwise.
export const authCode = (error) => error?.error?.code || error?.code;
export const authMessage = (error, fallback) =>
  MESSAGES[authCode(error)] || (error?.status === 429 ? "Too many attempts. Wait a minute and try again." : null) || error?.message || fallback;

// JWT for our API. Neon Auth puts it in session.token (from the set-auth-jwt header) and the SDK
// caches the session until shortly before the 15-minute token expires.
// (Don't use authClient.token(): the SDK routes it through that same session cache.)
const claimsOf = (jwt) => {
  try { return JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); } catch { return null; }
};
const usable = (jwt) => {
  const exp = typeof jwt === "string" && claimsOf(jwt)?.exp;
  return Boolean(exp && exp * 1000 - 30_000 > Date.now());
};
const sessionToken = async (fetchOptions) =>
  (await call(() => authClient.getSession(fetchOptions && { fetchOptions }))).data?.session?.token;

// Fallback: ask Neon Auth's /token endpoint directly (bypasses the SDK's session cache).
async function directToken() {
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/token`, { credentials: "include" });
    return res.ok ? (await res.json()).token : null;
  } catch { return null; }
}

let forceNext = false;
// After email verification etc., skip the cached session so the next token has fresh claims.
export function clearToken() { forceNext = true; }
export async function getToken() {
  let token = forceNext ? null : await sessionToken();
  if (!usable(token)) token = await sessionToken({ headers: { "X-Force-Fetch": "1" } });
  if (!usable(token)) token = await directToken();
  forceNext = false;
  return usable(token) ? token : null;
}
