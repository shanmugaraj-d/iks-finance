"use client";
import { useEffect, useState } from "react";
import { apiGet, apiPost } from "./api";

export default function PendingAccounts({refreshKey, partners, role}) {
  const [items, setItems] = useState([]);
  const [edit, setEdit] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function reload() { setItems(await apiGet("/clients/pending-accounts")); }
  useEffect(() => { reload().catch(e => setStatus(e.message)); }, [refreshKey]);
  async function save(event) {
    event.preventDefault(); setBusy(true); setStatus("");
    try {
      const {client_id, ...fields} = edit;
      const terms = Object.fromEntries(Object.entries(fields).map(([key,value]) => [key, value === "" ? null : key === "tenure_months" ? Number(value) : value]));
      const result = await apiPost("/clients/"+client_id+"/pending-account", terms);
      const saved = result.account_code ? "Account "+result.account_code+" opened." : "Account details saved.";
      setStatus([saved, result.login_username && "Login "+result.login_username,
        result.temporary_password && "Temporary password "+result.temporary_password].filter(Boolean).join(" · "));
      setEdit(null); await reload();
    } catch (e) { setStatus(e.message); } finally { setBusy(false); }
  }
  if (!items.length && !status) return null;
  const change = key => e => setEdit({...edit, [key]: e.target.value});
  return <section className="pending-panel"><h2>Clients awaiting account setup</h2>
    <div role="status">{status}</div>
    <div className="pending-list">{items.map(item => <button key={item.client_id} onClick={()=>{setEdit(item);setStatus("");}}>{item.name} <span>{item.code}</span></button>)}</div>
    {edit && <form onSubmit={save} className="pending-fields">
      <label>Client name<input value={edit.name ?? ""} onChange={change("name")}/></label>
      {!items.find(item=>item.client_id===edit.client_id)?.phone && <label>Mobile number<input type="tel" inputMode="tel" maxLength="10" value={edit.phone ?? ""} onChange={change("phone")}/></label>}
      {!items.find(item=>item.client_id===edit.client_id)?.email && <label>Email<input type="email" value={edit.email ?? ""} onChange={change("email")}/></label>}
      {role === "ADMIN" && <label>Partner<select value={edit.partner_id ?? ""} onChange={change("partner_id")}><option value="">Unassigned</option>{partners.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
      <label>Category<select value={edit.category ?? ""} onChange={change("category")}><option value="">Select category</option>{["finance","loan","chitfund"].map(c=><option key={c}>{c}</option>)}</select></label>
      <label>Principal amount<input type="number" step="any" value={edit.principal_amount ?? ""} onChange={change("principal_amount")}/></label>
      <label>ROI<input type="number" step="any" value={edit.roi ?? ""} onChange={change("roi")}/></label>
      {edit.category !== "loan" && <label>No. of Installments / Dues<input type="number" min="1" max="240" placeholder="e.g. 20" value={edit.tenure_months ?? ""} onChange={change("tenure_months")}/></label>}
      <label>Start date<input type="date" value={edit.start_date ?? ""} onChange={change("start_date")}/></label>
      <button className="action-primary" disabled={busy}>{busy ? "Saving…" : "Save account details"}</button>
    </form>}
  </section>;
}

