import { expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { simulateFlow } from "./flow-engine/simulator";
import { templates } from "@/app/(dashboard)/dashboard/flows/templates/templates-view";
import { AnalyticsView } from "@/app/(dashboard)/dashboard/analytics/analytics-view";
import { GrowthView } from "@/app/(dashboard)/dashboard/growth/growth-view";
import ContactDetailPage from "@/app/(dashboard)/dashboard/contacts/[contactId]/page";
import { updateSequence } from "./actions/sequences";

const update = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/workspace", () => ({
  getWorkspace: async () => ({
    workspace: { id: "demo" },
    supabase: { from: (table: string) => ({
      data: [], select() { return this; }, eq() { return this; }, order() { return this; },
      update(data: unknown) { update(data); return this; },
      single: () => ({data: table === "contacts"
        ? {display_name: "Ana", contact_tags: [], is_subscribed: false}
        : {id: "s", steps: [], status: "active"}}),
    }) },
  }),
}));

it("impide activar secuencias sin texto incluso al editar una activa", async () => {
  update.mockClear();
  expect(await updateSequence("s", {status:"active"})).toHaveProperty("error");
  expect(await updateSequence("s", {steps:[{type:"message",content:"  "}]})).toHaveProperty("error");
  expect(update).not.toHaveBeenCalled();
  expect(await updateSequence("s", {steps:[{type:"message",content:"Hola"}]})).toHaveProperty("ok", true);
  expect(update).toHaveBeenCalledOnce();
});

it("muestra los intervalos de estadísticas en español", () => {
  const html = renderToStaticMarkup(createElement(AnalyticsView, {workspaceId: "demo", initialData: {
    stats: {totalFlows: 1,totalContacts: 2,messagesSent: 3,messagesFailed: 0},
    flowPerformance: [], contactGrowth: [], messageVolume: [],
  }}));
  expect(html).toContain("Últimos 90 días");
  expect(html).toContain("Mensajes enviados");
});

it("orienta al usuario sin canal conectado", () => {
  const html = renderToStaticMarkup(createElement(GrowthView, {workspaceId: "demo", channels: [], flows: [], triggers: [], recentLogs: [], stats: {totalComments: 0, matchedComments: 0, dmsSent: 0}}));
  expect(html).toContain("Conecta primero un canal");
});

it.each([
  ["welcome-flow","hola","bienvenida"],
  ["faq-bot","ayuda","Podemos ayudarte"],
  ["faq-bot","faq","preguntas más frecuentes"],
  ["lead-capture","info","Cómo te llamas"],
])("ejecuta la plantilla %s con %s", (id, incomingMessage, expected) => {
  const template = templates.find(item => item.id === id)!;
  const result = simulateFlow(template.nodes, template.edges, {incomingMessage});
  expect(result.errors).toEqual([]);
  expect(result.steps.flatMap(step => step.result.type === "message" ? step.result.texts : []).join(" ")).toContain(expected);
});

it("respeta el estado sin suscripción en la ficha", async () => {
  const html = renderToStaticMarkup(await ContactDetailPage({params: Promise.resolve({contactId: "demo"})}));
  expect(html).toContain("Sin suscripción");
  expect(html).toContain("Ana");
});

it("conserva las acciones de captación y las dos ramas de preguntas", () => {
  const lead = templates.find(item => item.id === "lead-capture")!;
  expect(lead.nodes.find(n => n.type === "addTag")?.data).toMatchObject({
    actionType: "addTag", action: "add", tagName: "lead",
  });
  for (const n of lead.nodes.filter(n => ["smartDelay","setCustomField"].includes(n.type))) {
    expect(n.data.actionType).toBe(n.type);
  }
  const faq = templates.find(item => item.id === "faq-bot")!;
  expect(faq.nodes.find(n => n.type === "condition")?.data.booleanHandles).toBe(true);
  expect(faq.edges.map(e => e.sourceHandle)).toEqual(expect.arrayContaining(["true","false"]));
});
