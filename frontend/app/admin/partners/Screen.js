"use client";

import { Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useMemo } from "react";
import { useRef } from "react";
import { useEffect } from "react";
import { ResponsiveContainer } from "recharts";
import { BarChart } from "recharts";
import { CartesianGrid } from "recharts";
import { XAxis } from "recharts";
import { YAxis } from "recharts";
import { Tooltip } from "recharts";
import { Bar } from "recharts";
import { Cell } from "recharts";
import { LabelList } from "recharts";
import { default as Image } from "next/image";
import { useRouter } from "next/navigation";
import { useDateRange } from "../../../components/DateRangeContext";
import { default as DateRangePicker } from "../../../components/DateRangePicker";
import { apiPost } from "../../../components/api";
import { apiGet } from "../../../components/api";
function ComponentH(e) {
  let { chart: t } = e;
  if (!t) return null;
  let n = [
      {
        name: "Invested",
        value: (null == t ? void 0 : t.invested_amount) || 0,
      },
      {
        name: "Revenue",
        value: (null == t ? void 0 : t.total_revenue) || 0,
      },
      {
        name: "Collected",
        value: (null == t ? void 0 : t.amount_collected) || 0,
      },
      {
        name: "Outstanding",
        value: (null == t ? void 0 : t.outstanding_balance) || 0,
      },
      {
        name: "Reduction",
        value: (null == t ? void 0 : t.loss) || 0,
      },
    ],
    a = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];
  return (
    <div className="bg-white p-4 rounded-2xl shadow-md border w-full">
      <ResponsiveContainer width="100%" height={260}>
        <BarChart
          data={n}
          margin={{
            top: 30,
            right: 20,
            left: 10,
            bottom: 20,
          }}
          barCategoryGap="30%"
        >
          <CartesianGrid strokeDasharray="3 3" vertical={!1} stroke="#E5E7EB" />
          <XAxis
            dataKey="name"
            axisLine={!1}
            tickLine={!1}
            tick={{
              fontSize: 12,
              fontWeight: 600,
            }}
          />
          <YAxis
            domain={["auto", "auto"]}
            tickFormatter={(e) => "₹".concat((e / 1e3).toFixed(0), "k")}
            axisLine={!1}
            tickLine={!1}
          />
          <Tooltip formatter={(e) => "₹".concat(e.toLocaleString())} />
          <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40}>
            {n.map((e, t) => (
              <Cell fill={a[t]} key={t} />
            ))}
            <LabelList
              dataKey="value"
              position="top"
              offset={10}
              formatter={(e) => "₹".concat(e.toLocaleString())}
              style={{
                fontSize: 11,
                fontWeight: 600,
              }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
function ComponentP(e) {
  let { funders: t } = e;
  if (!(null == t ? void 0 : t.length)) return null;
  let n = t.reduce(
    (e, t) => (
      (e.invested_amount += Number(t.invested_amount) || 0),
      (e.amount_collected += Number(t.amount_collected) || 0),
      (e.total_revenue += Number(t.total_revenue) || 0),
      (e.outstanding_balance += Number(t.outstanding_balance) || 0),
      (e.loss += Number(t.loss) || 0),
      e
    ),
    {
      invested_amount: 0,
      amount_collected: 0,
      total_revenue: 0,
      outstanding_balance: 0,
      loss: 0,
    },
  );
  return (
    console.log("FIXED TOTAL:", n),
    (
      <div>
        <h2 className="text-2xl font-bold mb-4 text-slate-800">
          {"Company Total Funds"}
        </h2>
        <ComponentH chart={n} />
      </div>
    )
  );
}
var g = {
  src: "/profile.jpg",
  height: 980,
  width: 980,
  blurDataURL:
    "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAoKCgoKCgsMDAsPEA4QDxYUExMUFiIYGhgaGCIzICUgICUgMy03LCksNy1RQDg4QFFeT0pPXnFlZXGPiI+7u/sBCgoKCgoKCwwMCw8QDhAPFhQTExQWIhgaGBoYIjMgJSAgJSAzLTcsKSw3LVFAODhAUV5PSk9ecWVlcY+Ij7u7+//CABEIAAgACAMBIgACEQEDEQH/xAAoAAEBAAAAAAAAAAAAAAAAAAAABQEBAQAAAAAAAAAAAAAAAAAAAwT/2gAMAwEAAhADEAAAALoaf//EABwQAAICAgMAAAAAAAAAAAAAABESAhMAFAMVUv/aAAgBAQABPwCnnY7Mu92rAkmUis+M/8QAGBEAAwEBAAAAAAAAAAAAAAAAAQIRIQD/2gAIAQIBAT8AZpMBou9//8QAGREAAgMBAAAAAAAAAAAAAAAAAREAAiES/9oACAEDAQE/AKVfWkIrJ//Z",
  blurWidth: 8,
  blurHeight: 8,
};
function ComponentY(e) {
  let { partner: t = {}, chart: n } = e;
  return (
    <div className="bg-gray-50">
      <div className="ik-card-pad bg-white shadow border rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-5 border-b pb-5 mb-6">
          <Image
            src={g}
            width={80}
            height={80}
            className="rounded-full object-cover border shrink-0"
            alt="Profile"
          />
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-gray-800 break-words">
              {(null == t ? void 0 : t.name) || "N/A"}
            </h2>
            <p className="text-sm text-gray-500">
              {"Funder ID: "}
              {(null == t ? void 0 : t.partner_id) || "-"}
            </p>
            <p className="text-sm text-gray-500">
              {"Phone: "}
              {(null == t ? void 0 : t.phone) || "-"}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          <div className="bg-white border rounded-lg shadow-sm p-5 h-full">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">
              {"Funder Overview"}
            </h3>
            <div className="space-y-2 text-sm">
              {[
                ["ID", null == t ? void 0 : t.id],
                ["Name", null == t ? void 0 : t.name],
                ["Phone", null == t ? void 0 : t.phone],
                [
                  "Invested",
                  "₹".concat((null == t ? void 0 : t.invested_amount) || 0),
                  "text-blue-700",
                ],
                [
                  "Collected",
                  "₹".concat((null == t ? void 0 : t.amount_collected) || 0),
                  "text-yellow-600",
                ],
                [
                  "Revenue",
                  "₹".concat((null == t ? void 0 : t.total_revenue) || 0),
                  "text-green-700",
                ],
                [
                  "Outstanding",
                  "₹".concat((null == t ? void 0 : t.outstanding_balance) || 0),
                  "text-red-600",
                ],
                [
                  "Reduction",
                  "₹".concat((null == t ? void 0 : t.loss) || 0),
                  "text-orange-600",
                ],
              ].map((e) => {
                let [t, n, a] = e;
                return (
                  <div className="flex justify-between" key={t}>
                    <span className="text-gray-500">{t}</span>
                    <span className={"font-semibold ".concat(a || "")}>
                      {null != n ? n : "-"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="lg:col-span-2 bg-white border rounded-lg shadow-sm p-5">
            <ComponentH chart={n} />
          </div>
        </div>
      </div>
    </div>
  );
}
function ComponentB(e) {
  let { targetRef: t, label: n = "Print" } = e;
  return (
    <button
      onClick={() => {
        if (!(null == t ? void 0 : t.current)) return;
        let e = t.current.innerHTML,
          n = window.open("", "_blank");
        (n.document.write(
          "\n      <html>\n        <head>\n          <title>Print</title>\n          <style>\n            body { font-family: Arial, sans-serif; padding: 20px; }\n            table { width: 100%; border-collapse: collapse; }\n            th, td { \n              border: 1px solid #333; \n              padding: 8px; \n              text-align: left; \n            }\n            th { background: #f3f3f3; }\n          </style>\n        </head>\n        <body>\n          ".concat(
            e,
            "\n        </body>\n      </html>\n    ",
          ),
        ),
          n.document.close(),
          n.focus(),
          n.print(),
          n.close());
      }}
      className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
    >
      {"\uD83D\uDDA8 "}
      {n}
    </button>
  );
}
function ComponentF(e) {
  let { activeTab: t, setActiveTab: n } = e;
  return (
    <div className="ik-tabs-scroll flex border-b border-gray-200">
      {["clients", "pickup"].map((e) => (
        <button
          type="button"
          onClick={() => (null == n ? void 0 : n(e))}
          className={"ik-touch-btn px-5 py-3 text-sm font-semibold shrink-0 ".concat(
            t === e
              ? "text-blue-700 border-b-2 border-blue-600"
              : "text-gray-500 hover:text-gray-700",
          )}
          key={e}
        >
          {"clients" === e ? "Funder Clients" : "Due Records"}
        </button>
      ))}
    </div>
  );
}
function ComponentJ(e) {
  let { clients: t = [] } = e;
  return (
    <div id="print-area">
      <div className="bg-white border rounded-xl shadow overflow-hidden">
        <div className="px-5 py-3 border-b bg-gray-50">
          <h3 className="text-sm font-semibold text-gray-700">
            {"Funder Clients"}
          </h3>
        </div>
        <div className="ik-mobile-only bg-gray-50">
          {0 === t.length ? (
            <p className="px-4 py-8 text-center text-sm text-gray-500 bg-white">
              {"No clients found"}
            </p>
          ) : (
            <div className="ik-mobile-cards">
              {t.map((e, idx) => (
                <div className="ik-mobile-card" key={(e && e.id) || idx}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 break-words">
                        {(e && e.client && e.client.name) || "-"}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {(e && e.client && e.client.phone) || "-"}
                      </p>
                    </div>
                    <span
                      className={
                        "px-2 py-1 rounded-full text-xs font-semibold shrink-0 " +
                        (e && e.account && e.account.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700")
                      }
                    >
                      {(e && e.account && e.account.status) || "Unknown"}
                    </span>
                  </div>
                  <div className="ik-kv-grid">
                    <div>
                      <p className="ik-kv-label">{"Amount"}</p>
                      <p className="ik-kv-value text-green-700">
                        {"₹"}
                        {Number((e && e.account && e.account.amount) || 0).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="ik-kv-label">{"Balance"}</p>
                      <p className="ik-kv-value text-red-700">
                        {"₹"}
                        {Number((e && e.account && e.account.balance) || 0).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="ik-kv-label">{"Category"}</p>
                      <p className="ik-kv-value capitalize">
                        {(e && e.account && e.account.category) || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="ik-kv-label">{"Date"}</p>
                      <p className="ik-kv-value">
                        {(e && e.account && e.account.date) || "-"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="ik-desktop-only max-h-[420px] overflow-y-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="sticky top-0 bg-gray-100 z-10 border-b">
              <tr className="text-gray-700 font-semibold">
                <th className="px-4 py-3">{"#"}</th>
                <th className="px-4 py-3">{"Client Name"}</th>
                <th className="px-4 py-3">{"Phone"}</th>
                <th className="px-4 py-3">{"Amount"}</th>
                <th className="px-4 py-3">{"Balance"}</th>
                <th className="px-4 py-3">{"Category"}</th>
                <th className="px-4 py-3">{"Date"}</th>
                <th className="px-4 py-3">{"Status"}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {0 === t.length ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    {"No clients found"}
                  </td>
                </tr>
              ) : (
                t.map((e, t) => {
                  var n, a, s, r, d, i, o, c;
                  return (
                    <tr
                      className="hover:bg-gray-50 transition"
                      key={(null == e ? void 0 : e.id) || t}
                    >
                      <td className="px-4 py-2 text-gray-500">{t + 1}</td>
                      <td className="px-4 py-2 font-medium text-gray-800">
                        {(null == e
                          ? void 0
                          : null === (n = e.client) || void 0 === n
                            ? void 0
                            : n.name) || "-"}
                      </td>
                      <td className="px-4 py-2 text-gray-700">
                        {(null == e
                          ? void 0
                          : null === (a = e.client) || void 0 === a
                            ? void 0
                            : a.phone) || "-"}
                      </td>
                      <td className="px-4 py-2 font-semibold text-green-700">
                        {"₹"}
                        {Number(
                          (null == e
                            ? void 0
                            : null === (s = e.account) || void 0 === s
                              ? void 0
                              : s.amount) || 0,
                        ).toLocaleString()}
                      </td>
                      <td className="px-4 py-2 font-semibold text-red-700">
                        {"₹"}
                        {Number(
                          (null == e
                            ? void 0
                            : null === (r = e.account) || void 0 === r
                              ? void 0
                              : r.balance) || 0,
                        ).toLocaleString()}
                      </td>
                      <td className="px-4 py-2 text-gray-700">
                        {(null == e
                          ? void 0
                          : null === (d = e.account) || void 0 === d
                            ? void 0
                            : d.category) || "-"}
                      </td>
                      <td className="px-4 py-2 text-gray-700">
                        {(null == e
                          ? void 0
                          : null === (i = e.account) || void 0 === i
                            ? void 0
                            : i.date) || "-"}
                      </td>
                      <td className="px-4 py-2">
                        <span
                          className={"px-2 py-1 rounded-full text-xs font-semibold\n                        ".concat(
                            (null == e
                              ? void 0
                              : null === (o = e.account) || void 0 === o
                                ? void 0
                                : o.status) === "Active"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700",
                          )}
                        >
                          {(null == e
                            ? void 0
                            : null === (c = e.account) || void 0 === c
                              ? void 0
                              : c.status) || "Unknown"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
function N(e) {
  let { vcps: t = [] } = e,
    n = useRouter(),
    [s, r] = useState(""),
    [d, i] = useState(""),
    [o, c] = useState(""),
    [u, x] = useState(""),
    m = useMemo(
      () =>
        t.filter((e) => {
          var t, n, l, a, r, i, c;
          let x =
              !s ||
              (null == e
                ? void 0
                : null === (n = e.client) || void 0 === n
                  ? void 0
                  : null === (t = n.name) || void 0 === t
                    ? void 0
                    : t.toLowerCase().includes(s.toLowerCase())),
            m =
              !d ||
              (null == e
                ? void 0
                : null === (a = e.client) || void 0 === a
                  ? void 0
                  : null === (l = a.phone) || void 0 === l
                    ? void 0
                    : l.toLowerCase().includes(d.toLowerCase())),
            h =
              !o ||
              String(
                (null == e
                  ? void 0
                  : null === (r = e.account) || void 0 === r
                    ? void 0
                    : r.category) || "",
              )
                .toLowerCase()
                .includes(o.toLowerCase()),
            p =
              !u ||
              (null == e
                ? void 0
                : null === (c = e.due) || void 0 === c
                  ? void 0
                  : null === (i = c.status) || void 0 === i
                    ? void 0
                    : i.toLowerCase()) === u.toLowerCase();
          return x && m && h && p;
        }),
      [t, s, d, o, u],
    );
  return (
    <div id="print-area">
      <div className="bg-white border rounded-xl shadow overflow-hidden">
        <div className="px-5 py-3 border-b bg-gray-50">
          <h3 className="text-sm font-semibold text-gray-700">
            {"Client Due Records"}
          </h3>
        </div>
        <div className="px-4 py-3 border-b flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Filter by Name"
            value={s}
            onChange={(e) => r(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm w-full md:w-52"
          />
          <input
            type="text"
            placeholder="Filter by Phone"
            value={d}
            onChange={(e) => i(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm w-full md:w-52"
          />
          <input
            type="text"
            placeholder="Filter by Client ID"
            value={o}
            onChange={(e) => c(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm w-full md:w-52"
          />
          <select
            value={u}
            onChange={(e) => x(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm w-full md:w-auto"
          >
            <option value="">{"All Status"}</option>
            <option value="unpaid">{"Unpaid"}</option>
            <option value="paid">{"Paid"}</option>
          </select>
        </div>
        <div className="ik-mobile-only bg-gray-50">
          {0 === m.length ? (
            <p className="px-4 py-8 text-center text-sm text-gray-500 bg-white">
              {"No pickup records found"}
            </p>
          ) : (
            <div className="ik-mobile-cards">
              {m.map((e, idx) => (
                <div
                  className="ik-mobile-card is-clickable"
                  onClick={() =>
                    n.push("/reports?client_id=".concat(e && e.id))
                  }
                  key={idx}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 break-words">
                        {(e && e.client && e.client.name) || "-"}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {(e && e.client && e.client.phone) || "-"}
                      </p>
                    </div>
                    <span
                      className={
                        "px-2 py-1 rounded-full text-xs font-semibold shrink-0 capitalize " +
                        (e && e.due && e.due.status === "unpaid"
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700")
                      }
                    >
                      {(e && e.due && e.due.status) || "unknown"}
                    </span>
                  </div>
                  <div className="ik-kv-grid">
                    <div>
                      <p className="ik-kv-label">{"Due Date"}</p>
                      <p className="ik-kv-value">
                        {(e && e.due && e.due.due_date) || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="ik-kv-label">{"Category"}</p>
                      <p className="ik-kv-value capitalize">
                        {(e && e.account && e.account.category) || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="ik-kv-label">{"Due Amount"}</p>
                      <p className="ik-kv-value">
                        {"₹"}{(e && e.due && e.due.due_amount) || 0}
                      </p>
                    </div>
                    <div>
                      <p className="ik-kv-label">{"Due ROI"}</p>
                      <p className="ik-kv-value">
                        {"₹"}{(e && e.due && e.due.due_roi) || 0}
                      </p>
                    </div>
                    <div>
                      <p className="ik-kv-label">{"Loan Amount"}</p>
                      <p className="ik-kv-value">
                        {"₹"}{(e && e.account && e.account.amount) || 0}
                      </p>
                    </div>
                    <div>
                      <p className="ik-kv-label">{"Loan Balance"}</p>
                      <p className="ik-kv-value">
                        {"₹"}{(e && e.account && e.account.balance) || 0}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="ik-desktop-only max-h-[480px] overflow-y-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="sticky top-0 bg-gray-100 z-10 border-b">
              <tr className="font-semibold text-gray-700">
                <th className="px-4 py-3">{"#"}</th>
                <th className="px-4 py-3">{"Name"}</th>
                <th className="px-4 py-3">{"Phone"}</th>
                <th className="px-4 py-3">{"Loan Amount"}</th>
                <th className="px-4 py-3">{"Loan Balance"}</th>
                <th className="px-4 py-3">{"Category"}</th>
                <th className="px-4 py-3">{"Due Amount"}</th>
                <th className="px-4 py-3">{"Due ROI"}</th>
                <th className="px-4 py-3">{"Due Date"}</th>
                <th className="px-4 py-3">{"Status"}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {0 === m.length ? (
                <tr>
                  <td colSpan="11" className="text-center py-8 text-gray-500">
                    {"No pickup records found"}
                  </td>
                </tr>
              ) : (
                m.map((e, t) => {
                  var a, s, r, d, i, o, c, u, x, m, h;
                  return (
                    <tr
                      className="hover:bg-gray-50 transition cursor-pointer"
                      onClick={() =>
                        n.push(
                          "/reports?client_id=".concat(
                            null == e ? void 0 : e.id,
                          ),
                        )
                      }
                      key={t}
                    >
                      <td className="px-4 py-2">{t + 1}</td>
                      <td className="px-4 py-2 font-medium">
                        <div
                          className="max-w-[120px] truncate"
                          title={
                            (null == e
                              ? void 0
                              : null === (a = e.client) || void 0 === a
                                ? void 0
                                : a.name) || "-"
                          }
                        >
                          {(null == e
                            ? void 0
                            : null === (s = e.client) || void 0 === s
                              ? void 0
                              : s.name) || "-"}
                        </div>
                      </td>
                      <td className="px-4 py-2">
                        {(null == e
                          ? void 0
                          : null === (r = e.client) || void 0 === r
                            ? void 0
                            : r.phone) || "-"}
                      </td>
                      <td className="px-4 py-2">
                        {(null == e
                          ? void 0
                          : null === (d = e.account) || void 0 === d
                            ? void 0
                            : d.amount) || 0}
                      </td>
                      <td className="px-4 py-2">
                        {(null == e
                          ? void 0
                          : null === (i = e.account) || void 0 === i
                            ? void 0
                            : i.balance) || 0}
                      </td>
                      <td className="px-4 py-2">
                        {(null == e
                          ? void 0
                          : null === (o = e.account) || void 0 === o
                            ? void 0
                            : o.category) || "-"}
                      </td>
                      <td className="px-4 py-2">
                        {(null == e
                          ? void 0
                          : null === (c = e.due) || void 0 === c
                            ? void 0
                            : c.due_amount) || 0}
                      </td>
                      <td className="px-4 py-2">
                        {(null == e
                          ? void 0
                          : null === (u = e.due) || void 0 === u
                            ? void 0
                            : u.due_roi) || 0}
                      </td>
                      <td className="px-4 py-2">
                        {(null == e
                          ? void 0
                          : null === (x = e.due) || void 0 === x
                            ? void 0
                            : x.due_date) || "-"}
                      </td>
                      <td className="px-4 py-2">
                        <span
                          className={"px-2 py-1 rounded-full text-xs font-semibold\n                        ".concat(
                            (null == e
                              ? void 0
                              : null === (m = e.due) || void 0 === m
                                ? void 0
                                : m.status) === "unpaid"
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700",
                          )}
                        >
                          {(null == e
                            ? void 0
                            : null === (h = e.due) || void 0 === h
                              ? void 0
                              : h.status) || "unknown"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
function ComponentK(e) {
  let { activeTab: t, setActiveTab: n, funder_id: s, vcps: r } = e,
    [d, i] = useState(!1),
    o = useRef(null),
    { dateRange: c, setDateRange: u } = useDateRange(),
    [x, m] = useState(null),
    [h, p] = useState(!1),
    [v, g] = useState(!1),
    [y, A] = useState("");
  async function k() {
    (g(!0), A(""));
    try {
      let e = await apiPost("/reports/due-reminders/send", {
        channels: ["sms", "whatsapp", "email"],
        partner_id: s,
        dry_run: !1,
      });
      A(
        "Reminder run: "
          .concat(e.in_app_created || 0, " in-app created, ")
          .concat(e.sent, " external sent, ")
          .concat(e.skipped, " skipped from ")
          .concat(e.total_candidates, " dues"),
      );
    } catch (e) {
      A(e.message || "Failed to send reminders");
    } finally {
      g(!1);
    }
  }
  return (
    useEffect(() => {
      if (
        !(null == c ? void 0 : c.start) ||
        !(null == c ? void 0 : c.end) ||
        !s
      )
        return;
      p(!0);
      let e = (e) => {
        if (!e) return "";
        let t = e instanceof Date ? e : new Date(e);
        return isNaN(t)
          ? ""
          : ""
              .concat(t.getFullYear(), "-")
              .concat(String(t.getMonth() + 1).padStart(2, "0"), "-")
              .concat(String(t.getDate()).padStart(2, "0"));
      };
      apiPost("/reports/partners/funder-details", {
        start: e(c.start),
        end: e(c.end),
        funder_id: s,
      })
        .then((e) => m(e))
        .catch((e) => {
          (console.error(e), m(null));
        })
        .finally(() => p(!1));
    }, [c, s]),
    useEffect(() => {
      document.body.style.overflow = d ? "hidden" : "auto";
    }, [d]),
    (
      <div
        className={"\n        bg-white shadow transition-all duration-300\n        ".concat(
          d
            ? "ik-card-pad fixed inset-0 z-50 p-6 w-screen h-screen overflow-y-auto"
            : "ik-card-pad w-full p-6 border rounded-xl relative",
          "\n      ",
        )}
      >
        <div className="ik-toolbar flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">{"Tables"}</h3>
          <div className="ik-toolbar-actions flex flex-wrap gap-3">
            <DateRangePicker onChange={(e) => u(e)} />
            {"pickup" === t && (
              <button
                type="button"
                onClick={k}
                disabled={v}
                className="ik-touch-btn px-4 py-2 text-sm bg-red-700 text-white rounded hover:bg-red-800 disabled:opacity-50"
              >
                {v ? "Sending..." : "Send Due Reminders"}
              </button>
            )}
            <ComponentB targetRef={o} label="Print Table" />
            <button
              type="button"
              onClick={() => i((e) => !e)}
              className="ik-touch-btn px-4 py-2 text-sm bg-gray-900 text-white rounded hover:bg-black"
            >
              {d ? "Min Screen" : "Full Screen"}
            </button>
          </div>
        </div>
        <ComponentF activeTab={t} setActiveTab={n} />
        {y && (
          <div className="mt-3 rounded border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
            {y}
          </div>
        )}
        <div
          ref={o}
          className={"\n          mt-4 w-full overflow-x-auto overflow-y-auto\n          ".concat(
            d ? "h-[calc(100vh-160px)]" : "max-h-[70vh]",
            "\n        ",
          )}
        >
          {h ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-gray-900" />
            </div>
          ) : x ? (
            "clients" === t ? (
              <ComponentJ clients={(null == x ? void 0 : x.clients) || []} />
            ) : (
              <N vcps={(null == x ? void 0 : x.dues) || []} />
            )
          ) : (
            <div className="flex justify-center items-center h-40 text-gray-400">
              {"Select date range to view data"}
            </div>
          )}
        </div>
      </div>
    )
  );
}
function D() {
  let [e, t] = useState([]),
    [n, s] = useState(""),
    [r, d] = useState(null),
    [i, o] = useState("clients"),
    [c, u] = useState(!0),
    [x, m] = useState("");
  useEffect(() => {
    let e = !0;
    return (
      (async function () {
        (u(!0), m(""));
        try {
          let n = await apiGet("/reports/partners/all");
          if (!e) return;
          t(n.partners || []);
        } catch (t) {
          if (!e) return;
          m(t.message || "Failed to load funders");
        } finally {
          e && u(!1);
        }
      })(),
      () => {
        e = !1;
      }
    );
  }, []);
  let v = e.filter((e) => {
    var t;
    return null === (t = e.name) || void 0 === t
      ? void 0
      : t.toLowerCase().includes(n.toLowerCase());
  });
  return (
    <div className="min-h-screen bg-slate-100">
      <main className="ik-page-pad w-full p-6">
        <div className="ik-stack-mobile flex justify-between items-center gap-3 mb-6">
          <h1 className="text-xl font-semibold text-slate-800">
            {"Funder Details"}
          </h1>
          {r ? (
            <button
              type="button"
              onClick={() => {
                (d(null), o("clients"));
              }}
              className="ik-btn-full-mobile px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-sm transition"
            >
              {"← Back"}
            </button>
          ) : (
            <input
              type="text"
              placeholder="Search funder..."
              value={n}
              onChange={(e) => s(e.target.value)}
              className="border px-3 py-2 rounded-md text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}
        </div>
        {x && <p className="text-sm text-red-600 mb-4">{x}</p>}
        {c ? (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="flex gap-1 mb-3">
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce" />
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.15s]" />
              <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.3s]" />
            </div>
            <p className="text-sm text-gray-600 font-medium">
              {"Loading funders..."}
            </p>
          </div>
        ) : r ? (
          <Fragment>
            <section className="mb-6">
              <ComponentY partner={r} chart={r} />
            </section>
            <section>
              <ComponentK
                activeTab={i}
                setActiveTab={o}
                funder_id={r.partner_id}
              />
            </section>
          </Fragment>
        ) : (
          <Fragment>
            <div className="bg-white rounded-lg shadow-sm border p-4 mb-8">
              <ComponentP funders={v} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {0 === v.length ? (
                <p className="text-sm text-gray-500 col-span-2">
                  {"No funders found."}
                </p>
              ) : (
                v.map((e) => (
                  <div
                    className="bg-white rounded-lg shadow-sm border p-3 cursor-pointer hover:shadow-md transition"
                    onClick={() => d(e)}
                    key={e.partner_id}
                  >
                    <h3 className="text-sm font-medium mb-2 text-gray-600">
                      {e.name}
                    </h3>
                    <ComponentH chart={e} />
                  </div>
                ))
              )}
            </div>
          </Fragment>
        )}
      </main>
    </div>
  );
}
export { D as default };
