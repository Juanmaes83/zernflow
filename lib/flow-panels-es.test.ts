import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { TriggerPanel } from "@/components/flow-builder/panels/TriggerPanel";
import { ConditionPanel } from "@/components/flow-builder/panels/ConditionPanel";

it("conserva las palabras de usuario y el modo de coincidencia", () => {
  const data = { triggerType: "comment_keyword", keywords: [{ value: "Menu", matchType: "startsWith" }] };
  const html = renderToStaticMarkup(createElement(TriggerPanel, { data, onChange: () => {} }));
  expect(html).toContain("Incluir mensajes directos");
  expect(html).toContain(">Menu<");
  expect(html).toMatch(/value="startsWith" selected="">Empieza por/);
});

it("muestra la alternativa y oculta el valor cuando solo importa la existencia", () => {
  const data = { logic: "or", conditions: [
    { field: "custom_field", operator: "exists" },
    { field: "tag", operator: "equals", value: "VIP" }
  ] };
  const html = renderToStaticMarkup(createElement(ConditionPanel, { data, onChange: () => {} }));
  expect(html).toContain(">O<");
  expect(html).toMatch(/value="exists" selected="">existe/);
  expect(html).not.toContain("Valor de la condición 1");
  expect(html).toContain('value="VIP"');
});
