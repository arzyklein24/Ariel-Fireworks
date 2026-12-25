const matches=(p,q)=>(p.name+' '+p.category).toLowerCase().includes(q.trim().toLowerCase());
async function api(method='GET',{id,body,key}={}){
  const r=await fetch('/api/items'+(id?'?id='+id:''),{method,cache:'no-store',
    headers:{'Content-Type':'application/json',...(key?{'x-admin-key':key}:{})},
    body:body&&JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(new Error(d.error||'Server error '+r.status),{status:r.status});
  return d;
}
