import { signedRestaurant } from "@/lib/restaurant-signature";
import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { WORKSPACE_COOKIE } from "@/lib/workspace";
import { decideWorkspace, slugFor } from "@/lib/restaurant-connect";

/* Restaurant Studio · «Conectar WhatsApp e Instagram» (fase 3): un espacio por restaurante. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const params = signedRestaurant(url.searchParams);
  if (!params) return NextResponse.redirect(new URL("/dashboard/channels?conectar=invalido", url.origin));
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    const login = new URL("/login", url.origin);
    login.searchParams.set("next", url.pathname + url.search);
    return NextResponse.redirect(login);
  }


  const admin = await createServiceClient();
  const { data: rows, error: membershipError } = await admin
    .from("workspace_members")
    .select("workspace_id, workspaces(id, restaurant_id)")
    .eq("user_id", user.id).eq("role", "owner");
  const denied = () => NextResponse.redirect(new URL("/dashboard/channels?conectar=error", url.origin));
  if (membershipError || !rows?.length) return denied();
  const list = (rows ?? [])
    .map((r) => r.workspaces as unknown as { id: string; restaurant_id: string | null } | null)
    .filter((w): w is { id: string; restaurant_id: string | null } => !!w?.id);

  const cookieStore = await cookies();
  const bound = process.env.ATTENTION_SYNC_TEST === "1";
  const current = bound ? process.env.ATTENTION_WORKSPACE_ID : cookieStore.get(WORKSPACE_COOKIE)?.value;
  if (bound && (process.env.VERCEL_ENV === "production" || !current ||
    params.restaurantId !== process.env.ATTENTION_RESTAURANT_ID ||
    params.webUrl !== process.env.ATTENTION_STUDIO_ORIGIN ||
    !list.some(w => w.id === current && (!w.restaurant_id || w.restaurant_id === params.restaurantId)))) return denied();
  const decision = decideWorkspace(list, params.restaurantId, current ?? null);
  if (bound && (decision.action === "create" || decision.id !== current)) return denied();

  let workspaceId: string;
  if (decision.action === "use") {
    workspaceId = decision.id;
    const updated = await admin.from("workspaces").update({ restaurant_web_url: params.webUrl })
      .eq("id", workspaceId).eq("restaurant_id", params.restaurantId).select("id").single();
    if (updated.error || !updated.data) return denied();
  } else if (decision.action === "link") {
    workspaceId = decision.id;
    const { error, data } = await admin.from("workspaces")
      .update({ restaurant_id: params.restaurantId, restaurant_web_url: params.webUrl, name: params.name })
      .eq("id", workspaceId).is("restaurant_id", null).select("id").single();
    if (error || !data) return NextResponse.redirect(new URL("/dashboard/channels?conectar=error", url.origin));
  } else {
    const { data: ws, error } = await admin.from("workspaces")
      .insert({ name: params.name, slug: slugFor(params.name, params.restaurantId),
        restaurant_id: params.restaurantId, restaurant_web_url: params.webUrl })
      .select("id").single();
    if (error || !ws) return NextResponse.redirect(new URL("/dashboard/channels?conectar=error", url.origin));
    workspaceId = ws.id;
    const membership = await admin.from("workspace_members").insert({ workspace_id: workspaceId, user_id: user.id, role: "owner" });
    if (membership.error) return denied();
  }

  cookieStore.set(WORKSPACE_COOKIE, workspaceId, {
    path: "/", httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 60 * 60 * 24 * 365,
  });
  return NextResponse.redirect(new URL("/dashboard/channels?conectar=ok", url.origin));
}
