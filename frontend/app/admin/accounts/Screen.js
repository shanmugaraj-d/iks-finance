"use client";

import { Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { default as WorkspaceHeader } from "../../../components/WorkspaceHeader";
import { apiPost } from "../../../components/api";
function Accounts() {
  let [e, t] = useState({
      client_id: "",
      category: "finance",
      principal_amount: "",
      roi: "",
      tenure_months: "10",
      start_date: "",
    }),
    [n, o] = useState(!1),
    [c, l] = useState(""),
    [u, d] = useState(""),
    m = "chitfund" === e.category,
    h = "loan" === e.category;
  async function p(n) {
    (n.preventDefault(), o(!0), l(""), d(""));
    try {
      let n = {
          client_id: Number(e.client_id),
          category: e.category,
          principal_amount: Number(e.principal_amount),
          roi: m ? 0 : Number(e.roi),
          tenure_months: h ? null : Number(e.tenure_months),
          start_date: e.start_date,
        },
        r = await apiPost("/accounts/create", n);
      (l("Account created: ".concat(r.account_code)),
        t({
          client_id: "",
          category: "finance",
          principal_amount: "",
          roi: "",
          tenure_months: "10",
          start_date: "",
        }));
    } catch (e) {
      d(e.message || "Failed to create account");
    } finally {
      o(!1);
    }
  }
  return (
    <Fragment>
      <WorkspaceHeader title="Accounts" />
      <div className="px-3 md:px-4 pb-8">
        <div className="ik-card-pad max-w-xl mx-auto mt-6 bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-4">{"Create Account"}</h2>
        {c && <p className="mb-3 text-sm text-green-700">{c}</p>}
        {u && <p className="mb-3 text-sm text-red-600">{u}</p>}
        <form className="space-y-4" onSubmit={p}>
          <div>
            <label className="block text-sm font-medium mb-1">
              {"Client ID"}
            </label>
            <input
              type="number"
              required={!0}
              value={e.client_id}
              onChange={(e) =>
                t((t) => ({
                  ...t,
                  client_id: e.target.value,
                }))
              }
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              {"Category"}
            </label>
            <select
              value={e.category}
              onChange={(ev) => {
                const nextCat = ev.target.value;
                t((prev) => ({
                  ...prev,
                  category: nextCat,
                  tenure_months:
                    "chitfund" === nextCat
                      ? prev.tenure_months && "10" !== prev.tenure_months
                        ? prev.tenure_months
                        : "20"
                      : "finance" === nextCat
                        ? prev.tenure_months && "20" !== prev.tenure_months
                          ? prev.tenure_months
                          : "10"
                        : "",
                }));
              }}
              className="w-full border border-gray-300 rounded px-3 py-2"
            >
              <option value="finance">{"finance"}</option>
              <option value="loan">{"loan"}</option>
              <option value="chitfund">{"chitfund"}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              {"Principal Amount"}
            </label>
            <input
              type="number"
              required={!0}
              value={e.principal_amount}
              onChange={(e) =>
                t((t) => ({
                  ...t,
                  principal_amount: e.target.value,
                }))
              }
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{"ROI"}</label>
            <input
              type="number"
              step="0.01"
              required={!m}
              disabled={m}
              value={m ? "0" : e.roi}
              onChange={(e) =>
                t((t) => ({
                  ...t,
                  roi: e.target.value,
                }))
              }
              className="w-full border border-gray-300 rounded px-3 py-2 disabled:bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              {"No. of Installments / Dues (Months)"}
            </label>
            <input
              type="number"
              min="1"
              max="240"
              required={!h}
              disabled={h}
              value={h ? "" : e.tenure_months}
              placeholder={h ? "Not required for loan" : m ? "e.g. 20" : "e.g. 10"}
              onChange={(e) =>
                t((t) => ({
                  ...t,
                  tenure_months: e.target.value,
                }))
              }
              className="w-full border border-gray-300 rounded px-3 py-2 disabled:bg-gray-100"
            />
            {m && (
              <p className="text-xs text-gray-500 mt-1">
                {"Default is 20 installments for chit fund (editable)."}
              </p>
            )}
            {h && (
              <p className="text-xs text-gray-500 mt-1">
                {
                  "Loan dues are generated monthly from current balance. Tenure not required."
                }
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              {"Start Date"}
            </label>
            <input
              type="date"
              required={!0}
              value={e.start_date}
              onChange={(e) =>
                t((t) => ({
                  ...t,
                  start_date: e.target.value,
                }))
              }
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>
          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={n}
              className="ik-btn-full-mobile px-4 py-2 text-sm rounded bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-70"
            >
              {n ? "Creating..." : "Create Account"}
            </button>
          </div>
        </form>
        </div>
      </div>
    </Fragment>
  );
}
export default Accounts;
