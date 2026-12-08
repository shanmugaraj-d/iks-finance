"use client";

import { Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { forwardRef } from "react";
import { useRef } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { apiPost } from "../../../../components/api";
import { apiGet } from "../../../../components/api";
import { Pencil } from "lucide-react";
import { CircleCheckBig } from "lucide-react";
import { CircleAlert } from "lucide-react";
import { Circle } from "lucide-react";
import { Trash2 } from "lucide-react";
import { Lock } from "lucide-react";
import { UserPen } from "lucide-react";
import { useReactToPrint } from "react-to-print";
import { Printer } from "lucide-react";
import { default as CreditScore } from "../../../../components/CreditScore";
function ComponentD(e) {
  let { clientId: t, accId: s, initialNotes: n, onSave: d } = e,
    [c, o] = useState(!1),
    [x, m] = useState(n || ""),
    [u, h] = useState(""),
    g = async () => {
      try {
        (await apiPost("/reports/save-notes", {
          client_id: t,
          acc_id: s,
          notes: x,
        }),
          h("✅ Notes saved"),
          null == d || d());
      } catch (e) {
        h("❌ Failed to save notes");
      }
    };
  return (
    <div className="p-4 bg-white shadow-sm rounded-lg border border-gray-200">
      <h3 className="text-lg font-semibold mb-2">{"Notes"}</h3>
      {c ? (
        <Fragment>
          <textarea
            className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={x}
            onChange={(e) => m(e.target.value)}
            rows={8}
          />
          <div className="flex gap-2 mt-3">
            <button
              className="px-4 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm"
              onClick={() => {
                (g(), o(!1));
              }}
            >
              {"Save"}
            </button>
            <button
              className="px-4 py-1 border border-gray-300 rounded text-sm text-gray-600 hover:bg-gray-50"
              onClick={() => o(!1)}
            >
              {"Cancel"}
            </button>
          </div>
        </Fragment>
      ) : (
        <Fragment>
          <div className="bg-gray-100 p-3 rounded max-h-60 overflow-y-auto">
            {x ? (
              x.split("\n").map((e, t) => <p key={t}>{e}</p>)
            ) : (
              <p className="text-gray-500 italic">{"No notes available"}</p>
            )}
          </div>
          <button
            onClick={() => o(!0)}
            className="inline-flex items-center gap-2 h-9 px-4 mt-3 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded"
          >
            <Pencil size={16} />
            {"Edit"}
          </button>
        </Fragment>
      )}
      {u && <p className="text-sm mt-2 text-gray-600">{u}</p>}
    </div>
  );
}
function ComponentC(e) {
  let {
    client: t,
    account: s,
    vehicle: a,
    onSaveNotes: n,
    month_trend: r,
    delay_trend: i,
    paid_count: c,
    unpaid_count: u,
  } = e;
  return s && t ? (
    <div>
      <div className="flex items-center gap-6 border-b pb-6 mb-8">
        <div className="relative w-24 h-24 rounded-full bg-blue-100 border flex items-center justify-center shrink-0">
          <span className="text-4xl font-bold text-blue-700">{"₹"}</span>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{"Loan Account"}</h2>
          <p className="text-sm text-gray-500">
            {"Account ID: "}
            {null == s ? void 0 : s.id}
          </p>
          <p className="text-sm text-gray-500">
            {"Status: "}
            {null == s ? void 0 : s.status}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <ComponentM title="Monthly Payment Trend">
            <ComponentO months={r} delays={i} />
          </ComponentM>
        </div>
        <div className="md:col-span-1">
          <ComponentM title="Payment Summary">
            <ComponentX paid={c} unpaid={u} />
          </ComponentM>
        </div>
        <div className="md:col-span-3">
          <ComponentM title="Account Notes">
            <ComponentD
              clientId={t.id}
              accId={s.id}
              initialNotes={null == s ? void 0 : s.notes}
              onSave={n}
            />
          </ComponentM>
        </div>
      </div>
    </div>
  ) : null;
}
function ComponentO(e) {
  let { months: t = [], delays: s = [] } = e;
  if (!t.length)
    return (
      <p className="text-sm text-gray-400 italic">
        {"No monthly trend data available."}
      </p>
    );
  let a = Math.max(...s, 1);
  return (
    <div className="w-full overflow-x-auto">
      <div className="flex items-end gap-2 min-w-[320px] h-36 pt-2">
        {t.map((e, t) => {
          let n = Math.max(8, Math.round((s[t] / a) * 120)),
            r =
              0 === s[t]
                ? "bg-green-400"
                : s[t] <= 5
                  ? "bg-yellow-400"
                  : "bg-red-400";
          return (
            <div
              className="flex flex-col items-center flex-1 min-w-[28px]"
              key={e}
            >
              <span className="text-[10px] text-gray-500 mb-1">{s[t]}</span>
              <div
                className={"w-full rounded-t ".concat(r)}
                style={{
                  height: "".concat(n, "px"),
                }}
                title={"".concat(e, ": ").concat(s[t], " delay(s)")}
              />
              <span className="text-[9px] text-gray-400 mt-1 truncate w-full text-center">
                {e}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex gap-4 mt-2 text-xs text-gray-500">
        <span>
          <span className="inline-block w-3 h-3 bg-green-400 rounded-sm mr-1" />
          {"No delay"}
        </span>
        <span>
          <span className="inline-block w-3 h-3 bg-yellow-400 rounded-sm mr-1" />
          {"Mild"}
        </span>
        <span>
          <span className="inline-block w-3 h-3 bg-red-400 rounded-sm mr-1" />
          {"High"}
        </span>
      </div>
    </div>
  );
}
function ComponentX(e) {
  let { paid: t = 0, unpaid: s = 0 } = e,
    a = t + s || 1,
    n = Math.round((t / a) * 100);
  return (
    <div className="space-y-4">
      <div className="w-full h-4 rounded-full bg-gray-200 overflow-hidden">
        <div
          className="h-full bg-green-500 rounded-full transition-all"
          style={{
            width: "".concat(n, "%"),
          }}
        />
      </div>
      <div className="flex justify-between text-sm">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
          <span className="text-gray-600">{"Paid"}</span>
          <span className="font-bold text-green-600">{t}</span>
          <span className="text-gray-400">
            {"("}
            {n}
            {"%)"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-400 inline-block" />
          <span className="text-gray-600">{"Unpaid"}</span>
          <span className="font-bold text-red-500">{s}</span>
          <span className="text-gray-400">
            {"("}
            {100 - n}
            {"%)"}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 pt-2">
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-green-600">{t}</p>
          <p className="text-xs text-gray-500 mt-1">{"Paid Dues"}</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
          <p className="text-2xl font-bold text-red-500">{s}</p>
          <p className="text-xs text-gray-500 mt-1">{"Unpaid Dues"}</p>
        </div>
      </div>
    </div>
  );
}
function ComponentM(e) {
  let { title: t, children: s } = e;
  return (
    <div className="bg-white border shadow-sm rounded-lg p-5 space-y-3">
      <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">{t}</h3>
      {s}
    </div>
  );
}
function ComponentG(e) {
  let { dues: t = [] } = e,
    s = t.reduce((e, t) => e + (Number(t.due_amount) || 0), 0),
    a = t.reduce((e, t) => e + (Number(t.paid_amount) || 0), 0);
  return (
    <div className="mt-4 md:mt-6">
      <div className="ik-mobile-only">
        {t.length > 0 ? (
          <div className="space-y-2.5">
            {t.map((e, idx) => {
              const statusLow = (e.status || "").toLowerCase();
              return (
                <div
                  className="ik-mobile-card"
                  key={e.due_id != null ? e.due_id : idx}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        {"#"}{idx + 1} {"·"} {e.due_date || "-"}
                      </p>
                      <p className="text-xs text-gray-500 capitalize mt-0.5">
                        {e.category || "-"}
                      </p>
                    </div>
                    {"paid" === statusLow ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-green-700 bg-green-50 border border-green-200 px-2 py-1 rounded font-semibold">
                        <CircleCheckBig size={14} />
                        {"Paid"}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs text-red-700 bg-red-50 border border-red-200 px-2 py-1 rounded font-semibold">
                        <CircleAlert size={14} />
                        {"Pending"}
                      </span>
                    )}
                  </div>
                  <div className="ik-kv-grid">
                    <div>
                      <p className="ik-kv-label">{"Due Amount"}</p>
                      <p className="ik-kv-value">
                        {"₹ "}{Number(e.due_amount || 0).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div>
                      <p className="ik-kv-label">{"ROI"}</p>
                      <p className="ik-kv-value">
                        {"₹ "}{Number(e.roi || 0).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div>
                      <p className="ik-kv-label">{"Payment Date"}</p>
                      <p className="ik-kv-value">{e.payment_date || "-"}</p>
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="rounded-lg bg-slate-100 border border-slate-200 p-3 flex justify-between text-sm font-semibold">
              <span>{"Total Due: ₹"}{s.toLocaleString("en-IN")}</span>
              <span>{"Paid: ₹"}{a.toLocaleString("en-IN")}</span>
            </div>
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-gray-400 italic">
            {"No dues found."}
          </p>
        )}
      </div>
      <div className="ik-desktop-only overflow-x-auto">
      <table className="w-full bg-white shadow-md overflow-hidden border border-gray-200">
        <thead className="bg-blue-900 text-slate-100 text-sm font-semibold uppercase tracking-wide">
          <tr>
            <th className="px-5 py-2 text-left">{"#"}</th>
            <th className="px-5 py-2 text-right">{"Due Amount"}</th>
            <th className="px-5 py-2 text-right">{"ROI"}</th>
            <th className="px-5 py-2 text-left">{"Due Date"}</th>
            <th className="px-5 py-2 text-left">{"Payment Date"}</th>
            <th className="px-5 py-2 text-left">{"Status"}</th>
            <th className="px-5 py-2 text-left">{"Category"}</th>
          </tr>
        </thead>
        <tbody className="text-gray-700 text-base">
          {t.length > 0 ? (
            <Fragment>
              {t.map((e, t) => {
                var s;
                let a = (e.status || "").toLowerCase();
                return (
                  <tr
                    className="border-b last:border-none hover:bg-gray-50 transition"
                    key={null !== (s = e.due_id) && void 0 !== s ? s : t}
                  >
                    <td className="px-5 py-2">{t + 1}</td>
                    <td className="px-5 py-2 text-right font-medium">
                      {"₹ "}
                      {Number(e.due_amount || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-2 text-right font-medium">
                      {"₹ "}
                      {Number(e.roi || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-2">{e.due_date || "-"}</td>
                    <td className="px-5 py-2">{e.payment_date || "-"}</td>
                    <td className="px-5 py-2">
                      {"paid" === a ? (
                        <span className="inline-flex items-center gap-2 text-green-600 font-semibold">
                          <CircleCheckBig size={18} />
                          {"Paid"}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 text-red-600 font-semibold">
                          <CircleAlert size={18} />
                          {"Pending"}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-2 capitalize">
                      {e.category || "-"}
                    </td>
                  </tr>
                );
              })}
              <tr className="font-semibold bg-slate-100 text-base">
                <td className="px-5 py-2">{"Total"}</td>
                <td className="px-5 py-2 text-right">
                  {"₹ "}
                  {s.toLocaleString("en-IN")}
                </td>
                <td className="px-5 py-2 text-right">
                  {"₹ "}
                  {a.toLocaleString("en-IN")}
                </td>
                <td colSpan={4} />
              </tr>
            </Fragment>
          ) : (
            <tr>
              <td
                colSpan={7}
                className="px-5 py-6 text-center text-gray-400 italic"
              >
                {"No dues found."}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
    </div>
  );
}
function ComponentP(e) {
  let { borrow: t = [] } = e,
    s = t.reduce((e, t) => e + (Number(t.borrowed_amount) || 0), 0);
  return (
    <div className="mt-4 md:mt-6">
      <div className="ik-mobile-only">
        {t.length > 0 ? (
          <div className="space-y-2.5">
            {t.map((e, idx) => (
              <div
                className="ik-mobile-card"
                key={e.borrow_id != null ? e.borrow_id : idx}
              >
                <div className="flex justify-between text-sm font-semibold text-gray-900">
                  <span>{"Borrow #"}{idx + 1}</span>
                  <span className="text-xs text-gray-500">{e.updated_at || "-"}</span>
                </div>
                <div className="ik-kv-grid">
                  <div>
                    <p className="ik-kv-label">{"Borrowable"}</p>
                    <p className="ik-kv-value">
                      {"₹ "}{Number(e.total_borrowable || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div>
                    <p className="ik-kv-label">{"Borrowed"}</p>
                    <p className="ik-kv-value">
                      {"₹ "}{Number(e.borrowed_amount || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div>
                    <p className="ik-kv-label">{"Balance"}</p>
                    <p className="ik-kv-value">
                      {"₹ "}{Number(e.balance_amount || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            <div className="rounded-lg bg-slate-100 border border-slate-200 p-3 text-sm font-semibold">
              {"Total Borrowed: ₹"}{s.toLocaleString("en-IN")}
            </div>
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-gray-400 italic">
            {"No borrow history found."}
          </p>
        )}
      </div>
      <div className="ik-desktop-only overflow-x-auto">
      <table className="w-full bg-white shadow-md overflow-hidden border border-gray-200">
        <thead className="bg-blue-900 text-slate-100 text-sm font-semibold uppercase tracking-wide">
          <tr>
            <th className="px-5 py-2 text-left">{"#"}</th>
            <th className="px-5 py-2 text-right">{"Borrowable Amount"}</th>
            <th className="px-5 py-2 text-right">{"Borrowed Amount"}</th>
            <th className="px-5 py-2 text-right">{"Balance"}</th>
            <th className="px-5 py-2 text-center">{"Borrowed Date"}</th>
          </tr>
        </thead>
        <tbody className="text-gray-700 text-base">
          {t.length > 0 ? (
            <Fragment>
              {t.map((e, t) => {
                var s;
                return (
                  <tr
                    className="border-b last:border-none hover:bg-gray-50 transition"
                    key={null !== (s = e.borrow_id) && void 0 !== s ? s : t}
                  >
                    <td className="px-5 py-2">{t + 1}</td>
                    <td className="px-5 py-2 text-right font-medium">
                      {"₹ "}
                      {Number(e.total_borrowable || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-2 text-right font-medium">
                      {"₹ "}
                      {Number(e.borrowed_amount || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-2 text-right font-medium">
                      {"₹ "}
                      {Number(e.balance_amount || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-2 text-center">
                      {e.updated_at || "-"}
                    </td>
                  </tr>
                );
              })}
              <tr className="font-semibold bg-slate-100 text-base">
                <td className="px-5 py-2">{"Total"}</td>
                <td className="px-5 py-2 text-right">{"—"}</td>
                <td className="px-5 py-2 text-right">
                  {"₹ "}
                  {s.toLocaleString("en-IN")}
                </td>
                <td colSpan={2} />
              </tr>
            </Fragment>
          ) : (
            <tr>
              <td
                colSpan={5}
                className="px-5 py-6 text-center text-gray-400 italic"
              >
                {"No borrow history found."}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
    </div>
  );
}
function ComponentB(e) {
  let { client: t, clientAcc: s, dues: n } = e;
  console.log("PayDueSection", n, t, s);
  let [i, d] = useState("Cash"),
    [c, o] = useState(""),
    [x, m] = useState(!1),
    u = async (e) => {
      (e.preventDefault(), m(!0), e.target);
      let l = {
        client_id: t.id,
        acc_id: s.id,
        due_date: c,
        payment_type: i,
      };
      try {
        (await apiPost("/reports/pay", l),
          alert("✅ Due paid successfully!"),
          window.location.reload());
      } catch (e) {
        alert("❌ Payment failed");
      } finally {
        m(!1);
      }
    };
  return (
    <div className="bg-white p-6 rounded-lg shadow border">
      <h3 className="text-lg font-semibold mb-4">{"Pay Due"}</h3>
      <form onSubmit={u} className="space-y-4">
        <select
          value={c}
          onChange={(e) => o(e.target.value)}
          className="border p-2 rounded-lg w-full"
          required={!0}
        >
          <option value="">{"-- Select Due Date --"}</option>
          {null == n
            ? void 0
            : n
                .filter((e) =>
                  ["unpaid", "pending", "overdue"].includes(
                    (e.status || "").toLowerCase(),
                  ),
                )
                .map((e) => (
                  <option value={e.due_date} key={e.due_date}>
                    {new Date(e.due_date).toLocaleDateString("en-IN")}
                    {" — ₹"}
                    {Number(e.due_amount || 0).toLocaleString("en-IN")}
                  </option>
                ))}
        </select>
        <select
          value={i}
          onChange={(e) => d(e.target.value)}
          className="border p-2 rounded-lg w-full"
        >
          <option value="Cash">{"Cash"}</option>
          <option value="UPI">{"UPI"}</option>
        </select>
        <button
          type="submit"
          disabled={x}
          className="ik-btn-full-mobile bg-green-600 text-white px-4 py-2 rounded"
        >
          {x ? "Processing..." : "Pay Now"}
        </button>
      </form>
    </div>
  );
}
function ComponentJ(e) {
  let { client: t, clientAcc: s } = e,
    [n, i] = useState(""),
    [d, c] = useState(""),
    [o, x] = useState("Cash"),
    [m, u] = useState(!1),
    h = async (e) => {
      (e.preventDefault(), u(!0));
      let l = {
        client_id: t.id,
        acc_id: s.id,
        amount: Number(n),
        roi_amount: Number(d),
        payment_type: o,
      };
      try {
        (await apiPost("/reports/custom-transaction", l),
          alert("✅ Extra payment recorded!"),
          window.location.reload());
      } catch (e) {
        alert("❌ Extra payment failed");
      } finally {
        u(!1);
      }
    };
  return (
    <div className="bg-white p-6 rounded-lg shadow border">
      <h3 className="text-lg font-semibold mb-4">{"Extra Payment"}</h3>
      <form onSubmit={h} className="space-y-4">
        <input
          type="number"
          placeholder="Amount"
          value={n}
          onChange={(e) => i(e.target.value)}
          className="border p-2 rounded-lg w-full"
          required={!0}
        />
        <input
          type="number"
          placeholder="ROI Amount"
          value={d}
          onChange={(e) => c(e.target.value)}
          className="border p-2 rounded-lg w-full"
          required={!0}
        />
        <select
          value={o}
          onChange={(e) => x(e.target.value)}
          className="border p-2 rounded-lg w-full"
        >
          <option value="Cash">{"Cash"}</option>
          <option value="UPI">{"UPI"}</option>
        </select>
        <button
          type="submit"
          disabled={m}
          className="ik-btn-full-mobile bg-blue-600 text-white px-4 py-2 rounded"
        >
          {m ? "Processing..." : "Submit"}
        </button>
      </form>
    </div>
  );
}
function N(e) {
  let { client: t, clientAcc: s, dues: a } = e;
  return (
    <div className="max-w-6xl mx-auto mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
      <ComponentB client={t} clientAcc={s} dues={a} />
      <ComponentJ client={t} clientAcc={s} />
    </div>
  );
}
function ComponentF(e) {
  let { dues: t = [], client: s, account: n, borrow: i = [], onReload: d } = e;
  console.log(t);
  let [c, o] = useState(""),
    [x, m] = useState("Cash"),
    [u, h] = useState(!1),
    [b, j] = useState(""),
    f = "chitfund" === ((null == n ? void 0 : n.category) || "").toLowerCase(),
    v = async (e) => {
      var t, l;
      if ((e.preventDefault(), !c || 0 >= Number(c))) {
        j("❌ Enter a valid amount");
        return;
      }
      (h(!0), j(""));
      let a = {
        client_id:
          null !== (t = null == s ? void 0 : s.client_id) && void 0 !== t
            ? t
            : null == s
              ? void 0
              : s.id,
        acc_id:
          null !== (l = null == n ? void 0 : n.account_id) && void 0 !== l
            ? l
            : null == n
              ? void 0
              : n.id,
        amount: Number(c),
        payment_type: x,
      };
      try {
        (await apiPost("/borrow/create", a),
          j("✅ Borrow recorded successfully"),
          o(""),
          null == d || d());
      } catch (e) {
        j("❌ " + (e.message || "Borrow failed"));
      } finally {
        h(!1);
      }
    };
  return (
    <section className="space-y-10">
      <div className="flex items-center gap-6 border-b pb-6">
        <div className="w-20 h-20 rounded-full bg-indigo-100 border flex items-center justify-center">
          <span className="text-3xl font-bold text-indigo-700">
            {"\uD83D\uDCD1"}
          </span>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            {"Tables & Payments"}
          </h2>
          <p className="text-sm text-gray-500">
            {"Borrow records, due history & payment entry"}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-10">
        {f && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white border shadow rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">
                {"Borrow History"}
              </h3>
              {i.length > 0 ? (
                <ComponentP borrow={i} />
              ) : (
                <p className="text-sm text-gray-400 italic">
                  {"No borrow history available."}
                </p>
              )}
            </div>
            <div className="md:col-span-1 bg-white p-6 rounded-xl shadow border">
              <h3 className="text-lg font-semibold mb-2 text-gray-800">
                {"Record Borrow"}
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                {"Borrowable Balance:"}{" "}
                <strong>
                  {"₹ "}
                  {Number((null == n ? void 0 : n.balance) || 0).toLocaleString(
                    "en-IN",
                  )}
                </strong>
              </p>
              <form onSubmit={v} className="space-y-4">
                <input
                  type="number"
                  min="0"
                  placeholder="Enter amount"
                  value={c}
                  onChange={(e) => o(e.target.value)}
                  className="border border-gray-300 p-2 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                  required={!0}
                />
                <select
                  value={x}
                  onChange={(e) => m(e.target.value)}
                  className="border border-gray-300 p-2 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="Cash">{"Cash"}</option>
                  <option value="UPI">{"UPI"}</option>
                </select>
                <button
                  type="submit"
                  disabled={u}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg w-full disabled:opacity-60"
                >
                  {u ? "Processing..." : "Submit"}
                </button>
              </form>
              {b && <p className="text-sm mt-3 text-gray-700">{b}</p>}
            </div>
          </div>
        )}
        <div className="bg-white border shadow rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">
            {"Client Due Details"}
          </h3>
          <div className="overflow-x-auto">
            <ComponentG dues={t} />
          </div>
        </div>
        <div className="bg-white border shadow rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">
            {"Pay Due"}
          </h3>
          <N client={s} clientAcc={n} dues={t} onSuccess={d} />
        </div>
      </div>
    </section>
  );
}
function Component_(e) {
  let {
      clientId: t,
      accountId: s,
      client: i,
      account: d,
      vehicle: c,
      variant: o = "close",
    } = e,
    x = useRouter(),
    [m, u] = useState(!1),
    [h, g] = useState(""),
    [p, b] = useState(!1),
    [j, N] = useState(""),
    f = async () => {
      let e = j.trim();
      if (e.length < 5) {
        g("Reason note is required");
        return;
      }
      (b(!1), u(!0));
      try {
        var l;
        let a = await apiPost("/clients/action", {
          client_id: t,
          acc_id: s,
          type: o,
          reason: e,
        });
        ("close" === o
          ? ((function (e) {
              var t, s, l, a;
              let { client: n, clientAcc: r, vehicle: i } = e,
                d =
                  '\n    <div style="text-align:center; margin-bottom:10px;">\n      <h2 style="margin:0;">NITHURA FINANCE</h2>\n      <p style="margin:2px 0; font-size:13px;">Opposite of TamilNadu Grama Bank</p>\n      <p style="margin:2px 0; font-size:13px;">Salaiputhur - 627114</p>\n      <p style="margin:2px 0; font-size:13px;">Tirunelveli District</p>\n    </div>\n\n    <hr>\n\n    <h3 style="text-align:center;">Account Closure Receipt</h3>\n\n    <table style="width:100%; border-collapse:collapse; font-size:14px;">\n      <tr><td><b>Client ID</b></td><td>'
                    .concat(
                      n.id,
                      "</td></tr>\n      <tr><td><b>Name</b></td><td>",
                    )
                    .concat(
                      n.name,
                      "</td></tr>\n      <tr><td><b>Account ID</b></td><td>",
                    )
                    .concat(
                      r.id,
                      "</td></tr>\n      <tr><td><b>Phone</b></td><td>",
                    )
                    .concat(
                      n.phone,
                      "</td></tr>\n      <tr><td><b>Partner</b></td><td>",
                    )
                    .concat(
                      n.pname,
                      "</td></tr>\n      <tr><td><b>Date</b></td><td>",
                    )
                    .concat(
                      r.date,
                      "</td></tr>\n      <tr><td><b>Loan</b></td><td>₹",
                    )
                    .concat(
                      r.amount,
                      "</td></tr>\n      <tr><td><b>ROI</b></td><td>",
                    )
                    .concat(
                      r.roi,
                      '%</td></tr>\n      <tr><td><b>Status</b></td><td>Completed</td></tr>\n    </table>\n\n    <h4>Vehicle Details</h4>\n    <table style="width:100%; border-collapse:collapse;">\n      <tr><td><b>Reg No</b></td><td>',
                    )
                    .concat(
                      null !== (t = null == i ? void 0 : i.regno) &&
                        void 0 !== t
                        ? t
                        : "-",
                      "</td></tr>\n      <tr><td><b>Make</b></td><td>",
                    )
                    .concat(
                      null !== (s = null == i ? void 0 : i.make) && void 0 !== s
                        ? s
                        : "-",
                      "</td></tr>\n      <tr><td><b>Engine</b></td><td>",
                    )
                    .concat(
                      null !== (l = null == i ? void 0 : i.engineno) &&
                        void 0 !== l
                        ? l
                        : "-",
                      "</td></tr>\n      <tr><td><b>Loan</b></td><td>₹",
                    )
                    .concat(
                      null !== (a = null == i ? void 0 : i.amount) &&
                        void 0 !== a
                        ? a
                        : "-",
                      "</td></tr>\n    </table>\n\n    <br>\n    <p>Authorized Signature: ________________________</p>\n  ",
                    ),
                c = window.open("", "", "width=800,height=600");
              (c.document.write(
                "\n    <html>\n      <head>\n        <title>Account Closure</title>\n        <style>\n          body { font-family: Arial; padding: 20px; }\n          table td { padding: 6px; }\n        </style>\n      </head>\n      <body>".concat(
                  d,
                  "</body>\n    </html>\n  ",
                ),
              ),
                c.document.close(),
                c.print());
            })({
              client: i,
              clientAcc: d,
              vehicle: c,
            }),
            window.location.reload())
          : x.push("/admin/due_payment"),
          g(
            null !== (l = null == a ? void 0 : a.message) && void 0 !== l
              ? l
              : "Done",
          ),
          N(""));
      } catch (e) {
        g(e.message || "Action failed");
      } finally {
        u(!1);
      }
    };
  return (
    <div className="flex gap-2 items-center">
      <button
        onClick={() => b(!0)}
        disabled={m}
        className="inline-flex items-center gap-2 h-9 px-4 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded disabled:opacity-50"
      >
        {"delete" === o ? <Trash2 size={16} /> : <Lock size={16} />}
        {m
          ? "Processing..."
          : "delete" === o
            ? "Delete Client"
            : "Close Account"}
      </button>
      {h && <span className="ml-2 text-sm font-medium text-gray-700">{h}</span>}
      {p && (
        <div className="ik-modal-backdrop fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-3">
          <div className="ik-modal-card bg-white rounded-lg p-6 w-full max-w-[380px] shadow-lg">
            <h3 className="text-lg font-semibold mb-3">{"Confirm Action"}</h3>
            <p className="text-sm text-gray-600 mb-4">
              {"delete" === o
                ? "This will permanently delete this account and linked records."
                : "This will close this account and record the unpaid amount as loss."}
            </p>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              {"Reason note"}
            </label>
            <textarea
              value={j}
              onChange={(e) => N(e.target.value)}
              rows={3}
              placeholder="Enter the business reason for this action"
              className="w-full border border-gray-300 p-2 text-sm mb-4 focus:outline-none focus:border-gray-500"
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => b(!1)}
                className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50"
              >
                {"Cancel"}
              </button>
              <button
                onClick={f}
                disabled={j.trim().length < 5}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded disabled:opacity-50"
              >
                {"Yes, Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
function S(e) {
  let { client: t, account: s, vehicle: n, guarantor: i, insurance: d, onReload: reloadFn } = e,
    [c, o] = useState(!1),
    [x, m] = useState(!1),
    [u, h] = useState(""),
    isChit = "chitfund" === ((null == s ? void 0 : s.category) || "").toLowerCase(),
    isLoan = "loan" === ((null == s ? void 0 : s.category) || "").toLowerCase(),
    buildInitial = () => ({
      name: (null == t ? void 0 : t.name) || "",
      phone: (null == t ? void 0 : t.phone) || "",
      principal_amount:
        null != (null == s ? void 0 : s.amount) ? String(s.amount) : "",
      due_amount:
        null != (null == s ? void 0 : s.due_amount) ? String(s.due_amount) : "",
      tenure_months:
        null != (null == s ? void 0 : s.tenure_months)
          ? String(s.tenure_months)
          : isChit
            ? "20"
            : isLoan
              ? ""
              : "10",
      roi: null != (null == s ? void 0 : s.roi) ? String(s.roi) : "",
    }),
    [g, p] = useState(buildInitial),
    b = (e) =>
      p((t) => ({
        ...t,
        [e.target.name]: e.target.value,
      })),
    openModal = () => {
      p(buildInitial());
      h("");
      o(!0);
    },
    j = async () => {
      (m(!0), h(""));
      try {
        const body = {
          client_id: t.id,
          acc_id: null == s ? void 0 : s.id,
          name: g.name,
          phone: g.phone,
          principal_amount:
            "" !== g.principal_amount ? Number(g.principal_amount) : null,
          due_amount: "" !== g.due_amount ? Number(g.due_amount) : null,
          tenure_months:
            !isLoan && "" !== g.tenure_months
              ? Number(g.tenure_months)
              : null,
          roi: !isChit && "" !== g.roi ? Number(g.roi) : null,
        };
        const result = await apiPost("/clients/edit", body);
        if (null == reloadFn || reloadFn(), result.temporary_password) {
          h(
            "Client & account saved. Login " +
              result.login_username +
              " · Temporary password " +
              result.temporary_password,
          );
        } else {
          h("Client & account updated successfully");
          o(false);
        }
      } catch (err) {
        h("❌ " + (err.message || "Failed to update client"));
      } finally {
        m(!1);
      }
    };
  return (
    <Fragment>
      <button
        onClick={openModal}
        className="inline-flex items-center gap-2 h-9 px-4 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded"
      >
        <UserPen size={16} />
        {"Edit Client"}
      </button>
      {c && (
        <div className="ik-modal-backdrop fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-3">
          <div className="ik-modal-card bg-white p-6 rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-800">
                {"Edit Client & Account"}
              </h3>
              <button
                onClick={() => o(!1)}
                className="text-gray-400 hover:text-gray-600 text-sm"
              >
                {"✕"}
              </button>
            </div>
            <section className="bg-gray-50 rounded-xl p-4 mb-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">
                {"Client Details"}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    {"Client Name"}
                  </label>
                  <input
                    name="name"
                    value={g.name}
                    onChange={b}
                    placeholder="Client Name"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    {"Phone Number"}
                  </label>
                  <input
                    name="phone"
                    value={g.phone}
                    onChange={b}
                    placeholder="Phone"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>
            </section>
            {s && (
              <section className="bg-gray-50 rounded-xl p-4 mb-5">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">
                  {"Account & Amount Details"}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      {isChit ? "Total Chit Amount (₹)" : "Principal Amount (₹)"}
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      name="principal_amount"
                      value={g.principal_amount}
                      onChange={b}
                      placeholder="e.g. 100000"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      {"Installment / Due Amount (₹)"}
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      name="due_amount"
                      value={g.due_amount}
                      onChange={b}
                      placeholder="e.g. 6000"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <p className="text-[11px] text-gray-500 mt-1">
                      {"Updates unpaid dues and future monthly dues."}
                    </p>
                  </div>
                  {!isLoan && (
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {"Total Installments / Dues"}
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="240"
                        name="tenure_months"
                        value={g.tenure_months}
                        onChange={b}
                        placeholder="e.g. 20"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                  )}
                  {!isChit && (
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {"ROI (%)"}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        name="roi"
                        value={g.roi}
                        onChange={b}
                        placeholder="e.g. 2"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                  )}
                </div>
              </section>
            )}
            {u && <p className="text-sm text-gray-700 mb-3">{u}</p>}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                onClick={() => o(!1)}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800"
              >
                {"Cancel"}
              </button>
              <button
                disabled={x}
                onClick={j}
                className="px-5 py-2 text-sm font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 text-white disabled:opacity-50"
              >
                {x ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Fragment>
  );
}
let D = forwardRef((e, t) => {
  let {
    client: s,
    account: a,
    vehicle: n,
    guarantor: r,
    insurance: i,
    dues: d,
  } = e;
  return (
    <div ref={t} id="print-agreement">
      <div className="p-8 text-black font-sans relative">
        <div className="relative z-10">
          <div>
            <div className="flex justify-between items-start border border-black p-6 mb-6">
              <div className="text-sm w-1/3">
                <p className="font-bold">{"Opening Date:"}</p>
                <p>{null == a ? void 0 : a.date}</p>
                <p className="mt-4 font-bold">{"Vehicle No:"}</p>
                <p>{null == n ? void 0 : n.regno}</p>
              </div>
              <div className="text-center w-1/3">
                <p className="font-bold text-xl">{"NITHURA AUTO FINANCE"}</p>
                <p className="text-sm">{"Opposite of TamilNadu Grama Bank"}</p>
                <p className="text-sm">{"Salaiputhur – 627114"}</p>
                <p className="text-sm">{"Tirunelveli"}</p>
              </div>
              <div className="text-right text-sm w-1/3">
                <p className="font-bold">{"Financier:"}</p>
                <p>{"NITHURA AUTO FINANCE"}</p>
                <p className="mt-4 font-bold">{"Office & Owner no:"}</p>
                <p>{"7695844292"}</p>
                <p>{"7708710887"}</p>
              </div>
            </div>
            <h2 className="text-center text-xl font-bold underline mb-6">
              {"\uD83D\uDE97 Vehicle Loan Agreement / வாகன கடன் ஒப்பந்தம்"}
            </h2>
            <div className="mb-6">
              <h3 className="font-semibold border-b pb-1 mb-2">
                {"1. Hirer / வாடிக்கையாளர்"}
              </h3>
              <div className="grid grid-cols-2 text-sm gap-4">
                <p>
                  <strong>{"Name:"}</strong> {null == s ? void 0 : s.name}
                </p>
                <p>
                  <strong>{"Phone:"}</strong> {null == s ? void 0 : s.phone}
                </p>
                <p>
                  <strong>{"Address:"}</strong> {null == s ? void 0 : s.address}
                </p>
              </div>
            </div>
            <div className="mb-6">
              <h3 className="font-semibold border-b pb-1 mb-2">
                {"2. Vehicle Details / வாகன விவரங்கள்"}
              </h3>
              <div className="grid grid-cols-2 text-sm gap-4">
                <p>
                  <strong>{"Reg No:"}</strong> {null == n ? void 0 : n.regno}
                </p>
                <p>
                  <strong>{"Make:"}</strong> {null == n ? void 0 : n.make}
                </p>
                <p>
                  <strong>{"Model:"}</strong> {null == n ? void 0 : n.model}
                </p>
                <p>
                  <strong>{"Chassis No:"}</strong>{" "}
                  {null == n ? void 0 : n.chassisno}
                </p>
                <p>
                  <strong>{"Engine No:"}</strong>{" "}
                  {null == n ? void 0 : n.engineno}
                </p>
              </div>
            </div>
            <div className="mb-6">
              <h3 className="font-semibold border-b pb-1 mb-2">
                {"3. Loan Details / கடன் விவரங்கள்"}
              </h3>
              <div className="grid grid-cols-2 text-sm gap-4">
                <p>
                  <strong>{"Loan Amount:"}</strong>
                  {" ₹"}
                  {null == a ? void 0 : a.amount}
                </p>
                <p>
                  <strong>{"ROI:"}</strong> {null == a ? void 0 : a.roi}
                  {"%"}
                </p>
                <p>
                  <strong>{"Installments:"}</strong>{" "}
                  {null == n ? void 0 : n.instalment}
                </p>
                {(null == d ? void 0 : d.length) > 0 && (
                  <p>
                    <strong>{"Installment Amount:"}</strong>
                    {" ₹"}
                    {d[0].due_amount}
                  </p>
                )}
                <p>
                  <strong>{"Hypotified Status:"}</strong>{" "}
                  {(null == i ? void 0 : i.hypotified_state) ? "Yes" : "No"}
                </p>
              </div>
            </div>
            <div className="mb-6">
              <h3 className="font-semibold border-b pb-1 mb-2">
                {"4. Guarantor Details / உத்தரவாததாரர்"}
              </h3>
              <div className="grid grid-cols-2 text-sm gap-4">
                <p>
                  <strong>{"Name:"}</strong> {null == r ? void 0 : r.name}
                </p>
                <p>
                  <strong>{"Phone:"}</strong> {null == r ? void 0 : r.phone}
                </p>
                <p>
                  <strong>{"Address:"}</strong> {null == r ? void 0 : r.address}
                </p>
              </div>
            </div>
          </div>
          <div
            style={{
              pageBreakBefore: "always",
            }}
          />
          <div className="p-8">
            <div className="pt-4">
              <h3 className="font-semibold border-b pb-1 mb-4 text-lg">
                {"5. Terms & Conditions / விதிமுறைகள்"}
              </h3>
              <ol className="list-decimal pl-5 text-sm space-y-4 leading-6">
                <li>
                  {"தவணை தவறிய நாள் முதல் வட்டி கணக்கிடப்படும்."}
                  <br />
                  <span className="italic text-gray-600">
                    {"Interest will be calculated from the date of default."}
                  </span>
                </li>
                <li>
                  {
                    "இரண்டு தவணைக்கு மேல் பாக்கி இருந்தால் வாகனம் பறிமுதல் செய்யப்படும்."
                  }
                  <br />
                  <span className="italic text-gray-600">
                    {"If more than 2 EMIs are unpaid, vehicle may be seized."}
                  </span>
                </li>
                <li>
                  {
                    "தாமதம் இருந்தால் அதிக வட்டி மற்றும் அபராதம் வசூலிக்கப்படும்."
                  }
                  <br />
                  <span className="italic text-gray-600">
                    {"Penalty and extra interest will be charged for delays."}
                  </span>
                </li>
                <li>
                  {
                    "வாகனம் மற்றும் அனைத்து கடன்களும் நேரத்தில் செலுத்த வேண்டும்."
                  }
                  <br />
                  <span className="italic text-gray-600">
                    {"Vehicle & dues must be cleared on time."}
                  </span>
                </li>
                <li>
                  {"விதிமுறைகளை மீறினால் சட்ட நடவடிக்கை எடுக்கப்படும்."}
                  <br />
                  <span className="italic text-gray-600">
                    {"Legal action will be taken if agreement is violated."}
                  </span>
                </li>
              </ol>
            </div>
            <div className="mt-8 mb-6">
              <h3 className="font-semibold border-b pb-1 mb-2">
                {"6. Documents Collected / சேகரிக்கப்பட்ட ஆவணங்கள்"}
              </h3>
              <div className="grid grid-cols-2 text-sm gap-3">
                {[
                  "Aadhaar Card",
                  "RC Book",
                  "Driving License",
                  "PAN Card",
                  "Insurance",
                  "NOC",
                ].map((e) => (
                  <label key={e}>
                    <input type="checkbox" className="mr-2" /> {e}
                  </label>
                ))}
              </div>
              <div className="mt-4 text-sm">
                <p>
                  <strong>{"Others:"}</strong>
                  {" _______________________________"}
                </p>
              </div>
            </div>
            <div className="mt-5">
              <h3 className="font-semibold mb-3 text-lg">
                {"Declaration / ஒப்புதல்"}
              </h3>
              <p className="text-sm mb-2 leading-6">
                {
                  "I, the undersigned, have fully read, understood, and agreed to the above terms and conditions. I confirm that all the information provided is true and correct."
                }
              </p>
              <p className="text-sm italic text-gray-700 leading-6">
                {
                  "நானே, கையெழுத்திடுபவன், மேலே குறிப்பிடப்பட்ட விதிமுறைகளை முழுமையாக வாசித்து, புரிந்து, ஒப்புக்கொள்கிறேன். வழங்கிய தகவல்கள் அனைத்தும் உண்மையானவை என உறுதிப்பட தெரிவிக்கிறேன்."
                }
              </p>
              <div className="mt-20 grid grid-cols-3 text-center text-sm items-end">
                <div>
                  <div className="h-16 border-b border-gray-400 mb-1 mx-auto w-32" />
                  <p>
                    <strong>{"Financier Signature"}</strong>
                  </p>
                </div>
                <div>
                  <div className="h-16 border-b border-gray-400 mb-1 mx-auto w-32" />
                  <p>
                    <strong>{"Hirer Signature"}</strong>
                  </p>
                </div>
                <div>
                  <div className="h-16 border-b border-gray-400 mb-1 mx-auto w-32" />
                  <p>
                    <strong>{"Guarantor Signature"}</strong>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
function A(e) {
  let {
      client: t,
      account: s,
      vehicle: n,
      guarantor: r,
      insurance: i,
      dues: d,
    } = e,
    c = useRef(null),
    o = useReactToPrint({
      contentRef: c,
      documentTitle: "Loan_Agreement_".concat(
        (null == t ? void 0 : t.name) || "Client",
      ),
    });
  return (
    <Fragment>
      <button
        onClick={o}
        className="inline-flex items-center gap-2 h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded"
      >
        <Printer size={16} />
        {"Print Agreement"}
      </button>
      <div
        style={{
          position: "absolute",
          top: "-9999px",
          left: "-9999px",
        }}
      >
        <D
          ref={c}
          client={t}
          account={s}
          vehicle={n}
          guarantor={r}
          insurance={i}
          dues={d}
        />
      </div>
    </Fragment>
  );
}
D.displayName = "AgreementContent";
function R(e) {
  var t, s, n;
  let {
      client: r,
      vehicle: i,
      guarantor: d,
      insurance: c,
      account: o,
      dues: x,
      onReload: reloadFn,
    } = e,
    [m] = useState(() => localStorage.getItem("role") || "");
  if (!r) return null;
  let h = (null == o ? void 0 : o.status) === "closed";
  return (
    <div
      className={"ik-card-pad rounded-xl shadow-lg border p-6 max-w-7xl mx-auto\n        ".concat(
        h ? "bg-red-50 border-red-200 ring-1 ring-red-300" : "bg-white",
      )}
    >
      <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6 border-b pb-6 mb-6 md:mb-8">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-16 md:w-24 md:h-24 rounded-full bg-slate-200 border flex items-center justify-center text-2xl md:text-3xl font-bold text-slate-600 shrink-0">
            {null !==
              (n =
                null === (s = r.name) || void 0 === s
                  ? void 0
                  : null === (t = s[0]) || void 0 === t
                    ? void 0
                    : t.toUpperCase()) && void 0 !== n
              ? n
              : "?"}
          </div>
          <div className="min-w-0">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 break-words">
              {r.name}
            </h2>
            <p className="text-sm text-gray-500">
              {"Client ID: "}
              {r.id}
            </p>
            <p className="text-sm text-gray-500 break-words">
              {"Partner: "}
              {r.pname}
            </p>
            <p className="flex items-center gap-2 text-sm font-medium mt-1">
              {h ? (
                <Fragment>
                  <CircleCheckBig size={14} className="text-red-500" />
                  <span className="text-red-600">{"Status: Closed"}</span>
                </Fragment>
              ) : (
                <Fragment>
                  <Circle size={14} className="text-green-500 fill-green-400" />
                  <span className="text-green-600">{"Status: Active"}</span>
                </Fragment>
              )}
            </p>
          </div>
        </div>
        <div className="md:ml-auto flex flex-wrap gap-2">
          <A
            client={r}
            account={o}
            vehicle={i}
            guarantor={d}
            insurance={c}
            dues={x}
          />
          {"ADMIN" === m && (
            <Fragment>
              <S
                client={r}
                account={o}
                vehicle={i}
                guarantor={d}
                insurance={c}
                onReload={reloadFn}
              />
              <Component_
                clientId={r.id}
                accountId={o.id}
                client={r}
                account={o}
                vehicle={i}
                variant="close"
              />
              <Component_
                clientId={r.id}
                accountId={o.id}
                client={r}
                variant="delete"
              />
            </Fragment>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <L title="Client Details">
          <E label="Full Name" value={r.name} />
          <E label="Phone" value={r.phone} />
          <E label="Registered Date" value={null == o ? void 0 : o.date} />
          <E label="Category" value={null == o ? void 0 : o.category} />
          <CreditScore
            score={r.cibil_score}
            status={r.cibil_status}
            reason={r.cibil_reason}
          />
        </L>
        <L title="Loan Details">
          {((null == o ? void 0 : o.category) === "finance" ||
            (null == o ? void 0 : o.category) === "loan") && (
            <Fragment>
              <E
                label="Loan Amount"
                value={"₹ ".concat(null == o ? void 0 : o.amount)}
              />
              <E
                label="ROI"
                value={"".concat(null == o ? void 0 : o.roi, "%")}
              />
              <E
                label="Balance"
                value={"₹ ".concat(null == o ? void 0 : o.balance)}
              />
            </Fragment>
          )}
          {(null == o ? void 0 : o.category) === "chitfund" && (
            <Fragment>
              <E
                label="ChitFund Amount"
                value={"₹ ".concat(null == o ? void 0 : o.amount)}
              />
              <E
                label="Borrowable Amount"
                value={"₹ ".concat(null == o ? void 0 : o.balance)}
              />
            </Fragment>
          )}
          {null != (null == o ? void 0 : o.due_amount) && (
            <E
              label="Due / Installment Amount"
              value={"₹ ".concat(Number(o.due_amount || 0).toLocaleString("en-IN"))}
            />
          )}
          <E
            label="Installments / Dues"
            value={
              (null == o ? void 0 : o.tenure_months)
                ? ""
                    .concat(
                      (x || []).filter(
                        (d) => "paid" === (d.status || "").toLowerCase(),
                      ).length,
                      " / ",
                    )
                    .concat(o.tenure_months, " Dues")
                : ""
                    .concat(
                      (x || []).length,
                      " Generated",
                    )
            }
          />
          <E label="Status" value={null == o ? void 0 : o.status} />
        </L>
      </div>
    </div>
  );
}
function L(e) {
  let { title: t, children: s } = e;
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">{t}</h3>
      <div className="space-y-3">{s}</div>
    </div>
  );
}
function E(e) {
  let { label: t, value: s } = e;
  return (
    <div className="grid grid-cols-2 gap-2 text-sm">
      <p className="text-gray-500 font-medium">{t}</p>
      <p className="text-gray-800 font-semibold">{s || "-"}</p>
    </div>
  );
}
function B() {
  let e = useSearchParams(),
    t = useRouter(),
    s = e.get("client_id"),
    [i, d] = useState(null),
    [o, x] = useState(!0),
    [m, u] = useState(""),
    [h, g] = useState(0),
    p = {
      profile: useRef(null),
      account: useRef(null),
      tables: useRef(null),
    };
  if (
    (useEffect(() => {
      let e = !0;
      return (
        (async function () {
          if (!s) {
            (u("Missing client_id"), x(!1));
            return;
          }
          (x(!0), u(""));
          try {
            let t = await apiGet("/reports/clients/".concat(s));
            if (!e) return;
            d(t);
          } catch (t) {
            if (!e) return;
            u(t.message || "Failed to load client profile");
          } finally {
            e && x(!1);
          }
        })(),
        () => {
          e = !1;
        }
      );
    }, [s, h]),
    o)
  )
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-gray-600 text-sm">
          {"Loading client report…"}
        </span>
      </div>
    );
  if (m || !i)
    return (
      <div className="p-6 text-sm text-red-600">{m || "Client not found"}</div>
    );
  let b = i.account,
    j = {
      id: i.client.client_id,
      code: i.client.client_code,
      name: i.client.client_name,
      phone: i.client.phone,
      pname: i.client.partner_name || "-",
      address: i.client.address || "",
      cibil_score: i.client.cibil_score,
      cibil_status: i.client.cibil_status,
      cibil_reason: i.client.cibil_reason,
    },
    N = {
      id: b.account_id,
      code: b.account_code,
      date: b.start_date,
      category: b.category,
      status: b.status,
      amount: b.principal_amount,
      roi: b.roi,
      balance: b.balance,
      due_amount: b.due_amount,
      tenure_months: b.tenure_months,
      total_dues_count: b.total_dues_count,
      paid_amount: b.paid_amount,
      notes: b.notes || "",
    },
    v = i.paid_count,
    y = i.unpaid_count;
  return (
    <div className="w-full bg-slate-100 min-h-screen">
      <main className="ik-page-pad p-6 space-y-8 md:space-y-12">
        <section ref={p.profile} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xl md:text-2xl font-semibold text-slate-900">
              {"Client Profile"}
            </h3>
            <button
              onClick={() => t.back()}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-white border border-gray-300 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition"
            >
              {"← Back"}
            </button>
          </div>
          <R
            client={j}
            account={N}
            vehicle={i.vehicle}
            guarantor={i.guarantor}
            insurance={i.insurance}
            doc_status={i.doc_status}
            file_urls={i.file_urls}
            dues={i.dues}
            onReload={() => g((e) => e + 1)}
          />
        </section>
        <section ref={p.account} className="space-y-4">
          <ComponentC
            client={j}
            account={N}
            vehicle={i.vehicle}
            onSaveNotes={() => {}}
            month_trend={i.month_trend}
            delay_trend={i.delay_trend}
            paid_count={v}
            unpaid_count={y}
          />
        </section>
        <section ref={p.tables} className="space-y-4">
          <ComponentF
            dues={i.dues}
            client={j}
            account={N}
            borrow={i.borrow_history}
            onReload={() => g((e) => e + 1)}
          />
        </section>
      </main>
    </div>
  );
}
function ClientAccount() {
  return <B />;
}
export default ClientAccount;
