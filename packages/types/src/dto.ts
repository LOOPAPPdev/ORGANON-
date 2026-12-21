import type { EvaluatedActivity, Status } from "./governance";

/** A project row (table `projects`). Google IDs are never in Git: they live only in D1. */
export interface ProjectDTO {
  id: string;
  name: string;
  createdAt: string;
  code: string | null;
  status: string;
  driveFolderId: string | null;
  spreadsheetId: string | null;
  updatedAt: string | null;
}

/** An activity as listed by `GET /api/v1/activities` (row + evaluated flags). */
export interface ActivityDTO extends EvaluatedActivity {
  projectId: string;
  title: string;
  objective: string;
  tutorial: string;
  knowledge: string;
  tool: string;
  deliverable: string;
  acceptance: string;
  reference: string;
  priority: string;
  owner: string;
  notes: string;
  updatedAt: string;
  updatedBy: string;
  status: Status;
}

export interface EvidenceDTO {
  id: string;
  projectId: string;
  activityId: string;
  kind: string;
  ref: string;
  note: string;
  createdBy: string;
  createdAt: string;
}

/** Summary of a stored model (DIAG-NN, ORG-NN, FLW-NN): row of `project_models` without `dataJson`. */
export interface ModelSummaryDTO {
  projectId: string;
  id: string;
  kind: string;
  templateId: string | null;
  title: string;
  status: string;
  source: string;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

/** Standard error body of the REST API. */
export interface ApiErrorDTO {
  ok: false;
  error: string;
  message?: string;
  issues?: { path: string; message: string }[];
}
