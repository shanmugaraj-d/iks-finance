"use client";

import { useState } from "react";
import { useCallback } from "react";
import { useEffect } from "react";
import { useMemo } from "react";
import { apiGet } from "../../components/api";
import { apiPost } from "../../components/api";
import { assetUrl } from "../../components/api";
import { default as WorkspaceHeader } from "../../components/WorkspaceHeader";
import { default as CreditScore } from "../../components/CreditScore";
let c = [
    "PAN Card",
    "Aadhaar Card",
    "Passbook",
    "Cancelled Cheque",
    "Address Proof",
    "Income Proof",
    "Signed Agreement",
    "Security Cheque",
    "Collateral Document",
    "Promissory Note",
    "Guarantor Document",
    "Other",
  ],
  o = new Set([
    "Signed Agreement",
    "Security Cheque",
    "Collateral Document",
    "Promissory Note",
    "Guarantor Document",
  ]),
  d = (e) =>
    Number(e || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }),
  u = (e) =>
    e
      ? new Date(e).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";
function ClientDashboard() {
  var e, t, s, m, f;
  let [b, j] = useState(null),
    [v, N] = useState(null),
    [w, _] = useState(null),
    [C, k] = useState(null),
    [S, P] = useState(!0),
    [T, L] = useState(""),
    [q, A] = useState(""),
    [R, E] = useState(""),
    [D, I] = useState({
      document_name: "",
      document_type: "PAN Card",
      file: null,
    }),
    [U, F] = useState(null),
    [z, M] = useState({
      request_type: "finance",
      amount: "",
      notes: "",
    }),
    O = useCallback(async (e, t) => {
      var s;
      let n = await apiGet(
        "/reports/clients/".concat(e),
        t
          ? {
              account_id: t,
            }
          : void 0,
      );
      (_(n),
        !t &&
          (null == n
            ? void 0
            : null === (s = n.account) || void 0 === s
              ? void 0
              : s.account_id) &&
          N(n.account.account_id));
    }, []),
    Z = useCallback(async (e) => {
      k(await apiGet("/clients/".concat(e, "/kyc")));
    }, []),
    K = useCallback(async () => {
      b && (await Promise.all([O(b, v), Z(b)]));
    }, [b, Z, O, v]);
  async function W(e) {
    (N(e), A(""), E(""));
    try {
      (L("account"), await O(b, e));
    } catch (e) {
      E(e.message || "Failed to load selected account");
    } finally {
      L("");
    }
  }
  async function V(e) {
    if ((null == w ? void 0 : w.account) && b) {
      (A(""), E(""));
      try {
        L("pay-".concat(e.due_id));
        let t = await apiPost("/reports/pay", {
          client_id: b,
          acc_id: w.account.account_id,
          due_date: e.due_date,
          payment_type: "Client Login",
        });
        (A((null == t ? void 0 : t.message) || "Payment recorded successfully"),
          await K());
      } catch (e) {
        E(e.message || "Failed to pay due");
      } finally {
        L("");
      }
    }
  }
  async function Y() {
    if (
      (A(""), E(""), !D.document_name.trim() || !D.document_type || !D.file)
    ) {
      E("Document name, type, and file are required");
      return;
    }
    try {
      var e;
      L("upload");
      let t = await ((e = D.file),
      new Promise((t, s) => {
        let n = new FileReader();
        ((n.onload = () =>
          t({
            file_name: e.name,
            content_type: e.type,
            data_url: n.result,
            size: e.size,
          })),
          (n.onerror = s),
          n.readAsDataURL(e));
      }));
      (await apiPost("/clients/".concat(b, "/kyc/documents"), {
        ...t,
        document_name: D.document_name.trim(),
        document_type: D.document_type,
      }),
        I({
          document_name: "",
          document_type: "PAN Card",
          file: null,
        }),
        A("Document uploaded successfully"),
        await Z(b));
    } catch (e) {
      E(e.message || "Failed to upload document");
    } finally {
      L("");
    }
  }
  async function B() {
    (A(""), E(""));
    try {
      L("submit-kyc");
      let e = await apiPost("/clients/".concat(b, "/kyc/submit"), {});
      (k(e), A("KYC submitted successfully"));
    } catch (e) {
      E(e.message || "Failed to submit KYC");
    } finally {
      L("");
    }
  }
  async function $(e) {
    (e.preventDefault(), A(""), E(""));
    try {
      L("application-request");
      let e = await apiPost("/application-requests", {
        request_type: z.request_type,
        amount: z.amount ? Number(z.amount) : null,
        notes: z.notes,
      });
      (A((null == e ? void 0 : e.message) || "Application request submitted"),
        M({
          request_type: "finance",
          amount: "",
          notes: "",
        }));
    } catch (e) {
      E(e.message || "Failed to submit application request");
    } finally {
      L("");
    }
  }
  async function G() {
    (F(null),
      (null == U ? void 0 : U.id) &&
        apiPost("/notifications/".concat(U.id, "/read"), {}).catch(() => {}));
  }
  useEffect(() => {
    let e = !0;
    return (
      (async function () {
        try {
          (P(!0), E(""));
          let t = await apiGet("/auth/me");
          if (
            (null == t ? void 0 : t.role) !== "CLIENT" ||
            !(null == t ? void 0 : t.client_id)
          )
            throw Error(
              "This page is available only for client login accounts.",
            );
          if (!e) return;
          (j(t.client_id), await Promise.all([O(t.client_id), Z(t.client_id)]));
          let s = await apiGet("/notifications"),
            n = ((null == s ? void 0 : s.notifications) || []).find(
              (e) => "due_reminder" === e.category && !e.is_read,
            );
          e && n && F(n);
        } catch (t) {
          e && E(t.message || "Failed to load client dashboard");
        } finally {
          e && P(!1);
        }
      })(),
      () => {
        e = !1;
      }
    );
  }, [Z, O]);
  let H = null == w ? void 0 : w.account,
    J = useMemo(
      () => (null == w ? void 0 : w.dues) || [],
      [null == w ? void 0 : w.dues],
    ),
    X = (null == w ? void 0 : w.accounts) || [],
    Q = useMemo(
      () => J.filter((e) => "paid" !== (e.status || "").toLowerCase()),
      [J],
    ),
    ee = (null == C ? void 0 : C.documents) || [],
    et = ee.filter((e) => !o.has(e.document_type)),
    es = ee.filter((e) => o.has(e.document_type));
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <WorkspaceHeader title="Client Dashboard" />
      {U && (
        <div className="ik-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="ik-modal-card w-full max-w-md rounded-lg bg-white p-5 shadow-xl">
            <p className="text-sm font-semibold text-red-700">
              {"Due Reminder"}
            </p>
            <h2 className="mt-2 text-lg font-semibold text-gray-950">
              {U.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-700">{U.message}</p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <a
                href="/clients/transactions"
                className="ik-touch-btn rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50"
              >
                {"View History"}
              </a>
              <button
                type="button"
                onClick={G}
                className="ik-touch-btn rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
              >
                {"OK"}
              </button>
            </div>
          </div>
        </div>
      )}
      <main className="ik-page-pad mx-auto max-w-6xl px-4 py-6">
        {S ? (
          <ComponentG>{"Loading client dashboard..."}</ComponentG>
        ) : R && !w ? (
          <ComponentG tone="error">{R}</ComponentG>
        ) : (
          <div className="space-y-5">
            {q && <ComponentG tone="success">{q}</ComponentG>}
            {R && <ComponentG tone="error">{R}</ComponentG>}
            <section className="ik-card-pad rounded-lg border border-gray-200 bg-white p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  <ComponentP
                    src={null == C ? void 0 : C.photo_data_url}
                    name={w.client.client_name}
                  />
                  <div className="min-w-0">
                    <p className="text-sm text-gray-500">
                      {w.client.client_code}
                    </p>
                    <h1 className="text-xl md:text-2xl font-semibold text-gray-950 break-words">
                      {w.client.client_name}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 break-words">
                      {w.client.phone || "-"}
                      {" · Partner: "}
                      {w.client.partner_name || "-"}
                    </p>
                  </div>
                </div>
                <span className="w-fit rounded border border-green-200 bg-green-50 px-3 py-1 text-sm font-medium text-green-700 shrink-0">
                  {w.client.is_active ? "Active" : "Inactive"}
                </span>
              </div>
            </section>
            <section className="ik-card-pad rounded-lg border border-gray-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold">{"Accounts"}</h2>
                {"account" === T && (
                  <span className="text-sm text-gray-500">{"Loading..."}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {X.map((e) => (
                  <button
                    type="button"
                    onClick={() => W(e.account_id)}
                    className={"ik-touch-btn rounded border px-3.5 py-2 text-sm ".concat(
                      e.account_id === (null == H ? void 0 : H.account_id)
                        ? "border-gray-900 bg-gray-900 text-white"
                        : "border-gray-300 bg-white text-gray-800 hover:bg-gray-50",
                    )}
                    key={e.account_id}
                  >
                    {e.account_code}
                  </button>
                ))}
              </div>
            </section>
            {H && (
              <section className="ik-client-grid grid grid-cols-1 gap-3 md:gap-4 md:grid-cols-5">
                <ComponentX
                  label="Selected Account"
                  value={H.account_code}
                  subValue={H.category}
                />
                <ComponentX
                  label="Principal"
                  value={d(H.principal_amount)}
                  subValue={
                    H.due_amount ? "Due: ".concat(d(H.due_amount)) : undefined
                  }
                />
                <ComponentX label="Balance" value={d(H.balance)} />
                <ComponentX
                  label="Progress"
                  value={"".concat(H.payment_percent || 0, "%")}
                  subValue={
                    H.tenure_months
                      ? ""
                          .concat(w.paid_count || 0, " / ")
                          .concat(H.tenure_months, " dues · ")
                          .concat(H.status)
                      : H.status
                  }
                />
                <div className="ik-client-grid-span">
                  <CreditScore
                    score={
                      null === (e = w.cibil) || void 0 === e ? void 0 : e.score
                    }
                    status={
                      null === (t = w.cibil) || void 0 === t ? void 0 : t.status
                    }
                    reason={
                      null === (s = w.cibil) || void 0 === s ? void 0 : s.reason
                    }
                  />
                </div>
              </section>
            )}
            <section className="ik-card-pad rounded-lg border border-gray-200 bg-white p-5">
              <div className="mb-4">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <h2 className="text-base font-semibold">
                    {"New Application Request"}
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href="/clients/transactions"
                      className="text-sm font-medium text-blue-700 hover:underline"
                    >
                      {"Transaction history"}
                    </a>
                    <a
                      href="/clients/requests"
                      className="text-sm font-medium text-blue-700 hover:underline"
                    >
                      {"Request history"}
                    </a>
                  </div>
                </div>
                <p className="text-sm text-gray-500">
                  {
                    "Request a new finance, loan, or chitfund account from your partner."
                  }
                </p>
              </div>
              <form onSubmit={$} className="grid gap-3 md:grid-cols-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    {"Type"}
                  </label>
                  <select
                    value={z.request_type}
                    onChange={(e) =>
                      M((t) => ({
                        ...t,
                        request_type: e.target.value,
                      }))
                    }
                    className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
                  >
                    <option value="finance">{"Finance"}</option>
                    <option value="loan">{"Loan"}</option>
                    <option value="chitfund">{"Chitfund"}</option>
                  </select>
                </div>
                <ComponentY
                  label="Requested Amount"
                  value={z.amount}
                  onChange={(e) =>
                    M((t) => ({
                      ...t,
                      amount: e.replace(/[^\d.]/g, ""),
                    }))
                  }
                />
                <ComponentY
                  label="Notes"
                  value={z.notes}
                  onChange={(e) =>
                    M((t) => ({
                      ...t,
                      notes: e,
                    }))
                  }
                />
                <div className="flex items-end">
                  <button
                    type="submit"
                    disabled={"application-request" === T}
                    className="ik-btn-full-mobile w-full rounded bg-gray-900 px-3 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                  >
                    {"application-request" === T
                      ? "Submitting..."
                      : "Submit Request"}
                  </button>
                </div>
              </form>
            </section>
            <section className="ik-card-pad rounded-lg border border-gray-200 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold">
                    {"Payment Progress"}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {w.paid_count || 0}
                    {" paid \xb7 "}
                    {Q.length}
                    {" pending"}
                    {H && H.tenure_months
                      ? " \xb7 ".concat(H.tenure_months, " installments")
                      : ""}
                  </p>
                </div>
                <span className="text-sm font-medium">
                  {(null == H ? void 0 : H.payment_percent) || 0}
                  {"%"}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded bg-gray-100">
                <div
                  className="h-full rounded bg-gray-900"
                  style={{
                    width: "".concat(
                      Math.min(
                        100,
                        Math.max(
                          0,
                          (null == H ? void 0 : H.payment_percent) || 0,
                        ),
                      ),
                      "%",
                    ),
                  }}
                />
              </div>
            </section>
            <section className="rounded-lg border border-gray-200 bg-white overflow-hidden">
              <div className="ik-card-pad border-b border-gray-200 px-5 py-4">
                <h2 className="text-base font-semibold">{"Due Payments"}</h2>
              </div>
              <div className="ik-mobile-only bg-gray-50">
                {J.length ? (
                  <div className="ik-mobile-cards">
                    {J.map((e) => {
                      const isPaid = "paid" === (e.status || "").toLowerCase();
                      return (
                        <div className="ik-mobile-card" key={e.due_id}>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-gray-950">
                                {u(e.due_date)}
                              </p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {e.account_code}
                              </p>
                            </div>
                            <span
                              className={
                                "rounded border px-2 py-1 text-xs font-medium capitalize " +
                                (isPaid
                                  ? "border-green-200 bg-green-50 text-green-700"
                                  : "border-amber-200 bg-amber-50 text-amber-700")
                              }
                            >
                              {e.status || "-"}
                            </span>
                          </div>
                          <div className="ik-kv-grid">
                            <div>
                              <p className="ik-kv-label">{"Amount"}</p>
                              <p className="ik-kv-value">{d(e.due_amount)}</p>
                            </div>
                            <div>
                              <p className="ik-kv-label">{"ROI"}</p>
                              <p className="ik-kv-value">{d(e.roi)}</p>
                            </div>
                            <div>
                              <p className="ik-kv-label">{"Paid"}</p>
                              <p className="ik-kv-value">{d(e.paid_amount)}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={isPaid || !!T}
                            onClick={() => V(e)}
                            className="mt-3 w-full rounded bg-gray-900 px-3 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {T === "pay-".concat(e.due_id)
                              ? "Paying..."
                              : isPaid
                                ? "Paid"
                                : "Pay Due"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="px-4 py-6 text-center text-sm text-gray-500 bg-white">
                    {"No dues found for this account."}
                  </p>
                )}
              </div>
              <div className="ik-desktop-only overflow-x-auto">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead className="bg-gray-100 text-xs uppercase text-gray-600">
                    <tr>
                      <th className="px-5 py-3">{"Due Date"}</th>
                      <th className="px-5 py-3">{"Account"}</th>
                      <th className="px-5 py-3">{"Amount"}</th>
                      <th className="px-5 py-3">{"ROI"}</th>
                      <th className="px-5 py-3">{"Paid"}</th>
                      <th className="px-5 py-3">{"Status"}</th>
                      <th className="px-5 py-3">{"Action"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {J.length ? (
                      J.map((e) => {
                        let t = "paid" === (e.status || "").toLowerCase();
                        return (
                          <tr key={e.due_id}>
                            <td className="px-5 py-3">{u(e.due_date)}</td>
                            <td className="px-5 py-3">{e.account_code}</td>
                            <td className="px-5 py-3">{d(e.due_amount)}</td>
                            <td className="px-5 py-3">{d(e.roi)}</td>
                            <td className="px-5 py-3">{d(e.paid_amount)}</td>
                            <td className="px-5 py-3">
                              <span className="rounded border border-gray-200 px-2 py-1 text-xs capitalize">
                                {e.status || "-"}
                              </span>
                            </td>
                            <td className="px-5 py-3">
                              <button
                                type="button"
                                disabled={t || !!T}
                                onClick={() => V(e)}
                                className="rounded bg-gray-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {T === "pay-".concat(e.due_id)
                                  ? "Paying..."
                                  : t
                                    ? "Paid"
                                    : "Pay"}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          className="px-5 py-6 text-center text-gray-500"
                          colSpan={7}
                        >
                          {"No dues found for this account."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
            <section className="ik-card-pad rounded-lg border border-gray-200 bg-white p-5">
              <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-base font-semibold">
                    {"KYC & Security Documents"}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {"Status: "}
                    {(null == C ? void 0 : C.kyc_status) || "-"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href="/clients/kyc"
                    className="ik-touch-btn w-fit rounded border border-gray-300 px-3 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50"
                  >
                    {"View KYC Log"}
                  </a>
                  <button
                    type="button"
                    disabled={
                      "submit-kyc" === T ||
                      !(null == C
                        ? void 0
                        : null === (m = C.documents) || void 0 === m
                          ? void 0
                          : m.length)
                    }
                    onClick={B}
                    className="ik-touch-btn w-fit rounded bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {"submit-kyc" === T ? "Submitting..." : "Submit KYC"}
                  </button>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-4">
                <ComponentY
                  label="Document Name"
                  value={D.document_name}
                  onChange={(e) =>
                    I((t) => ({
                      ...t,
                      document_name: e,
                    }))
                  }
                />
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    {"Document Type"}
                  </label>
                  <select
                    value={D.document_type}
                    onChange={(e) =>
                      I((t) => ({
                        ...t,
                        document_type: e.target.value,
                      }))
                    }
                    className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
                  >
                    {c.map((e) => (
                      <option value={e} key={e}>
                        {e}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    {"File"}
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) =>
                      I((t) => {
                        var s;
                        return {
                          ...t,
                          file:
                            (null === (s = e.target.files) || void 0 === s
                              ? void 0
                              : s[0]) || null,
                        };
                      })
                    }
                    className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    disabled={"upload" === T}
                    onClick={Y}
                    className="ik-btn-full-mobile w-full rounded border border-gray-900 px-3 py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-50 disabled:opacity-50"
                  >
                    {"upload" === T ? "Uploading..." : "Upload"}
                  </button>
                </div>
              </div>
              <ComponentH title="KYC Documents" documents={et} />
              <ComponentH title="Security Documents" documents={es} />
              <div className="hidden">
                {(
                  null == C
                    ? void 0
                    : null === (f = C.documents) || void 0 === f
                      ? void 0
                      : f.length
                ) ? (
                  C.documents.map((e) => (
                    <div
                      className="flex flex-col gap-2 px-3 py-3 text-sm md:flex-row md:items-center md:justify-between"
                      key={e.id}
                    >
                      <div>
                        <p className="font-medium text-gray-950">
                          {e.document_name}
                        </p>
                        <p className="text-gray-500">
                          {e.document_type}
                          {" \xb7 "}
                          {e.file_name}
                        </p>
                      </div>
                      <a
                        href={assetUrl(e.data_url)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-medium text-blue-700 hover:underline"
                      >
                        {"View"}
                      </a>
                    </div>
                  ))
                ) : (
                  <p className="px-3 py-4 text-sm text-gray-500">
                    {"No documents uploaded yet."}
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
function ComponentX(e) {
  let { label: t, value: s, subValue: a } = e;
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <p className="text-sm text-gray-500">{t}</p>
      <p className="mt-2 text-xl font-semibold text-gray-950">{s}</p>
      {a && <p className="mt-1 text-sm capitalize text-gray-500">{a}</p>}
    </div>
  );
}
function ComponentH(e) {
  let { title: t, documents: s } = e;
  return (
    <div className="mt-5">
      <h3 className="mb-2 text-sm font-semibold text-gray-800">{t}</h3>
      <div className="divide-y divide-gray-100 rounded border border-gray-200">
        {s.length ? (
          s.map((e) => (
            <div
              className="flex flex-col gap-2 px-3 py-3 text-sm md:flex-row md:items-center md:justify-between"
              key={e.id}
            >
              <div className="min-w-0">
                <p className="font-medium text-gray-950 break-words">
                  {e.document_name}
                </p>
                <p className="text-gray-500 break-words">
                  {e.document_type}
                  {" - "}
                  {e.file_name}
                </p>
              </div>
              <a
                href={assetUrl(e.data_url)}
                target="_blank"
                rel="noreferrer"
                className="ik-touch-btn w-fit rounded border border-blue-200 px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-50 shrink-0"
              >
                {"View"}
              </a>
            </div>
          ))
        ) : (
          <p className="px-3 py-4 text-sm text-gray-500">
            {"No documents uploaded yet."}
          </p>
        )}
      </div>
    </div>
  );
}
function ComponentP(e) {
  let { src: t, name: s } = e;
  return t ? (
    <img
      src={assetUrl(t)}
      alt={s || "Client"}
      className="h-20 w-20 md:h-24 md:w-24 rounded border border-gray-200 object-cover shrink-0"
    />
  ) : (
    <div className="flex h-20 w-20 md:h-24 md:w-24 items-center justify-center rounded border border-gray-200 bg-gray-100 text-2xl font-semibold text-gray-500 shrink-0">
      {(s || "C").slice(0, 1).toUpperCase()}
    </div>
  );
}
function ComponentG(e) {
  let { children: t, tone: s = "default" } = e;
  return (
    <div
      className={"rounded-lg border p-4 text-sm ".concat(
        "error" === s
          ? "border-red-200 bg-red-50 text-red-700"
          : "success" === s
            ? "border-green-200 bg-green-50 text-green-700"
            : "border-gray-200 bg-white text-gray-600",
      )}
    >
      {t}
    </div>
  );
}
function ComponentY(e) {
  let { label: t, value: s, onChange: a } = e;
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{t}</label>
      <input
        value={s}
        onChange={(e) => a(e.target.value)}
        className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
      />
    </div>
  );
}
export default ClientDashboard;
