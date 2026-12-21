import { afterEach, expect, it, vi } from "vitest";
import { complaint, grant, revoke, studioEvent, studioReady } from "./studio-sync";
const person={id:"p",display_name:"Ana",email:"ana@example.invalid"};
const source={id:"m",created_at:"2026-12-17T00:00:00Z",direction:"inbound",text:grant};
afterEach(()=>vi.unstubAllEnvs());

it("no deduce autorización de una suscripción ni de un mensaje saliente",()=>{
  expect(studioEvent("w",person,{...source,text:"Sí"})).toBeNull();
  expect(studioEvent("w",person,{...source,direction:"outbound"})).toBeNull();
  expect(studioEvent("w",person,source)).toMatchObject({kind:"grant",email:person.email});
});
it("no transfiere el perfil con una baja ni con una queja",()=>{
  for(const text of [revoke,complaint+"El pedido llegó tarde"]){
    const value=studioEvent("w",person,{...source,text});
    expect(value).toBeTruthy();
    expect(value).not.toHaveProperty("email");
    expect(value).not.toHaveProperty("name");
  }
  expect(studioEvent("w",person,{...source,text:"Queja informal"})).toBeNull();
});
it("solo admite al dueño del espacio de ensayo vinculado",()=>{
  const workspace={id:"w",restaurant_id:"r"};
  vi.stubEnv("ATTENTION_WORKSPACE_ID","w");
  vi.stubEnv("ATTENTION_RESTAURANT_ID","r");
  vi.stubEnv("ATTENTION_SYNC_TEST","1");
  vi.stubEnv("VERCEL_ENV","preview");
  expect(studioReady("owner",workspace)).toBe(true);
  expect(studioReady("member",workspace)).toBe(false);
  expect(studioReady("owner",{...workspace,id:"other"})).toBe(false);
  vi.stubEnv("VERCEL_ENV","production");
  expect(studioReady("owner",workspace)).toBe(false);
});
