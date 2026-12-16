/**
 * Reglas de entrada de avisos de Zernio (fase 1 · Restaurant Studio).
 *
 * 1. Sin secreto configurado NO se acepta nada: antes se aceptaban avisos sin firmar (cualquiera podía inyectar
 *    mensajes). Solo para desarrollo local se puede permitir con WEBHOOK_ALLOW_UNSIGNED=1, nunca en Vercel.
 * 2. Todo aviso tiene una clave de duplicado: el id del evento o, si falta, el id del mensaje o del comentario.
 *    Así un reenvío no hace que el bot conteste dos veces.
 */
import { verifyWebhookSignature } from "./zernio-webhook";

export type SignatureCheck = "ok" | "missing-secret" | "invalid";

export function checkSignature(
  secret: string | null | undefined,
  body: string,
  signature: string | null,
  env: Record<string, string | undefined> = process.env,
): SignatureCheck {
  if (!secret) {
    const localOnly = env.WEBHOOK_ALLOW_UNSIGNED === "1" && !env.VERCEL;
    return localOnly ? "ok" : "missing-secret";
  }
  return verifyWebhookSignature(secret, body, signature) ? "ok" : "invalid";
}

export function dedupeKey(
  eventId: string | null | undefined,
  kind: "message" | "comment",
  objectId: string | null | undefined,
): string | null {
  if (eventId) return eventId;
  return objectId ? `${kind}:${objectId}` : null;
}
