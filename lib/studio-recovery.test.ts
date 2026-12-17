import {afterEach,expect,it,vi} from "vitest";
import {randomBytes} from "node:crypto";
import {NextRequest} from "next/server";
import {GET} from "@/app/api/cron/jobs/route";
import {enqueueStudio} from "./studio-outbox";
import {complaint} from "./studio-sync";
import {fixture} from "../tests/outbox-fixture.mjs";

const service=vi.hoisted(()=>vi.fn());
vi.mock("@/lib/supabase/server",()=>({createServiceClient:service}));
vi.mock("@/lib/flow-engine/engine",()=>({}));
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.useRealTimers();vi.clearAllMocks()});

it("recupera por cron una entrega incierta solo tras la espera y sin duplicarla",async()=>{
  vi.useFakeTimers();
  const token=randomBytes(32).toString("hex");
  vi.stubEnv("CRON_SECRET",token);
  vi.stubEnv("ATTENTION_WORKSPACE_ID","w");
  vi.stubEnv("ATTENTION_RESTAURANT_ID","r");
  vi.stubEnv("ATTENTION_SYNC_TEST","1");
  vi.stubEnv("ATTENTION_STUDIO_ORIGIN","https://studio.invalid");
  vi.stubEnv("ATTENTION_SYNC_SECRET",randomBytes(32).toString("hex"));
  vi.stubEnv("VERCEL_ENV","preview");
  const mock=fixture("w","r",{id:"p"});
  const db={from(table:string){
    if(table==="webhook_events")return {delete:()=>({lt:async()=>({})})};
    if(table==="scheduled_jobs")return {select(){return this},or(){return this},lte(){return this},order(){return this},limit:async()=>({data:[]})};
    return mock.from(table);
  }};
  service.mockResolvedValue(db);
  const receipts=new Set<string>();
  const send=vi.fn(async (_url:string,opts:RequestInit)=>{
    const {event}=JSON.parse(String(opts.body));
    if(receipts.has(event.id))return Response.json({ok:true,duplicate:true});
    receipts.add(event.id);
    throw new Error("Respuesta perdida");
  });
  vi.stubGlobal("fetch",send);
  const tick=(authorized=true)=>GET(new NextRequest("https://example.invalid/api/cron/jobs",
    {headers:authorized?{authorization:"Bearer "+token}:{}}));
  expect((await tick(false)).status).toBe(401);
  expect(service).not.toHaveBeenCalled();
  await enqueueStudio(db as unknown as Parameters<typeof enqueueStudio>[0],"w","ch","p",
    {id:"m",direction:"inbound",text:complaint+"Error en la entrega",sentAt:new Date().toISOString()});
  expect((await tick()).status).toBe(200);
  expect(send).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(61000);
  await tick();
  await tick();
  expect(send).toHaveBeenCalledTimes(2);
  expect(receipts.size).toBe(1);
  expect(mock.rows[0].body).toBeNull();
});
