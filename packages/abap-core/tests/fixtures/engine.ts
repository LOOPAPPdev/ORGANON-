import type { EngineFetch } from "../../src/server/flowable";

/** The small part of the Flowable REST API that ORGANON uses, in memory. The same tests also run on a real 8.0.0. */
export function fakeEngine(): EngineFetch {
  type Flow = { from: string; to: string; when?: string };
  const deployments: { id: string; name: string; tenantId: string; flows: Flow[]; tasks: string[] }[] = [];
  const cases: { id: string; businessKey: string; tenantId: string; at: string; deployment: number; task: string | null; endTime: string | null; deleteReason: string | null }[] = [];
  let n = 0;
  const json = (body: unknown, status = 200) => new Response(body === undefined ? null : JSON.stringify(body), { status });
  const go = (c: (typeof cases)[number], vars: Record<string, string>) => {
    const { flows, tasks } = deployments[c.deployment]!;
    let at = c.at;
    do at = flows.find((f) => f.from === at && (!f.when || f.when.replace(/\$\{(\w+) == '(\w+)'\}/, (_, k: string, v: string) => String(vars[k] === v)) === "true"))!.to;
    while (at !== "fim" && !tasks.includes(at));
    Object.assign(c, at === "fim" ? { at, task: null, endTime: "x" } : { at, task: `t${++n}` });
  };
  return async (url, init) => {
    const u = new URL(url);
    const [, area, kind, id] = u.pathname.split("/service")[1]!.split("/");
    const q = u.searchParams;
    const page = (data: { tenantId: string }[]) => json({ data });
    if (area === "management") return json({ version: "8.0.0" });
    if (kind === "deployments" && init.method === "POST") {
      const xml = await ((init.body as FormData).get("file") as Blob).text();
      deployments.push({
        id: `d${deployments.length}`, name: q.get("deploymentName")!, tenantId: q.get("tenantId")!,
        tasks: [...xml.matchAll(/<userTask id="(\w+)"/g)].map((m) => m[1]!),
        flows: [...xml.matchAll(/sourceRef="(\w+)" targetRef="(\w+)"(?:\/>|><conditionExpression[^>]*><!\[CDATA\[(.*?)\]\])/g)].map((m) => ({ from: m[1]!, to: m[2]!, when: m[3] })),
      });
      return json(deployments.at(-1), 201);
    }
    if (kind === "deployments") return page(deployments.filter((d) => d.name === q.get("name")));
    if (kind === "process-definitions") return page(deployments.filter((d) => d.id === q.get("deploymentId")).map((d) => ({ id: `def-${d.id}`, tenantId: d.tenantId })));
    if (kind === "historic-process-instances") return id ? (cases.some((c) => c.id === id) ? json(cases.find((c) => c.id === id)) : json({}, 404)) : page(cases.filter((c) => c.businessKey === q.get("businessKey")));
    if (kind === "process-instances") {
      if (init.method === "POST") {
        const b = JSON.parse(init.body as string) as { processDefinitionId: string; businessKey: string };
        const deployment = deployments.findIndex((d) => `def-${d.id}` === b.processDefinitionId);
        const c = { id: `c${++n}`, businessKey: b.businessKey, tenantId: deployments[deployment]!.tenantId, at: "inicio", deployment, task: null, endTime: null, deleteReason: null };
        cases.push(c);
        go(c, {});
        return json(c, 201);
      }
      const c = cases.find((x) => x.id === id && !x.endTime);
      if (!c) return json({}, 404);
      if (init.method === "DELETE") return Object.assign(c, { endTime: "x", task: null, deleteReason: q.get("deleteReason") }), json(undefined, 204);
      return json(c);
    }
    const task = (c: (typeof cases)[number]) => ({ id: c.task!, taskDefinitionKey: c.at, tenantId: c.tenantId });
    if (!id) return page(cases.filter((c) => c.id === q.get("processInstanceId") && c.task).map(task));
    const c = cases.find((x) => x.task === id);
    if (!c) return json({}, 404);
    if (init.method === "GET") return json(task(c));
    go(c, Object.fromEntries((JSON.parse(init.body as string) as { variables: { name: string; value: string }[] }).variables.map((v) => [v.name, v.value])));
    return json(undefined);
  };
}
