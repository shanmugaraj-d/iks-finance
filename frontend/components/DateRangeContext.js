"use client";

import { jsx as ImportedJsx } from "react/jsx-runtime";
import { createContext } from "react";
import { useState } from "react";
import { useEffect } from "react";
import { useContext } from "react";
let r = createContext();
function l(e) {
  let { children: t } = e,
    n = new Date().toISOString().slice(0, 10),
    [l, o] = useState(() => {
      {
        let e =
          typeof window !== "undefined" && localStorage.getItem("dateRange");
        return e
          ? JSON.parse(e)
          : {
              start: n,
              end: n,
            };
      }
    });
  return (
    useEffect(() => {
      localStorage.setItem("dateRange", JSON.stringify(l));
    }, [l]),
    ImportedJsx(r.Provider, {
      value: {
        dateRange: l,
        setDateRange: o,
      },
      children: t,
    })
  );
}
function o() {
  return useContext(r);
}
export { l as DateRangeProvider };
export { o as useDateRange };
