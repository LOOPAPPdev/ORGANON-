/** Clock used by every service (injectable in tests). */
export type Clock = () => Date;

/** Permission of a personal API token (ADR-009 of the ABAP). Sessions and the dev bypass act as "write". */
export const TOKEN_ROLES = ["read", "write"] as const;
export type TokenRole = (typeof TOKEN_ROLES)[number];

/** Who is signed in, for access decisions. Staff = e-mail in ALLOWED_EMAILS. Guests = invited people (studio only). */
export type Access = { kind: "staff" } | { kind: "guest"; projects: readonly string[] } | { kind: "none" };

/** How the caller authenticated (same values as the ABAP). */
export type AuthUserMode = "public" | "password" | "dev" | "machine" | "token";

export interface AppUser {
  email: string;
  name?: string;
  /**
   * "dev" = local bypass (development without Google configured); "machine" = ABAP_API_TOKEN (read-only automation);
   * "token" = personal API token (ADR-009), used by the MCP endpoint.
   */
  mode: AuthUserMode;
  /** Permission for token callers (MCP tools check it). Sessions and the dev bypass act as "write". */
  role?: TokenRole;
  /** Studio access (ADR-011): staff (ALLOWED_EMAILS) or guest limited to the studio of invited projects. */
  access?: Access;
}
