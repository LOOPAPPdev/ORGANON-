import type { Answer } from "../domain/process";
import { answerVar } from "../domain/process";

/**
 * Flowable 8 over REST: the same contract the organon-pme product already runs in production (ADR-0014).
 * Every call carries the tenant and every answer is checked against it.
 */
export interface EngineConfig { url: string; username: string; password: string }
export type EngineFetch = (url: string, init: RequestInit) => Promise<Response>;

/** `null` = not configured. HTTPS only, except on this computer: the password goes in every call. */
export function engineConfig(env: unknown): EngineConfig | null {
  const e = env as Partial<Record<"FLOWABLE_BASE_URL" | "FLOWABLE_API_USERNAME" | "FLOWABLE_API_PASSWORD", string>>;
  if (!e.FLOWABLE_BASE_URL || !e.FLOWABLE_API_USERNAME || !e.FLOWABLE_API_PASSWORD) return null;
  const url = e.FLOWABLE_BASE_URL.replace(/\/+$/, "");
  if (!/^https:\/\//.test(url) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(url)) return null;
  return { url, username: e.FLOWABLE_API_USERNAME, password: e.FLOWABLE_API_PASSWORD };
}

/** One tenant per project: a project never sees another one's processes, not even of the same client. */
export const tenantOf = (clientId: string, projectId: string) => `organon.${clientId}.${projectId}`;

export class EngineError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
  /** The request itself is wrong: trying again does not help. A wrong password or an outage may be fixed. */
  get permanent() {
    return [400, 404, 415, 422].includes(this.status);
  }
}
interface Item { id: string; name?: string | null; businessKey?: string | null; tenantId?: string | null; taskDefinitionKey?: string; endTime?: string | null; endActivityId?: string | null; deleteReason?: string | null }

export function flowable(config: EngineConfig, tenantId: string, fetcher: EngineFetch = (u, i) => fetch(u, i)) {
  const authorization = `Basic ${btoa(String.fromCharCode(...new TextEncoder().encode(`${config.username}:${config.password}`)))}`;
  async function call<T>(method: string, path: string, body?: unknown, timeout = 20_000): Promise<T> {
    const form = body instanceof FormData;
    let response: Response;
    let text: string;
    try {
      response = await fetcher(`${config.url}/service${path}`, {
        method,
        headers: { authorization, accept: "application/json", ...(body && !form ? { "content-type": "application/json" } : {}) },
        body: form ? body : body ? JSON.stringify(body) : undefined,
        redirect: "manual", // The password must not follow a redirect.
        signal: AbortSignal.timeout(timeout),
      });
      text = await response.text();
    } catch {
      throw new EngineError("O Flowable não respondeu.", 0);
    }
    if (!response.ok) throw new EngineError(response.status === 401 || response.status === 403 ? "O Flowable recusou a credencial." : `O Flowable respondeu HTTP ${response.status}.`, response.status);
    try {
      return (text ? JSON.parse(text) : undefined) as T;
    } catch {
      throw new EngineError("O Flowable deu uma resposta inesperada.", 0); // e.g. the page of a host that is waking up
    }
  }
  const find = async (path: string, query: Record<string, string>) =>
    (await call<{ data: Item[] }>("GET", `${path}?${new URLSearchParams({ ...query, size: "100" })}`)).data.filter((i) => i.tenantId === tenantId);
  const missing = (e: unknown) => {
    if (e instanceof EngineError && e.status === 404) return null;
    throw e;
  };
  const id = encodeURIComponent;

  return {
    /** Wakes the engine up. A free host sleeps and may take more than a minute. */
    wake: (timeout: number) => call<{ version: string }>("GET", "/management/engine", undefined, timeout),

    /** Publishes once per name. Returns the id of this exact definition, so a case never starts on another version. */
    async deploy(name: string, xml: string): Promise<string> {
      const known = (await find("/repository/deployments", { name, tenantId })).find((d) => d.name === name);
      let deployment = known?.id;
      if (!deployment) {
        const form = new FormData();
        form.append("file", new Blob([xml], { type: "text/xml" }), `${name}.bpmn20.xml`);
        deployment = (await call<Item>("POST", `/repository/deployments?${new URLSearchParams({ deploymentName: name, tenantId })}`, form)).id;
      }
      const [definition] = await find("/repository/process-definitions", { deploymentId: deployment });
      if (!definition) throw new EngineError("O Flowable não reconheceu o processo.", 422);
      return definition.id;
    },

    /** Repeating does not duplicate: the ORGANON id is the business key. */
    async start(definitionId: string, businessKey: string): Promise<string> {
      const known = (await find("/history/historic-process-instances", { businessKey, tenantId })).find((i) => i.businessKey === businessKey);
      return known?.id ?? (await call<Item>("POST", "/runtime/process-instances", { processDefinitionId: definitionId, businessKey })).id;
    },

    tasks: async (processInstanceId: string) => (await find("/runtime/tasks", { processInstanceId })).map((t) => ({ id: t.id, step: t.taskDefinitionKey ?? "" })),

    /** No effect if the task is already finished. */
    async complete(taskId: string, step: string, answer: Answer | null) {
      const task = await call<Item>("GET", `/runtime/tasks/${id(taskId)}`).catch(missing);
      if (!task) return;
      if (task.tenantId !== tenantId) throw new EngineError("A tarefa é de outro projeto.", 422);
      await call("POST", `/runtime/tasks/${id(taskId)}`, { action: "complete", variables: answer ? [{ name: answerVar(step), type: "string", value: answer }] : [] }).catch(missing);
    },

    /** Stops the case. The engine keeps its history. */
    async cancel(processInstanceId: string) {
      const found = await call<Item>("GET", `/runtime/process-instances/${id(processInstanceId)}`).catch(missing);
      if (!found) return;
      if (found.tenantId !== tenantId) throw new EngineError("O processo é de outro projeto.", 422);
      await call("DELETE", `/runtime/process-instances/${id(processInstanceId)}?deleteReason=organon`).catch(missing);
    },

    async result(processInstanceId: string): Promise<"running" | "done" | "cancelled"> {
      const item = await call<Item>("GET", `/history/historic-process-instances/${id(processInstanceId)}`);
      if (item.tenantId !== tenantId) throw new EngineError("O processo é de outro projeto.", 422);
      return !item.endTime ? "running" : item.deleteReason ? "cancelled" : "done";
    },
  };
}
