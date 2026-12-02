"use client";

import { useState } from "react";
import { useCallback } from "react";
import { useEffect } from "react";
import { default as WorkspaceHeader } from "../../../components/WorkspaceHeader";
import { apiGet } from "../../../components/api";
let c = (e) =>
  Number(e || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });
function TransactionHistory() {
  let [e, t] = useState(null),
    [n, o] = useState([]),
    [d, u] = useState(""),
    [h, m] = useState([]),
    [x, p] = useState(!0),
    [f, y] = useState(""),
    g = useCallback(async function (e) {
      let t =
          arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "",
        n = await apiGet(
          "/reports/clients/".concat(e, "/transactions"),
          t
            ? {
                account_id: t,
              }
            : void 0,
        );
      m((null == n ? void 0 : n.transactions) || []);
    }, []);
  async function v(t) {
    (u(t), p(!0), y(""));
    try {
      await g(e, t);
    } catch (e) {
      y(e.message || "Failed to load selected account transactions");
    } finally {
      p(!1);
    }
  }
  return (
    useEffect(() => {
      let e = !0;
      return (
        (async function () {
          try {
            (p(!0), y(""));
            let n = await apiGet("/auth/me");
            if (
              (null == n ? void 0 : n.role) !== "CLIENT" ||
              !(null == n ? void 0 : n.client_id)
            )
              throw Error(
                "This page is available only for client login accounts.",
              );
            let r = await apiGet("/reports/clients/".concat(n.client_id));
            if (!e) return;
            (t(n.client_id),
              o((null == r ? void 0 : r.accounts) || []),
              await g(n.client_id));
          } catch (t) {
            e && y(t.message || "Failed to load transaction history");
          } finally {
            e && p(!1);
          }
        })(),
        () => {
          e = !1;
        }
      );
    }, [g]),
    (
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <WorkspaceHeader title="Transaction History" />
        <main className="ik-page-pad mx-auto max-w-6xl px-4 py-6">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-950">
                {"Transaction History"}
              </h1>
              <p className="text-sm text-gray-500">
                {
                  "Payments, due collections, manual entries, and their current status."
                }
              </p>
            </div>
            <select
              value={d}
              onChange={(e) => v(e.target.value)}
              className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm md:w-64"
            >
              <option value="">{"All accounts"}</option>
              {n.map((e) => (
                <option value={e.account_id} key={e.account_id}>
                  {e.account_code}
                </option>
              ))}
            </select>
          </div>
          {f && <ComponentL tone="error">{f}</ComponentL>}
          <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <div className="ik-mobile-only bg-gray-50">
              {x ? (
                <p className="px-4 py-6 text-center text-sm text-gray-500 bg-white">
                  {"Loading transactions..."}
                </p>
              ) : h.length ? (
                <div className="ik-mobile-cards">
                  {h.map((e) => (
                    <div className="ik-mobile-card" key={e.transaction_id}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-950">
                            {e.event_type || e.type || "Transaction"}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {e.created_at
                              ? new Date(e.created_at).toLocaleString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : "-"}
                          </p>
                        </div>
                        <span className="rounded border border-gray-200 bg-gray-50 px-2 py-1 text-xs capitalize shrink-0">
                          {e.status || "completed"}
                        </span>
                      </div>
                      <div className="ik-kv-grid">
                        <div>
                          <p className="ik-kv-label">{"Account"}</p>
                          <p className="ik-kv-value">{e.account_code || "-"}</p>
                        </div>
                        <div>
                          <p className="ik-kv-label">{"Category"}</p>
                          <p className="ik-kv-value capitalize">
                            {e.category || "-"}
                          </p>
                        </div>
                        <div>
                          <p className="ik-kv-label">{"Amount"}</p>
                          <p className="ik-kv-value">{c(e.amount)}</p>
                        </div>
                        <div>
                          <p className="ik-kv-label">{"ROI"}</p>
                          <p className="ik-kv-value">{c(e.roi)}</p>
                        </div>
                        <div>
                          <p className="ik-kv-label">{"Total"}</p>
                          <p className="ik-kv-value text-green-700">
                            {c(e.total_amount)}
                          </p>
                        </div>
                        <div>
                          <p className="ik-kv-label">{"Payment"}</p>
                          <p className="ik-kv-value">{e.payment_type || "-"}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="px-4 py-6 text-center text-sm text-gray-500 bg-white">
                  {"No transactions found."}
                </p>
              )}
            </div>
            <div className="ik-desktop-only overflow-x-auto">
              <table className="w-full min-w-[940px] text-left text-sm">
                <thead className="bg-gray-100 text-xs uppercase text-gray-600">
                  <tr>
                    <th className="px-5 py-3">{"Date"}</th>
                    <th className="px-5 py-3">{"Account"}</th>
                    <th className="px-5 py-3">{"Category"}</th>
                    <th className="px-5 py-3">{"Type"}</th>
                    <th className="px-5 py-3">{"Event"}</th>
                    <th className="px-5 py-3">{"Payment"}</th>
                    <th className="px-5 py-3">{"Amount"}</th>
                    <th className="px-5 py-3">{"ROI"}</th>
                    <th className="px-5 py-3">{"Total"}</th>
                    <th className="px-5 py-3">{"Status"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {x ? (
                    <tr>
                      <td
                        className="px-5 py-6 text-center text-gray-500"
                        colSpan={10}
                      >
                        {"Loading transactions..."}
                      </td>
                    </tr>
                  ) : h.length ? (
                    h.map((e) => {
                      var t;
                      return (
                        <tr key={e.transaction_id}>
                          <td className="px-5 py-3">
                            {(t = e.created_at)
                              ? new Date(t).toLocaleString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : "-"}
                          </td>
                          <td className="px-5 py-3">{e.account_code || "-"}</td>
                          <td className="px-5 py-3 capitalize">
                            {e.category || "-"}
                          </td>
                          <td className="px-5 py-3 capitalize">
                            {e.type || "-"}
                          </td>
                          <td className="px-5 py-3">{e.event_type || "-"}</td>
                          <td className="px-5 py-3">{e.payment_type || "-"}</td>
                          <td className="px-5 py-3">{c(e.amount)}</td>
                          <td className="px-5 py-3">{c(e.roi)}</td>
                          <td className="px-5 py-3 font-medium">
                            {c(e.total_amount)}
                          </td>
                          <td className="px-5 py-3">
                            <span className="rounded border border-gray-200 px-2 py-1 text-xs capitalize">
                              {e.status || "completed"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        className="px-5 py-6 text-center text-gray-500"
                        colSpan={10}
                      >
                        {"No transactions found."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
          <div className="mt-4 flex justify-end">
            <a
              href="/clients"
              className="ik-btn-full-mobile rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 inline-flex items-center"
            >
              {"Back to Dashboard"}
            </a>
          </div>
        </main>
      </div>
    )
  );
}
function ComponentL(e) {
  let { children: t, tone: n = "default" } = e;
  return (
    <div
      className={"mb-4 rounded-lg border p-4 text-sm ".concat(
        "error" === n
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-gray-200 bg-white text-gray-600",
      )}
    >
      {t}
    </div>
  );
}
export default TransactionHistory;
