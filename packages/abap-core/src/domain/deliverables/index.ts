/**
 * Versioned catalog of deliverable types (E1–E16 of the STS5 handoff, §A06). A type is configuration, not a quota:
 * a project may have none, one or several deliverables of each type. Change the list → raise the version.
 */
import { z } from "zod";

export const DELIVERABLE_CATALOG = {
  version: 1,
  types: [
    { id: "E1", name: "Organograma" },
    { id: "E2", name: "Fluxograma" },
    { id: "E3", name: "AS-IS e infraestrutura" },
    { id: "E4", name: "TO-BE" },
    { id: "E5", name: "Roadmap" },
    { id: "E6", name: "Desk-OS" },
    { id: "E7", name: "Customer EOS / Claude Hardness" },
    { id: "E8", name: "STS5 Package: System Map, System CLD e 12 pontos de Meadows" },
    { id: "E9", name: "Client 5 Pages Form" },
    { id: "E10", name: "Client Q&A X3 + 9" },
    { id: "E11", name: "Client Project Charter" },
    { id: "E12", name: "Client Tasks 5D" },
    { id: "E13", name: "Client Routing Services" },
    { id: "E14", name: "Client Copilot" },
    { id: "E15", name: "Client ASCRWF" },
    { id: "E16", name: "Apostila 3 pessoas / 5 dias / 4D Fluency / 60 Clicks / Classroom" },
  ],
} as const;

export const deliverableTypeName = (id: string) => DELIVERABLE_CATALOG.types.find((t) => t.id === id)?.name ?? null;

export const DELIVERABLE_STATUSES = ["draft", "approved"] as const;
export type DeliverableStatus = (typeof DELIVERABLE_STATUSES)[number];

/** Where a statement comes from. A deliverable without a source is refused. */
export const sourceSchema = z.object({
  kind: z.enum(["activity", "evidence", "document", "model", "url", "person"]),
  ref: z.string().trim().min(1).max(500),
});
export type DeliverableSource = z.infer<typeof sourceSchema>;

/** D1 rows are limited to 2 MB; files and large documents live outside the database (ADR-0009). */
export const MAX_CONTENT_CHARS = 256 * 1024;

export const newDeliverableSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "use minúsculas, números e hífens").max(60),
  type: z.string().refine((t) => deliverableTypeName(t) !== null, "tipo fora do catálogo"),
  title: z.string().trim().min(2).max(120),
  content: z
    .record(z.string(), z.unknown())
    .refine((c) => JSON.stringify(c).length <= MAX_CONTENT_CHARS, "conteúdo acima do limite"),
  sources: z.array(sourceSchema).min(1, "informe ao menos uma fonte").max(200),
});
export type NewDeliverable = z.infer<typeof newDeliverableSchema>;
