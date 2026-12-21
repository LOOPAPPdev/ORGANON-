import { googleCredentials, type Db } from "@organon/database";
import type { AppConfig } from "./config";
import { encrypt } from "./crypto";

/** Id of the single Google connection used for Sheets and Drive (same row as `CREDENTIAL_ID`). */
export const SHEETS_CREDENTIAL_ID = "sheets";

/** Stores the Google refresh token encrypted (AES-GCM with TOKEN_ENCRYPTION_KEY). Never sent to the browser. */
export async function storeSheetsCredential(db: Db, cfg: AppConfig, p: { email: string; scope: string; refreshToken: string }, now: string) {
  if (!cfg.tokenKey) throw new Error("TOKEN_ENCRYPTION_KEY not configured");
  const sealed = await encrypt(p.refreshToken, cfg.tokenKey);
  const row = { id: SHEETS_CREDENTIAL_ID, email: p.email, scope: p.scope, ...sealed, updatedAt: now };
  await db.insert(googleCredentials).values(row).onConflictDoUpdate({ target: googleCredentials.id, set: row });
}
