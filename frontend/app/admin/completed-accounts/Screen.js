"use client";

import { useState } from "react";
import { useEffect } from "react";
import { useMemo } from "react";
import { default as WorkspaceHeader } from "../../../components/WorkspaceHeader";
import { apiGet } from "../../../components/api";
function i(e) {
  return Number(e || 0).toLocaleString("en-IN");
}
function CompletedAccounts() {
  var e, t, r, c, h, p, x;
  let [g, f] = useState({
      summary: null,
      accounts: [],
    }),
    [y, v] = useState(!0),
    [b, j] = useState(""),
    [N, w] = useState({
      search: "",
      district: "",
      state: "",
      category: "",
    });
  useEffect(() => {
    let e = !0;
    return (
      apiGet("/clients/completed-accounts")
        .then(
          (t) =>
            e &&
            f(
              t || {
                summary: null,
                accounts: [],
              },
            ),
        )
        .catch((t) => e && j(t.message || "Failed to load completed accounts"))
        .finally(() => e && v(!1)),
      () => {
        e = !1;
      }
    );
  }, []);
  let _ = useMemo(() => {
      let e = N.search.trim().toLowerCase();
      return (g.accounts || []).filter((t) => {
        let r = [t.client_name, t.client_code, t.phone, t.account_code]
          .join(" ")
          .toLowerCase();
        return (
          (!e || !!r.includes(e)) &&
          (!N.district ||
            String(t.district || "").toLowerCase() ===
              N.district.toLowerCase()) &&
          (!N.state ||
            String(t.state || "").toLowerCase() === N.state.toLowerCase()) &&
          (!N.category || t.category === N.category)
        );
      });
    }, [g.accounts, N]),
    C = m(
      null === (e = g.accounts) || void 0 === e
        ? void 0
        : e.map((e) => e.district).filter(Boolean),
    ),
    S = m(
      null === (t = g.accounts) || void 0 === t
        ? void 0
        : t.map((e) => e.state).filter(Boolean),
    ),
    k = m(
      null === (r = g.accounts) || void 0 === r
        ? void 0
        : r.map((e) => e.category).filter(Boolean),
    ),
    T = Object.entries(
      (null === (c = g.summary) || void 0 === c ? void 0 : c.by_category) || {},
    ),
    L = Math.max(
      ...T.map((e) => {
        let [, t] = e;
        return t;
      }),
      1,
    );
  return (
    <div>
      <WorkspaceHeader title="Completed Accounts" />
      <div className="ik-page-pad max-w-[99%] mx-auto mt-3 space-y-4">
        {b && <p className="text-sm text-red-600">{b}</p>}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <ComponentL
            label="Completed Accounts"
            value={
              (null === (h = g.summary) || void 0 === h
                ? void 0
                : h.total_accounts) || 0
            }
          />
          <ComponentL
            label="Total Principal"
            value={"₹".concat(
              i(
                null === (p = g.summary) || void 0 === p
                  ? void 0
                  : p.total_principal,
              ),
            )}
          />
          <ComponentL
            label="Remaining Balance"
            value={"₹".concat(
              i(
                null === (x = g.summary) || void 0 === x
                  ? void 0
                  : x.total_balance,
              ),
            )}
          />
        </div>
        <section className="bg-white border border-slate-300 p-4">
          <h2 className="text-sm font-semibold text-slate-800 mb-4">
            {"Completed Accounts Chart"}
          </h2>
          <div className="space-y-3">
            {0 === T.length ? (
              <p className="text-sm text-gray-500">
                {"No completed account data available."}
              </p>
            ) : (
              T.map((e) => {
                let [t, r] = e;
                return (
                  <div
                    className="grid grid-cols-[90px_1fr_40px] gap-3 items-center text-sm"
                    key={t}
                  >
                    <span className="capitalize text-gray-700">{t}</span>
                    <div className="h-3 bg-gray-100">
                      <div
                        className="h-3 bg-gray-900"
                        style={{
                          width: "".concat(Math.max(8, (r / L) * 100), "%"),
                        }}
                      />
                    </div>
                    <span className="text-right font-medium">{r}</span>
                  </div>
                );
              })
            )}
          </div>
        </section>
        <section className="bg-white border border-slate-300">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 border-b border-slate-200 bg-slate-50">
            <ComponentD
              placeholder="Search name, phone, account, client ID"
              value={N.search}
              onChange={(e) =>
                w((t) => ({
                  ...t,
                  search: e,
                }))
              }
            />
            <ComponentU
              value={N.district}
              onChange={(e) =>
                w((t) => ({
                  ...t,
                  district: e,
                }))
              }
              options={C}
              placeholder="All Districts"
            />
            <ComponentU
              value={N.state}
              onChange={(e) =>
                w((t) => ({
                  ...t,
                  state: e,
                }))
              }
              options={S}
              placeholder="All States"
            />
            <ComponentU
              value={N.category}
              onChange={(e) =>
                w((t) => ({
                  ...t,
                  category: e,
                }))
              }
              options={k}
              placeholder="All Categories"
            />
          </div>
          <div className="ik-mobile-only bg-gray-50">
            {y ? (
              <p className="px-4 py-8 text-center text-sm text-gray-500 bg-white">
                {"Loading completed accounts..."}
              </p>
            ) : 0 === _.length ? (
              <p className="px-4 py-8 text-center text-sm text-gray-500 bg-white">
                {"No completed accounts found"}
              </p>
            ) : (
              <div className="ik-mobile-cards">
                {_.map((e) => (
                  <div className="ik-mobile-card" key={e.account_id}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 break-words">
                          {e.client_name}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {e.client_code} {"·"} {e.account_code}
                        </p>
                      </div>
                      <span className="px-2 py-1 text-xs font-semibold rounded bg-gray-100 text-gray-700 capitalize shrink-0">
                        {e.status}
                      </span>
                    </div>
                    <div className="ik-kv-grid">
                      <div>
                        <p className="ik-kv-label">{"Phone"}</p>
                        <p className="ik-kv-value">{e.phone || "-"}</p>
                      </div>
                      <div>
                        <p className="ik-kv-label">{"Category"}</p>
                        <p className="ik-kv-value capitalize">
                          {e.category || "-"}
                        </p>
                      </div>
                      <div>
                        <p className="ik-kv-label">{"Principal"}</p>
                        <p className="ik-kv-value text-green-700">
                          {"₹"}{i(e.principal_amount)}
                        </p>
                      </div>
                      <div>
                        <p className="ik-kv-label">{"Balance"}</p>
                        <p className="ik-kv-value text-red-700">
                          {"₹"}{i(e.balance)}
                        </p>
                      </div>
                      <div>
                        <p className="ik-kv-label">{"District"}</p>
                        <p className="ik-kv-value">{e.district || "-"}</p>
                      </div>
                      <div>
                        <p className="ik-kv-label">{"State"}</p>
                        <p className="ik-kv-value">{e.state || "-"}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="ik-desktop-only overflow-x-auto max-h-[65vh]">
            <table className="w-full text-sm text-left">
              <thead className="sticky top-0 bg-gray-100 border-b border-gray-200">
                <tr>
                  {[
                    "Client",
                    "Phone",
                    "Account",
                    "Category",
                    "District",
                    "State",
                    "Principal",
                    "Balance",
                    "Status",
                  ].map((e) => (
                    <th className="px-4 py-3 text-gray-700" key={e}>
                      {e}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {y ? (
                  <tr>
                    <td
                      colSpan="9"
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      {"Loading completed accounts..."}
                    </td>
                  </tr>
                ) : 0 === _.length ? (
                  <tr>
                    <td
                      colSpan="9"
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      {"No completed accounts found"}
                    </td>
                  </tr>
                ) : (
                  _.map((e) => (
                    <tr className="hover:bg-gray-50" key={e.account_id}>
                      <td className="px-4 py-2">
                        {e.client_name}{" "}
                        <span className="text-gray-400">
                          {"("}
                          {e.client_code}
                          {")"}
                        </span>
                      </td>
                      <td className="px-4 py-2">{e.phone || "-"}</td>
                      <td className="px-4 py-2">{e.account_code}</td>
                      <td className="px-4 py-2 capitalize">
                        {e.category || "-"}
                      </td>
                      <td className="px-4 py-2">{e.district || "-"}</td>
                      <td className="px-4 py-2">{e.state || "-"}</td>
                      <td className="px-4 py-2 text-green-700 font-semibold">
                        {"₹"}
                        {i(e.principal_amount)}
                      </td>
                      <td className="px-4 py-2 text-red-700 font-semibold">
                        {"₹"}
                        {i(e.balance)}
                      </td>
                      <td className="px-4 py-2">{e.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
function ComponentL(e) {
  let { label: t, value: r } = e;
  return (
    <div className="bg-white border border-slate-300 p-4">
      <p className="text-xs text-gray-500">{t}</p>
      <p className="text-xl font-semibold text-gray-900 mt-1">{r}</p>
    </div>
  );
}
function ComponentD(e) {
  let { value: t, onChange: r, placeholder: a } = e;
  return (
    <input
      value={t}
      onChange={(e) => r(e.target.value)}
      placeholder={a}
      className="w-full border border-gray-300 px-3 py-2 text-sm"
    />
  );
}
function ComponentU(e) {
  let { value: t, onChange: r, options: a, placeholder: s } = e;
  return (
    <select
      value={t}
      onChange={(e) => r(e.target.value)}
      className="w-full border border-gray-300 px-3 py-2 text-sm"
    >
      <option value="">{s}</option>
      {a.map((e) => (
        <option value={e} key={e}>
          {e}
        </option>
      ))}
    </select>
  );
}
function m(e) {
  return [...new Set(e)].sort((e, t) => String(e).localeCompare(String(t)));
}
export default CompletedAccounts;
