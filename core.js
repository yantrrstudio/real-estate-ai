// Original Yantrr Studio implementation. Public inspection only; no credentials.
const cleanText = (v,max=240) => String(v??'').trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').slice(0,max);
const yes = v => ['yes','true','1','on'].includes(String(v??'').trim().toLowerCase());
function normalize(raw, now=new Date()) {
  const get=(...keys)=>{for(const k of keys){const v=raw[k];if(v!==null && v!==undefined && String(v).trim()!=='')return v;}return ''};
  const name=cleanText(get('name','full_name','fullName','client_name'),100);
  let phone=cleanText(get('phone','contact_number','phone_number','mobile','From'),40).replace(/^whatsapp:/i,'').replace(/[^+0-9]/g,'');
  if(/^\d{10}$/.test(phone))phone='+91'+phone;else if(/^91\d{10}$/.test(phone))phone='+'+phone;
  const email=cleanText(get('email','client_email'),200).toLowerCase();
  if(!name||!/^\+[1-9]\d{7,14}$/.test(phone)|| (email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))return {valid:false,error:'Please supply a name, E.164 phone and valid optional email.'};
  const data={lead_id:'RE-'+phone.slice(1),received_at:now.toISOString(),name,phone,email,budget:cleanText(get('budget','budget_inr')),location:cleanText(get('location','preferred_location')),property_type:cleanText(get('property_type','propertyType','property')),timeline:cleanText(get('timeline','purchase_timeline')),message:cleanText(get('message','notes','inquiry'),1200),consent_whatsapp:yes(get('consent_whatsapp','whatsapp_consent','consent')),consent_site_visit:yes(get('consent_site_visit','visit_consent'))};
  return {valid:true,data};
}
const norm=v=>String(v??'').trim().toLowerCase();
const qualified=v=>v && !['unknown','n/a','na','not sure','none','undecided','-'].includes(norm(v));
function classify(lead) {
  const validBudget=qualified(lead.budget)&& /[0-9]/.test(lead.budget);
  const evidence={budget:validBudget,location:!!qualified(lead.location),property_type:!!qualified(lead.property_type),timeline:!!qualified(lead.timeline),purchase_intent:/\b(buy|purchase|book|visit|invest|move|ready|rent|interested)\b/i.test(lead.message)};
  const score=Object.values(evidence).filter(Boolean).length*20;
  return {score,temperature:score>=80?'HOT':score>=50?'WARM':'COLD',score_source:'RULES',score_reason:Object.entries(evidence).map(([k,v])=>k+': '+(v?'present':'missing')).join('; '),evidence};
}
function matchListings(lead,rows,limit) {
  const budget = Number(String(lead.budget).replace(/,/g,'').match(/[\d.]+/)?.[0]||0)*( /crore|\bcr\b/i.test(lead.budget)?1e7:/lakh|\blac\b/i.test(lead.budget)?1e5:/\bk\b/i.test(lead.budget)?1000:1);
  return rows.filter(r=>r.listing_id&&yes(r.available)&&(!lead.location||norm(r.location).includes(norm(lead.location)))&&(!lead.property_type||norm(r.property_type).includes(norm(lead.property_type)))&&(!budget||(Number(r.price_inr)>0&&Number(r.price_inr)<=budget))).slice(0,limit).map(r=>({id:cleanText(r.listing_id,100),title:cleanText(r.title,100),location:cleanText(r.location,80),price:Number(r.price_inr)||0,url:/^https:\/\//i.test(r.url||'')?cleanText(r.url,500):''}));
}
function proposal(lead,grade,listings) {
  const recommendations=matchListings(lead,listings,grade.temperature==='WARM'?3:grade.temperature==='COLD'?2:3);
  const first=lead.name.split(/\s+/)[0];
  const texts=recommendations.map(r=>r.title+' ('+r.location+', ₹'+r.price.toLocaleString('en-IN')+')').join('; ');
  const msg=grade.temperature==='HOT'?'Hi '+first+', thanks for your property inquiry. Our team can arrange a site visit. Please confirm your preferred time.':grade.temperature==='WARM'?'Hi '+first+', thank you for your inquiry. '+(texts?'Matching listings: '+texts+'. ':'We are checking available properties. ')+'Could you confirm your preferred location, budget and timeline?':'Hi '+first+', thank you for your interest. '+(texts?'Options to explore: '+texts+'. ':'We will confirm matching options before sharing a property report. ')+'Tell us your requirements when you are ready.';
  return {recommendations,follow_up:msg,status:grade.temperature==='HOT'?'VISIT_REVIEW':'FOLLOW_UP_REVIEW'};
}
function nextSlot(events,now=new Date(),{office_start=9,office_end=18,slot_minutes=60}={}) {
  const offset=330*60000, ms=slot_minutes*60000;
  let base=new Date(now.getTime()+offset);base.setUTCHours(0,0,0,0);
  const toMillis=v=>{if(!v)return NaN;if(/^\d{4}-\d{2}-\d{2}$/.test(v))return new Date(v+'T00:00:00+05:30').getTime();return new Date(v).getTime()};
  const conflicts=events.filter(x=>x.status!=='cancelled'&&x.transparency!=='transparent').map(x=>[toMillis(x.start?.dateTime||x.start?.date||x.start),toMillis(x.end?.dateTime||x.end?.date||x.end)]);
  for(let d=0;d<14;d++)for(let m=office_start*60;m+slot_minutes<=office_end*60;m+=slot_minutes){let s=base.getTime()+d*86400000+m*60000-offset,e=s+ms;if(s<=now.getTime()+30*60000||conflicts.some(([a,b])=>!Number.isFinite(a)||!Number.isFinite(b)||s<b&&e>a))continue;return {slot_start:new Date(s).toISOString(),slot_end:new Date(e).toISOString()};}return null;
}
if(typeof module!=='undefined')module.exports={normalize,classify,matchListings,proposal,nextSlot,yes,cleanText};
