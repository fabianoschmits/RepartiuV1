import { browserClient } from '@/lib/supabase/browser';
import {formatBRL,toCents,phoneDigits,formatPhone,formatPersonName,validMobile,navigationLinks} from '@/lib/domain/format';
import { notify } from '@/components/repartiu/Toast';
export {formatBRL,toCents,phoneDigits,formatPhone,formatPersonName,validMobile,navigationLinks,notify};
export type Row=Record<string,any>;
export const db=()=>browserClient();
export const money=(n:unknown)=>formatBRL(Number(n??0));
export const date=(v:unknown)=>v?new Date(String(v)).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'}):'A definir';
export const iso=(v:string)=>v?new Date(v).toISOString():null;
export const categories=['Alimentação','Bebidas sem álcool','Bebidas alcoólicas','Transporte','Local','Decoração','Outros'];
export const rules={auto:'Automático pela categoria',food:'Quem vai comer',soft:'Quem bebe sem álcool',alcohol:'Quem bebe álcool',drinks:'Quem consome bebidas',general:'Participantes com consumo',selected:'Pessoas selecionadas',host:'Oferecida pelo anfitrião'};
export const status:Record<string,string>={draft:'Em preparação',open:'Convites abertos',live:'Em andamento',ended:'Encontro encerrado',closed:'Acerto financeiro',done:'Tudo repartido',cancelled:'Cancelado',confirmed:'Confirmado',waiting:'Lista de espera',submitted:'Em conferência',rejected:'Recusado'};
const ACTIVITY_LABELS:Record<string,(d:Row)=>string|null>={
  guest_rsvp:()=>'Novo convidado confirmou presença',
  guest_cancelled:()=>'Convidado solicitou desistência',
  participant_updated:()=>'Participação atualizada',
  waitlist_promoted:()=>'Grupo confirmado da lista de espera',
  expense_added:()=>'Nova despesa registrada',
  expense_voided:()=>'Despesa anulada',
  invoice_imported:()=>'Nota fiscal registrada',
  settlement_version:(d)=>`Rateio fechado (versão ${d?.version??1})`,
  guest_payment_submitted:()=>'Comprovante de pagamento enviado',
  payment_confirmed:()=>'Pagamento confirmado',
  payment_rejected:()=>'Pagamento recusado',
  manual_payment:()=>'Pagamento registrado manualmente',
  group_manual_payment:()=>'Pagamento do grupo registrado',
  credit_transferred:()=>'Repasse de crédito registrado',
  meeting_ended:()=>'Encontro encerrado',
  event_completed:()=>'Evento concluído e tudo repartido',
  event_cancelled:()=>'Evento cancelado',
  event_status:(d)=>{const s=String(d?.status||'');if(s==='open')return 'Convites abertos para os convidados';if(s==='live')return 'Encontro iniciado';if(s==='ended')return 'Encontro encerrado';if(s==='closed')return 'Rateio fechado';return null},
};
export function formatActivity(x:Row):string|null{const fn=ACTIVITY_LABELS[String(x?.action||'')];return fn?fn(x?.details||{}):null}
export async function rpc<T=any>(name:string,args:Row={}){const {data,error}=await db().rpc(name,args);if(error)throw Error(err(error.message));return data as T}
export async function rows(table:string,event:string){const {data,error}=await db().from(table).select('*').eq('event_id',event);if(error)throw Error(err(error.message));return (data||[]) as Row[]}
export async function post<T=any>(url:string,data:Row|FormData){const res=await fetch(url,{method:'POST',...(data instanceof FormData?{body:data}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})});const j=await res.json();if(!res.ok)throw Error(err(typeof j.error==='string'?j.error:'Não foi possível concluir a operação.'));return j as T}
export async function upload(url:string,file:File,params:Record<string,string>){const f=new FormData();Object.entries(params).forEach(([k,v])=>f.append(k,v));f.append('file',file);return (await post<{id:string}>(url,f)).id}
export async function showDocument(path:string,params:Row){const {url}=await post<{url:string}>(path,params);window.open(url,'_blank','noopener,noreferrer')}
export function ageWeight(age:number,e:Row){return age<=Number(e.free_age??5)?0:age<=Number(e.half_age??12)?5000:10000}
export function err(e:unknown){const raw=e instanceof Error?e.message:typeof e==='string'?e:'';if(!raw)return 'Não foi possível concluir a operação.';const low=raw.toLowerCase();if(low.includes('invalid login credentials'))return 'E-mail ou senha incorretos.';if(low.includes('user already registered'))return 'Este e-mail já está cadastrado.';if(low.includes('password should be at least'))return 'A senha deve ter pelo menos 6 caracteres.';if(low.includes('email rate limit')||low.includes('rate limit'))return 'Muitas tentativas em sequência. Aguarde alguns instantes.';if(/permission denied|sqlstate|constraint|violates|schema cache|relation |column |duplicate key|syntax error|pgrst|jwt|invalid input syntax|unexpected token|failed to fetch/i.test(raw))return 'Não foi possível concluir a operação no momento. Tente novamente.';return raw}
export function requireReason(){const v=window.prompt('Motivo da alteração financeira (obrigatório)');if(!v?.trim())throw Error('Operação cancelada.');return v.trim()}
export function csv(rows:unknown[][],filename:string){const q=(v:unknown)=>'"'+String(v??'').replace(/^[=+@\-\t\r]/,"'$&").replace(/"/g,'""')+'"';const blob=new Blob(['\ufeff'+rows.map(r=>r.map(q).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
