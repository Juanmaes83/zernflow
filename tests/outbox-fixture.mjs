import {randomUUID} from "node:crypto";

export function fixture(workspace, restaurant, person) {
  const rows = [];
  const tables = {studio_outbox:rows,workspaces:[{id:workspace,restaurant_id:restaurant}],contacts:[{...person,workspace_id:workspace}]};
  return {rows,from(table){
    let list=tables[table].slice();
    const orders=[];
    return {
      async upsert(item){
        if(!rows.some(r=>r.channel_id===item.channel_id && r.source_id===item.source_id && r.workspace_id===item.workspace_id))
          rows.push({...item,id:randomUUID(),retry_at:new Date().toISOString()});
        return {};
      },
      select(){return this},
      update(patch){this.patch=patch;return this},
      eq(k,v){list=list.filter(r=>r[k]===v);return this},
      lt(k,v){list=list.filter(r=>r[k]<v);return this},
      lte(k,v){list=list.filter(r=>r[k]<=v);return this},
      not(k,op,v){list=list.filter(r=>r[k]!==v);return this},
      order(k,opts){orders.unshift([k,opts?.ascending===false?-1:1]);return this},
      limit(n){
        for(const [k,d] of orders)list.sort((a,b)=>a[k]===b[k]?0:a[k]>b[k]?d:-d);
        list=list.slice(0,n);return this;
      },
      single(){return {data:list[0]}},
      then(done){if(this.patch)list.forEach(r=>Object.assign(r,this.patch));done({data:list})}
    };
  }};
}
