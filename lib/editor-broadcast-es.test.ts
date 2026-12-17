import { simulateFlow } from "@/lib/flow-engine/simulator";
import { expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ActionPanel } from "@/components/flow-builder/panels/ActionPanel";
import { AiResponsePanel } from "@/components/flow-builder/panels/AiResponsePanel";
import { SendMessagePanel } from "@/components/flow-builder/panels/SendMessagePanel";
import { EnrollSequencePanel } from "@/components/flow-builder/panels/EnrollSequencePanel";
import { BroadcastsView } from "@/app/(dashboard)/dashboard/broadcasts/broadcasts-view";

const props = {data: {}, onChange: () => {}};

it("distingue alta y baja del contacto", () => {
  for (const [actionType, copy] of [["subscribe", "Suscribir al contacto"], ["unsubscribe", "Dar de baja al contacto"]]) {
    expect(renderToStaticMarkup(createElement(ActionPanel, {...props, data: {actionType}}))).toContain(copy);
  }
});

it("explica cómo guardar la respuesta de IA sin cambiar la variable", () => {
  const html = renderToStaticMarkup(createElement(AiResponsePanel, props));
  expect(html).toContain("Desactiva esta opción");
  expect(html).toContain("{{ai_response}}");
});

it("traduce mensajes y secuencias", () => {
  expect(renderToStaticMarkup(createElement(SendMessagePanel, props))).toContain("Añadir mensaje");
  expect(renderToStaticMarkup(createElement(EnrollSequencePanel, props))).toContain("Cargando secuencias");
});

it("presenta la primera difusión sin iniciar un envío", () => {
  const html = renderToStaticMarkup(createElement(BroadcastsView, {workspaceId: "demo", broadcasts: []}));
  expect(html).toContain("Crear difusión");
  expect(html).toContain("Aún no hay difusiones");
  expect(html).not.toContain("Enviar ahora");
});

it.each([
  ["exact", "  MENÚ ", true],
  ["exact", "menú de hoy", false],
  ["startsWith", "menú de hoy", true],
  ["startsWith", "el menú", false],
  ["contains", "el menú", true],
])("simula %s para %s", (matchType, incomingMessage, matched) => {
  const data = {keywords: [{value: "menú", matchType}]};
  const result = simulateFlow([{id: "a", type: "trigger", position: {x: 0, y: 0}, data}], [], {incomingMessage});
  expect(result.steps[0].result).toMatchObject({matched});
});

it("respeta el modo de los flujos antiguos y evita coincidencias sin palabras", () => {
  for (const keywords of [["menú"], []]) {
    const data = {keywords, matchType: "exact"};
    const result = simulateFlow([{id: "a", type: "trigger", position: {x: 0, y: 0}, data}], [], {incomingMessage: "ver menú"});
    expect(result.steps[0].result).toMatchObject({matched: false});
  }
});
