import {it,expect,vi,afterEach} from "vitest";
import {randomBytes} from "node:crypto";
import {enqueueStudio,drainStudio} from "./studio-outbox";
import {grant,revoke,complaint} from "./studio-sync";
import {fixture} from "../tests/outbox-fixture.mjs";

afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals()});
function setup(){
  vi.stubEnv("ATTENTION_WORKSPACE_ID","w");
  vi.stubEnv("ATTENTION_RESTAURANT_ID","r");
  vi.stubEnv("ATTENTION_SYNC_TEST","1");
  vi.stubEnv("ATTENTION_STUDIO_ORIGIN","https://studio.invalid");
  vi.stubEnv("ATTENTION_SYNC_SECRET",randomBytes(32).toString("hex"));
  vi.stubEnv("VERCEL_ENV","preview");
  const mock=fixture("w","r",{id:"p",display_name:"Ana",email:"ana@example.invalid"});
  const db=mock as unknown as Parameters<typeof drainStudio>[0];
  const send=vi.fn(async (_url:string,opts:RequestInit)=>Response.json({ok:!!opts.body,applied:true}));
  vi.stubGlobal("fetch",send);
  const push=(id:string,text:string,workspace="w")=>enqueueStudio(db,workspace,"c","p",
    {id,text,direction:"inbound",sentAt:new Date().toISOString()});
  return {db,send,push};
}

it("envía el código de acceso de Vercel a Studio solo si está configurado",async()=>{
  const {send,push}=setup();
  await push("x1",grant);
  expect(new Headers(send.mock.calls[0][1].headers).get("x-vercel-protection-bypass")).toBeNull();
  vi.stubEnv("RESTAURANT_WEB_BYPASS","codigo-de-prueba");
  await push("x2",complaint+" Faltaba un plato");
  const last=send.mock.calls.at(-1)!;
  expect(String(last[0])).toBe("https://studio.invalid/api/contact");
  expect(new Headers(last[1].headers).get("x-vercel-protection-bypass")).toBe("codigo-de-prueba");
  expect(new Headers(last[1].headers).get("content-type")).toBe("application/json");
});
it("descarta otro espacio y producción antes del envío",async()=>{
  const {send,push}=setup();
  await push("1",grant,"otro");
  vi.stubEnv("VERCEL_ENV","production");
  await push("2",grant);
  expect(send).not.toHaveBeenCalled();
});
it("una retirada impide reenviar el alta pendiente",async()=>{
  const {send,push,db}=setup();
  send.mockRejectedValueOnce(new Error());
  await push("a",grant);
  await push("b",revoke);
  await drainStudio(db,"w","p");
  expect(send.mock.calls.map(c=>JSON.parse(String(c[1].body)).event.kind)).toEqual(["grant","revoke"]);
});
it("reanuda 45 pendientes en tres lotes sin cambiar el identificador",async()=>{
  const {send,push,db}=setup();
  send.mockImplementation(async()=>{throw new Error()});
  for(let i=0;i<45;i++)await push(String(i),complaint+"El pedido llegó tarde");
  const first=JSON.parse(String(send.mock.calls[0][1].body)).event.id;
  send.mockClear().mockImplementation(async()=>Response.json({ok:true,duplicate:true}));
  for(const n of [20,40,45]){
    await drainStudio(db,"w","p");
    expect(send).toHaveBeenCalledTimes(n);
  }
  await push("0",complaint+"El pedido llegó tarde");
  const ids=new Set(send.mock.calls.map(c=>JSON.parse(String(c[1].body)).event.id));
  expect(ids.size).toBe(45);
  expect(ids.has(first)).toBe(true);
  expect(send).toHaveBeenCalledTimes(45);
});
