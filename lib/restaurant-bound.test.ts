import {afterEach,expect,it,vi} from "vitest";
import {randomBytes,createHmac} from "node:crypto";
import {NextRequest} from "next/server";
import {GET} from "@/app/(dashboard)/dashboard/conectar/route";

const mock=vi.hoisted(()=>({service:vi.fn(),set:vi.fn()}));
vi.mock("@/lib/workspace",()=>({WORKSPACE_COOKIE:"demo"}));
vi.mock("next/headers",()=>({cookies:async()=>({set:mock.set})}));
vi.mock("@/lib/supabase/server",()=>({
  createServiceClient:mock.service,
  createClient:async()=>({auth:{getUser:async()=>({data:{user:{id:"owner"}}})}})
}));
afterEach(()=>{vi.unstubAllEnvs();vi.clearAllMocks()});
it("solo enlaza el espacio de ensayo del dueño y detecta una carrera de vinculación",async()=>{
  const key=randomBytes(32).toString("hex");
  const restaurant="11111111-2222-4333-8444-555555555555", web="https://demo.invalid";
  const name="Demo", exp=String(Math.floor(Date.now()/1000)+299);
  const sig=createHmac("sha256",key).update(JSON.stringify(["restaurant-connect-v1",restaurant,web,name,exp])).digest("hex");
  for(const [k,v] of Object.entries({RESTAURANT_CONNECT_SECRET:key,ATTENTION_SYNC_TEST:"1",
    ATTENTION_WORKSPACE_ID:"w",ATTENTION_RESTAURANT_ID:restaurant,ATTENTION_STUDIO_ORIGIN:web,VERCEL_ENV:"preview"}))vi.stubEnv(k,v);
  let owner=false, race=false;
  const rows=[{workspaces:{id:"w",restaurant_id:null}}];
  const query={select(){return this},eq(k:string,v:string){
    if(k==="role"){expect(v).toBe("owner");return {data:owner?rows:[]}}
    return this;
  },update(){return this},is(k:string,v:null){expect([k,v]).toEqual(["restaurant_id",null]);return this},
  single(){return {data:race?null:{id:"w"}}}};
  mock.service.mockReturnValue({from:()=>query});
  const run=async()=> (await GET(new NextRequest("https://test.invalid/dashboard/conectar?"+
    new URLSearchParams({restaurant,web,name,exp,sig})))).headers.get("location");
  expect(await run()).toContain("conectar=error");
  owner=true;race=true;
  expect(await run()).toContain("conectar=error");
  race=false;vi.stubEnv("ATTENTION_WORKSPACE_ID","other");
  expect(await run()).toContain("conectar=error");
  expect(mock.set).not.toHaveBeenCalled();
  vi.stubEnv("ATTENTION_WORKSPACE_ID","w");
  expect(await run()).toContain("conectar=ok");
  expect(mock.set).toHaveBeenCalledTimes(1);
});
