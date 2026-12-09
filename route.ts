import {NextResponse} from "next/server";import crypto from "crypto";import {supabaseAdmin} from "@/lib/supabase-server";
export const runtime="nodejs";
export async function POST(req:Request){const raw=await req.text();const sig=req.headers.get("x-razorpay-signature")||"";const secret=process.env.RAZORPAY_WEBHOOK_SECRET;if(!secret)return NextResponse.json({error:"Webhook secret missing"},{status:503});
const expected=crypto.createHmac("sha256",secret).update(raw).digest("hex");const a=Buffer.from(expected),b=Buffer.from(sig);if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return NextResponse.json({error:"Bad signature"},{status:400});
const event=JSON.parse(raw);if(event.event==="payment.captured"){const p=event.payload?.payment?.entity;const orderId=p?.order_id;const paymentId=p?.id;const userId=p?.notes?.user_id;const amount=Number(p?.amount)/100;const tokens=({100:100,250:260,500:540,1000:1100} as Record<number,number>)[amount];
if(userId&&tokens){const {error}=await supabaseAdmin().rpc("credit_tokens_for_payment",{p_user_id:userId,p_order_id:orderId,p_payment_id:paymentId,p_tokens:tokens,p_amount_rupees:amount});if(error)return NextResponse.json({error:"credit failed"},{status:500})}}
return NextResponse.json({received:true});}
