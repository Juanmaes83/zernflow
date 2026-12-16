/**
 * Restaurant Studio · botón «Apagar bot».
 * Con el bot apagado, los mensajes y comentarios entran igual en la Bandeja,
 * pero ningún flujo ni la IA responde. Solo un `false` explícito lo apaga.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types/database";

export function botAllowed(row: { bot_enabled?: boolean | null } | null | undefined): boolean {
  return row?.bot_enabled !== false;
}

export async function isBotEnabled(
  supabase: SupabaseClient<Database>,
  workspaceId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("workspaces")
    .select("bot_enabled")
    .eq("id", workspaceId)
    .maybeSingle();
  return botAllowed(data);
}
