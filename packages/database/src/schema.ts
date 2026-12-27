import { foreignKey, index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(), // slug, e.g. "prj-01-cleansea" (same as clients/<slug> in the monorepo)
  name: text("name").notNull(),
  createdAt: text("created_at").notNull(),
  code: text("code"), // "PRJ-01"; null for the platform's own project ("default")
  status: text("status").notNull().default("active"),
  // Google IDs live only here (never in Git). Null = not linked yet.
  driveFolderId: text("drive_folder_id"),
  spreadsheetId: text("spreadsheet_id"),
  updatedAt: text("updated_at"),
});

/** Project-level audit log: link changes, Drive writes. Append-only. */
export const projectEvents = sqliteTable(
  "project_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    projectId: text("project_id").notNull(),
    actor: text("actor").notNull(),
    action: text("action").notNull(), // project.created | project.links | drive.document.created
    detail: text("detail").notNull().default(""),
    at: text("at").notNull(),
  },
  (t) => [index("project_events_idx").on(t.projectId)],
);

export const activities = sqliteTable(
  "activities",
  {
    projectId: text("project_id").notNull().references(() => projects.id),
    id: text("id").notNull(), // ACT-xx, stable workbook ID
    phase: text("phase").notNull(),
    area: text("area").notNull(),
    title: text("title").notNull(),
    objective: text("objective").notNull().default(""),
    tutorial: text("tutorial").notNull().default(""),
    knowledge: text("knowledge").notNull().default(""),
    tool: text("tool").notNull().default(""),
    deliverable: text("deliverable").notNull().default(""),
    dependencyId: text("dependency_id"),
    acceptance: text("acceptance").notNull(),
    reference: text("reference").notNull().default(""),
    status: text("status").notNull(),
    priority: text("priority").notNull(),
    owner: text("owner").notNull().default(""),
    due: text("due"),
    notes: text("notes").notNull().default(""),
    updatedAt: text("updated_at").notNull(),
    updatedBy: text("updated_by").notNull(),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.id] })],
);

export const evidence = sqliteTable(
  "evidence",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id").notNull(),
    activityId: text("activity_id").notNull(),
    kind: text("kind").notNull(), // link | commit | file | text
    ref: text("ref").notNull(),
    note: text("note").notNull().default(""),
    createdBy: text("created_by").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (t) => [index("evidence_activity_idx").on(t.projectId, t.activityId)],
);

/** Append-only audit log. */
export const activityEvents = sqliteTable(
  "activity_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    projectId: text("project_id").notNull(),
    activityId: text("activity_id").notNull(),
    actor: text("actor").notNull(),
    action: text("action").notNull(), // status.changed | evidence.added
    fromValue: text("from_value"),
    toValue: text("to_value"),
    at: text("at").notNull(),
  },
  (t) => [index("events_activity_idx").on(t.projectId, t.activityId)],
);

/** Key/value application settings (e.g. sheets.syncMode). */
export const appSettings = sqliteTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: text("updated_at").notNull(),
  updatedBy: text("updated_by").notNull(),
});

/**
 * Google OAuth refresh token used by the server to read the spreadsheet.
 * Stored encrypted (AES-GCM, key in the TOKEN_ENCRYPTION_KEY secret). Never sent to the browser.
 */
export const googleCredentials = sqliteTable("google_credentials", {
  id: text("id").primaryKey(), // "sheets"
  email: text("email").notNull(),
  scope: text("scope").notNull(),
  ciphertext: text("ciphertext").notNull(),
  iv: text("iv").notNull(),
  updatedAt: text("updated_at").notNull(),
});

/** Last spreadsheet values seen per activity: the base of the three-way sync. */
export const sheetSnapshots = sqliteTable(
  "sheet_snapshots",
  {
    projectId: text("project_id").notNull(),
    activityId: text("activity_id").notNull(),
    valuesJson: text("values_json").notNull(),
    syncedAt: text("synced_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.activityId] })],
);

/** One row per spreadsheet read (auto or manual), for traceability. */
export const syncRuns = sqliteTable("sync_runs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: text("project_id").notNull(),
  mode: text("mode").notNull(), // auto | manual
  actor: text("actor").notNull(),
  source: text("source").notNull(), // google | fixture
  readAt: text("read_at").notNull(),
  applied: integer("applied").notNull(),
  conflicts: integer("conflicts").notNull(),
  invalid: integer("invalid").notNull(),
  status: text("status").notNull(), // ok | error
  message: text("message").notNull().default(""),
});

/**
 * Project models (ADR-008): diagnostic sessions (template "diagnostico-processos"), org charts, flows.
 * Customised per project; the client area in Git receives a copy via docs:pull. One row per model.
 */
export const projectModels = sqliteTable(
  "project_models",
  {
    projectId: text("project_id").notNull().references(() => projects.id),
    id: text("id").notNull(), // DIAG-01 | ORG-01 | FLW-01
    kind: text("kind").notNull(), // diagnostic | org | flow
    templateId: text("template_id"),
    title: text("title").notNull(),
    status: text("status").notNull().default("rascunho"),
    dataJson: text("data_json").notNull(),
    source: text("source").notNull().default(""), // template | import:<file> | api
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
    updatedBy: text("updated_by").notNull(),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.id] })],
);

