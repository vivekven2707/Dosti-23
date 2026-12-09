import {NextResponse} from "next/server";import {requireUser,supabaseAdmin} from "@/lib/supabase-server";
export const runtime="nodejs";
export async function POST(req:Request){try{const u=await requireUser();const {userId}=await req.json();if(typeof userId!=="string"||userId===u.id)return NextResponse.json({error:"Invalid user"},{status:400});const {error}=await supabaseAdmin().from("user_blocks").upsert({blocker_id:u.id,blocked_id:userId});if(error)throw error;return NextResponse.json({ok:true})}catch{return NextResponse.json({error:"Block failed"},{status:400})}}
