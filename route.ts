import {NextResponse} from "next/server";import {requireUser,supabaseAdmin} from "@/lib/supabase-server";
export const runtime="nodejs";
export async function POST(req:Request){try{const u=await requireUser();const {userId,amount,reason}=await req.json();const {error}=await supabaseAdmin().rpc("admin_adjust_tokens",{p_admin_id:u.id,p_target_id:userId,p_amount:Number(amount),p_reason:String(reason||"Admin adjustment")});if(error)throw error;return NextResponse.json({ok:true})}catch{return NextResponse.json({error:"Admin authorization or adjustment failed"},{status:403})}}