/**
 * Personal API tokens (ADR-009) for the MCP endpoint and the read API.
 * Only the SHA-256 hash is stored; the plaintext is shown once at creation. Revocation is immediate.
 */
export const apiTokens = sqliteTable("api_tokens", {
  id: text("id").primaryKey(), // random, public (shown in lists)
  name: text("name").notNull(), // e.g. "joao-laptop"
  owner: text("owner").notNull(), // e-mail of the person who created it
  role: text("role").notNull(), // read | write
  hash: text("hash").notNull().unique(),
  prefix: text("prefix").notNull(), // first characters, to recognise the token
  createdAt: text("created_at").notNull(),
  lastUsedAt: text("last_used_at"),
  revokedAt: text("revoked_at"),
  revokedBy: text("revoked_by"),
});

/** Client agent plugins generated by the factory (ADR-010). One row per revision; content is immutable. */
export const clientPlugins = sqliteTable(
  "client_plugins",
  {
    projectId: text("project_id").notNull().references(() => projects.id),
    revision: integer("revision").notNull(),
    name: text("name").notNull(),
    version: text("version").notNull(),
    hash: text("hash").notNull(), // SHA-256 of the content without version lines
    filesJson: text("files_json").notNull(),
    generator: text("generator").notNull(),
    createdAt: text("created_at").notNull(),
    createdBy: text("created_by").notNull(),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.revision] })],
);

/**
 * Permanent record of deleted projects (ADR-006 addendum). The project's own audit rows are deleted with it,
 * so who deleted what, when, and how much it held is kept here. Append-only; no business data.
 */
export const deletedProjects = sqliteTable("deleted_projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: text("project_id").notNull(),
  code: text("code"),
  name: text("name").notNull(),
  deletedBy: text("deleted_by").notNull(),
  deletedAt: text("deleted_at").notNull(),
  countsJson: text("counts_json").notNull(),
});

/**
 * Studio members (ADR-011): people invited to the shared studio of one project. Guests only: staff access
 * comes from ALLOWED_EMAILS. Never deleted: revocation keeps the row (who, when). Changes go to project_events.
 */
export const studioMembers = sqliteTable(
  "studio_members",
  {
    projectId: text("project_id").notNull().references(() => projects.id),
    email: text("email").notNull(), // lower case
    role: text("role").notNull(), // client | consultant
    status: text("status").notNull(), // invited | active | revoked
    invitedBy: text("invited_by").notNull(),
    invitedAt: text("invited_at").notNull(),
    acceptedAt: text("accepted_at"),
    revokedAt: text("revoked_at"),
    revokedBy: text("revoked_by"),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.email] }), index("studio_members_email_idx").on(t.email)],
);

/** Studio artifacts (ADR-011): a published static web artifact (e.g. a prototype) of one project. */
export const studioArtifacts = sqliteTable(
  "studio_artifacts",
  {
    projectId: text("project_id").notNull().references(() => projects.id),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    notice: text("notice").notNull(), // shown above the artifact, e.g. "Protótipo — dados simulados"
    entry: text("entry").notNull(), // entry .html path
    revision: integer("revision").notNull(),
    bytes: integer("bytes").notNull(),
    status: text("status").notNull().default("published"), // published | archived
    publishedBy: text("published_by").notNull(),
    publishedAt: text("published_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.slug] })],
);

/** Files of the current revision of an artifact. Replaced as a whole on each publish (one batch). */
export const studioFiles = sqliteTable(
  "studio_files",
  {
    projectId: text("project_id").notNull(),
    slug: text("slug").notNull(),
    path: text("path").notNull(),
    contentType: text("content_type").notNull(),
    content: text("content").notNull(),
    bytes: integer("bytes").notNull(),
    sha256: text("sha256").notNull(),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.slug, t.path] })],
);

