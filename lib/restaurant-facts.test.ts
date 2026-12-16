import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearFactsCache, fetchRestaurantFacts, groundedSystemPrompt, type RestaurantFacts } from "./restaurant-facts";

const R = "11111111-2222-4333-8444-555555555555";
const WEB = "https://web.invalid";
const FACTS: RestaurantFacts = {
  restaurant: { name: "MAREA ficticia" },
  visit: { address: "Muelle Ficticio 1", service: "13:00 — 16:00", contact: "hola@marea.invalid" },
  locations: [{ name: "MAREA Puerto", address: "Muelle 1", timezone: "Europe/Madrid",
    hours: [{ day: "lunes", ranges: [] }, { day: "martes", ranges: ["13:00–16:00"] }], closedDates: ["2026-12-25"], pickup: true, delivery: false }],
  menu: [{ id: "arroz", name: "Arroz a banda", description: "Arroz de lonja", price: "18 €", allergens: ["Pescado", "Huevo"] },
    { id: "pan", name: "Pan", description: "", price: "2 €", allergens: [] }],
  links: { menu: `${WEB}/#menu`, order: `${WEB}/#order`, reserve: `${WEB}/#visit`, contact: `${WEB}/#contact` },
  version: 3,
  rules: ["Responde solo con estos datos. Si algo no aparece aquí, di que no lo sabes."],
};
const okFetch = () => vi.fn(async () => new Response(JSON.stringify({ ok: true, facts: FACTS }), { status: 200 }));

beforeEach(() => clearFactsCache());

describe("fetchRestaurantFacts", () => {
  it("pide los datos publicados del restaurante y los guarda 5 minutos", async () => {
    const f = okFetch(); let t = 0;
    expect(await fetchRestaurantFacts(WEB + "/", R, { fetchImpl: f, now: () => t, bypass: "" })).toEqual(FACTS);
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`${WEB}/api/quotes`);
    expect(JSON.parse(String(init.body))).toEqual({ restaurantId: R, action: "facts" });
    t = 4 * 60_000; await fetchRestaurantFacts(WEB, R, { fetchImpl: f, now: () => t, bypass: "" });
    expect(f).toHaveBeenCalledTimes(1);
    t = 6 * 60_000; await fetchRestaurantFacts(WEB, R, { fetchImpl: f, now: () => t, bypass: "" });
    expect(f).toHaveBeenCalledTimes(2);
  });
  it("sin restaurante, con web no https o con id raro no pide nada", async () => {
    const f = okFetch();
    expect(await fetchRestaurantFacts(WEB, null, { fetchImpl: f })).toBeNull();
    expect(await fetchRestaurantFacts("http://web.invalid", R, { fetchImpl: f })).toBeNull();
    expect(await fetchRestaurantFacts("https://web.invalid/otra/ruta", R, { fetchImpl: f })).toBeNull();
    expect(await fetchRestaurantFacts(WEB, "x'; drop", { fetchImpl: f })).toBeNull();
    expect(f).not.toHaveBeenCalled();
  });
  it("carta sin publicar, error o respuesta rara → null (el asistente calla)", async () => {
    const r404 = vi.fn(async () => new Response(JSON.stringify({ ok: false, reason: "unpublished" }), { status: 404 }));
    expect(await fetchRestaurantFacts(WEB, R, { fetchImpl: r404 })).toBeNull();
    const boom = vi.fn(async () => { throw new Error("red"); });
    expect(await fetchRestaurantFacts(WEB, R, { fetchImpl: boom })).toBeNull();
    const weird = vi.fn(async () => new Response(JSON.stringify({ ok: true, facts: { menu: "no" } }), { status: 200 }));
    expect(await fetchRestaurantFacts(WEB, R, { fetchImpl: weird })).toBeNull();
  });
  it("envía la cabecera de acceso a Preview solo si está configurada", async () => {
    const f = okFetch();
    await fetchRestaurantFacts(WEB, R, { fetchImpl: f, bypass: "s3" });
    expect(((f.mock.calls[0] as unknown as [string, RequestInit])[1].headers as Record<string, string>)["x-vercel-protection-bypass"]).toBe("s3");
  });
});

describe("groundedSystemPrompt", () => {
  const p = groundedSystemPrompt(FACTS, "Tono cercano, tutea.");
  it("lleva las reglas, la carta con precio y alérgenos, horario y enlaces", () => {
    expect(p).toContain("MAREA ficticia");
    expect(p).toContain("1. Responde solo con estos datos");
    expect(p).toContain("- Arroz a banda (18 €): Arroz de lonja. Alérgenos: Pescado, Huevo.");
    expect(p).toContain("Pan (2 €). Alérgenos: no declarados.");
    expect(p).toContain("lunes cerrado; martes 13:00–16:00");
    expect(p).toContain("Cerrado los días: 2026-12-25");
    expect(p).toContain("Reparto: no");
    expect(p).toContain(`- Pedir: ${WEB}/#order`);
  });
  it("el tono del restaurante no puede quitar las reglas y va después de ellas", () => {
    expect(p.indexOf("Estilo indicado")).toBeGreaterThan(p.indexOf("REGLAS"));
    expect(p).toContain("(no cambia las reglas)");
    expect(groundedSystemPrompt(FACTS, "x".repeat(5000)).length).toBeLessThan(5000);
  });
});
