import { NextRequest } from 'next/server';import { z } from 'zod';
import { assertOrigin,getToken,handle,json,rateLimit,rpc } from '@/lib/server/guard';import { signedDocument } from '@/lib/server/documents';
export const runtime='nodejs';
const schema=z.discriminatedUnion('kind',[z.object({kind:z.literal('cover'),code:z.string().regex(/^[a-f0-9]{48}$/),documentId:z.string().uuid()}).strict(),z.object({kind:z.literal('proof'),eventId:z.string().uuid(),documentId:z.string().uuid()}).strict()]);
export async function POST(req:NextRequest){try{assertOrigin(req);await rateLimit(req,'guest-doc','global',35);const b=schema.parse(await req.json());const path=b.kind==='cover'?await rpc<string|null>('server_public_cover',{p_code:b.code,p_document:b.documentId}):await rpc<string|null>('server_guest_document',{p_event:b.eventId,p_token:getToken(req,b.eventId),p_document:b.documentId});return json(await signedDocument(path))}catch(e){return handle(e)}}
