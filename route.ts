import {NextResponse} from "next/server";import {requireUser,supabaseAdmin} from "@/lib/supabase-server";
export const runtime="nodejs";
export async function POST(req:Request){try{const user=await requireUser();const {sessionId}=await req.json();if(typeof sessionId!=="string")return NextResponse.json({error:"Invalid session"},{status:400});
const {data,error}=await supabaseAdmin().rpc("bill_call_minute",{p_user_id:user.id,p_session_id:sessionId});if(error)return NextResponse.json({error:"Billing update failed"},{status:500});return NextResponse.json(data?.[0]||{ok:false});}
catch(e:any){return NextResponse.json({error:e.message==="UNAUTHORIZED"?"Login required":"Billing error"},{status:e.message==="UNAUTHORIZED"?401:500})}}
