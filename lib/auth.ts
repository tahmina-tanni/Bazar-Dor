import { betterAuth, type BetterAuthOptions } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";

// There is deliberately no fallback: a secret committed to the repo would let anyone forge sessions.
function requireSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET?.trim();
  if (!secret || secret.length < 32 || secret.startsWith("replace-with-")) {
    throw new Error("BETTER_AUTH_SECRET must be set to a random value of at least 32 characters (see .env.example).");
  }
  return secret;
}

function normalizeOrigin(raw: string | undefined): string | undefined {
  const value = raw?.trim();
  if (!value) return undefined;
  const withScheme = /^https?:\/\//i.test(value)
    ? value
    : `${/^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(value) ? "http" : "https"}://${value}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return undefined;
    return parsed.origin;
  } catch {
    return undefined;
  }
}

function isLoopbackOrigin(origin: string): boolean {
  try {
    const { hostname } = new URL(origin);
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1" || hostname === "[::1]";
  } catch {
    return false;
  }
}

function buildUrlAndOriginConfig() {
  const isVercel = process.env.VERCEL === "1" || Boolean(process.env.VERCEL_URL || process.env.VERCEL_BRANCH_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL);
  const explicitOrigins = [
    normalizeOrigin(process.env.BETTER_AUTH_URL),
    normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL),
  ].filter((origin): origin is string => Boolean(origin));

  const vercelOrigins = [
    normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL),
    normalizeOrigin(process.env.VERCEL_BRANCH_URL),
    normalizeOrigin(process.env.VERCEL_URL),
  ].filter((origin): origin is string => Boolean(origin));

  const extraOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
    .split(",")
    .map((entry) => normalizeOrigin(entry))
    .filter((origin): origin is string => Boolean(origin));

  const hostedOrigins = [...explicitOrigins, ...vercelOrigins, ...extraOrigins].filter(
    (origin) => !isVercel || !isLoopbackOrigin(origin)
  );

  const fallbackOrigin = isVercel
    ? hostedOrigins.find((origin) => origin.startsWith("https://")) ?? hostedOrigins[0]
    : explicitOrigins[0] ?? extraOrigins[0] ?? `http://localhost:${process.env.PORT || "3000"}`;

  const isHttps = Boolean(fallbackOrigin?.startsWith("https://")) || isVercel;
  const isLocalHttp = !isVercel && !isHttps;

  const hosts = new Set<string>();
  const origins = new Set<string>();

  for (const origin of isVercel ? hostedOrigins : [...explicitOrigins, ...vercelOrigins, ...extraOrigins]) {
    hosts.add(new URL(origin).host);
    origins.add(origin);
  }
  if (fallbackOrigin) {
    hosts.add(new URL(fallbackOrigin).host);
    origins.add(fallbackOrigin);
  }

  if (isLocalHttp) {
    for (const localHost of ["localhost", "localhost:*", "127.0.0.1", "127.0.0.1:*", "[::1]", "[::1]:*"]) {
      hosts.add(localHost);
    }
    for (const localOrigin of ["http://localhost", "http://localhost:*", "http://127.0.0.1", "http://127.0.0.1:*", "http://[::1]", "http://[::1]:*"]) {
      origins.add(localOrigin);
    }
  }

  return {
    baseURL: {
      allowedHosts: Array.from(hosts),
      fallback: fallbackOrigin,
      protocol: isHttps ? ("https" as const) : ("http" as const),
    },
    trustedOrigins: Array.from(origins),
    isHttps,
  };
}

const { baseURL, trustedOrigins, isHttps } = buildUrlAndOriginConfig();

const socialProviders: NonNullable<BetterAuthOptions["socialProviders"]> = {};
const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
if (googleClientId && googleClientSecret) {
  socialProviders.google = { clientId: googleClientId, clientSecret: googleClientSecret };
}
const githubClientId = process.env.GITHUB_CLIENT_ID?.trim();
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET?.trim();
if (githubClientId && githubClientSecret) {
  socialProviders.github = { clientId: githubClientId, clientSecret: githubClientSecret };
}

export const auth = betterAuth({
  appName: "BazarDor",
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  baseURL,
  trustedOrigins,
  secret: requireSecret(),
  emailAndPassword: { enabled: true, autoSignIn: true },
  socialProviders,
  user: { additionalFields: {} },
  onAPIError: { errorURL: "/signin" },
  advanced: {
    trustedProxyHeaders: true,
    useSecureCookies: isHttps,
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    },
  },
  // Keep nextCookies() last so Server Actions/RSC handle Next.js cookies safely.
  plugins: [nextCookies()],
});
