import type { createServiceClient } from "@/lib/supabase/server";
import { studioEvent, signedBody } from "./studio-sync";

type DB = Awaited<ReturnType<typeof createServiceClient>>;
type Incoming = {id:string; direction:string; text:string|null; sentAt:string};

async function target(db: DB, workspace: string) {
  const key = process.env.ATTENTION_SYNC_SECRET;
  const origin = process.env.ATTENTION_STUDIO_ORIGIN;
  const restaurant = process.env.ATTENTION_RESTAURANT_ID;
  if (!workspace || workspace !== process.env.ATTENTION_WORKSPACE_ID || !restaurant ||
    process.env.ATTENTION_SYNC_TEST !== "1" || process.env.VERCEL_ENV === "production" ||
    !key || key.trim().length < 32 || !origin?.startsWith("https://") ||
    !URL.canParse(origin) || new URL(origin).origin !== origin) return;
  const {data} = await db.from("workspaces").select("restaurant_id").eq("id",workspace).single();
  if (data?.restaurant_id === restaurant) return {restaurant,key,origin};
}

// Exclusivamente desde el webhook con firma verificada.
export async function enqueueStudio(db:DB, workspace:string, channel:string, contact:string, msg:Incoming) {
  if (!msg.id || !Number.isFinite(Date.parse(msg.sentAt)) || Date.parse(msg.sentAt)>Date.now()+60000) return;
  const event = studioEvent(workspace,{id:contact,email:null,display_name:null},{...msg,created_at:msg.sentAt});
  if (!event) return;
  const config = await target(db,workspace);
  if (!config) return;
  const {error} = await db.from("studio_outbox").upsert({
    workspace_id:workspace, restaurant_id:config.restaurant, contact_id:contact, channel_id:channel,
    source_id:msg.id, sent_at:msg.sentAt, body:msg.text,
    priority:event.kind==="revoke"?0:event.kind==="grant"?1:2,
  },{onConflict:"workspace_id,channel_id,source_id",ignoreDuplicates:true});
  if (error) throw new Error("No se pudo guardar el evento de Studio");
  await drainStudio(db,workspace,contact,true);
}

export async function drainStudio(db:DB,workspace:string,contact?:string,automatic=false) {
  const config = await target(db,workspace);
  if (!config) return "Sincronización de prueba no disponible.";
  const {restaurant,key,origin} = config;
  const queue = () => db.from("studio_outbox").select("*").eq("workspace_id",workspace)
    .eq("restaurant_id",restaurant).not("body","is",null);
  let query = queue();
  if (contact) query = query.eq("contact_id",contact);
  if (!contact || automatic) query = query.lte("retry_at",new Date().toISOString());
  const {data,error} = await query.order("priority").order("retry_at").order("id").limit(20);
  if (error) throw new Error("No se pudo leer la cola");
  let applied=0, repeated=0;
  async function deliver(row: NonNullable<typeof data>[number]) {
    const update = () => db.from("studio_outbox");
    const clear = async () => {
      const result = await update().update({body:null}).eq("id",row.id);
      if (result.error) throw new Error("No se pudo confirmar el envío");
    };
    if (row.priority===2 && Date.parse(row.sent_at)<Date.now()-180*86400000) return clear();
    if (row.priority===1) {
      const latest = await db.from("studio_outbox").select("id").eq("workspace_id",workspace)
        .eq("restaurant_id",restaurant).eq("contact_id",row.contact_id).lt("priority",2)
        .order("sent_at",{ascending:false}).order("priority").order("id").limit(1).single();
      if (!latest.data) throw new Error("Decisión desconocida");
      if (latest.data.id!==row.id) return clear();
    }
    const {data:person} = await db.from("contacts").select("id,display_name,email")
      .eq("workspace_id",workspace).eq("id",row.contact_id).single();
    if (!person) throw new Error("Contacto no disponible");
    const event=studioEvent(workspace,person,{id:row.id,created_at:row.sent_at,direction:"inbound",text:row.body});
    if (!event) throw new Error("Evento inválido");
    // La vista previa de Studio está protegida: sin el código de acceso, Vercel desvía la entrega.
    const headers:Record<string,string>={"Content-Type":"application/json"};
    const bypass=process.env.RESTAURANT_WEB_BYPASS?.trim();
    if (bypass) headers["x-vercel-protection-bypass"]=bypass;
    const response=await fetch(origin+"/api/contact",{
      method:"POST",headers,
      body:JSON.stringify(signedBody(restaurant,event,key)),
      redirect:"error",cache:"no-store",signal:AbortSignal.timeout(2000),
    });
    if (!response.ok) throw new Error("Sin confirmar");
    const result=await response.json();
    if (!result.ok || !(result.applied || result.duplicate || result.unchanged)) throw new Error("Sin confirmar");
    await clear();
    if (result.applied) applied++; else repeated++;
  }
  for (let i=0;i<data.length;i+=5) {
    await Promise.all(data.slice(i,i+5).map(async row=>{
      try { await deliver(row); }
      catch { await db.from("studio_outbox").update({retry_at:new Date(Date.now()+60000).toISOString()}).eq("id",row.id); }
    }));
  }
  let remaining=queue();
  if (contact) remaining=remaining.eq("contact_id",contact);
  const check=await remaining.limit(1);
  if (check.error) throw new Error("No se pudo confirmar la cola");
  return `Cambios aplicados: ${applied}. Sin cambios: ${repeated}. ${check.data.length?"Quedan pendientes.":"Cola al día."}`;
}
