"use client";

import { useState } from "react";
import { Bot, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

/**
 * Restaurant Studio · botón «Apagar bot». Se guarda al momento.
 * Apagado: los mensajes siguen llegando a la Bandeja, pero nadie responde automáticamente.
 */
export function BotSwitch({ workspaceId, initial }: { workspaceId: string; initial: boolean }) {
  const [enabled, setEnabled] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    if (busy) return;
    const next = !enabled;
    setBusy(true);
    setError(null);
    const { error: e } = await createClient()
      .from("workspaces")
      .update({ bot_enabled: next })
      .eq("id", workspaceId)
      .select("id")
      .single();
    if (e) setError("No se ha podido cambiar. Inténtalo de nuevo.");
    else setEnabled(next);
    setBusy(false);
  }

  return (
    <section
      data-bot-switch={enabled ? "on" : "off"}
      className={`rounded-xl border p-4 ${enabled ? "border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30" : "border-amber-300 bg-amber-50 dark:bg-amber-950/30"}`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Bot className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <h2 className="text-sm font-semibold">
              {enabled ? "Bot encendido" : "Bot apagado"}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {enabled
                ? "Responde automáticamente en WhatsApp e Instagram con los datos de tu carta."
                : "Nadie responde automáticamente. Los mensajes siguen llegando a la Bandeja para que los conteste tu equipo."}
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label={enabled ? "Apagar bot" : "Encender bot"}
          onClick={toggle}
          disabled={busy}
          className={`inline-flex min-h-[44px] min-w-[120px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium text-white disabled:opacity-60 ${enabled ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"}`}
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {enabled ? "Apagar bot" : "Encender bot"}
        </button>
      </div>
      {error && <p className="mt-2 text-xs text-red-600" role="alert">{error}</p>}
    </section>
  );
}
