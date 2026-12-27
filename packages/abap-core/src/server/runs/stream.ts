import { isSettled } from "@organon/workflows/run";
import type { RunService } from "./service";

export interface StreamOptions {
  pollMs?: number;
  /** The server closes a long stream; the browser comes back alone with `Last-Event-ID`. */
  maxMs?: number;
  heartbeatMs?: number;
}

/**
 * Server-Sent Events over the recorded log (ADR-0010). `id` = `sequence`, so the reconnection starts exactly after
 * the last event received. Only reads: opening or closing it never changes the run. `end` tells the page to stop.
 */
export function runEventStream(svc: RunService, runId: string, after: number, signal: AbortSignal, o: StreamOptions = {}): Response {
  const { pollMs = 1_000, maxMs = 5 * 60_000, heartbeatMs = 15_000 } = o;
  const enc = new TextEncoder();
  let closed = false;
  signal.addEventListener("abort", () => (closed = true), { once: true });
  const body = new ReadableStream<Uint8Array>({
    async start(ctl) {
      const send = (s: string) => {
        if (!closed) ctl.enqueue(enc.encode(s));
      };
      let cursor = after;
      const begin = Date.now();
      let beat = begin;
      try {
        send("retry: 2000\n\n");
        while (!closed && Date.now() - begin < maxMs) {
          // Status first, events after: a settled status means the log read next is already complete.
          const { status } = await svc.get(runId);
          const events = await svc.events(runId, cursor);
          for (const e of events) {
            send(`id: ${e.sequence}\nevent: run\ndata: ${JSON.stringify(e)}\n\n`);
            cursor = e.sequence;
          }
          if (events.length) {
            beat = Date.now();
            continue;
          }
          if (isSettled(status)) {
            send(`event: end\ndata: ${JSON.stringify({ status })}\n\n`);
            break;
          }
          if (Date.now() - beat >= heartbeatMs) {
            send(": ok\n\n");
            beat = Date.now();
          }
          await new Promise((r) => setTimeout(r, pollMs));
        }
      } catch (e) {
        console.error("run stream", e instanceof Error ? e.message : e);
      }
      if (!closed) {
        closed = true;
        ctl.close();
      }
    },
    cancel() {
      closed = true;
    },
  });
  return new Response(body, { headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } });
}
