import { expect, it } from "vitest";
import { readFileSync } from "node:fs";

it("mantiene los identificadores de arrastre y traduce las etiquetas", () => {
  const palette = readFileSync("components/flow-builder/node-palette.tsx", "utf8");
  expect(palette).toContain('label: "Enviar mensaje"');
  expect(palette).toContain('actionType: "addTag"');
  expect(palette).toContain('setData("application/reactflow", data)');
  const canvas = readFileSync("components/flow-builder/flow-canvas.tsx", "utf8");
  expect(canvas).toContain('confirmLabel="Eliminar"');
  expect(canvas).toContain('deleteKeyCode={["Backspace", "Delete"]}');
  expect(canvas).toContain("Esta acción es irreversible");
});
