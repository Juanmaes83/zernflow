import { createHmac, randomBytes } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { signedRestaurant } from "./restaurant-signature";

afterEach(() => vi.unstubAllEnvs());
it("exige firma, origen, campos únicos y cinco minutos de vigencia", () => {
  const key = randomBytes(32).toString("hex");
  const now = 1800000000;
  const restaurant = "11111111-2222-4333-8444-555555555555";
  const web = "https://prueba.example";
  const name = "Café & Sol";
  const exp = String(now + 300);
  const sig = createHmac("sha256", key)
    .update(JSON.stringify(["restaurant-connect-v1",restaurant,web,name,exp])).digest("hex");
  const q = new URLSearchParams({ restaurant, web, name, exp, sig });
  vi.stubEnv("RESTAURANT_WEB_ORIGINS", web);
  vi.stubEnv("RESTAURANT_CONNECT_SECRET", "");
  expect(signedRestaurant(q,now)).toBeNull();
  vi.stubEnv("RESTAURANT_CONNECT_SECRET",key);
  expect(signedRestaurant(q,now)).toEqual({restaurantId:restaurant,webUrl:web,name});
  expect(signedRestaurant(q,now+300)).toBeNull();
  expect(signedRestaurant(q,now-1)).toBeNull();
  for (const field of q.keys()) {
    const copy = new URLSearchParams(q);
    copy.append(field,copy.get(field)!);
    expect(signedRestaurant(copy,now)).toBeNull();
    copy.delete(field);
    expect(signedRestaurant(copy,now)).toBeNull();
    copy.set(field,field === "exp" ? String(now+299) : q.get(field)+"a");
    expect(signedRestaurant(copy,now)).toBeNull();
  }
  vi.stubEnv("RESTAURANT_WEB_ORIGINS","https://otro.example");
  expect(signedRestaurant(q,now)).toBeNull();
});
