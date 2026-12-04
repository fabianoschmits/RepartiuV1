import { createBrowserClient } from '@supabase/ssr';
export function browserClient() { const u=process.env.NEXT_PUBLIC_SUPABASE_URL,k=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;if(!u||!k)throw Error('Supabase not configured');return createBrowserClient(u,k); }