// ---------- Runs, deliverables and clients (ORGANON ADR-0011) ----------

/** A client (tenant). Groups projects; never deleted by the app. */
export const clients = sqliteTable("clients", {
  id: text("id").primaryKey(), // slug
  name: text("name").notNull(),
  createdBy: text("created_by").notNull(),
  createdAt: text("created_at").notNull(),
});

/**
 * Client of each project (at most one). A separate table, not a column of `projects`, so the ABAP tables stay as they
 * are and opening a project never depends on it. The project list and deletion count these rows: migrate before deploy.
 */
export const clientProjects = sqliteTable(
  "client_projects",
  {
    projectId: text("project_id").primaryKey().references(() => projects.id),
    clientId: text("client_id").notNull().references(() => clients.id),
    linkedBy: text("linked_by").notNull(),
    linkedAt: text("linked_at").notNull(),
  },
  (t) => [index("client_projects_client_idx").on(t.clientId)],
);

/** Members of a client. Registration only: access to projects still comes from staff login or studio_members. Never deleted. */
export const clientMembers = sqliteTable(
  "client_members",
  {
    clientId: text("client_id").notNull().references(() => clients.id),
    email: text("email").notNull(), // lower case
    role: text("role").notNull(), // owner | participant | consultant
    status: text("status").notNull().default("active"), // active | revoked
    addedBy: text("added_by").notNull(),
    addedAt: text("added_at").notNull(),
    revokedBy: text("revoked_by"),
    revokedAt: text("revoked_at"),
  },
  (t) => [primaryKey({ columns: [t.clientId, t.email] })],
);

/**
 * One execution of a versioned workflow in one project. `client_id` is copied at the start, so the history keeps
 * its tenant. `lease_*` lets a single executor drive the run; `last_sequence` is the number of the last event.
 */
export const runs = sqliteTable(
  "runs",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id").notNull().references(() => projects.id),
    clientId: text("client_id").notNull().references(() => clients.id),
    threadId: text("thread_id").notNull(),
    workflowId: text("workflow_id").notNull(),
    workflowVersion: integer("workflow_version").notNull(),
    status: text("status").notNull(), // QUEUED | RUNNING | WAITING_APPROVAL | COMPLETED | FAILED | CANCELLED
    currentStep: text("current_step"),
    inputJson: text("input_json").notNull(),
    lastSequence: integer("last_sequence").notNull(),
    leaseToken: text("lease_token"),
    leaseUntil: text("lease_until"),
    idempotencyKey: text("idempotency_key").notNull(),
    requestHash: text("request_hash").notNull(),
    errorCode: text("error_code"),
    createdBy: text("created_by").notNull(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
    finishedAt: text("finished_at"),
  },
  (t) => [uniqueIndex("runs_idempotency_idx").on(t.projectId, t.idempotencyKey), index("runs_project_idx").on(t.projectId, t.createdAt)],
);

/** Append-only event log. The primary key makes `sequence` unique per run: two writers can never record the same number. */
export const runEvents = sqliteTable(
  "run_events",
  {
    runId: text("run_id").notNull().references(() => runs.id),
    sequence: integer("sequence").notNull(),
    eventId: text("event_id").notNull().unique(),
    projectId: text("project_id").notNull(),
    clientId: text("client_id").notNull(),
    type: text("type").notNull(),
    stepId: text("step_id"),
    actorId: text("actor_id"),
    payloadJson: text("payload_json").notNull(),
    occurredAt: text("occurred_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.runId, t.sequence] }), index("run_events_project_idx").on(t.projectId)],
);

/** State after each finished step. The latest one is where the run resumes. */
export const runCheckpoints = sqliteTable(
  "run_checkpoints",
  {
    runId: text("run_id").notNull().references(() => runs.id),
    sequence: integer("sequence").notNull(), // event that produced the checkpoint
    projectId: text("project_id").notNull(),
    stateJson: text("state_json").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.runId, t.sequence] }), index("run_checkpoints_project_idx").on(t.projectId)],
);

/** Human decisions of a run: one per approval step. */
export const runApprovals = sqliteTable(
  "run_approvals",
  {
    id: text("id").primaryKey(),
    runId: text("run_id").notNull().references(() => runs.id),
    projectId: text("project_id").notNull(),
    stepId: text("step_id").notNull(),
    summary: text("summary").notNull(),
    status: text("status").notNull(), // pending | approved | rejected | cancelled
    requestedAt: text("requested_at").notNull(),
    decidedBy: text("decided_by"),
    decidedAt: text("decided_at"),
    note: text("note"),
  },
  (t) => [uniqueIndex("run_approvals_step_idx").on(t.runId, t.stepId), index("run_approvals_project_idx").on(t.projectId)],
);

