"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Eye, EyeOff, Layers3 } from "lucide-react";
import { setAccessToken } from "../components/api";

export default function Login() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {method:"POST",body:new URLSearchParams(form)});
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Sign-in failed");
      setAccessToken(data.access_token); localStorage.setItem("role",data.role);
      router.push(data.role === "CLIENT" ? "/clients/" : "/admin/");
    } catch (e) {setError(e.message);} finally {setBusy(false);}
  }
  return <main className="login-shell">
    <section className="login-brand"><div className="brand-lockup"><Layers3 aria-hidden="true" size={32}/>Trail Finance</div>
      <div className="ledger-art" aria-hidden="true"><div className="ledger-disc"/><div className="ledger-bars">{Array.from({length:17},(_,i)=><i key={i} style={{height:(24+i*3.8+12*Math.sin(i*.55))+"%"}}/>)}</div></div>
      <div className="brand-caption">Account management</div>
    </section>
    <section className="login-panel"><div className="login-form-wrap"><h1>Sign in</h1>
      <p>Access your Trail Finance workspace.</p>
      <form onSubmit={submit}><label htmlFor="username">Email or mobile number</label><input id="username" name="username" autoComplete="username" required/>
      <label htmlFor="password">Password</label><div className="password-wrap"><input name="password" id="password" type={show?"text":"password"} autoComplete="current-password" required/>
      <button type="button" aria-label={show?"Hide password":"Show password"} aria-pressed={show} onClick={()=>setShow(!show)}>{show?<EyeOff size={19}/>:<Eye size={19}/>}</button></div>
      {error && <div className="login-error" role="alert">{error}</div>}
      <button className="login-submit" disabled={busy}>{busy?"Signing in…":"Sign in"}<ArrowUpRight size={19}/></button></form>
    </div></section></main>;
}

