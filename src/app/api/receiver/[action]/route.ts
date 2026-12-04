import { NextRequest } from 'next/server';import { z } from 'zod';
import { assertOrigin,getToken,handle,HttpError,json,rateLimit,rpc,sessionCookie } from '@/lib/server/guard';import { signedDocument } from '@/lib/server/documents';
export const runtime='nodejs';
const uuid=z.string().uuid(),base=z.object({eventId:uuid}).strict();
export async function POST(req:NextRequest,{params}:{params:Promise<{action:string}>}){try{assertOrigin(req);await rateLimit(req,'receiver-global','global',60);const {action}=await params;const body:unknown=await req.json();switch(action){
 case 'accept':{const b=z.object({eventId:uuid,token:z.string().regex(/^[a-f0-9]{64}$/)}).strict().parse(body);await rateLimit(req,'receiver-accept',b.eventId,5);await rpc('server_receiver_accept',{p_event:b.eventId,p_token:b.token});return sessionCookie(json({ok:true}),b.eventId,b.token,true)}
 case 'me':{const b=base.parse(body);return json(await rpc('server_receiver_get',{p_event:b.eventId,p_token:getToken(req,b.eventId,true)}))}
 case 'review':{const b=z.object({eventId:uuid,paymentId:uuid,confirm:z.boolean(),amountCents:z.number().int().positive().max(100000000000).nullable().optional(),reason:z.string().max(500).default('')}).strict().parse(body);await rateLimit(req,'receiver-review',b.eventId,20);await rpc('server_receiver_review',{p_event:b.eventId,p_token:getToken(req,b.eventId,true),p_payment:b.paymentId,p_confirm:b.confirm,p_amount:b.amountCents??null,p_reason:b.reason});return json({ok:true})}
 case 'document':{const b=z.object({eventId:uuid,documentId:uuid}).strict().parse(body);return json(await signedDocument(await rpc<string|null>('server_receiver_document',{p_event:b.eventId,p_token:getToken(req,b.eventId,true),p_document:b.documentId})))}
 default:throw new HttpError(404,'Operação indisponível');}}catch(e){return handle(e)}}
