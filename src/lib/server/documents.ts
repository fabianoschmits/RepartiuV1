import 'server-only';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { adminClient } from '@/lib/supabase/admin';
import { HttpError } from './guard';
export const BUCKET='repartiu-private';
// Limite deliberado no MVP: 3 MB por multipart (abaixo do limite comum de funções Vercel).
// Para arquivos maiores/PDF, implemente upload direto privado em quarentena + validação/scan.
export async function verifiedImage(file:unknown,cover=false){if(!(file instanceof File)||file.size<1||file.size>3_000_000)throw new HttpError(413,'Escolha uma imagem de até 3 MB.');if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new HttpError(415,'Escolha uma foto JPEG, PNG ou WebP.');let bytes:Buffer;try{bytes=await sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:20_000_000,failOn:'error'}).rotate().resize({width:cover?1600:2200,height:cover?1600:2600,fit:'inside',withoutEnlargement:true}).flatten({background:'#ffffff'}).jpeg({quality:cover?82:88}).toBuffer()}catch{throw new HttpError(415,'Não foi possível abrir a imagem.')}if(bytes.length>3_000_000)throw new HttpError(413,'Imagem muito grande após processamento.');return {bytes,mime:'image/jpeg',name:(file.name.replace(/[\\/\u0000-\u001f\u007f]/g,'_').slice(0,180)||'Imagem')+'.jpg'}}
export async function storeDocument(eventId:string,file:{bytes:Buffer;mime:string;name:string},register:(id:string)=>Promise<unknown>){const id=randomUUID(),path=eventId+'/'+id,storage=adminClient().storage.from(BUCKET);const {error}=await storage.upload(path,file.bytes,{contentType:file.mime,upsert:false,cacheControl:'0'});if(error)throw new HttpError(503,'Não foi possível enviar a imagem.');try{await register(id);return id}catch(e){await storage.remove([path]);throw e}}
export async function signedDocument(path:string|null){if(!path)throw new HttpError(404,'Arquivo indisponível');const {data,error}=await adminClient().storage.from(BUCKET).createSignedUrl(path,90);if(error||!data)throw new HttpError(404,'Arquivo indisponível');return {url:data.signedUrl,expiresIn:90}}
