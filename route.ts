import {NextResponse} from "next/server";import {requireUser,supabaseAdmin} from "@/lib/supabase-server";
export const runtime="nodejs";
export async function POST(){try{const u=await requireUser();const {error}=await supabaseAdmin().from("user_presence").upsert({user_id:u.id,last_seen_at:new Date().toISOString()});if(error)throw error;return NextResponse.json({ok:true})}catch{return NextResponse.json({error:"Login required"},{status:401})}}
