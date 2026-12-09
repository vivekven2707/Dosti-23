import {NextResponse} from "next/server";import {requireUser,supabaseAdmin} from "@/lib/supabase-server";
export const runtime="nodejs";
export async function POST(req:Request){try{const u=await requireUser();const {sessionId}=await req.json();const {data,error}=await supabaseAdmin().rpc("end_call_session",{p_user_id:u.id,p_session_id:sessionId});if(error)throw error;return NextResponse.json({ok:data})}catch{return NextResponse.json({error:"Could not end session"},{status:400})}}
