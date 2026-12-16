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
  const { data: rows } = await admin
    .from("workspace_members")
    .select("workspace_id, workspaces(id, restaurant_id)")
    .eq("user_id", user.id);
  const list = (rows ?? [])
    .map((r) => r.workspaces as unknown as { id: string; restaurant_id: string | null } | null)
    .filter((w): w is { id: string; restaurant_id: string | null } => !!w?.id);

  const cookieStore = await cookies();
  const decision = decideWorkspace(list, params.restaurantId, cookieStore.get(WORKSPACE_COOKIE)?.value ?? null);

  let workspaceId: string;
  if (decision.action === "use") {
    workspaceId = decision.id;
    await admin.from("workspaces").update({ restaurant_web_url: params.webUrl }).eq("id", workspaceId);
  } else if (decision.action === "link") {
    workspaceId = decision.id;
    const { error } = await admin.from("workspaces")
      .update({ restaurant_id: params.restaurantId, restaurant_web_url: params.webUrl, name: params.name })
      .eq("id", workspaceId);
    if (error) return NextResponse.redirect(new URL("/dashboard/channels?conectar=error", url.origin));
  } else {
    const { data: ws, error } = await admin.from("workspaces")
      .insert({ name: params.name, slug: slugFor(params.name, params.restaurantId),
        restaurant_id: params.restaurantId, restaurant_web_url: params.webUrl })
      .select("id").single();
    if (error || !ws) return NextResponse.redirect(new URL("/dashboard/channels?conectar=error", url.origin));
    workspaceId = ws.id;
    await admin.from("workspace_members").insert({ workspace_id: workspaceId, user_id: user.id, role: "owner" });
  }

  cookieStore.set(WORKSPACE_COOKIE, workspaceId, {
    path: "/", httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 60 * 60 * 24 * 365,
  });
  return NextResponse.redirect(new URL("/dashboard/channels?conectar=ok", url.origin));
}
