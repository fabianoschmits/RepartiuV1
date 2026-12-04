import { NextRequest } from 'next/server';
import { z } from 'zod';
import { validMobile, phoneDigits } from '@/lib/domain/format';
import { assertOrigin, getToken, handle, HttpError, json, rateLimit, rpc, rsvpToken, sessionCookie } from '@/lib/server/guard';
export const runtime='nodejs';
const uuid=z.string().uuid(),code=z.string().regex(/^[a-f0-9]{48}$/),token=z.string().regex(/^[a-f0-9]{64}$/),event=z.object({eventId:uuid}).strict();
const phone=z.string().max(24).refine(validMobile).transform(phoneDigits);
const consumption=z.object({eats:z.boolean(),drinks_soft:z.boolean(),drinks_alcohol:z.boolean()}).strict();
const companion=z.object({name:z.string().trim().min(1).max(100),kind:z.enum(['adult','child']),age_years:z.number().int().min(0).max(17).nullable().optional(),phone:phone.optional(),eats:z.boolean(),drinks_soft:z.boolean(),drinks_alcohol:z.boolean()}).strict().refine(x=>x.kind==='child'?x.age_years!=null&&!x.drinks_alcohol&&!x.phone:x.age_years==null);
export async function POST(req:NextRequest,{params}:{params:Promise<{action:string}>}){try{
 assertOrigin(req);const {action}=await params;await rateLimit(req,'guest-global','global',90);
 const body:unknown=await req.json();
 switch(action){
 case 'invite':{const b=z.object({code}).strict().parse(body);await rateLimit(req,'invite',b.code,30);const data=await rpc('server_public_invite',{p_code:b.code});if(!data)throw new HttpError(404,'Convite indisponível');return json(data)}
 case 'rsvp':{const b=z.object({code,name:z.string().trim().min(1).max(100),phone,requestId:uuid,consumption,companions:z.array(companion).max(20).default([])}).strict().parse(body);await rateLimit(req,'rsvp',b.code,6);const secret=rsvpToken(b.code,b.requestId);const result=await rpc<{event_id:string;participant_id:string;status:string}>('server_rsvp_v2',{p_code:b.code,p_name:b.name,p_phone:b.phone,p_token:secret,p_request:b.requestId,p_consumption:b.consumption,p_companions:b.companions});return sessionCookie(json(result,201),result.event_id,secret)}
 case 'exchange':{const b=z.object({eventId:uuid,token}).strict().parse(body);await rateLimit(req,'guest-exchange',b.eventId,8);const data=await rpc('server_guest_get',{p_event:b.eventId,p_token:b.token});return sessionCookie(json(data),b.eventId,b.token)}
 case 'me':{const b=event.parse(body);return json(await rpc('server_guest_get',{p_event:b.eventId,p_token:getToken(req,b.eventId)}))}
 case 'cancel':{const b=event.parse(body);await rateLimit(req,'guest-cancel',b.eventId,5);await rpc('server_guest_cancel',{p_event:b.eventId,p_token:getToken(req,b.eventId)});return json({ok:true})}
 case 'payment':{const b=z.object({eventId:uuid,amountCents:z.number().int().min(1).max(100000000000),requestId:uuid,proofId:uuid.nullable().optional(),note:z.string().max(500).default('')}).strict().parse(body);await rateLimit(req,'guest-payment',b.eventId,8);const id=await rpc('server_submit_group_payment',{p_event:b.eventId,p_token:getToken(req,b.eventId),p_amount:b.amountCents,p_request:b.requestId,p_proof:b.proofId??null,p_note:b.note});return json({id},201)}
 case 'task':{const b=z.object({eventId:uuid,taskId:uuid,amountCents:z.number().int().min(0).max(100000000000),category:z.string().trim().min(1).max(90),note:z.string().max(500).default(''),proofId:uuid.nullable().optional()}).strict().parse(body);await rateLimit(req,'guest-task',b.eventId,8);await rpc('server_submit_task',{p_event:b.eventId,p_token:getToken(req,b.eventId),p_task:b.taskId,p_amount:b.amountCents,p_category:b.category,p_note:b.note,p_proof:b.proofId??null});return json({ok:true})}
 case 'vote':{const b=z.object({eventId:uuid,optionId:uuid}).strict().parse(body);await rateLimit(req,'guest-vote',b.eventId,8);await rpc('server_vote_date',{p_event:b.eventId,p_token:getToken(req,b.eventId),p_option:b.optionId});return json({ok:true})}
 default:throw new HttpError(404,'Operação indisponível');
 }}catch(e){return handle(e)}}
