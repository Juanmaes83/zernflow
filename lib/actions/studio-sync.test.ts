import {afterEach,expect,it,vi} from "vitest";
import {syncStudio} from "./studio-sync";
import {fixture} from "../../tests/outbox-fixture.mjs";

const mocks=vi.hoisted(()=>({workspace:vi.fn(),service:vi.fn()}));
vi.mock("@/lib/workspace",()=>({getWorkspace:mocks.workspace}));
vi.mock("@/lib/supabase/server",()=>({createServiceClient:mocks.service}));
afterEach(()=>{vi.unstubAllEnvs();vi.clearAllMocks()});

it("rechaza personal, otro restaurante y contactos ajenos antes de usar service_role",async()=>{
  vi.stubEnv("ATTENTION_WORKSPACE_ID","w");
  vi.stubEnv("ATTENTION_RESTAURANT_ID","r");
  vi.stubEnv("ATTENTION_SYNC_TEST","1");
  vi.stubEnv("VERCEL_ENV","preview");
  const supabase=fixture("w","r",{id:"local"});
  for(const [role,id,restaurant_id,contact] of [
    ["member","w","r","local"],["owner","otro","r","local"],
    ["owner","w","otro","local"],["owner","w","r","ajeno"],
  ]){
    mocks.workspace.mockResolvedValue({role,workspace:{id,restaurant_id},supabase});
    expect(await syncStudio(contact)).toContain("no disponible");
  }
  expect(mocks.service).not.toHaveBeenCalled();
});
