import { createHmac } from "node:crypto";

export const grant = "Autorizo compartir mi nombre y correo con Studio";
export const revoke = "Retiro mi autorización para Studio";
export const complaint = "Enviar queja al restaurante: ";

type Source = { id: string; created_at: string; direction: string; text: string | null };
type Contact = { id: string; display_name: string | null; email: string | null };

export function studioEvent(workspace: string, person: Contact, source: Source) {
  if (source.direction !== "inbound" || !source.text) return null;
  const base = { workspace, contact: person.id, id: source.id, at: source.created_at };
  if (source.text === revoke) return { ...base, kind: "revoke" };
  if (source.text === grant) return {
    ...base, kind: "grant", consent: "studio-profile-v1",
    name: person.display_name || "Sin nombre", email: person.email || "",
  };
  if (!source.text.startsWith(complaint)) return null;
  const message = source.text.slice(complaint.length).trim();
  return message.length >= 10 && message.length <= 960 ? { ...base, kind: "complaint", message } : null;
}

export function studioReady(role: string, workspace: {id:string; restaurant_id:string|null}) {
  return role === "owner" && process.env.ATTENTION_SYNC_TEST === "1"
    && process.env.VERCEL_ENV !== "production"
    && workspace.id === process.env.ATTENTION_WORKSPACE_ID
    && !!workspace.restaurant_id && workspace.restaurant_id === process.env.ATTENTION_RESTAURANT_ID;
}

export function signedBody(restaurantId: string, event: NonNullable<ReturnType<typeof studioEvent>>, secret: string) {
  const stamp = Date.now();
  const signature = createHmac("sha256", secret)
    .update(JSON.stringify(["attention-v1", restaurantId, stamp, event])).digest("hex");
  return { action: "attention-sync", restaurantId, stamp, event, signature };
}
