function summarize(leadInput,outboxInput,listingInput,now=new Date()) {
  const rows=(items,key)=>items.filter(x=>x&&typeof x==='object'&&typeof x[key]==='string'&&x[key].trim());
  const leads=rows(leadInput,'lead_id'),out=rows(outboxInput,'message_id'),listing=rows(listingInput,'listing_id');
  const norm=x=>String(x||'').trim().toUpperCase();
  const count=(items,key,value)=>items.filter(x=>norm(x[key])===value).length;
  const enumLabel=(value,allowed)=>allowed.includes(norm(value))?norm(value):'OTHER';
  const prop=['APARTMENT','FLAT','VILLA','PLOT','LAND','HOUSE','OFFICE','COMMERCIAL','RETAIL','WAREHOUSE','STUDIO','PENTHOUSE','FARMHOUSE','BUNGALOW','CONDO','DUPLEX'];
  const locations=['AHMEDABAD','BENGALURU','BANGALORE','CHANDIGARH','CHENNAI','DELHI','FARIDABAD','GANDHINAGAR','GHAZIABAD','GOA','GREATER NOIDA','GURUGRAM','GURGAON','HYDERABAD','INDORE','JAIPUR','KOCHI','KOLKATA','LUCKNOW','MUMBAI','NAVI MUMBAI','NEW DELHI','NOIDA','PUNE','RAJKOT','SURAT','THANE','VADODARA'];
  const leadStatuses=['VISIT_BOOKED','VISIT_REVIEW','SITE_VISIT_REVIEW','HOT_REVIEW','WARM_REVIEW','COLD_REVIEW','RECOMMENDATION_REVIEW','FOLLOW_UP_REVIEW','NEW','HOT','WARM','COLD','IN_PROGRESS','CONTACTED','CLOSED','QUALIFIED','NO_WHATSAPP_CONSENT','QUEUED_REVIEW','NO_SLOT','APPOINTMENT_REVIEW','REVIEW'];
  const outStatuses=['QUEUED_REVIEW','NO_WHATSAPP_CONSENT','IN_PROGRESS','SENT','NO_SLOT','FAILED','REJECTED','CANCELLED'];
  const kinds=['SITE_VISIT','WARM_FOLLOW_UP','COLD_FOLLOW_UP'];
  const by=(items,key,allowed)=>{const m=new Map();for(const x of items){const k=enumLabel(x[key],allowed);m.set(k,(m.get(k)||0)+1)}return [...m].map(([label,count])=>({label,count})).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label))};
  const dateOf=x=>{const d=new Date(x);return Number.isNaN(d.getTime())?null:d.toISOString().slice(0,10)};
  const dayCounts=Array.from({length:14},(_,i)=>{const d=new Date(now.getTime()-(13-i)*86400000);const date=dateOf(d);return {date,count:leads.filter(x=>dateOf(x.received_at)===date).length}});
  const str=x=>String(x??'').slice(0,180);
  const num=x=>Number.isFinite(Number(x))?Number(x):0;
  const pick=(row,keys)=>Object.fromEntries(keys.map(k=>[k,str(row[k])]));
  const safeRows={
    leads:leads.map(x=>({...pick(x,['lead_id','name','status','temperature','location','property_type','timeline','received_at','updated_at','consent_whatsapp','consent_site_visit','visit_start','visit_end']),score:num(x.score),budget:num(x.budget)})),
    outbox:out.map(x=>pick(x,['message_id','lead_id','kind','status','approved','created_at','sent_at'])),
    listings:listing.map(x=>({...pick(x,['listing_id','title','location','property_type','available']),price_inr:num(x.price_inr)}))
  };
  return {
    records:safeRows,
    ok:true,generated_at:now.toISOString(),
    leads:{total:leads.length,hot:count(leads,'temperature','HOT'),warm:count(leads,'temperature','WARM'),cold:count(leads,'temperature','COLD'),booked:count(leads,'status','VISIT_BOOKED'),by_status:by(leads,'status',leadStatuses),by_property:by(leads,'property_type',prop),by_location:by(leads,'location',locations),recent_daily:dayCounts},
    outbox:{total:out.length,queued_review:count(out,'status','QUEUED_REVIEW'),approved:count(out,'approved','YES'),sent:count(out,'status','SENT'),no_consent:count(out,'status','NO_WHATSAPP_CONSENT'),in_progress:count(out,'status','IN_PROGRESS'),by_status:by(out,'status',outStatuses),by_kind:by(out,'kind',kinds)},
    listings:{total:listing.length,available:count(listing,'available','YES'),by_property:by(listing,'property_type',prop)}
  }
}
