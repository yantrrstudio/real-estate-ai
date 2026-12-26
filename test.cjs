const assert=require('node:assert/strict'),{normalize,classify,proposal,nextSlot}=require('./core.js');
const raw={name:'Fictional Buyer',phone:'+12025550101',email:'test@example.invalid',budget:'50 lakh',location:'Demo City',property_type:'Apartment',timeline:'This month',message:'Ready to buy',consent_whatsapp:'NO',consent_site_visit:'NO'};
let lead=normalize(raw).data;assert.equal(lead.phone,'+12025550101');assert.equal(classify(lead).score,100);assert.equal(classify(lead).temperature,'HOT');assert.equal(classify({...lead,timeline:'',message:''}).temperature,'WARM');assert.equal(classify({...lead,budget:'',location:'',property_type:'',timeline:'',message:''}).temperature,'COLD');assert.equal(normalize({...raw,phone:'bad'}).valid,false);assert.equal(lead.consent_whatsapp,false);assert.equal(proposal(lead,classify(lead),[]).recommendations.length,0);
const t=new Date('2026-12-26T03:00Z'),slot=nextSlot([{start:{dateTime:'2026-12-26T03:30Z'},end:{dateTime:'2026-12-26T04:30Z'}}],t);assert.equal(slot.slot_start,'2026-12-26T04:30:00.000Z');
assert.equal(nextSlot([{start:{date:'2026-12-26'},end:{date:'2026-12-27'}}],t).slot_start,'2026-12-27T03:30:00.000Z');console.log('10 assertions passed');
const w=require('./workflows/02-dispatch.json'),g=w.nodes.find(n=>n.name==='Validate approval').parameters.jsCode;
const entry={message_id:'DEMO_OUTBOX',lead_id:'DEMO_LEAD',phone:'+12025550101',kind:'SITE_VISIT',approved:'YES',status:'QUEUED_REVIEW'};
const contact={lead_id:'DEMO_LEAD',phone:entry.phone,email:'test@example.invalid',consent_whatsapp:'YES',consent_site_visit:'YES',event_id:''};
function gate(mode,row=entry,lead=contact){const s=[['mode',mode],['twilio_from','+12025550199'],['calendar_id','dedicated-demo-calendar']].map(([key,value])=>({json:{key,value}}));const $=name=>({first:()=>({json:{body:{message_id:'DEMO_OUTBOX'}}}),all:()=>name==='Read settings'?s:[{json:row}]});return new Function('$','$input',g)($,{all:()=>[{json:lead}]})[0].json.ok}
assert.equal(gate('REVIEW'),false);
assert.equal(gate('LIVE',{...entry,approved:'NO'}),false);
assert.equal(gate('LIVE',entry,{...contact,consent_whatsapp:'NO'}),false);
assert.equal(gate('LIVE',entry,{...contact,consent_site_visit:'NO'}),false);
assert.equal(gate('LIVE',{...entry,status:'IN_PROGRESS'}),false);
assert.equal(gate('LIVE',entry,{...contact,event_id:'already-booked'}),false);
assert.equal(gate('LIVE'),true);
console.log('7 dispatch authorization assertions passed');
