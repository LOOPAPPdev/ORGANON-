import { Hono } from "hono";
import { getDb } from "@organon/database";
import { storeSheetsCredential } from "./credentials";
import { ADMIN_EMAIL, e2eGuestCredentialVersion, guestProjects } from "./e2e-guest";
import { randomToken, signJson, verifyJson } from "./crypto";
import { adminCredentialVersion, tokenMatches } from "./middleware";
import { buildAuthUrl, exchangeCode, GoogleError, readIdToken, SCOPE_DRIVE, SCOPE_LOGIN, SCOPE_SHEETS, type Fetch } from "./google";
import type { AuthVariables } from "./middleware";
import { clearCookie, cookie, createSession, OAUTH_COOKIE, readCookie, sessionExpiresAt, safeReturnTo, SESSION_COOKIE, SESSION_TTL_S, type OAuthState } from "./session";

const STATE_TTL_S = 600;

/**
 * OAuth routes:
 *  POST /auth/password/login → password-only sign-in (no Google dependency)
 *  GET  /auth/sheets/connect  → incremental consent for Sheets (read) + Drive (read/write), offline refresh token
 *  GET  /auth/google/callback → verifies state + PKCE, checks the allow-list, sets the session
 *  POST /auth/logout
 */
export function createAuthRoutes(deps: { fetch?: Fetch; now?: () => number } = {}) {
  const f = deps.fetch ?? ((...a: Parameters<Fetch>) => fetch(...a));
  const now = deps.now ?? Date.now;
  const auth = new Hono<{ Bindings: { DB: D1Database }; Variables: AuthVariables }>().basePath("/auth");
  const redirectUri = (url: string) => `${new URL(url).origin}/auth/google/callback`;

  auth.post("/password/login", async (c) => {
    const cfg = c.get("cfg");
    if (cfg.auth !== "password" || !cfg.accessPassword || !cfg.sessionSecret) return c.text("Not found", 404);
    const expectedOrigin = new URL(c.req.url).origin;
    const origin = c.req.header("origin");
    if ((origin && origin !== expectedOrigin) || c.req.header("sec-fetch-site") === "cross-site") {
      return c.text("Forbidden", 403);
    }
    if (!(c.req.header("content-type") ?? "").startsWith("application/x-www-form-urlencoded")) {
      return c.text("Unsupported Media Type", 415);
    }
    const form = await c.req.raw.formData().catch(() => null);
    const value = form?.get("password");
    const password = typeof value === "string" ? value : "";
    const returnTo = safeReturnTo(typeof form?.get("returnTo") === "string" ? String(form.get("returnTo")) : null);
    const emailValue = form?.get("email");
    const email = typeof emailValue === "string" ? emailValue.trim().toLowerCase() : "";
    if (email && email !== ADMIN_EMAIL) {
      // Local e2e guest login (development only, see e2e-guest.ts). Same error as a wrong password.
      const ok =
        !!cfg.e2eGuestPassword &&
        password.length <= 4096 &&
        (await tokenMatches(password, cfg.e2eGuestPassword)) &&
        (await guestProjects(c.env.DB, email)).length > 0;
      if (!ok) return c.redirect(`/login?error=invalid_credentials&returnTo=${encodeURIComponent(returnTo)}`, 303);
      const guest = await createSession({ email, provider: "password", credentialVersion: await e2eGuestCredentialVersion(cfg) }, cfg.sessionSecret, now());
      c.header("Set-Cookie", cookie(SESSION_COOKIE, guest, SESSION_TTL_S));
      c.header("Cache-Control", "no-store");
      return c.redirect(returnTo, 303);
    }
    const userValue = form?.get("username");
    const username = typeof userValue === "string" ? userValue.trim() : "";
    // Both checks always run, so a wrong user and a wrong password give the same answer and timing.
    const userOk = !cfg.accessUser || (username.length <= 128 && (await tokenMatches(username, cfg.accessUser)));
    const passOk = password.length <= 4096 && (await tokenMatches(password, cfg.accessPassword));
    if (!userOk || !passOk) {
      return c.redirect(`/login?error=invalid_credentials&returnTo=${encodeURIComponent(returnTo)}`, 303);
    }
    const session = await createSession(
      { email: "admin@abap.local", name: "Administrador", provider: "password", credentialVersion: await adminCredentialVersion(cfg) },
      cfg.sessionSecret, now(),
    );
    c.header("Set-Cookie", cookie(SESSION_COOKIE, session, SESSION_TTL_S));
    c.header("Cache-Control", "no-store");
    return c.redirect(returnTo, 303);
  });

  const start = () =>
    auth.get("/sheets/connect", async (c) => {
      const cfg = c.get("cfg");
      if (!cfg.google || !cfg.sessionSecret || !cfg.tokenKey || cfg.auth !== "password") return c.redirect("/admin/settings", 302);
      if (!c.get("user") || c.get("user")?.access?.kind === "guest")
        return c.redirect("/login?returnTo=%2Fadmin%2Fsettings", 302);
      const st: OAuthState = {
        state: randomToken(),
        verifier: randomToken(48),
        purpose: "sheets",
        returnTo: safeReturnTo(c.req.query("returnTo") ?? "/admin/settings"),
        exp: Math.floor(now() / 1000) + STATE_TTL_S,
      };
      const url = await buildAuthUrl({
        clientId: cfg.google.clientId,
        redirectUri: redirectUri(c.req.url),
        state: st.state,
        verifier: st.verifier,
        scope: `${SCOPE_LOGIN} ${SCOPE_SHEETS} ${SCOPE_DRIVE}`,
        offline: true,
        loginHint: undefined,
      });
      c.header("Set-Cookie", cookie(OAUTH_COOKIE, await signJson(st, cfg.sessionSecret), STATE_TTL_S));
      return c.redirect(url, 302);
    });
  start();

  auth.get("/google/callback", async (c) => {
    const cfg = c.get("cfg");
    const fail = (code: string) => {
      c.header("Set-Cookie", clearCookie(OAUTH_COOKIE), { append: true });
      return c.redirect(`/login?error=${code}`, 302);
    };
    if (!cfg.google || !cfg.sessionSecret || cfg.auth !== "password") return fail("not_configured");
    if (c.req.query("error")) return fail("denied");
    const st = await verifyJson<OAuthState>(readCookie(c.req.header("cookie"), OAUTH_COOKIE), cfg.sessionSecret);
    if (!st || st.exp * 1000 < now() || st.state !== c.req.query("state")) return fail("state");
    if (st.purpose !== "sheets") return fail("not_allowed");
    if (st.purpose === "sheets" && (!c.get("user") || c.get("user")?.access?.kind === "guest")) return fail("not_allowed");
    const code = c.req.query("code");
    if (!code) return fail("denied");
    try {
      const tokens = await exchangeCode({ code, verifier: st.verifier, redirectUri: redirectUri(c.req.url), ...cfg.google }, f);
      if (!tokens.id_token) return fail("oauth");
      const id = readIdToken(tokens.id_token, cfg.google.clientId, now());
      if (!id.emailVerified) return fail("not_allowed");
      if (st.purpose === "sheets") {
        if (!tokens.refresh_token || !tokens.scope.split(" ").includes(SCOPE_SHEETS)) return fail("sheets_scope");
        // Store the scopes Google actually granted (the user may untick Drive on the consent screen).
        await storeSheetsCredential(getDb(c.env.DB), cfg, { email: id.email, scope: tokens.scope, refreshToken: tokens.refresh_token }, new Date(now()).toISOString());
      }
      c.header("Set-Cookie", clearCookie(OAUTH_COOKIE), { append: true });
      return c.redirect(`${st.returnTo}${st.returnTo.includes("?") ? "&" : "?"}connected=1`, 302);
    } catch (e) {
      console.error("oauth callback failed", e instanceof GoogleError ? e.message : e);
      return fail("oauth");
    }
  });

  // Session probe for the re-login dialog. Public path, answers only about the caller's own cookie.
  auth.get("/session", async (c) => {
    const cfg = c.get("cfg");
    const user = c.get("user");
    c.header("Cache-Control", "no-store");
    const askUser = cfg.auth === "password" && !!cfg.accessUser;
    if (!user) return c.json({ active: false, expiresAt: null, askUser });
    const expiresAt = cfg.sessionSecret ? await sessionExpiresAt(readCookie(c.req.header("cookie"), SESSION_COOKIE), cfg.sessionSecret, now()) : null;
    return c.json({ active: true, expiresAt, askUser });
  });

  auth.post("/logout", (c) => {
    c.header("Set-Cookie", clearCookie(SESSION_COOKIE));
    return c.redirect("/login?loggedOut=1", 302);
  });

  return auth;
}
