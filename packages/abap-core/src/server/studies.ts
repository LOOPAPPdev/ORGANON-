import { and, eq, sql } from "drizzle-orm";
import { getDb, projectEvents, projectModels } from "@organon/database";
import { applyCommand, newStudy, StudyError, STUDY_ID, studySchema, type Study, type StudyCommand, type StudyErrorCode } from "../domain/sts5";
import type { Clock } from "./governance-service";

export const STATUS: Record<StudyErrorCode, 400 | 404 | 409> = { invalid_study: 400, limit: 400, not_found: 404, blocked: 409, in_use: 409, stale: 409, busy: 409 };

/** Another writer changed the study first. Nothing was written. */
const lostRace = (e: unknown): boolean => e instanceof Error && (/constraint/i.test(e.message) || lostRace(e.cause));

/** The STS5 study of one project (SYS-01 in project_models). Commands only; every write is audited. */
export class StudyService {
  private readonly db;
  constructor(
    d1: D1Database,
    private readonly clock: Clock,
    private readonly projectId: string,
  ) {
    this.db = getDb(d1);
  }

  async get(): Promise<{ study: Study; updatedAt: string; updatedBy: string } | null> {
    const [r] = await this.db.select().from(projectModels).where(and(eq(projectModels.projectId, this.projectId), eq(projectModels.id, STUDY_ID)));
    if (!r) return null;
    const parsed = studySchema.safeParse(JSON.parse(r.dataJson));
    if (!parsed.success) throw new StudyError("invalid_study", "O estudo gravado está fora do formato.");
    return { study: parsed.data, updatedAt: r.updatedAt, updatedBy: r.updatedBy };
  }

  /** Applies one command to the latest study. If someone writes in between, reads again and reapplies. */
  async apply(projectName: string, command: StudyCommand, actor: string): Promise<Study> {
    for (let i = 0; i < 10; i++) {
      const current = (await this.get())?.study ?? null;
      const next = applyCommand(current ?? newStudy(projectName), command);
      try {
        await this.write(current, next, command, actor);
        return next;
      } catch (e) {
        if (!lostRace(e)) throw e;
      }
    }
    throw new StudyError("busy", "O estudo está mudando agora. Tente de novo.");
  }

  private write(current: Study | null, next: Study, c: StudyCommand, actor: string) {
    const now = this.clock().toISOString();
    const mine = and(eq(projectModels.projectId, this.projectId), eq(projectModels.id, STUDY_ID));
    const detail = `${STUDY_ID} r${next.revision}: ${c.op === "set" ? c.section : c.op === "add" ? `${c.list} + ${next[c.list].at(-1)!.id}` : `${c.list} − ${c.id}`}`;
    const event = { projectId: this.projectId, actor, action: current ? "study.changed" : "study.created", detail, at: now };
    const dataJson = JSON.stringify(next);
    if (!current)
      return this.db.batch([
        this.db.insert(projectModels).values({ projectId: this.projectId, id: STUDY_ID, kind: "system", title: next.title, dataJson, source: "sts5", createdAt: now, updatedAt: now, updatedBy: actor }),
        this.db.insert(projectEvents).values(event),
      ]);
    // If the revision moved, the sub-select is NULL, the NOT NULL column refuses it and the whole batch is undone.
    const guard = sql<string>`(select project_id from project_models where project_id = ${this.projectId} and id = ${STUDY_ID} and json_extract(data_json, '$.revision') = ${current.revision})`;
    return this.db.batch([this.db.insert(projectEvents).values({ ...event, projectId: guard as unknown as string }), this.db.update(projectModels).set({ dataJson, updatedAt: now, updatedBy: actor }).where(mine)]);
  }
}
