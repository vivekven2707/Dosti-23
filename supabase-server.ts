import {createServerClient} from "@supabase/ssr";
import {cookies} from "next/headers";
import {createClient} from "@supabase/supabase-js";
export function supabaseServer(){
 const c=cookies();
 return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{
  cookies:{get(name){return c.get(name)?.value},set(name,value,options){try{c.set({name,value,...options})}catch{}},remove(name,options){try{c.set({name,value:"",...options})}catch{}}}
 });
}
export const supabaseAdmin=()=>createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
export async function requireUser(){
 const s=supabaseServer(); const {data:{user},error}=await s.auth.getUser();
 if(error||!user) throw new Error("UNAUTHORIZED"); return user;
}
