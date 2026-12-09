import {NextResponse} from "next/server";import {requireUser,supabaseAdmin} from "@/lib/supabase-server";
export const runtime="nodejs";
export async function GET(){try{const u=await requireUser();const {data,error}=await supabaseAdmin().from("token_transactions").select("id,amount,transaction_type,reference_id,created_at").eq("user_id",u.id).order("created_at",{ascending:false}).limit(50);if(error)throw error;return NextResponse.json({transactions:data||[]})}catch{return NextResponse.json({error:"Login required"},{status:401})}}
