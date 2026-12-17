import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
try {
  await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
  const ids = [randomUUID(),randomUUID(),randomUUID()];
  for (const [i,table] of ["workspaces","channels","contacts"].entries()){
    await db.exec("create table "+table+"(id uuid primary key)");
    await db.query("insert into "+table+" values ($1)",[ids[i]]);
  }
  await db.exec(await readFile(new URL("../supabase/migrations/00021_studio_outbox.sql",import.meta.url),"utf8"));
  await db.exec("set role service_role");
  const add="insert into studio_outbox(workspace_id,channel_id,contact_id,restaurant_id,source_id,sent_at,priority,body) values ($1,$2,$3,$4,'msg',now(),2,'prueba') on conflict do nothing returning id";
  const args=[...ids,randomUUID()];
  assert.equal((await db.query(add,args)).rows.length,1);
  assert.equal((await db.query(add,args)).rows.length,0);
  await db.exec("update studio_outbox set body=null");
  assert.equal((await db.query(add,args)).rows.length,0);
  for(const role of ["anon","authenticated"]){
    await db.exec("reset role; set role "+role);
    await assert.rejects(db.query("select * from studio_outbox"),{code:"42501"});
    await assert.rejects(db.query(add,args),{code:"42501"});
  }
  console.log("PASS migración, deduplicación, limpieza y permisos");
} finally { await db.close(); }
