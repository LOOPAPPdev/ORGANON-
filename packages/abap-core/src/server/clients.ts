import { and, asc, eq, notExists, sql } from "drizzle-orm";
import { z } from "zod";
import { clientMembers, clientProjects, clients, deliverables, getDb, processVersions, projectEvents, projects, runs } from "@organon/database";
import type { Clock } from "./governance-service";

export const newClientSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "use minúsculas, números e hífens").min(2).max(60),
  name: z.string().trim().min(2).max(120),
});
export const clientMemberSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(200)),
  role: z.enum(["owner", "participant", "consultant"]),
});

export class ClientError extends Error {
  constructor(
    readonly code: "not_found" | "client_exists" | "client_locked",
    message: string,
  ) {
    super(message);
  }
}

/**
 * Clients (tenants), their projects and members. Membership is a record: it does NOT open the app to the person.
 * Access still comes from the staff login or from the studio invitation of each project.
 */
export class ClientService {
  private readonly db;
  constructor(
    d1: D1Database,
    private readonly clock: Clock,
  ) {
    this.db = getDb(d1);
  }
  private now = () => this.clock().toISOString();

  list() {
    return this.db.select({ id: clients.id, name: clients.name }).from(clients).orderBy(asc(clients.name));
  }

  async get(id: string) {
    const [c] = await this.db.select().from(clients).where(eq(clients.id, id));
    if (!c) throw new ClientError("not_found", `Cliente ${id} não existe.`);
    return c;
  }

  async create(input: z.infer<typeof newClientSchema>, actor: string) {
    const r = await this.db.insert(clients).values({ ...input, createdBy: actor, createdAt: this.now() }).onConflictDoNothing().returning();
    if (!r[0]) throw new ClientError("client_exists", `Já existe um cliente com o identificador ${input.id}.`);
    return r[0];
  }

  projects(clientId: string) {
    return this.db
      .select({ id: projects.id, code: projects.code, name: projects.name })
      .from(clientProjects)
      .innerJoin(projects, eq(projects.id, clientProjects.projectId))
      .where(eq(clientProjects.clientId, clientId))
      .orderBy(asc(projects.code), asc(projects.id));
  }

  async ofProject(projectId: string) {
    const [c] = await this.db
      .select({ id: clients.id, name: clients.name })
      .from(clientProjects)
      .innerJoin(clients, eq(clients.id, clientProjects.clientId))
      .where(eq(clientProjects.projectId, projectId));
    return c ?? null;
  }

  /** Links a project to a client. Locked after the first run or deliverable: moving it would mix two clients' history. */
  async linkProject(projectId: string, clientId: string, actor: string) {
    await this.get(clientId);
    const now = this.now();
    const unused = and(
      notExists(this.db.select({ x: sql`1` }).from(runs).where(eq(runs.projectId, projectId))),
      notExists(this.db.select({ x: sql`1` }).from(deliverables).where(eq(deliverables.projectId, projectId))),
      notExists(this.db.select({ x: sql`1` }).from(processVersions).where(eq(processVersions.projectId, projectId))),
    );
    const changed = await this.db
      .insert(clientProjects)
      .values({ projectId, clientId, linkedBy: actor, linkedAt: now })
      .onConflictDoUpdate({ target: clientProjects.projectId, set: { clientId, linkedBy: actor, linkedAt: now }, setWhere: and(sql`${clientProjects.clientId} <> ${clientId}`, unused) })
      .returning();
    const current = await this.ofProject(projectId);
    if (current?.id !== clientId) throw new ClientError("client_locked", "Este projeto já tem execuções, entregáveis ou processos de outro cliente. O vínculo não muda.");
    if (changed.length) await this.db.insert(projectEvents).values({ projectId, actor, action: "project.client", detail: clientId, at: now });
    return current;
  }

  members(clientId: string) {
    return this.db.select().from(clientMembers).where(eq(clientMembers.clientId, clientId)).orderBy(asc(clientMembers.email));
  }

  async setMember(clientId: string, input: z.infer<typeof clientMemberSchema>, actor: string) {
    await this.get(clientId);
    const row = { role: input.role, status: "active", addedBy: actor, addedAt: this.now(), revokedBy: null, revokedAt: null };
    const [m] = await this.db
      .insert(clientMembers)
      .values({ clientId, email: input.email, ...row })
      .onConflictDoUpdate({ target: [clientMembers.clientId, clientMembers.email], set: row })
      .returning();
    return m!;
  }

  async revokeMember(clientId: string, email: string, actor: string) {
    const [m] = await this.db
      .update(clientMembers)
      .set({ status: "revoked", revokedBy: actor, revokedAt: this.now() })
      .where(and(eq(clientMembers.clientId, clientId), eq(clientMembers.email, email), eq(clientMembers.status, "active")))
      .returning();
    if (!m) throw new ClientError("not_found", "Pessoa sem vínculo ativo com este cliente.");
    return m;
  }
}
