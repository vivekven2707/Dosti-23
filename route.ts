import {NextResponse} from "next/server"; import {supabaseAdmin} from "@/lib/supabase-server";
export const runtime="nodejs";
export async function POST(req:Request){
 const secret=process.env.CRON_SECRET;
 if(!secret||req.headers.get("authorization")!==`Bearer ${secret}`) return NextResponse.json({error:"Unauthorized"},{status:401});
 const {data,error}=await supabaseAdmin().rpc("bill_due_call_sessions");
 if(error)return NextResponse.json({error:"Billing worker failed"},{status:500});
 return NextResponse.json({billedSessions:data});
}
