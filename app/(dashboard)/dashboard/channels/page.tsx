import { getWorkspace } from "@/lib/workspace";
import { ChannelsView } from "./channels-view";

const NOTICE: Record<string, { tone: "ok" | "error"; text: string }> = {
  ok: { tone: "ok", text: "Restaurante enlazado. Ahora conecta su WhatsApp o Instagram con «Conectar canal»." },
  invalido: { tone: "error", text: "El enlace desde Studio no es válido. Vuelve a pulsar «Conectar WhatsApp e Instagram» en Studio." },
  error: { tone: "error", text: "No se ha podido enlazar el restaurante. Inténtalo de nuevo en unos minutos." },
};

export default async function ChannelsPage({ searchParams }: { searchParams: Promise<{ conectar?: string }> }) {
  const { workspace, supabase } = await getWorkspace();
  const { conectar } = await searchParams;
  const notice = conectar ? NOTICE[conectar] : undefined;

  const { data: channels } = await supabase
    .from("channels")
    .select("*")
    .eq("workspace_id", workspace.id)
    .order("created_at", { ascending: false });

  return (
    <>
      {notice && (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={`mx-8 mt-4 rounded-lg px-4 py-3 text-sm ${notice.tone === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}
        >
          {notice.text}
        </p>
      )}
      <ChannelsView channels={channels ?? []} workspaceId={workspace.id} />
    </>
  );
}
