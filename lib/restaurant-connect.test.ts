import { describe, expect, it } from "vitest";
import { decideWorkspace, parseConnectParams, safeNext, slugFor } from "./restaurant-connect";

const R = "11111111-2222-4333-8444-555555555555";
const q = (o: Record<string, string>) => new URLSearchParams(o);

describe("parseConnectParams", () => {
  it("acepta restaurante, web https (solo el origen) y nombre", () => {
    expect(parseConnectParams(q({ restaurant: R.toUpperCase(), web: "https://Web.Example.com/ruta?x=1", name: "  MAREA  <b>" }), ""))
      .toEqual({ restaurantId: R, webUrl: "https://web.example.com", name: "MAREA b" });
  });
  it("rechaza id raro, http, credenciales en la url o web fuera de la lista", () => {
    expect(parseConnectParams(q({ restaurant: "x", web: "https://a.com" }), "")).toBeNull();
    expect(parseConnectParams(q({ restaurant: R, web: "http://a.com" }), "")).toBeNull();
    expect(parseConnectParams(q({ restaurant: R, web: "https://u:p@a.com" }), "")).toBeNull();
    expect(parseConnectParams(q({ restaurant: R, web: "javascript:alert(1)" }), "")).toBeNull();
    expect(parseConnectParams(q({ restaurant: R, web: "https://malo.com" }), "https://bueno.com, https://otro.com/")).toBeNull();
    expect(parseConnectParams(q({ restaurant: R, web: "https://otro.com" }), "https://bueno.com, https://otro.com/")?.webUrl).toBe("https://otro.com");
  });
  it("sin nombre usa uno por defecto", () => {
    expect(parseConnectParams(q({ restaurant: R, web: "https://a.com" }), "")?.name).toBe("Mi restaurante");
  });
});

describe("decideWorkspace: un espacio por restaurante", () => {
  it("si ya existe el suyo, lo usa", () => {
    expect(decideWorkspace([{ id: "a", restaurant_id: null }, { id: "b", restaurant_id: R }], R, "a")).toEqual({ action: "use", id: "b" });
  });
  it("si el actual está libre, lo enlaza (la cuenta recién creada)", () => {
    expect(decideWorkspace([{ id: "a", restaurant_id: null }], R, "a")).toEqual({ action: "link", id: "a" });
    expect(decideWorkspace([{ id: "a", restaurant_id: null }], R, null)).toEqual({ action: "link", id: "a" });
  });
  it("si el actual es de otro restaurante, crea uno nuevo (nunca mezcla restaurantes)", () => {
    expect(decideWorkspace([{ id: "a", restaurant_id: "99999999-2222-4333-8444-555555555555" }], R, "a")).toEqual({ action: "create" });
    expect(decideWorkspace([], R, null)).toEqual({ action: "create" });
  });
});

describe("safeNext y slug", () => {
  it("solo vuelve a /dashboard/conectar", () => {
    expect(safeNext(`/dashboard/conectar?restaurant=${R}`)).toBe(`/dashboard/conectar?restaurant=${R}`);
    expect(safeNext("https://malo.com")).toBe("/dashboard");
    expect(safeNext("//malo.com/dashboard/conectar?x")).toBe("/dashboard");
    expect(safeNext("/dashboard/flows")).toBe("/dashboard");
    expect(safeNext(null)).toBe("/dashboard");
  });
  it("slug legible y único por restaurante", () => {
    expect(slugFor("MAREA · Puerto", R)).toBe("marea-puerto-11111111");
    expect(slugFor("Ñandú Café", R)).toBe("nandu-cafe-11111111");
  });
});
