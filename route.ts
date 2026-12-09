import {NextResponse} from "next/server";import {requireUser,supabaseAdmin} from "@/lib/supabase-server";
export const runtime="nodejs";
export async function GET(){try{const u=await requireUser();const {data,error}=await supabaseAdmin().from("call_invitations").select("id,caller_id,room_name,created_at").eq("callee_id",u.id).eq("status","pending").gt("expires_at",new Date().toISOString()).limit(5);if(error)throw error;return NextResponse.json({invitations:data||[]})}catch{return NextResponse.json({error:"Login required"},{status:401})}}
