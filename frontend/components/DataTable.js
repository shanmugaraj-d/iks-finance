"use client";

import { forwardRef } from "react";
import { createElement } from "react";
import { useState } from "react";
import { useRef } from "react";
import { useEffect } from "react";
import { default as DateRangePicker } from "./DateRangePicker";
let ComponentR = forwardRef(function (e, t) {
  let { title: n, titleId: a, ...r } = e;
  return createElement(
    "svg",
    Object.assign(
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        strokeWidth: 1.5,
        stroke: "currentColor",
        "aria-hidden": "true",
        "data-slot": "icon",
        ref: t,
        "aria-labelledby": a,
      },
      r,
    ),
    n
      ? createElement(
          "title",
          {
            id: a,
          },
          n,
        )
      : null,
    createElement("path", {
      strokeLinecap: "round",
      strokeLinejoin: "round",
      d: "m19.5 8.25-7.5 7.5-7.5-7.5",
    }),
  );
});
function ComponentL(e) {
  let {
      label: t = "Select",
      icon: ComponentN,
      items: l = [],
      displayKey: o = "name",
      valueKey: i = "id",
      onSelect: c,
      width: d = "w-64",
      includeAll: u = !0,
    } = e,
    [x, m] = useState(!1),
    [h, y] = useState(t),
    g = useRef(null);
  useEffect(() => {
    let e = (e) => {
      g.current && !g.current.contains(e.target) && m(!1);
    };
    return (
      document.addEventListener("mousedown", e),
      () => document.removeEventListener("mousedown", e)
    );
  }, []);
  let p = (e) => {
    (y(e ? e[o] : "All"), m(!1), null == c || c(e));
  };
  return (
    <div ref={g} className={"ik-partner-select relative inline-block ".concat(d)}>
      <button
        type="button"
        onClick={() => m(!x)}
        className="ik-touch-btn w-full rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 transition px-4 py-2 flex items-center justify-between shadow"
      >
        <div className="flex items-center gap-2">
          {ComponentN && <ComponentN className="h-5 w-5" />}
          <span className="text-sm font-medium">{h}</span>
        </div>
        <ComponentR className="h-4 w-4" />
      </button>
      {x && (
        <div className="absolute z-50 mt-2 w-full bg-white rounded-lg shadow-lg border max-h-60 overflow-y-auto">
          {u && (
            <button
              onClick={() => p(null)}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100"
            >
              {"All"}
            </button>
          )}
          {l.map((e) => (
            <button
              onClick={() => p(e)}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100"
              key={e[i]}
            >
              {e[o]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
let o = forwardRef(function (e, t) {
  let { title: n, titleId: a, ...r } = e;
  return createElement(
    "svg",
    Object.assign(
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        strokeWidth: 1.5,
        stroke: "currentColor",
        "aria-hidden": "true",
        "data-slot": "icon",
        ref: t,
        "aria-labelledby": a,
      },
      r,
    ),
    n
      ? createElement(
          "title",
          {
            id: a,
          },
          n,
        )
      : null,
    createElement("path", {
      strokeLinecap: "round",
      strokeLinejoin: "round",
      d: "M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z",
    }),
  );
});
function c(e) {
  let {
      title: t,
      columns: n = [],
      data: r = [],
      onRowClick: c,
      enablePartnerFilter: d = !1,
      partnerOptions: u = [],
    } = e,
    [x, m] = useState({}),
    [h, y] = useState(!1),
    [g, p] = useState(null),
    f = (
      g
        ? r.filter((e) => {
            let t = e.partner_id || e.partnerId;
            return null != t && "" !== t
              ? String(t) === String(g.id)
              : String(e.partner || "").toLowerCase() ===
                  String(g.name || "").toLowerCase();
          })
        : r
    ).filter((e) =>
      n.every((t) => {
        var n;
        let a = x[t.key];
        return (
          !a ||
          String(null !== (n = e[t.key]) && void 0 !== n ? n : "")
            .toLowerCase()
            .includes(a.toLowerCase())
        );
      }),
    );
  const formatInr = (val) => {
    if (val == null || val === "") return "₹0";
    const num = parseFloat(String(val).replace(/[₹,]/g, ""));
    return isNaN(num) ? "₹0" : "₹" + num.toLocaleString("en-IN");
  };
  const statusCol = n.find((col) => col.type === "status");
  const titleCol =
    n.find((col) =>
      ["name", "client_name", "client", "account_code"].includes(col.key),
    ) || n[0];
  const detailCols = n.filter(
    (col) => col !== titleCol && col !== statusCol && col.key !== "sno",
  );
  const filterableCols = n.filter((col) => col.filter);

  return (
    <section className="bg-white border border-slate-300 shadow-sm overflow-hidden">
      <div className="ik-toolbar flex items-center justify-between px-6 py-4 border-b border-slate-300 bg-slate-50">
        <h2 className="text-sm font-semibold text-slate-800 tracking-wide">
          {t}
        </h2>
        <div className="ik-toolbar-actions flex items-center gap-2">
          {d && (
            <ComponentL
              label="Partner"
              icon={o}
              items={u}
              displayKey="name"
              valueKey="id"
              onSelect={(e) => p(e)}
            />
          )}
          <DateRangePicker />
          <button
            type="button"
            onClick={() => window.print()}
            className="ik-touch-btn px-3 py-1.5 text-xs border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
          >
            {"Print"}
          </button>
          <button
            type="button"
            onClick={() => y((e) => !e)}
            className="ik-touch-btn px-3 py-1.5 text-xs border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
          >
            {h ? "Hide Filters" : "Filters"}
          </button>
        </div>
      </div>

      {h && filterableCols.length > 0 && (
        <div className="ik-mobile-only border-b border-gray-200 bg-gray-50 p-3">
          <div className="grid grid-cols-1 gap-2">
            {filterableCols.map((col) => (
              <div key={col.key}>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                  {col.label}
                </label>
                {col.filter === "text" ? (
                  <input
                    type="text"
                    value={x[col.key] || ""}
                    onChange={(ev) =>
                      m((prev) => ({ ...prev, [col.key]: ev.target.value }))
                    }
                    placeholder={"Search " + col.label}
                    className="w-full text-sm px-3 py-2 border border-gray-300 bg-white rounded focus:outline-none"
                  />
                ) : (
                  <select
                    value={x[col.key] || ""}
                    onChange={(ev) =>
                      m((prev) => ({ ...prev, [col.key]: ev.target.value }))
                    }
                    className="w-full text-sm px-3 py-2 border border-gray-300 bg-white rounded focus:outline-none"
                  >
                    <option value="">{"All"}</option>
                    {(col.options || []).map((opt) => (
                      <option value={opt} key={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="ik-mobile-only bg-gray-50">
        {f.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-gray-500 bg-white">
            {"No records found"}
          </p>
        ) : (
          <div className="ik-mobile-cards">
            {f.map((row, idx) => {
              const titleVal = titleCol ? row[titleCol.key] : "";
              const statusVal = statusCol ? row[statusCol.key] : null;
              return (
                <div
                  key={row.account_code || row.id || idx}
                  onClick={() => c && c(row)}
                  className={
                    "ik-mobile-card " + (c ? "is-clickable" : "")
                  }
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 break-words">
                        {titleVal != null && titleVal !== "" ? titleVal : "—"}
                      </p>
                      {row.client_code && titleCol?.key !== "client_code" && (
                        <p className="text-xs text-gray-500 mt-0.5">
                          {row.client_code}
                        </p>
                      )}
                    </div>
                    {statusCol && (
                      <span
                        className={
                          "px-2 py-1 text-xs font-semibold rounded shrink-0 capitalize " +
                          (String(statusVal || "").toLowerCase() === "active" ||
                          String(statusVal || "").toLowerCase() === "paid"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700")
                        }
                      >
                        {statusVal || "—"}
                      </span>
                    )}
                  </div>
                  <div className="ik-kv-grid">
                    {detailCols.map((col) => {
                      const val = row[col.key];
                      const keyLow = col.key.toLowerCase();
                      const isAmt = keyLow.includes("amount");
                      const isBal =
                        keyLow.includes("balance") ||
                        (keyLow.includes("due") && !keyLow.includes("date"));
                      return (
                        <div key={col.key} className="min-w-0">
                          <p className="ik-kv-label">{col.label}</p>
                          <p
                            className={
                              "ik-kv-value " +
                              (isAmt
                                ? "text-green-700"
                                : isBal
                                  ? "text-red-700"
                                  : "")
                            }
                          >
                            {isAmt || isBal
                              ? formatInr(val)
                              : val != null && val !== ""
                                ? val
                                : "—"}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                  {c && (
                    <p className="mt-2.5 text-xs font-medium text-teal-700 text-right">
                      {"View details →"}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="ik-desktop-only overflow-x-auto">
        {(function (e, t, n, s, r, l, o) {
          let i = (e) => {
            if (null == e || "" === e) return "₹0";
            let t = parseFloat(String(e).replace(/[₹,]/g, ""));
            return isNaN(t) ? "₹0" : "₹".concat(t.toLocaleString("en-IN"));
          };
          return (
            <div className="w-full max-h-[75vh] overflow-auto">
              <table className="w-full text-sm text-left">
                <thead className="sticky top-0 bg-gray-100 z-10 border-b border-gray-200">
                  <tr className="text-gray-700 font-semibold">
                    {e.map((e) => (
                      <th className="px-4 py-3" key={e.key}>
                        {e.label}
                      </th>
                    ))}
                  </tr>
                  {!n && o && (
                    <tr className="bg-white">
                      {e.map((e) => {
                        var t;
                        return (
                          <th
                            className="px-3 py-2 border-b border-gray-200"
                            key={e.key}
                          >
                            {"text" === e.filter && (
                              <input
                                type="text"
                                value={s[e.key] || ""}
                                onChange={(t) => r(e.key, t.target.value)}
                                placeholder="Search"
                                className="w-full text-xs px-2 py-1 border border-gray-300 focus:outline-none"
                              />
                            )}
                            {"select" === e.filter && (
                              <select
                                value={s[e.key] || ""}
                                onChange={(t) => r(e.key, t.target.value)}
                                className="w-full text-xs px-2 py-1 border border-gray-300 focus:outline-none"
                              >
                                <option value="">{"All"}</option>
                                {null === (t = e.options) || void 0 === t
                                  ? void 0
                                  : t.map((e) => (
                                      <option value={e} key={e}>
                                        {e}
                                      </option>
                                    ))}
                              </select>
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  )}
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {0 === t.length ? (
                    <tr>
                      <td
                        colSpan={e.length}
                        className="px-4 py-8 text-center text-gray-500"
                      >
                        {"No records found"}
                      </td>
                    </tr>
                  ) : (
                    t.map((t, s) => (
                      <tr
                        onClick={() => !n && (null == l ? void 0 : l(t))}
                        className={"hover:bg-gray-50 transition ".concat(
                          l ? "cursor-pointer" : "",
                        )}
                        key={t.account_code || s}
                      >
                        {e.map((e) => {
                          let n = t[e.key],
                            s = e.key.toLowerCase(),
                            r = s.includes("amount"),
                            l =
                              s.includes("balance") ||
                              (s.includes("due") && !s.includes("date"));
                          return (
                            <td
                              className={"px-4 py-2 ".concat(
                                r || l
                                  ? "text-gray-700 font-semibold"
                                  : "text-gray-700",
                              )}
                              key={e.key}
                            >
                              {"status" === e.type ? (
                                <span
                                  className={"px-2 py-1 text-xs font-semibold\n                          ".concat(
                                    "Active" === n
                                      ? "bg-green-100 text-green-700"
                                      : "bg-red-100 text-red-700",
                                  )}
                                >
                                  {n || "—"}
                                </span>
                              ) : r ? (
                                <span className="text-green-700">{i(n)}</span>
                              ) : l ? (
                                <span className="text-red-700">{i(n)}</span>
                              ) : null != n ? (
                                n
                              ) : (
                                "—"
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          );
        })(
          n,
          f,
          !1,
          x,
          (e, t) => {
            m((n) => ({
              ...n,
              [e]: t,
            }));
          },
          c,
          h,
        )}
      </div>
    </section>
  );
}
export { c as default };
