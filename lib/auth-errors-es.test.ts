import { describe, expect, it } from "vitest";
import { authErrorEs } from "./auth-errors-es";

describe("errores de acceso en español", () => {
  it("traduce los habituales", () => {
    expect(authErrorEs("Invalid login credentials")).toBe("Correo o contraseña incorrectos.");
    expect(authErrorEs("email rate limit exceeded")).toMatch(/Demasiados intentos/);
    expect(authErrorEs("User already registered")).toMatch(/ya tiene cuenta/);
    expect(authErrorEs("Signups not allowed for this instance")).toMatch(/registro está cerrado/);
  });
  it("lo desconocido no se muestra en inglés", () => {
    expect(authErrorEs("weird internal thing")).toBe("No se ha podido completar. Inténtalo de nuevo.");
    expect(authErrorEs(undefined)).toMatch(/Inténtalo/);
  });
});