/** A deliverable of a project. `type` is an entry of the versioned catalog (E1…); a project may have several of one type. */
export const deliverables = sqliteTable(
  "deliverables",
  {
    projectId: text("project_id").notNull().references(() => projects.id),
    id: text("id").notNull(),
    type: text("type").notNull(),
    title: text("title").notNull(),
    createdBy: text("created_by").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.id] })],
);

/** Immutable versions of a deliverable, with sources. `source_key` makes a repeated write return the same version. */
export const deliverableVersions = sqliteTable(
  "deliverable_versions",
  {
    projectId: text("project_id").notNull(),
    deliverableId: text("deliverable_id").notNull(),
    version: integer("version").notNull(),
    status: text("status").notNull(), // draft | approved
    contentJson: text("content_json").notNull(),
    sourcesJson: text("sources_json").notNull(),
    sourceKey: text("source_key").notNull(),
    runId: text("run_id"),
    createdBy: text("created_by").notNull(),
    createdAt: text("created_at").notNull(),
    reviewedBy: text("reviewed_by"),
    reviewedAt: text("reviewed_at"),
  },
  (t) => [
    primaryKey({ columns: [t.projectId, t.deliverableId, t.version] }),
    uniqueIndex("deliverable_versions_source_idx").on(t.projectId, t.sourceKey),
    foreignKey({ columns: [t.projectId, t.deliverableId], foreignColumns: [deliverables.projectId, deliverables.id] }),
  ],
);

// ---------- Processes run by the Flowable (ORGANON ADR-0014) ----------

/** Published version of a TO-BE. The steps are frozen here: the engine only knows ids. */
export const processVersions = sqliteTable(
  "process_versions",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id").notNull().references(() => projects.id),
    clientId: text("client_id").notNull().references(() => clients.id),
    modelId: text("model_id").notNull(),
    version: integer("version").notNull(),
    name: text("name").notNull(),
    engineKey: text("engine_key").notNull(),
    stepsJson: text("steps_json").notNull(),
    xml: text("xml").notNull(),
    status: text("status").notNull(), // pending | published | failed
    definitionId: text("definition_id"),
    error: text("error"),
    attempts: integer("attempts").notNull().default(0),
    nextTryAt: text("next_try_at"),
    publishedBy: text("published_by").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (t) => [uniqueIndex("process_versions_version_idx").on(t.projectId, t.modelId, t.version), index("process_versions_status_idx").on(t.status)],
);

/** One case of a published process. ORGANON's own record: it stays readable and accepts decisions with the engine down. */
export const processInstances = sqliteTable(
  "process_instances",
  {
    id: text("id").primaryKey(), // also the business key in the engine
    projectId: text("project_id").notNull().references(() => projects.id),
    clientId: text("client_id").notNull().references(() => clients.id),
    versionId: text("version_id").notNull().references(() => processVersions.id),
    title: text("title").notNull(),
    status: text("status").notNull(), // starting | active | cancelling | done | cancelled | failed
    engineId: text("engine_id"),
    error: text("error"),
    attempts: integer("attempts").notNull().default(0),
    nextTryAt: text("next_try_at"),
    leaseToken: text("lease_token"),
    leaseUntil: text("lease_until"),
    idempotencyKey: text("idempotency_key").notNull(),
    createdBy: text("created_by").notNull(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
    finishedAt: text("finished_at"),
  },
  (t) => [uniqueIndex("process_instances_idempotency_idx").on(t.projectId, t.idempotencyKey), index("process_instances_status_idx").on(t.status)],
);

/** Tasks of a case. A step visited twice has two rows. `completing` = decided here, not yet in the engine. */
export const processTasks = sqliteTable(
  "process_tasks",
  {
    id: text("id").primaryKey(), // task id in the engine
    instanceId: text("instance_id").notNull().references(() => processInstances.id),
    projectId: text("project_id").notNull(),
    stepId: text("step_id").notNull(),
    status: text("status").notNull(), // open | completing | done | cancelled
    answer: text("answer"), // sim | nao, only for a decision
    note: text("note"),
    decidedBy: text("decided_by"),
    decidedAt: text("decided_at"),
    createdAt: text("created_at").notNull(),
  },
  (t) => [index("process_tasks_instance_idx").on(t.instanceId), index("process_tasks_project_idx").on(t.projectId)],
);
