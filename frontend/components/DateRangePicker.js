"use client";

import { Fragment } from "react/jsx-runtime";
import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { useRef } from "react";
import { useEffect } from "react";
import { format } from "date-fns";
import { subDays } from "date-fns";
import { subMonths } from "date-fns";
import { isValid } from "date-fns";
import { useDateRange } from "./DateRangeContext";
function u() {
  let { dateRange: e, setDateRange: t } = useDateRange(),
    [n, u] = useState(!1),
    [x, m] = useState(""),
    [h, y] = useState(""),
    g = useRef(null),
    p = useRef(null),
    f = format(new Date(), "yyyy-MM-dd"),
    b = [
      {
        label: "Today",
        value: {
          start: f,
          end: f,
        },
      },
      {
        label: "Yesterday",
        value: {
          start: format(subDays(new Date(), 1), "yyyy-MM-dd"),
          end: format(subDays(new Date(), 1), "yyyy-MM-dd"),
        },
      },
      {
        label: "Last 7 Days",
        value: {
          start: format(subDays(new Date(), 7), "yyyy-MM-dd"),
          end: f,
        },
      },
      {
        label: "Last 30 Days",
        value: {
          start: format(subDays(new Date(), 30), "yyyy-MM-dd"),
          end: f,
        },
      },
      {
        label: "Last 6 Months",
        value: {
          start: format(subMonths(new Date(), 6), "yyyy-MM-dd"),
          end: f,
        },
      },
      {
        label: "Last 1 Year",
        value: {
          start: format(subMonths(new Date(), 12), "yyyy-MM-dd"),
          end: f,
        },
      },
    ];
  (useEffect(() => {
    (e.start && m(e.start), e.end && y(e.end));
  }, [e.start, e.end]),
    useEffect(() => {
      if (!n || !g.current || !p.current) return;
      let e = g.current,
        t = p.current.getBoundingClientRect(),
        a = t.left,
        s = t.bottom + 6;
      (a + 320 > window.innerWidth && (a = window.innerWidth - 340),
        s + 320 > window.innerHeight && (s = t.top - 330),
        (e.style.left = a + "px"),
        (e.style.top = s + "px"));
    }, [n]),
    useEffect(() => {
      let e = (e) => {
        !g.current ||
          g.current.contains(e.target) ||
          p.current.contains(e.target) ||
          u(!1);
      };
      return (
        document.addEventListener("mousedown", e),
        () => document.removeEventListener("mousedown", e)
      );
    }, []));
  let v = e.start && e.end;
  return (
    <Fragment>
      <button
        ref={p}
        onClick={() => u(!n)}
        className="w-[230px] px-5 py-2.5 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 transition shadow-sm flex items-center gap-2 text-sm"
      >
        <CalendarDays className="w-4 h-4" />
        {v
          ? ""
              .concat(format(new Date(e.start), "MM/dd/yyyy"), " → ")
              .concat(format(new Date(e.end), "MM/dd/yyyy"))
          : "Select Date"}
      </button>
      {n && (
        <div
          ref={g}
          className="fixed z-[2000] bg-white rounded-lg shadow-xl border p-3 w-[320px]"
        >
          <div className="bg-black text-white p-2 rounded-md mb-3">
            <h3 className="text-sm font-semibold">{"Select Date Range"}</h3>
          </div>
          <div className="flex gap-3">
            <div className="w-28 border-r pr-2">
              <p className="text-xs font-semibold text-gray-600 mb-1">
                {"Quick"}
              </p>
              <div className="flex flex-col gap-1.5">
                {b.map((e) => (
                  <button
                    className="text-left text-xs px-2 py-1 rounded border bg-gray-50 hover:bg-teal-100 transition"
                    onClick={() => {
                      (t(e.value), u(!1));
                    }}
                    key={e.label}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <div>
                <label className="text-xs font-semibold">{"Start"}</label>
                <input
                  type="text"
                  placeholder="YYYY-MM-DD"
                  className="border rounded p-1 w-full mt-1 text-xs"
                  value={x}
                  onChange={(e) => m(e.target.value)}
                  onBlur={() => {
                    let n = new Date(x);
                    isValid(n) &&
                      t({
                        ...e,
                        start: format(n, "yyyy-MM-dd"),
                      });
                  }}
                />
              </div>
              <div>
                <label className="text-xs font-semibold">{"End"}</label>
                <input
                  type="text"
                  placeholder="YYYY-MM-DD"
                  className="border rounded p-1 w-full mt-1 text-xs"
                  value={h}
                  onChange={(e) => y(e.target.value)}
                  onBlur={() => {
                    let n = new Date(h);
                    isValid(n) &&
                      t({
                        ...e,
                        end: format(n, "yyyy-MM-dd"),
                      });
                  }}
                />
              </div>
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <button
              onClick={() => u(!1)}
              className="bg-black text-white px-3 py-1 text-xs rounded-md hover:bg-gray-800"
            >
              {"Close"}
            </button>
          </div>
        </div>
      )}
    </Fragment>
  );
}
export { u as default };
