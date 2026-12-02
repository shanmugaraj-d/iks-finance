"use client";

import { useState } from "react";
import { useEffect } from "react";
import { useMemo } from "react";
import { default as WorkspaceHeader } from "../../components/WorkspaceHeader";
import { ResponsiveContainer } from "recharts";
import { BarChart } from "recharts";
import { XAxis } from "recharts";
import { YAxis } from "recharts";
import { Tooltip } from "recharts";
import { Bar } from "recharts";
import { Cell } from "recharts";
import { useDateRange } from "../../components/DateRangeContext";
import { apiGet } from "../../components/api";
import { useRouter } from "next/navigation";
import { createLucideIcon } from "lucide-react";
import { Wallet } from "lucide-react";
import { Landmark } from "lucide-react";
function ComponentR(e) {
  let { date: t, transactions: a, router: s } = e;
  return (
    console.log("Transactions", a),
    (
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 h-80 flex flex-col">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-semibold">{"Today’s Transactions"}</h3>
          <span className="text-xs text-gray-500">{t}</span>
        </div>
        {a && a.length ? (
          <ul className="divide-y divide-gray-200 overflow-y-auto pr-1 h-[240px] text-sm">
            {a.map((e, t) => (
              <li
                onClick={() =>
                  s.push(
                    "/admin/due_payment/dues?client_id=".concat(e.client_id),
                  )
                }
                className="py-2 flex justify-between items-start cursor-pointer hover:bg-gray-50"
                key={e.id || t}
              >
                <div className="flex flex-col">
                  <span className="font-medium text-gray-800">
                    {e.client_name || "Unknown"}
                  </span>
                  <span className="text-gray-500 text-xs">
                    {e.event_type || e.time}
                    {"-"}
                    {e.category}
                  </span>
                </div>
                <div className="text-right">
                  <span
                    className={"font-semibold block ".concat(
                      "invest" === e.type
                        ? "text-green-600"
                        : "withdraw" === e.type
                          ? "text-red-600"
                          : "",
                    )}
                  >
                    {"₹"}
                    {e.amount}
                  </span>
                  <span className="text-gray-500 text-xs block">{e.type}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex items-center justify-center h-[240px] text-gray-400 text-sm">
            {"No transactions for today."}
          </div>
        )}
      </div>
    )
  );
}
let h = (e) =>
    e >= 1e7
      ? "₹".concat((e / 1e7).toFixed(1), "Cr")
      : e >= 1e5
        ? "₹".concat((e / 1e5).toFixed(1), "L")
        : e >= 1e3
          ? "₹".concat((e / 1e3).toFixed(1), "K")
          : "₹".concat(e),
  ComponentY = (e) => {
    let { active: t, payload: a, label: s } = e;
    return t && (null == a ? void 0 : a.length) ? (
      <div
        style={{
          background: "#1f2937",
          color: "#f9fafb",
          padding: "8px 12px",
          borderRadius: 8,
          fontSize: 13,
          lineHeight: 1.6,
        }}
      >
        <div
          style={{
            color: "#9ca3af",
            marginBottom: 2,
          }}
        >
          {s}
        </div>
        <div
          style={{
            fontWeight: 600,
          }}
        >
          {"₹"}
          {a[0].value.toLocaleString("en-IN")}
        </div>
      </div>
    ) : null;
  };
function ComponentG(e) {
  let { opening: t, closing: a } = e,
    s = a - t,
    l = s >= 0;
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 16,
        padding: "20px 20px 12px",
        height: 320,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 16,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "#9ca3af",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: 4,
            }}
          >
            {"Balance Summary"}
          </div>
          <div
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: "#111827",
            }}
          >
            {"Opening vs Closing"}
          </div>
        </div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            padding: "4px 10px",
            borderRadius: 20,
            background: l ? "#ecfdf5" : "#fff1f2",
            color: l ? "#059669" : "#e11d48",
          }}
        >
          {l ? "▲" : "▼"} {h(Math.abs(s))}
        </div>
      </div>
      <div
        style={{
          flex: 1,
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={[
              {
                label: "Opening",
                value: t,
              },
              {
                label: "Closing",
                value: a,
              },
            ]}
            barCategoryGap="45%"
            margin={{
              top: 4,
              right: 4,
              left: 0,
              bottom: 0,
            }}
          >
            <XAxis
              dataKey="label"
              axisLine={!1}
              tickLine={!1}
              tick={{
                fontSize: 12,
                fill: "#6b7280",
                fontWeight: 500,
              }}
            />
            <YAxis
              tickFormatter={h}
              axisLine={!1}
              tickLine={!1}
              tick={{
                fontSize: 11,
                fill: "#d1d5db",
              }}
              width={65}
              tickCount={5}
            />
            <Tooltip
              content={<ComponentY />}
              cursor={{
                fill: "#f9fafb",
              }}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={240}>
              <Cell fill="#818cf8" />
              <Cell fill={l ? "#34d399" : "#fb7185"} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div
        className="ik-balance-legend"
        style={{
          display: "flex",
          gap: 20,
          paddingTop: 10,
          borderTop: "1px solid #f3f4f6",
          marginTop: 4,
        }}
      >
        {[
          {
            label: "Opening",
            value: t,
            color: "#818cf8",
          },
          {
            label: "Closing",
            value: a,
            color: l ? "#34d399" : "#fb7185",
          },
        ].map((e) => {
          let { label: t, value: a, color: s } = e;
          return (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
              key={t}
            >
              <span
                style={{
                  width: 18,
                  height: 8,
                  borderRadius: 2,
                  background: s,
                  display: "inline-block",
                }}
              />
              <span
                style={{
                  fontSize: 12,
                  color: "#9ca3af",
                }}
              >
                {t}
                {":"}{" "}
                <span
                  style={{
                    color: "#374151",
                    fontWeight: 600,
                  }}
                >
                  {"₹"}
                  {a}
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
var ComponentB = (e) => {
  let { title: t, data: a = [], columns: s = [], router: l } = e;
  return (
    <div className="bg-white rounded-md shadow-md border border-gray-300 overflow-hidden h-full flex flex-col">
      {t && (
        <div className="px-5 py-3 border-b border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <h2 className="text-sm font-semibold text-blue-1000">{t}</h2>
        </div>
      )}
      <div className="flex-1 overflow-x-auto overflow-y-auto min-h-0 scrollbar-thin-custom">
        <table className="min-w-full text-sm text-left text-gray-700">
          <thead className="sticky top-0 z-10 bg-blue-100 text-xs uppercase text-blue-1000 shadow-sm">
            <tr>
              {s.map((e, t) => (
                <th
                  className="px-5 py-3 font-semibold tracking-wide whitespace-nowrap"
                  key={t}
                >
                  {e.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-blue-50">
            {a.length > 0 ? (
              a.map((e, t) => (
                <tr
                  onClick={() =>
                    l.push(
                      "/admin/due_payment/dues?client_id=".concat(e.client_id),
                    )
                  }
                  className={"cursor-pointer ".concat(
                    t % 2 == 0 ? "bg-white" : "bg-blue-50/30",
                    " hover:bg-blue-50 transition duration-150 ease-in-out",
                  )}
                  key={t}
                >
                  {s.map((t, a) => {
                    var s, l;
                    return (
                      <td className="px-5 py-3" key={a}>
                        <div
                          className={"".concat(
                            t.width || "max-w-[180px]",
                            " truncate whitespace-nowrap",
                          )}
                          title={
                            null !== (s = e[t.key]) && void 0 !== s ? s : "-"
                          }
                        >
                          {null !== (l = e[t.key]) && void 0 !== l ? l : "-"}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={s.length}
                  className="text-center py-8 text-gray-400"
                >
                  {"No data found"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

let ComponentW = createLucideIcon("users", [
    [
      "path",
      {
        d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
        key: "1yyitq",
      },
    ],
    [
      "path",
      {
        d: "M16 3.128a4 4 0 0 1 0 7.744",
        key: "16gr8j",
      },
    ],
    [
      "path",
      {
        d: "M22 21v-2a4 4 0 0 0-3-3.87",
        key: "kshegd",
      },
    ],
    [
      "circle",
      {
        cx: "9",
        cy: "7",
        r: "4",
        key: "nufk8",
      },
    ],
  ]),
  N = createLucideIcon("hand-coins", [
    [
      "path",
      {
        d: "M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17",
        key: "geh8rc",
      },
    ],
    [
      "path",
      {
        d: "m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9",
        key: "1fto5m",
      },
    ],
    [
      "path",
      {
        d: "m2 16 6 6",
        key: "1pfhp9",
      },
    ],
    [
      "circle",
      {
        cx: "16",
        cy: "9",
        r: "2.9",
        key: "1n0dlu",
      },
    ],
    [
      "circle",
      {
        cx: "6",
        cy: "5",
        r: "3",
        key: "151irh",
      },
    ],
  ]),
  Component_ = createLucideIcon("indian-rupee", [
    [
      "path",
      {
        d: "M6 3h12",
        key: "ggurg9",
      },
    ],
    [
      "path",
      {
        d: "M6 8h12",
        key: "6g4wlu",
      },
    ],
    [
      "path",
      {
        d: "m6 13 8.5 8",
        key: "u1kupk",
      },
    ],
    [
      "path",
      {
        d: "M6 13h3",
        key: "wdp6ag",
      },
    ],
    [
      "path",
      {
        d: "M9 13c6.667 0 6.667-10 0-10",
        key: "1nkvk2",
      },
    ],
  ]);
function M(e) {
  return Number(e || 0).toLocaleString("en-IN");
}
let C = (e) =>
  e
    ? new Date(e).toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";
function Dashboard() {
  let e = useRouter(),
    [t, a] = useState(null),
    [o, i] = useState(null),
    [d, c] = useState(!0),
    [u, m] = useState(""),
    { dateRange: x, setDateRange: h } = useDateRange(),
    [y, j] = useState({
      opening_balance: 0,
      closing_balance: 0,
    }),
    [D, L] = useState({
      dues_collected_amount_today: 0,
      dues_collected_count_today: 0,
      loan_given_today: 0,
      borrowed_amount_today: 0,
      new_clients_today: 0,
    }),
    [R, W] = useState([]),
    [E, I] = useState([]),
    [U, z] = useState([]),
    [T, B] = useState([]),
    [Z, O] = useState([]),
    [P, A] = useState(""),
    Y = (e) => {
      let { title: t, value: a, change: s, changeType: l, icon: r } = e;
      return (
        <div className="portfolio-metric bg-white border border-gray-200 rounded-sm px-4 py-3 shadow-sm w-full">
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-gray-500 font-medium">{t}</p>
            <div className="p-2 rounded-full bg-gray-100">{r}</div>
          </div>
          <h2 className="text-lg font-semibold text-gray-800 mt-3">{a}</h2>
          {s && (
            <p
              className={"text-[10px] mt-1 font-medium ".concat(
                "up" === l ? "text-green-500" : "text-red-500",
              )}
            >
              {"up" === l ? "↑" : "↓"} {s}
            </p>
          )}
        </div>
      );
    };
  (useEffect(() => {
    let e = !0;
    return (
      (async function () {
        (c(!0), m(""));
        try {
          var n, s, l, r, o, i, d;
          let c = await apiGet("/dashboard", {
            start_date: x.start,
            end_date: x.end,
          });
          if (!e) return;
          (a(c),
            B(c.newClients),
            O(c.recent_borrows),
            z(c.paid_dues),
            L({
              dues_collected_amount_today: Number(
                (null === (n = c.summary) || void 0 === n
                  ? void 0
                  : n.dues_collected_amount_today) || 0,
              ),
              dues_collected_count_today: Number(
                (null === (s = c.summary) || void 0 === s
                  ? void 0
                  : s.dues_collected_count_today) || 0,
              ),
              loan_given_today: Number(
                (null === (l = c.summary) || void 0 === l
                  ? void 0
                  : l.loan_given_today) || 0,
              ),
              borrowed_amount_today: Number(
                (null === (r = c.summary) || void 0 === r
                  ? void 0
                  : r.borrowed_amount_today) || 0,
              ),
              new_clients_today: Number(
                (null === (o = c.summary) || void 0 === o
                  ? void 0
                  : o.new_clients_today) || 0,
              ),
            }),
            I(c.summary.today_trx),
            j({
              opening_balance: Number(
                (null === (i = c.balance) || void 0 === i
                  ? void 0
                  : i.opening_balance) || 0,
              ),
              closing_balance: Number(
                (null === (d = c.balance) || void 0 === d
                  ? void 0
                  : d.closing_balance) || 0,
              ),
            }),
            console.log("Response"),
            console.log(c),
            console.log(t),
            console.log(y));
        } catch (t) {
          if (!e) return;
          m(t.message || "Failed to load dashboard");
        } finally {
          e && c(!1);
        }
      })(),
      () => {
        e = !1;
      }
    );
  }, [x.end, x.start]),
    useMemo(
      () =>
        ((null == t ? void 0 : t.today_transactions) || []).map((e) => ({
          client: e.client_name,
          client_id: e.client_id,
          amount: M(e.amount),
          type: e.event_type,
          time: e.created_at,
        })),
      [null == t ? void 0 : t.today_transactions],
    ),
    useMemo(
      () =>
        ((null == t ? void 0 : t.unpaid_dues) || [])
          .slice(0, 10)
          .map((e, t) => ({
            id: t + 1,
            client: e.client_name,
            account: e.account_code,
            client_id: e.client_id,
            category: e.category,
            due: M(e.due_amount),
            due_date: e.due_date,
            status: e.status,
          })),
      [null == t ? void 0 : t.unpaid_dues],
    ));
  let q = useMemo(
      () =>
        ((null == t ? void 0 : t.defaulters) || []).map((e, t) => ({
          id: t + 1,
          client: e.client_name,
          client_id: e.client_id,
          account: e.account_code,
          category: e.category,
          count: e.unpaid_due_count,
        })),
      [null == t ? void 0 : t.defaulters],
    ),
    F = [
      {
        key: "name",
        label: "Name",
      },
      {
        key: "date",
        label: "Date",
      },
      {
        key: "total_borrowable",
        label: "Borrowable Amount",
      },
      {
        key: "borrowed_amount",
        label: "Borrowed Amount",
      },
    ],
    [H, J] = useState("");
  useEffect(() => {
    J(
      new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    );
  }, []);
  let $ = R.map((e) => ({
    ...e,
    amount: M(e.amount),
  }));
  return (
    <div className="bg-gradient-to-br from-blue-100 to-white min-h-screen text-gray-800">
      <WorkspaceHeader title="Dashboard" />
      <div className="dashboard-body p-3">
        <div className="portfolio-overview p-6 mb-4">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-semibold text-blue-1000">
                {"Today's Summary"}
              </h2>
              <p className="text-xs text-gray-500 mt-1">{H}</p>
            </div>
          </div>
          <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-5">
            <Y
              title="New Clients"
              value={D.new_clients_today}
              className="bg-blue-50 border-blue-200"
              icon={<ComponentW size={18} className="text-blue-600" />}
            />
            <Y
              title="Dues Collected"
              value={D.dues_collected_count_today}
              className="bg-green-50 border-green-200"
              icon={<N size={18} className="text-green-600" />}
            />
            <Y
              title="Collected Amount"
              value={D.dues_collected_amount_today}
              className="bg-emerald-50 border-emerald-200"
              icon={<Component_ size={18} className="text-emerald-600" />}
            />
            <Y
              title="Loan Amount"
              value={D.loan_given_today}
              className="bg-orange-50 border-orange-200"
              icon={<Wallet size={18} className="text-orange-600" />}
            />
            <div className="ik-metric-span-mobile">
              <Y
                title="Borrowed Amount"
                value={D.borrowed_amount_today}
                className="bg-red-50 border-red-200"
                icon={<Landmark size={18} className="text-red-600" />}
              />
            </div>
          </section>
          {u && <p className="mb-3 text-sm text-red-600">{u}</p>}
          {d ? (
            <p className="text-sm text-gray-500">{"Loading dashboard..."}</p>
          ) : (
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-blue-100 rounded-xl p-4 shadow-sm">
                <ComponentG
                  opening={Number(y.opening_balance || 0)}
                  closing={Number(y.closing_balance || 0)}
                />
              </div>
              <div className="bg-white border border-blue-100 rounded-xl p-4 shadow-sm">
                <ComponentR
                  date={new Date().toISOString().slice(0, 10)}
                  transactions={E}
                  router={e}
                />
              </div>
            </section>
          )}
        </div>
        {$.length > 0 && (
          <div className="bg-white border border-blue-100 rounded-xl p-4 shadow-sm mb-4">
            <ComponentB title={P} data={Z} columns={F} />
          </div>
        )}
        <div className="report-section border rounded-md p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-lg font-semibold text-blue-1000">
                {"Report Summary"}
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {x.start && x.end
                  ? x.start === x.end
                    ? C(x.start)
                    : "".concat(C(x.start), " → ").concat(C(x.end))
                  : "Select Date"}
              </p>
            </div>
          </div>
          <div className="border-t border-blue-100 my-3" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex-1 h-[300px] overflow-y-auto">
              <ComponentB
                data={q}
                columns={[
                  {
                    key: "client",
                    label: "Client",
                  },
                  {
                    key: "Phone No",
                    label: "mobile",
                  },
                  {
                    key: "category",
                    label: "Category",
                  },
                  {
                    key: "count",
                    label: "Unpaid Count",
                  },
                ]}
                router={e}
                title="Most Unpaid Dues"
              />
            </div>
            <div className="flex-1 h-[300px] overflow-y-auto">
              <ComponentB
                data={T}
                columns={[
                  {
                    key: "name",
                    label: "Name",
                  },
                  {
                    key: "date",
                    label: "Date",
                  },
                  {
                    key: "category",
                    label: "Category",
                  },
                  {
                    key: "amount",
                    label: "Amount",
                  },
                ]}
                router={e}
                title="New Clients Created"
              />
            </div>
            <div className="flex-1 h-[300px] overflow-y-auto">
              <ComponentB
                data={Z}
                columns={F}
                router={e}
                title="Recent Borrows"
              />
            </div>
            <div className="flex-1 h-[300px] overflow-y-auto">
              <ComponentB
                data={U}
                columns={[
                  {
                    key: "name",
                    label: "Name",
                  },
                  {
                    key: "category",
                    label: "Type",
                  },
                  {
                    key: "due_amount",
                    label: "DueAmount",
                  },
                  {
                    key: "date",
                    label: "Date",
                  },
                ]}
                title="Paid Dues"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default Dashboard;
