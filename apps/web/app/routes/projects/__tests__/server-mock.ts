// Stub de `@organon/abap-core/server` para os testes de tela (loaders/ações com serviços falsos).
import { vi, type Mock } from 'vitest';

export class ProjectExistsError extends Error {}
export class ProjectDeleteError extends Error {
  constructor(readonly code: 'protected' | 'not_found' | 'confirm_mismatch', message: string) {
    super(message);
  }
}
export class NotFoundError extends Error {}
export class ModelError extends Error {
  constructor(readonly code: string, message: string) {
    super(message);
  }
}
export class DriveUnavailableError extends Error {
  constructor(message: string, readonly reason: string) {
    super(message);
  }
}
export class SheetsNotConnectedError extends Error {}
export class StudioError extends Error {}

export const MIME = {
  folder: 'application/vnd.google-apps.folder',
  doc: 'application/vnd.google-apps.document',
  sheet: 'application/vnd.google-apps.spreadsheet',
  slides: 'application/vnd.google-apps.presentation',
} as const;
export const conflictKey = (c: { activityId: string; field: string }) => `${c.activityId}:${c.field}`;
export const systemClock = () => new Date('2026-12-21T12:00:00Z');

export const projectService: Record<'list' | 'impact' | 'deletions' | 'create' | 'setLinks' | 'delete' | 'events', Mock> = {
  list: vi.fn(),
  impact: vi.fn(),
  deletions: vi.fn(),
  create: vi.fn(),
  setLinks: vi.fn(),
  delete: vi.fn(),
  events: vi.fn(async () => []),
};
export const governance: Record<'listEvaluated' | 'getActivity' | 'changeStatus' | 'addEvidence' | 'listEvidence', Mock> = { listEvaluated: vi.fn(), getActivity: vi.fn(), changeStatus: vi.fn(), addEvidence: vi.fn(), listEvidence: vi.fn() };
export const driveService: Record<'list' | 'read' | 'createDocument' | 'detectSpreadsheet', Mock> = { list: vi.fn(), read: vi.fn(), createDocument: vi.fn(), detectSpreadsheet: vi.fn() };

export const actorFrom: Mock = vi.fn(() => 'pessoa@exemplo.test');
export const projectsFrom: Mock = vi.fn(() => projectService);
export const projectFrom: Mock = vi.fn(async (_c: unknown, id: string) => ({ id, code: 'PRJ-02', name: 'Cliente', driveFolderId: null, spreadsheetId: null }));
export const serviceFrom: Mock = vi.fn(() => governance);
export const modelsFrom: Mock = vi.fn();
export const syncFrom: Mock = vi.fn();
export const DriveService: Mock = vi.fn(function DriveServiceMock() {
  return driveService;
});
export const StudioService: Mock = vi.fn();
export const artifactUrl: Mock = vi.fn();
export const sheetsConnection: Mock = vi.fn();
export const spreadsheetIdFor: Mock = vi.fn();
export const activityIdSchema = { safeParse: (v: unknown) => (typeof v === 'string' && /^ACT-\d{2}$/.test(v) ? { success: true, data: v } : { success: false }) };
export const statusChangeSchema = {
  safeParse: (v: { status?: unknown }) => (typeof v.status === 'string' ? { success: true, data: { status: v.status } } : { success: false, error: { issues: [{ message: 'status' }] } }),
};
export const evidenceInputSchema = { safeParse: (v: unknown) => ({ success: true, data: v }) };
export const newDocumentSchema = { safeParse: (v: unknown) => ({ success: true, data: v }) };

export class RunError extends Error {
  constructor(readonly code: string, message: string) {
    super(message);
  }
}
export class ClientError extends RunError {}
export const runService: Record<'start' | 'drive' | 'list' | 'detail' | 'events' | 'decide' | 'cancel' | 'resume', Mock> = { start: vi.fn(), drive: vi.fn(async () => undefined), list: vi.fn(async () => []), detail: vi.fn(), events: vi.fn(async () => []), decide: vi.fn(), cancel: vi.fn(), resume: vi.fn() };
export const clientService: Record<'ofProject' | 'list' | 'create' | 'linkProject', Mock> = { ofProject: vi.fn(async () => null), list: vi.fn(async () => []), create: vi.fn(), linkProject: vi.fn() };
export const runsFrom: Mock = vi.fn(() => runService);
export const clientsFrom: Mock = vi.fn(() => clientService);
export const deliverablesFrom: Mock = vi.fn(() => ({ list: async () => [] }));
export class ProcessError extends RunError {}
export const processService: Record<'list' | 'latest' | 'publish' | 'start' | 'decide' | 'cancel' | 'retry' | 'sync', Mock> & { configured: boolean } = { configured: true, list: vi.fn(async () => ({ versions: [], instances: [] })), latest: vi.fn(async () => null), publish: vi.fn(), start: vi.fn(), decide: vi.fn(), cancel: vi.fn(), retry: vi.fn(), sync: vi.fn(async () => ({ engine: 'up', done: 0 })) };
export const processesFrom: Mock = vi.fn(() => processService);
export const processTitleSchema = { safeParse: (v: string) => (v?.length > 1 ? { success: true, data: v } : { success: false, error: { issues: [{ message: 'dê um nome ao caso' }] } }) };
export const taskDecisionSchema = { safeParse: (v: unknown) => ({ success: true, data: v }) };
export const REGISTRY = { workflows: [{ id: 'roadmap-from-governance', version: 1, title: 'Roadmap do projeto', description: 'Monta o roadmap.' }] };
export const newClientSchema = { safeParse: (v: { id: string; name: string }) => (v.id.length > 1 ? { success: true, data: v } : { success: false }) };
export const roadmapSchema = { safeParse: (v: unknown) => (v ? { success: true, data: v } : { success: false }) };
export const studyService: Record<'get' | 'apply', Mock> = { get: vi.fn(async () => null), apply: vi.fn() };
export const studiesFrom: Mock = vi.fn(() => studyService);
