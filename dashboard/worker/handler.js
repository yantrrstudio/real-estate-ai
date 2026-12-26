const HEADERS={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'SAMEORIGIN'};
const reply=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{...HEADERS,'Content-Type':'application/json; charset=utf-8'}});
const keys={
 leads:['lead_id','name','score','temperature','status','location','property_type','budget','timeline','received_at','updated_at','consent_whatsapp','consent_site_visit','visit_start','visit_end'],
 outbox:['message_id','lead_id','kind','status','approved','created_at','sent_at'],
 listings:['listing_id','title','location','property_type','price_inr','available']
};
const sections={leads:['total','hot','warm','cold','booked'],outbox:['total','queued_review','approved','sent','no_consent','in_progress'],listings:['total','available']};
const charts={leads:['by_status','by_property','by_location','recent_daily'],outbox:['by_status','by_kind'],listings:['by_property']};
const str=x=>String(x??'').slice(0,180); const count=x=>Math.max(0,Math.floor(Number(x)||0));
function sanitize(v){if(!v||v.ok!==true||typeof v.generated_at!=='string'||!v.records||!Object.keys(keys).every(k=>Array.isArray(v.records[k]))||!Object.keys(sections).every(k=>v[k]&&typeof v[k]==='object'))throw Error('bad payload');
 const output={ok:true,generated_at:str(v.generated_at),records:{}};
 for(const k of Object.keys(keys)){const sec=v[k];output[k]={};for(const f of sections[k]){if(!Number.isFinite(Number(sec[f])))throw Error('bad counts');output[k][f]=count(sec[f])}for(const chart of charts[k]){if(!Array.isArray(sec[chart]))throw Error('bad chart');output[k][chart]=sec[chart].map(x=>({[chart==='recent_daily'?'date':'label']:str(x[chart==='recent_daily'?'date':'label']),count:count(x.count)}))}output.records[k]=v.records[k].map(row=>Object.fromEntries(keys[k].map(field=>[field,['score','budget','price_inr'].includes(field)?count(row[field]):str(row[field])])))}return output
}
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if(request.method!=='GET')return reply({error:'Method not allowed.'},405);
 if(path==='/api/crm'){
  if(!request.headers.get('oai-authenticated-user-id'))return reply({error:'Sign in to your private dashboard.'},401);
  if(!env.ESTATE_DASHBOARD_KEY||!env.ESTATE_DASHBOARD_URL)return reply({error:'Dashboard connection has not been configured.'},503);
  try{
   const target=new URL(env.ESTATE_DASHBOARD_URL);if(target.protocol!=='https:'||target.username||target.password||target.hash)throw Error('bad configuration');
   const upstream=await fetch(target.href,{method:'GET',headers:{'X-Real-Estate-Dashboard-Key':env.ESTATE_DASHBOARD_KEY,'ngrok-skip-browser-warning':'1','Accept':'application/json'},redirect:'error',signal:AbortSignal.timeout(35000)});
   if(!upstream.ok)return reply({error:upstream.status===401||upstream.status===403?'The n8n read credential needs attention.':'The n8n read-only API is unavailable.'},502);
   return reply(sanitize(await upstream.json()));
  }catch{return reply({error:'Could not reach the n8n CRM, or the response was incomplete. Try refreshing.'},502)}
 }
 if(path==='/'||path==='/index.html')return new Response(HTML,{headers:{...HEADERS,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; form-action 'none'; base-uri 'none'"}});
 if(path==='/style.css')return new Response(CSS,{headers:{...HEADERS,'Content-Type':'text/css; charset=utf-8'}});
 if(path==='/app.js')return new Response(APP,{headers:{...HEADERS,'Content-Type':'application/javascript; charset=utf-8'}});
 return reply({error:'Not found'},404)
}};
