"use client";
import {useState} from "react";import {supabaseBrowser} from "@/lib/supabase-browser";
export default function Login(){const [email,E]=useState(""),[password,P]=useState(""),[msg,M]=useState("");
async function submit(){const {error}=await supabaseBrowser().auth.signInWithPassword({email,password});M(error?.message||"Login यशस्वी.");}
return <main className="wrap"><div className="card" style={{maxWidth:500}}><h1>Login</h1><label>Email</label><input value={email} onChange={e=>E(e.target.value)}/><label>Password</label><input type="password" value={password} onChange={e=>P(e.target.value)}/><button className="btn" onClick={submit}>Login</button><p>{msg}</p></div></main>}
