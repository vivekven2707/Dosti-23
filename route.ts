import {NextResponse} from "next/server";import Razorpay from "razorpay";import {requireUser} from "@/lib/supabase-server";import {packageFor} from "@/lib/packages";
export const runtime="nodejs";
export async function POST(req:Request){try{const user=await requireUser();const {amount}=await req.json();const pack=packageFor(Number(amount));if(!pack)return NextResponse.json({error:"Invalid package"},{status:400});
if(!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET)return NextResponse.json({error:"Razorpay keys configure करा."},{status:503});
const rz=new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET});
const order=await rz.orders.create({amount:pack.rupees*100,currency:"INR",receipt:"ld_"+Date.now(),notes:{tokens:String(pack.tokens),user_id:user.id}});
return NextResponse.json({orderId:order.id,amount:order.amount,keyId:process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID||process.env.RAZORPAY_KEY_ID,tokens:pack.tokens});
}catch(e:any){return NextResponse.json({error:e.message==="UNAUTHORIZED"?"आधी Login करा.":"Order तयार झाली नाही."},{status:e.message==="UNAUTHORIZED"?401:500})}}
