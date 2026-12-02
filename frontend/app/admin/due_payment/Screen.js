"use client";

import { useState } from "react";
import { useEffect } from "react";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { default as WorkspaceHeader } from "../../../components/WorkspaceHeader";
import { default as DataTable } from "../../../components/DataTable";
import { apiGet } from "../../../components/api";
import { apiPost } from "../../../components/api";
function o(e) {
  return Number(e || 0).toLocaleString("en-IN");
}
function DuePayments() {
  let e = useRouter(),
    [t, a] = useState([]),
    [c, u] = useState(""),
    [m, x] = useState([]),
    [p, h] = useState(!0),
    [b, y] = useState(!1),
    [f, _] = useState(""),
    [g, v] = useState({
      total_dues_today: 0,
      total_paid: 0,
      total_unpaid: 0,
      dues: [],
    });
  useEffect(() => {
    let e = !0;
    return (
      (async function () {
        try {
          let [t, s] = await Promise.all([
            apiGet("/clients/all"),
            apiGet("/reports/dashboard"),
          ]);
          if (!e) return;
          let l = new Map();
          ((Array.isArray(null == t ? void 0 : t.clients)
            ? t.clients
            : []
          ).forEach((e) => {
            l.has(e.client_id) || l.set(e.client_id, e);
          }),
            a(Array.from(l.values())),
            v({
              total_dues_today: (null == s ? void 0 : s.total_dues_today) || 0,
              total_paid: (null == s ? void 0 : s.total_paid) || 0,
              total_unpaid: (null == s ? void 0 : s.total_unpaid) || 0,
              dues: Array.isArray(null == s ? void 0 : s.dues) ? s.dues : [],
            }));
        } catch (e) {
          (console.error("Failed to fetch due page data", e),
            a([]),
            v({
              total_dues_today: 0,
              total_paid: 0,
              total_unpaid: 0,
              dues: [],
            }));
        } finally {
          e && h(!1);
        }
      })(),
      () => {
        e = !1;
      }
    );
  }, []);
  let N = useMemo(
      () =>
        Array.from(
          new Set(
            g.dues
              .map((e) => e.district)
              .filter(Boolean)
              .map((e) => String(e).trim())
              .filter(Boolean),
          ),
        ).sort((e, t) => e.localeCompare(t)),
      [g.dues],
    ),
    j = useMemo(
      () => [
        {
          key: "client_name",
          label: "Client Name",
          filter: "text",
        },
        {
          key: "client_code",
          label: "Client ID",
          filter: "text",
        },
        {
          key: "phone",
          label: "Phone",
          filter: "text",
        },
        {
          key: "account_code",
          label: "Account Code",
          filter: "text",
        },
        {
          key: "partner_name",
          label: "Partner",
          filter: "text",
        },
        {
          key: "district",
          label: "District",
          filter: "select",
          options: N,
        },
        {
          key: "category",
          label: "Category",
          filter: "select",
          options: ["finance", "loan", "chitfund"],
        },
        {
          key: "due_amount",
          label: "Due Amount",
          filter: "text",
        },
        {
          key: "roi",
          label: "ROI",
          filter: "text",
        },
        {
          key: "due_date",
          label: "Due Date",
          filter: "text",
        },
        {
          key: "status",
          label: "Status",
          type: "status",
          filter: "select",
          options: ["pending", "overdue", "paid"],
        },
      ],
      [N],
    ),
    w = useMemo(
      () =>
        g.dues.map((e) => ({
          id: e.due_id,
          client_id: e.client_id,
          client_name: e.client_name,
          client_code: e.client_code || "-",
          phone: e.phone || "-",
          account_code: e.account_code,
          partner_name: e.partner_name || "-",
          district: e.district || "-",
          category: e.category || "-",
          due_amount: o(e.due_amount),
          roi: o(e.roi),
          due_date: e.due_date,
          status: e.status,
        })),
      [g.dues],
    ),
    k = (t) => {
      (u(t.name),
        x([]),
        e.push("/admin/due_payment/dues?client_id=".concat(t.client_id)));
    },
    C = async () => {
      (y(!0), _(""));
      try {
        let e = await apiPost("/reports/due-reminders/send", {
          channels: ["sms", "whatsapp", "email"],
          dry_run: !1,
        });
        _(
          "Reminder run: "
            .concat(e.in_app_created || 0, " in-app created, ")
            .concat(e.sent, " external sent, ")
            .concat(e.skipped, " skipped from ")
            .concat(e.total_candidates, " dues"),
        );
      } catch (e) {
        _(e.message || "Failed to send reminders");
      } finally {
        y(!1);
      }
    };
  return (
    <div className="min-h-full flex flex-col bg-gray-100">
      <WorkspaceHeader title="Due Payments Dashboard" />
      <div className="ik-page-pad flex-1 px-6 py-6">
        <div className="mb-4 border-b pb-1">
          <h1 className="text-xl font-semibold text-gray-900">
            {"Due Dashboard"}
          </h1>
        </div>
        <div className="bg-white border border-gray-300 p-5 mb-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by name, ID, or phone..."
              value={c}
              onChange={(e) => {
                let a = e.target.value.toLowerCase();
                if ((u(a), !a.trim())) {
                  x([]);
                  return;
                }
                x(
                  t
                    .filter((e) => {
                      var t, s, l, r, i;
                      return (
                        (null === (t = e.name) || void 0 === t
                          ? void 0
                          : t.toLowerCase().includes(a)) ||
                        (null === (s = e.client_id) || void 0 === s
                          ? void 0
                          : s.toString().includes(a)) ||
                        (null === (l = e.client_code) || void 0 === l
                          ? void 0
                          : l.toLowerCase().includes(a)) ||
                        (null === (r = e.mobile) || void 0 === r
                          ? void 0
                          : r.toLowerCase().includes(a)) ||
                        (null === (i = e.phone) || void 0 === i
                          ? void 0
                          : i.toLowerCase().includes(a))
                      );
                    })
                    .slice(0, 10),
                );
              }}
              className="w-full border border-gray-300 px-4 py-3 text-sm focus:outline-none focus:border-gray-500"
            />
            {m.length > 0 && (
              <div className="absolute z-20 mt-1 w-full bg-white border border-gray-300 max-h-64 overflow-y-auto">
                {m.map((e) => (
                  <button
                    type="button"
                    onClick={() => k(e)}
                    className="w-full px-4 py-3 hover:bg-gray-100 cursor-pointer flex items-center justify-between border-b text-left"
                    key={e.client_id}
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {e.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {"ID: "}
                        {e.client_code || e.client_id}
                      </p>
                    </div>
                    <span className="text-xs text-gray-400">
                      {e.mobile || e.phone || "-"}
                    </span>
                  </button>
                ))}
              </div>
            )}
            {c && 0 === m.length && !p && (
              <div className="absolute z-20 mt-1 w-full bg-white border border-gray-300 p-3 text-sm text-gray-400">
                {"No clients found"}
              </div>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
          <div className="bg-white border border-gray-300 p-4">
            <p className="text-xs text-gray-500 uppercase">{"Due / Overdue"}</p>
            <h3 className="text-xl font-semibold text-gray-900 mt-1">
              {g.total_dues_today}
            </h3>
          </div>
          <div className="bg-white border border-gray-300 p-4">
            <p className="text-xs text-gray-500 uppercase">{"Paid So Far"}</p>
            <h3 className="text-xl font-semibold text-green-600 mt-1">
              {g.total_paid}
            </h3>
          </div>
          <div className="bg-white border border-gray-300 p-4">
            <p className="text-xs text-gray-500 uppercase">{"Unpaid Due"}</p>
            <h3 className="text-xl font-semibold text-red-600 mt-1">
              {g.total_unpaid}
            </h3>
          </div>
        </div>
        {!p && (
          <div className="space-y-2">
            <div className="flex flex-wrap justify-end gap-2">
              {f && (
                <div className="px-3 py-2 text-sm border border-gray-300 bg-white text-gray-700">
                  {f}
                </div>
              )}
              <button
                type="button"
                onClick={C}
                disabled={b || 0 === w.length}
                className="ik-btn-full-mobile px-4 py-2 bg-black text-white text-sm font-medium hover:bg-gray-900 disabled:opacity-50 rounded"
              >
                {b ? "Sending..." : "Send Due Reminders"}
              </button>
            </div>
            <DataTable
              title="Due Payments List"
              columns={j}
              data={w}
              onRowClick={(t) =>
                e.push("/admin/due_payment/dues?client_id=".concat(t.client_id))
              }
            />
          </div>
        )}
        {p && (
          <div className="flex items-center justify-center py-10">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
              <p className="text-sm font-medium text-slate-600">
                {"Loading data..."}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
export default DuePayments;
