import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { checkSignature, dedupeKey } from "./webhook-guard";

const sign = (secret: string, body: string) => createHmac("sha256", secret).update(body).digest("hex");

describe("checkSignature", () => {
  const body = JSON.stringify({ event: "message.received", id: "ev_1" });
  it("acepta la firma correcta", () => {
    expect(checkSignature("s3cr3t", body, sign("s3cr3t", body), {})).toBe("ok");
  });
  it("rechaza firma incorrecta, ausente o de otro secreto", () => {
    expect(checkSignature("s3cr3t", body, sign("otro", body), {})).toBe("invalid");
    expect(checkSignature("s3cr3t", body, null, {})).toBe("invalid");
    expect(checkSignature("s3cr3t", body + " ", sign("s3cr3t", body), {})).toBe("invalid");
  });
  it("sin secreto configurado rechaza (antes se aceptaban avisos sin firmar)", () => {
    expect(checkSignature(null, body, null, {})).toBe("missing-secret");
    expect(checkSignature("", body, "x", {})).toBe("missing-secret");
  });
  it("solo en local y pidiéndolo expresamente se permite sin firma; nunca en Vercel", () => {
    expect(checkSignature(null, body, null, { WEBHOOK_ALLOW_UNSIGNED: "1" })).toBe("ok");
    expect(checkSignature(null, body, null, { WEBHOOK_ALLOW_UNSIGNED: "1", VERCEL: "1" })).toBe("missing-secret");
  });
});

describe("dedupeKey", () => {
  it("usa el id del evento si viene", () => {
    expect(dedupeKey("ev_1", "message", "m_1")).toBe("ev_1");
  });
  it("sin id de evento usa el del mensaje o comentario: un reenvío no contesta dos veces", () => {
    expect(dedupeKey(null, "message", "m_1")).toBe("message:m_1");
    expect(dedupeKey(undefined, "comment", "c_9")).toBe("comment:c_9");
    expect(dedupeKey(null, "message", "m_1")).toBe(dedupeKey("", "message", "m_1"));
  });
  it("sin ningún id no inventa clave", () => {
    expect(dedupeKey(null, "message", null)).toBeNull();
  });
});
