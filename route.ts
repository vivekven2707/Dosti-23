import {NextResponse} from "next/server";import crypto from "crypto";import {requireUser,supabaseAdmin} from "@/lib/supabase-server";
export const runtime="nodejs";
export async function POST(req:Request){try{const user=await requireUser();const body=await req.json();const {razorpay_order_id,razorpay_payment_id,razorpay_signature}=body;
const secret=process.env.RAZORPAY_KEY_SECRET;if(!secret)return NextResponse.json({error:"Payment configuration missing"},{status:503});
const expected=crypto.createHmac("sha256",secret).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
const a=Buffer.from(expected),b=Buffer.from(String(razorpay_signature||""));if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return NextResponse.json({error:"Invalid payment signature"},{status:400});
const rz=await import("razorpay");const client=new rz.default({key_id:process.env.RAZORPAY_KEY_ID!,key_secret:secret});const order=await client.orders.fetch(razorpay_order_id);
if(order.status!=="paid"&&order.status!=="created"){} 
const amount=Number(order.amount)/100;const packages:Record<number,number>={100:100,250:260,500:540,1000:1100};const tokens=packages[amount];if(!tokens)return NextResponse.json({error:"Unknown package"},{status:400});
const admin=supabaseAdmin();const {error}=await admin.rpc("credit_tokens_for_payment",{p_user_id:user.id,p_order_id:razorpay_order_id,p_payment_id:razorpay_payment_id,p_tokens:tokens,p_amount_rupees:amount});
if(error)return NextResponse.json({error:"Wallet credit failed; contact support with payment ID."},{status:500});
return NextResponse.json({ok:true,tokens});
}catch(e:any){return NextResponse.json({error:e.message==="UNAUTHORIZED"?"Login required":"Payment verification failed"},{status:e.message==="UNAUTHORIZED"?401:400})}}
