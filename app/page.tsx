import { redirect } from "next/navigation";

/* Restaurant Studio · Atención 24/7: sin portada pública; se entra directamente a la aplicación. */
export default function Home() {
  redirect("/dashboard");
}
