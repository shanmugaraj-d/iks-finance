"use client";

import { Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useEffect } from "react";
import { useMemo } from "react";
import { Suspense } from "react";
import { default as WorkspaceHeader } from "../../../components/WorkspaceHeader";
import { useDateRange } from "../../../components/DateRangeContext";
import { DateRangeProvider } from "../../../components/DateRangeContext";
import { useSearchParams } from "next/navigation";
import { default as DataTable } from "../../../components/DataTable";
import { apiGet } from "../../../components/api";
import { default as DateRangePicker } from "../../../components/DateRangePicker";
function o(e) {
  return Number(e || 0).toLocaleString("en-IN");
}
let m = {
  recent: [
    {
      key: "name",
      label: "Name",
      filter: "text",
    },
    {
      key: "type",
      label: "Type",
      filter: "text",
    },
    {
      key: "event_type",
      label: "Event Type",
      filter: "text",
    },
    {
      key: "amount",
      label: "Amount",
      filter: "text",
    },
    {
      key: "interest",
      label: "Interest",
      filter: "text",
    },
    {
      key: "totalAmount",
      label: "Total Amount",
      filter: "text",
    },
    {
      key: "date",
      label: "Date",
      filter: "text",
    },
  ],
  newClients: [
    {
      key: "name",
      label: "Name",
      filter: "text",
    },
    {
      key: "clientId",
      label: "Client ID",
      filter: "text",
    },
    {
      key: "phone",
      label: "Phone",
      filter: "text",
    },
    {
      key: "principal",
      label: "Principal",
      filter: "text",
    },
    {
      key: "roi",
      label: "ROI (%)",
      filter: "text",
    },
    {
      key: "createdAt",
      label: "Created At",
      filter: "text",
    },
  ],
  unpaid: [
    {
      key: "name",
      label: "Name",
      filter: "text",
    },
    {
      key: "clientId",
      label: "Client ID",
      filter: "text",
    },
    {
      key: "dueAmount",
      label: "Due Amount",
      filter: "text",
    },
    {
      key: "interest",
      label: "Interest",
      filter: "text",
    },
    {
      key: "totalAmount",
      label: "Total Amount",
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
  invoice: [
    {
      key: "name",
      label: "Name",
      filter: "text",
    },
    {
      key: "clientId",
      label: "Client ID",
      filter: "text",
    },
    {
      key: "accId",
      label: "Acc ID",
      filter: "text",
    },
    {
      key: "totalAmount",
      label: "Total Amount",
      filter: "text",
    },
    {
      key: "dueDate",
      label: "Due Date",
      filter: "text",
    },
    {
      key: "paymentDate",
      label: "Payment Date",
      filter: "text",
    },
    {
      key: "status",
      label: "Status",
      type: "status",
      filter: "select",
      options: ["paid", "pending", "overdue"],
    },
  ],
};
function ComponentU(e) {
  let { selectedReportType: t, category: a } = e,
    [l, r] = useState(null),
    [u, x] = useState(!0),
    [h, f] = useState(""),
    { dateRange: p } = useDateRange();
  useEffect(() => {
    let e = !0;
    return (
      (async function () {
        if (p.start && p.end) {
          (x(!0), f(""));
          try {
            let s = await apiGet("/reports/general", {
              start_date: p.start,
              end_date: p.end,
              report_type: a || "general",
              section: t,
            });
            if (!e) return;
            r(s);
          } catch (t) {
            if (!e) return;
            f(t.message || "Failed to load report");
          } finally {
            e && x(!1);
          }
        }
      })(),
      () => {
        e = !1;
      }
    );
  }, [a, p.start, p.end, t]);
  let b = useMemo(
    () =>
      l
        ? "recent" === t
          ? (l.recent_transactions || []).map((e, t) => ({
              id: "".concat(e.account_id, "-").concat(t),
              name: e.client_name,
              clientId: e.client_code,
              accId: e.account_code,
              amount: o(e.amount),
              interest: o(e.interest_amount),
              totalAmount: o(e.total_amount),
              date: e.created_at,
              type: e.type,
              event_type: e.event_type,
            }))
          : "newClients" === t
            ? (l.new_clients || []).map((e) => ({
                id: e.client_id,
                name: e.client_name,
                clientId: e.client_code,
                phone: e.phone || "-",
                principal: o(e.principal_amount),
                roi: e.roi,
                createdAt: e.created_at,
              }))
            : "unpaid" === t
              ? (l.unpaid_dues || []).map((e, t) => ({
                  id: "".concat(e.client_id, "-").concat(t),
                  name: e.client_name,
                  clientId: e.client_code,
                  dueAmount: o(e.due_amount),
                  interest: o(e.interest_amount),
                  totalAmount: o(e.total_due),
                  status: e.status,
                }))
              : (l.balance_sheet || []).map((e, t) => ({
                  id: "".concat(e.client_id, "-").concat(t),
                  name: e.client_name,
                  clientId: e.client_code,
                  accId: e.account_code,
                  totalAmount: o(e.total_amount),
                  dueDate: e.due_date,
                  paymentDate: e.payment_date || "-",
                  status: e.status,
                }))
        : [],
    [l, t],
  );
  return (
    <div className="w-full bg-gray-100 p-4 shadow-sm rounded-lg flex flex-col gap-4 border border-gray-200">
      {h && <p className="text-sm text-red-600">{h}</p>}
      {u ? (
        <p className="text-sm text-gray-600">{"Loading report data..."}</p>
      ) : (
        <DataTable title={t} columns={m[t] || []} data={b} />
      )}
    </div>
  );
}
function ComponentH(e) {
  let { summary: t, category: a = "general" } = e;
  if (!t) return null;
  let n = t.due_stats || {},
    l = Number(t.finance_loan_amount) || 0,
    i = Number(t.borrowed_amount) || 0,
    r = Number(t.manual_withdraw) || 0,
    c = Number(t.dues_paid) || 0,
    d = Number(t.manual_invest) || 0,
    o = Number(t.withdraw) || 0,
    m = Number(t.invest) || 0,
    u = m - o,
    h = l > 0 ? ((c / l) * 100).toFixed(2) : 0;
  return (
    <div className="space-y-6">
      <div className="ik-card-pad bg-white shadow rounded-lg p-6">
        <div className="ik-stack-mobile flex justify-between items-start gap-3 mb-4">
          <h2 className="text-lg font-semibold text-blue-600">
            {"Due Statistics"}
          </h2>
          <DateRangePicker />
        </div>
        <div className="space-y-4 text-sm">
          <div>
            <p className="font-semibold text-gray-700 mb-1">
              {"Dues Generated (This Period)"}
            </p>
            <div className="flex justify-between">
              <span>{"Total Generated"}</span>
              <span className="font-semibold">
                {n.generated_count || 0}
                {" dues | ₹"}
                {Number(n.generated_amount || 0).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span>{"Paid"}</span>
              <span className="font-semibold text-green-600">
                {n.generated_paid_count || 0}
                {" dues | ₹"}
                {Number(n.generated_paid_amount || 0).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span>{"Unpaid"}</span>
              <span className="font-semibold text-red-600">
                {n.generated_unpaid_count || 0}
                {" dues | ₹"}
                {Number(n.generated_unpaid_amount || 0).toLocaleString()}
              </span>
            </div>
          </div>
          <hr />
          <div>
            <p className="font-semibold text-gray-700 mb-1">
              {"Payments Received"}
            </p>
            <div className="flex justify-between">
              <span>{"Current Dues"}</span>
              <span className="text-green-600 font-semibold">
                {n.generated_paid_count || 0}
                {" dues | ₹"}
                {Number(n.generated_paid_amount || 0).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span>{"Old Dues"}</span>
              <span className="text-green-600 font-semibold">
                {n.other_paid_count || 0}
                {" dues | ₹"}
                {Number(n.other_paid_amount || 0).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold text-red-600 mb-4">
          {"Withdraw Details"}
        </h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span>
              {"finance" === a
                ? "Finance Amount"
                : "loan" === a
                  ? "Loan Amount"
                  : "chitfund" === a
                    ? "Chitfund Amount"
                    : "Finance Loan"}
            </span>
            <span className="font-semibold">
              {"₹"}
              {l.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span>{"Borrowed"}</span>
            <span className="font-semibold">
              {"₹"}
              {i.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span>{"Manual Withdraw"}</span>
            <span className="font-semibold">
              {"₹"}
              {r.toLocaleString()}
            </span>
          </div>
          <hr />
          <div className="flex justify-between font-semibold text-red-600">
            <span>{"Total Withdraw"}</span>
            <span>
              {"₹"}
              {o.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold text-green-600 mb-4">
          {"Invest Details"}
        </h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span>{"Dues Collected"}</span>
            <span className="font-semibold">
              {"₹"}
              {c.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span>{"Manual Invest"}</span>
            <span className="font-semibold">
              {"₹"}
              {d.toLocaleString()}
            </span>
          </div>
          <hr />
          <div className="flex justify-between font-semibold text-green-600">
            <span>{"Total Invest"}</span>
            <span>
              {"₹"}
              {m.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">{"Financial Summary"}</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span>{"Net Cash Flow"}</span>
            <span
              className={"font-semibold ".concat(
                u >= 0 ? "text-green-600" : "text-red-600",
              )}
            >
              {"₹"}
              {u.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span>{"ROI Efficiency"}</span>
            <span className="font-semibold">
              {h}
              {" %"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
let f = [
  {
    key: "recent",
    label: "Recent Transactions",
  },
  {
    key: "newClients",
    label: "New Clients",
  },
  {
    key: "unpaid",
    label: "Clients With Unpaid Dues",
  },
  {
    key: "invoice",
    label: "Balance Sheet",
  },
  {
    key: "summary",
    label: "Report Summary",
  },
];
function ComponentP() {
  let [e, t] = useState("recent"),
    a = useSearchParams().get("category"),
    c = "summary" === a || "summary" === e,
    o = ["finance", "loan", "chitfund"].includes(a) ? a : "general",
    { dateRange: m } = useDateRange(),
    [x, p] = useState(null),
    [b, j] = useState(!1),
    [y, N] = useState("");
  return (
    useEffect(() => {
      let e = !0;
      return (
        (async function () {
          if (c && m.start && m.end) {
            (j(!0), N(""));
            try {
              let t = await apiGet("/reports/general-report-summary", {
                start_date: m.start,
                end_date: m.end,
                report_type: o,
              });
              if (!e) return;
              p(t);
            } catch (t) {
              if (!e) return;
              N(t.message || "Failed to load summary");
            } finally {
              e && j(!1);
            }
          }
        })(),
        () => {
          e = !1;
        }
      );
    }, [m.start, m.end, c, o]),
    (
      <div className="min-h-screen bg-gray-100">
        <WorkspaceHeader title={"Reports".concat(a ? "/" + a : "")} />
        {"summary" === a ? (
          <div className="p-4">
            {b ? (
              <div>{"Loading summary..."}</div>
            ) : y ? (
              <div className="text-red-500">{y}</div>
            ) : (
              <ComponentH summary={x} category={o} />
            )}
          </div>
        ) : (
          <Fragment>
            <div className="px-2 pt-2">
              <div className="border-b border-gray-200">
                <div className="ik-tabs-scroll flex gap-2">
                  {f.map((a) => (
                    <button
                      type="button"
                      onClick={() => t(a.key)}
                      className={"ik-touch-btn px-3 py-2 text-sm font-medium transition border-b-2 shrink-0 ".concat(
                        e === a.key
                          ? "border-slate-700 text-slate-800"
                          : "border-transparent text-slate-500 hover:text-slate-700",
                      )}
                      key={a.key}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-2">
              {"summary" === e ? (
                <div className="p-2">
                  {b ? (
                    <div>{"Loading summary..."}</div>
                  ) : y ? (
                    <div className="text-red-500">{y}</div>
                  ) : (
                    <ComponentH summary={x} category={o} />
                  )}
                </div>
              ) : (
                <ComponentU selectedReportType={e} category={a} />
              )}
            </div>
          </Fragment>
        )}
      </div>
    )
  );
}
function ComponentB() {
  return (
    <DateRangeProvider>
      <ComponentP />
    </DateRangeProvider>
  );
}
function Reports() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-100" />}>
      <ComponentB />
    </Suspense>
  );
}
export default Reports;
