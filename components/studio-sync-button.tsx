"use client";
import { useState } from "react";
import { syncStudio } from "@/lib/actions/studio-sync";

export function StudioSyncButton({ contactId }: { contactId: string }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  return <section className="mt-4 rounded-lg border p-3 text-sm">
    <p>Ensayo con datos ficticios. Se revisan la última decisión sobre la ficha y las 20 quejas más recientes dirigidas al restaurante.</p>
    <details className="my-2">
      <summary>Mensajes válidos del cliente</summary>
      <ul className="ml-4 list-disc">
        <li>Autorizo compartir mi nombre y correo con Studio</li>
        <li>Retiro mi autorización para Studio</li>
        <li>Enviar queja al restaurante: seguido de 10 a 960 caracteres.</li>
      </ul>
      <p>La retirada se aplica al volver a sincronizar. Las quejas se envían sin adjuntar la ficha.</p>
    </details>
    <button className="my-2 rounded-lg bg-primary px-3 py-2 text-primary-foreground" disabled={busy}
      onClick={async () => {
        setBusy(true);
        try { setNotice(await syncStudio(contactId)); }
        catch { setNotice("No se pudo comprobar el resultado. Puedes reintentar."); }
        finally { setBusy(false); }
      }}>{busy ? "Sincronizando…" : "Sincronizar con Studio"}</button>
    <p role="status">{notice}</p>
  </section>;
}
