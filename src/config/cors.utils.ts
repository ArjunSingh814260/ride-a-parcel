import { env } from "@/config/env.config";

const parseCommaSeparated = (raw: string): string[] =>
  raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const devDefaultOrigins = (): string[] => [
  "http://localhost:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://127.0.0.1:3000",
];

const isPrivateOrLocalHostname = (host: string): boolean => {
  const h = host.toLowerCase();
  if (h === "localhost") {
    return true;
  }
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
  if (!m) {
    return false;
  }
  const parts = [m[1], m[2], m[3], m[4]].map((x) => parseInt(x, 10));
  if (parts.some((n) => Number.isNaN(n) || n > 255)) {
    return false;
  }
  const [a, b] = parts;
  if (a === 10) {
    return true;
  }
  if (a === 172 && b >= 16 && b <= 31) {
    return true;
  }
  if (a === 192 && b === 168) {
    return true;
  }
  if (a === 127) {
    return true;
  }
  return false;
};

/**
 * True if this Origin header may call the API. In non-production, allows LAN IPs
 * (e.g. Vite with host: true → http://192.168.x.x:5173) in addition to getAllowedOrigins().
 */
export const isCorsOriginAllowed = (origin: string | undefined): boolean => {
  if (!origin) {
    return true;
  }
  const allowed = getAllowedOrigins();
  if (allowed.includes(origin)) {
    return true;
  }
  if (env.NODE_ENV === "production") {
    return false;
  }
  try {
    const u = new URL(origin);
    if (u.protocol !== "http:" && u.protocol !== "https:") {
      return false;
    }
    return isPrivateOrLocalHostname(u.hostname);
  } catch {
    return false;
  }
};

/**
 * Origins allowed for browser CORS (API + Socket.io).
 * In development, common Vite ports are included so the SPA can call the API.
 */
export const getAllowedOrigins = (): string[] => {
  const configured = parseCommaSeparated(env.CORS_ORIGIN);
  if (env.NODE_ENV === "production") {
    return configured.length > 0 ? configured : ["http://localhost:3000"];
  }
  return [...new Set([...devDefaultOrigins(), ...configured])];
};

/**
 * Base URL for Stripe Connect return/refresh (user lands on the frontend app).
 */
export const getStripeOnboardingBaseUrl = (): string => {
  const allowed = getAllowedOrigins();
  const frontend =
    allowed.find((o) => o.includes(":5173") || o.includes(":4173")) ||
    allowed.find((o) => o.includes("localhost"));
  return frontend || allowed[0] || "http://localhost:5173";
};
