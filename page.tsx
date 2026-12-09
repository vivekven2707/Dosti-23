"use client";
import {useEffect,useState} from "react";import {supabaseBrowser} from "@/lib/supabase-browser";
export default function Profile(){const [name,N]=useState(""),[bio,B]=useState(""),[msg,M]=useState("");
useEffect(()=>{(async()=>{const s=supabaseBrowser();const {data:{user}}=await s.auth.getUser();if(!user){M("आधी Login करा.");return}const {data}=await s.from("profiles").select("*").eq("id",user.id).maybeSingle();N(data?.display_name||user.user_metadata?.display_name||"");B(data?.bio||"")})()},[]);
async function save(){const s=supabaseBrowser();const {data:{user}}=await s.auth.getUser();if(!user){M("आधी Login करा.");return}const {error}=await s.from("profiles").upsert({id:user.id,display_name:name,bio,is_visible:true});M(error?.message||"Profile save झाली.");}
return <main className="wrap"><div className="card" style={{maxWidth:600}}><h1>माझे Profile</h1><label>Display name</label><input value={name} onChange={e=>N(e.target.value)}/><label>Bio</label><textarea value={bio} onChange={e=>B(e.target.value)}/><button className="btn" onClick={save}>Save Profile</button><p>{msg}</p></div></main>}
