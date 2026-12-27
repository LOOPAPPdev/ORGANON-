import { describe, expect, it } from "vitest";
import type { AppUser } from "@organon/types";
import { ACTIONS, assertCan, assertProjectAccess, can, ForbiddenError, homeFor, roleOf, STAFF_HOME, ROLE_MATRIX, ROLES } from "../src";

const staff: AppUser = { email: "admin@abap.local", mode: "password", access: { kind: "staff" } };
const dev: AppUser = { email: "local-dev", mode: "dev", access: { kind: "staff" } };
const guestY: AppUser = { email: "cliente@example.com", mode: "password", access: { kind: "guest", projects: ["prj-02-y"] } };
const tokenRead: AppUser = { email: "token:a (x)", mode: "token", role: "read" };
const tokenWrite: AppUser = { email: "token:b (x)", mode: "token", role: "write" };
const machine: AppUser = { email: "machine:api-token", mode: "machine", role: "read" };

describe("Feature: roles come from the ABAP user model (no new roles)", () => {
  it("maps every ABAP mode/role/access to one role", () => {
    expect(roleOf(staff)).toBe("staff");
    expect(roleOf(dev)).toBe("staff");
    expect(roleOf({ email: "public@abap.local", mode: "public", access: { kind: "staff" } })).toBe("staff");
    expect(roleOf(guestY)).toBe("guest");
    expect(roleOf(tokenRead)).toBe("token:read");
    expect(roleOf(tokenWrite)).toBe("token:write");
    expect(roleOf(machine)).toBe("machine");
    expect(roleOf(null)).toBe("anonymous");
    expect(roleOf({ email: "x@y.z", mode: "password", access: { kind: "none" } })).toBe("anonymous");
    expect(Object.keys(ROLE_MATRIX).sort()).toEqual([...ROLES].sort());
  });

  it("only staff deletes projects, completes activities (DONE/VERIFIED), approves runs, manages clients, tokens and settings", () => {
    for (const a of ["project.delete", "activity.complete", "run.approve", "process.run", "client.manage", "tokens.manage", "settings.manage"] as const) {
      expect(can(staff, a)).toBe(true);
      for (const u of [tokenWrite, tokenRead, machine, guestY, null]) expect(can(u, a)).toBe(false);
    }
  });

  it("read tokens and the machine token only read", () => {
    for (const a of ACTIONS) {
      const isRead = a.endsWith(".read");
      expect(can(tokenRead, a)).toBe(isRead);
      expect(can(machine, a)).toBe(isRead);
    }
  });

  it("guests only read the studio of their own projects", () => {
    expect(can(guestY, "studio.read", { projectId: "prj-02-y" })).toBe(true);
    expect(can(guestY, "studio.read", { projectId: "prj-01-x" })).toBe(false);
    expect(can(guestY, "activity.read", { projectId: "prj-02-y" })).toBe(false);
    expect(homeFor(guestY.access!)).toBe("/projects/prj-02-y/studio");
    expect(homeFor(staff.access!)).toBe("/hub");
    expect(STAFF_HOME).toBe("/hub");
  });
});

describe("Feature: project isolation", () => {
  it("GIVEN a user without access to project X WHEN asserting access to X THEN ForbiddenError (403)", () => {
    let err: unknown;
    try {
      assertProjectAccess(guestY, "prj-01-x");
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(ForbiddenError);
    expect((err as ForbiddenError).status).toBe(403);
    expect((err as ForbiddenError).code).toBe("forbidden_project");
    expect(() => assertProjectAccess(null, "prj-01-x")).toThrow(ForbiddenError);
    expect(() => assertProjectAccess(guestY, "prj-02-y")).not.toThrow();
    expect(() => assertProjectAccess(staff, "prj-01-x")).not.toThrow();
  });

  it("assertCan distinguishes a forbidden action from a forbidden project", () => {
    expect(() => assertCan(guestY, "studio.read", { projectId: "prj-01-x" })).toThrow(expect.objectContaining({ code: "forbidden_project" }));
    expect(() => assertCan(tokenRead, "activity.write", { projectId: "prj-01-x" })).toThrow(expect.objectContaining({ code: "forbidden_action" }));
  });
});
