"use server";

import { getWorkspace } from "@/lib/workspace";
import { studioReady, studioEvent, signedBody, grant, revoke, complaint } from "@/lib/studio-sync";

export async function syncStudio(contactId: string) {
  const { workspace, role, supabase } = await getWorkspace();
  const restaurant = workspace.restaurant_id;
  const key = process.env.ATTENTION_SYNC_SECRET;
  const origin = process.env.ATTENTION_STUDIO_ORIGIN;
  if (!restaurant || !studioReady(role, workspace) || !key || key.trim().length < 32 ||
      !origin || !URL.canParse(origin) || new URL(origin).origin !== origin ||
      !origin.startsWith("https://")) return "Sincronización de prueba no disponible.";
  const {data: person} = await supabase.from("contacts").select("id,display_name,email")
    .eq("workspace_id", workspace.id).eq("id", contactId).single();
  if (!person) return "Cliente no disponible.";

  // Solo mensajes del cliente y del espacio de la sesión. No se acepta texto del navegador.
  const inbound = () => supabase.from("messages")
    .select("id,created_at,direction,text,conversations!inner(contact_id,workspace_id)")
    .eq("conversations.workspace_id", workspace.id).eq("conversations.contact_id", person.id)
    .eq("direction", "inbound").order("created_at", {ascending:false}).order("id", {ascending:false});
  const [grants, withdrawals, issues] = await Promise.all([
    inbound().eq("text",grant).limit(1),
    inbound().eq("text",revoke).limit(1),
    inbound().like("text", complaint+"%").limit(20),
  ]);
  if (grants.error || withdrawals.error || issues.error) return "No se pudo leer el historial. Vuelve a intentarlo.";
  const yes = grants.data[0], no = withdrawals.data[0];
  const decision = no && (!yes || Date.parse(no.created_at) >= Date.parse(yes.created_at)) ? no : yes;
  const sources = decision ? [decision,...issues.data] : issues.data;
  if (!sources.length) return "Sin autorización expresa ni quejas dirigidas al restaurante.";
  let applied = 0, repeated = 0, pending = 0;
  for (const source of sources) {
    const event = studioEvent(workspace.id,person,source);
    if (!event) { pending++; continue; }
    try {
      const response = await fetch(origin+"/api/contact", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify(signedBody(restaurant,event,key)),
        redirect:"error", cache:"no-store", signal:AbortSignal.timeout(6000),
      });
      if (!response.ok) { pending++; continue; }
      const result = await response.json();
      if (result.ok && result.applied) applied++;
      else if (result.ok && (result.duplicate || result.unchanged)) repeated++;
      else pending++;
    } catch { pending++; }
  }
  return `Cambios aplicados: ${applied}. Sin cambios: ${repeated}. Pendientes: ${pending}.`;
}
