import { and, desc, eq, sql } from "drizzle-orm";
import { deliverables, deliverableVersions, getDb } from "@organon/database";
import type { DeliverableSource, NewDeliverable } from "../domain/deliverables";
import type { Clock } from "./governance-service";

export class DeliverableError extends Error {
  constructor(
    readonly code: "type_mismatch",
    message: string,
  ) {
    super(message);
  }
}

interface WriteOptions {
  actor: string;
  status: "draft" | "approved";
  /** Same key → same version (a repeated write never duplicates). */
  sourceKey: string;
  runId?: string;
  reviewedBy?: string;
}

/** Versioned deliverables of one project. Versions are immutable; every version has sources. */
export class DeliverableService {
  private readonly db;
  constructor(
    d1: D1Database,
    private readonly clock: Clock,
    private readonly projectId: string,
  ) {
    this.db = getDb(d1);
  }

  /** Latest version of each deliverable, without content. */
  async list() {
    const latest = sql`${deliverableVersions.version} = (select max(v.version) from deliverable_versions v where v.project_id = ${deliverables.projectId} and v.deliverable_id = ${deliverables.id})`;
    return this.db
      .select({
        id: deliverables.id,
        type: deliverables.type,
        title: deliverables.title,
        version: deliverableVersions.version,
        status: deliverableVersions.status,
        runId: deliverableVersions.runId,
        createdBy: deliverableVersions.createdBy,
        createdAt: deliverableVersions.createdAt,
        reviewedBy: deliverableVersions.reviewedBy,
      })
      .from(deliverables)
      .innerJoin(deliverableVersions, and(eq(deliverableVersions.projectId, deliverables.projectId), eq(deliverableVersions.deliverableId, deliverables.id), latest))
      .where(eq(deliverables.projectId, this.projectId))
      .orderBy(deliverables.id);
  }

  async get(id: string, version?: number) {
    const [row] = await this.db
      .select()
      .from(deliverableVersions)
      .innerJoin(deliverables, and(eq(deliverables.projectId, deliverableVersions.projectId), eq(deliverables.id, deliverableVersions.deliverableId)))
      .where(and(eq(deliverableVersions.projectId, this.projectId), eq(deliverableVersions.deliverableId, id), version === undefined ? undefined : eq(deliverableVersions.version, version)))
      .orderBy(desc(deliverableVersions.version))
      .limit(1);
    if (!row) return null;
    const { contentJson, sourcesJson, sourceKey: _k, deliverableId: _d, ...v } = row.deliverable_versions;
    return { id, type: row.deliverables.type, title: row.deliverables.title, ...v, content: JSON.parse(contentJson) as Record<string, unknown>, sources: JSON.parse(sourcesJson) as DeliverableSource[] };
  }

  /** Adds the next version. The version number is computed inside the INSERT, so two writers never share it. */
  async addVersion(input: NewDeliverable, o: WriteOptions): Promise<{ id: string; version: number }> {
    const now = this.clock().toISOString();
    const [current] = await this.db.select({ type: deliverables.type }).from(deliverables).where(and(eq(deliverables.projectId, this.projectId), eq(deliverables.id, input.id)));
    if (current && current.type !== input.type) throw new DeliverableError("type_mismatch", `${input.id} já existe com o tipo ${current.type}.`);
    await this.db.batch([
      this.db.insert(deliverables).values({ projectId: this.projectId, id: input.id, type: input.type, title: input.title, createdBy: o.actor, createdAt: now }).onConflictDoNothing(),
      this.db
        .insert(deliverableVersions)
        .values({
          projectId: this.projectId,
          deliverableId: input.id,
          version: sql`(select coalesce(max(v.version), 0) + 1 from deliverable_versions v where v.project_id = ${this.projectId} and v.deliverable_id = ${input.id})`,
          status: o.status,
          contentJson: JSON.stringify(input.content),
          sourcesJson: JSON.stringify(input.sources),
          sourceKey: o.sourceKey,
          runId: o.runId ?? null,
          createdBy: o.actor,
          createdAt: now,
          reviewedBy: o.reviewedBy ?? null,
          reviewedAt: o.reviewedBy ? now : null,
        })
        .onConflictDoNothing({ target: [deliverableVersions.projectId, deliverableVersions.sourceKey] }),
    ]);
    const [saved] = await this.db
      .select({ id: deliverableVersions.deliverableId, version: deliverableVersions.version })
      .from(deliverableVersions)
      .where(and(eq(deliverableVersions.projectId, this.projectId), eq(deliverableVersions.sourceKey, o.sourceKey)));
    return saved!;
  }
}
