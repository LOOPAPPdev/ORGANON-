import { describe, expect, it } from "vitest";
import { AREAS, EVIDENCE_KINDS, FLAGS, PRIORITIES, STATUSES, TOKEN_ROLES } from "../src";

describe("@organon/types", () => {
  it("keeps the ABAP governance vocabulary verbatim and in order", () => {
    expect(STATUSES).toEqual(["NOT STARTED", "IN PROGRESS", "BLOCKED", "PREPARED", "IN REVIEW", "APPROVED", "VERIFIED", "DONE"]);
    expect(PRIORITIES).toEqual(["Critical", "High", "Medium", "Low"]);
    expect(AREAS).toHaveLength(6);
    expect(FLAGS).toEqual(["BLOCKED", "NO EVIDENCE", "DEP PENDING", "OVERDUE"]);
    expect(EVIDENCE_KINDS).toEqual(["link", "commit", "file", "text"]);
    expect(TOKEN_ROLES).toEqual(["read", "write"]);
  });
});
