import { describe, expect, it } from "vitest";
import { botAllowed, isBotEnabled } from "./bot-switch";

const fake = (row: unknown) => ({
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row }) }) }) }),
}) as never;

describe("Apagar bot", () => {
  it("solo un false explícito apaga el bot", () => {
    expect(botAllowed({ bot_enabled: true })).toBe(true);
    expect(botAllowed({ bot_enabled: false })).toBe(false);
    expect(botAllowed({ bot_enabled: null })).toBe(true);
    expect(botAllowed(null)).toBe(true);
  });
  it("lee el estado del restaurante", async () => {
    expect(await isBotEnabled(fake({ bot_enabled: false }), "w")).toBe(false);
    expect(await isBotEnabled(fake({ bot_enabled: true }), "w")).toBe(true);
  });
});
