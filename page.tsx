"use client";
import {useState} from "react";import {supabaseBrowser} from "@/lib/supabase-browser";
export default function Report(){const [target,T]=useState(""),[reason,R]=useState(""),[msg,M]=useState("");
async function send(){const s=supabaseBrowser();const {data:{user}}=await s.auth.getUser();if(!user){M("Login करा.");return}const {error}=await s.from("user_reports").insert({reporter_id:user.id,reported_user_id:target,reason});M(error?.message||"Report पाठवला.");}
return <main className="wrap"><div className="card" style={{maxWidth:550}}><h1>Report a user</h1><label>Reported user UUID</label><input value={target} onChange={e=>T(e.target.value)}/><label>Reason</label><textarea value={reason} onChange={e=>R(e.target.value)}/><button className="btn" onClick={send}>Submit report</button><p>{msg}</p></div></main>}
