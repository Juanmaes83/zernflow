"use server";

import { getWorkspace } from "@/lib/workspace";
import { createServiceClient } from "@/lib/supabase/server";
import { studioReady } from "@/lib/studio-sync";
import { drainStudio } from "@/lib/studio-outbox";

export async function syncStudio(contactId: string) {
  const { workspace, role, supabase } = await getWorkspace();
  if (!studioReady(role,workspace) || !contactId) return "Sincronización de prueba no disponible.";
  const {data:person} = await supabase.from("contacts").select("id")
    .eq("workspace_id",workspace.id).eq("id",contactId).single();
  if (!person) return "Cliente no disponible.";
  return drainStudio(await createServiceClient(),workspace.id,person.id);
}
