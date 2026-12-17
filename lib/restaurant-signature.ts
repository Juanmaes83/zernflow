import { createHmac, timingSafeEqual } from "node:crypto";
import { parseConnectParams } from "./restaurant-connect";

export function signedRestaurant(q: URLSearchParams, now = Math.floor(Date.now()/1000)) {
  const key = process.env.RESTAURANT_CONNECT_SECRET;
  if (!key || key.trim().length < 32) return null;
  const fields = ["restaurant", "web", "name", "exp", "sig"];
  if (q.size !== fields.length || fields.some(k => q.getAll(k).length !== 1)) return null;
  const exp = q.get("exp")!;
  const sig = q.get("sig")!;
  if (!/^\d{10}$/.test(exp) || +exp <= now || +exp > now + 300 || !/^[a-f0-9]{64}$/.test(sig)) return null;
  const payload = JSON.stringify(["restaurant-connect-v1", ...fields.slice(0,4).map(k => q.get(k))]);
  const expected = createHmac("sha256", key).update(payload).digest();
  if (!timingSafeEqual(expected, Buffer.from(sig, "hex"))) return null;
  return parseConnectParams(q);
}
