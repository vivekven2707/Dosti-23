import {NextResponse} from "next/server";import {AccessToken} from "livekit-server-sdk";import {requireUser,supabaseAdmin} from "@/lib/supabase-server";
export const runtime="nodejs";
export async function POST(req:Request){try{const user=await requireUser();const {roomName}=await req.json();if(typeof roomName!=="string"||!/^dosti-[a-zA-Z0-9-]{8,80}$/.test(roomName))return NextResponse.json({error:"Invalid room"},{status:400});
const admin=supabaseAdmin();const {data,error}=await admin.rpc("start_call_session",{p_user_id:user.id,p_room_name:roomName});if(error||!data?.[0]?.session_id)return NextResponse.json({error:"किमान 5 tokens आवश्यक आहेत किंवा call session तयार झाला नाही."},{status:402});
const at=new AccessToken(process.env.LIVEKIT_API_KEY!,process.env.LIVEKIT_API_SECRET!,{identity:user.id,ttl:"15m"});at.addGrant({roomJoin:true,room:roomName,canPublish:true,canSubscribe:true});
return NextResponse.json({token:await at.toJwt(),serverUrl:process.env.LIVEKIT_URL,sessionId:data[0].session_id});
}catch(e:any){return NextResponse.json({error:e.message==="UNAUTHORIZED"?"Login आवश्यक आहे.":"Video service configuration तपासा."},{status:e.message==="UNAUTHORIZED"?401:503})}}
