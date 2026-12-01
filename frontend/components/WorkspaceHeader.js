"use client";

import { useState } from "react";
import { useRef } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createLucideIcon } from "lucide-react";
import { apiGet } from "./api";
import { apiPost } from "./api";
import { clearAccessToken } from "./api";
let ComponentL = createLucideIcon("bell", [
  [
    "path",
    {
      d: "M10.268 21a2 2 0 0 0 3.464 0",
      key: "vwvbt9",
    },
  ],
  [
    "path",
    {
      d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",
      key: "11g9vi",
    },
  ],
]);
function i(e) {
  let { title: t = "Dashboard" } = e,
    n = useRouter(),
    [i, c] = useState(!1),
    [d, u] = useState(!1),
    [x, m] = useState([]),
    [h, y] = useState(0),
    [g] = useState(() => localStorage.getItem("role") || "User"),
    [p, f] = useState({
      name: "User",
      username: "",
      role: "",
    }),
    b = useRef(null),
    v = useRef(null);
  async function w() {
    try {
      let e = await apiGet("/notifications");
      (m((null == e ? void 0 : e.notifications) || []),
        y((null == e ? void 0 : e.unread_count) || 0));
    } catch (e) {
      (m([]), y(0));
    }
  }
  async function j(e) {
    if (
      ((null == e ? void 0 : e.is_read) ||
        (apiPost("/notifications/".concat(e.id, "/read"), {}).catch(() => {}),
        m((t) =>
          t.map((t) =>
            t.id === e.id
              ? {
                  ...t,
                  is_read: !0,
                }
              : t,
          ),
        ),
        y((e) => Math.max(0, e - 1))),
      u(!1),
      (null == e ? void 0 : e.category) === "application_request" &&
        (null == e ? void 0 : e.application_request_id))
    ) {
      let t = "/admin/application-requests?request=".concat(
        e.application_request_id,
      );
      window.location.pathname.startsWith("/admin/application-requests")
        ? window.location.assign(t)
        : n.push(t);
    } else if ((null == e ? void 0 : e.category) === "kyc") {
      let t =
        "CLIENT" === (p.role || g)
          ? "/clients/kyc"
          : e.client_id
            ? "/admin/clients/kyc?client_id=".concat(e.client_id)
            : "/admin/clients";
      window.location.pathname === t.split("?")[0]
        ? window.location.assign(t)
        : n.push(t);
    } else if ((null == e ? void 0 : e.category) === "due_reminder") {
      let t =
        "CLIENT" === (p.role || g)
          ? "/clients/transactions"
          : e.client_id
            ? "/admin/due_payment/dues?client_id=".concat(e.client_id)
            : "/admin/due_payment";
      window.location.pathname === t.split("?")[0]
        ? window.location.assign(t)
        : n.push(t);
    }
  }
  return (
    useEffect(() => {
      let e = !0;
      return (
        apiGet("/auth/me")
          .then((t) => {
            e &&
              (f({
                name: (null == t ? void 0 : t.name) || "User",
                username: (null == t ? void 0 : t.username) || "",
                role: (null == t ? void 0 : t.role) || "",
              }),
              w());
          })
          .catch(() => {}),
        () => {
          e = !1;
        }
      );
    }, []),
    useEffect(() => {
      function e(e) {
        (b.current && !b.current.contains(e.target) && c(!1),
          v.current && !v.current.contains(e.target) && u(!1));
      }
      return (
        document.addEventListener("mousedown", e),
        () => document.removeEventListener("mousedown", e)
      );
    }, []),
    (
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
        <div className="flex items-center space-x-3">
          <h1 className="text-lg font-semibold text-gray-800">
            {"Trail Finance"}
          </h1>
          <span className="text-gray-300">{"|"}</span>
          <span className="text-sm font-medium text-gray-600">{t}</span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative" ref={v}>
            <button
              type="button"
              onClick={() => {
                (u((e) => !e), w());
              }}
              className="relative rounded p-2 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              title="Notifications"
            >
              <ComponentL size={18} />
              {h > 0 && (
                <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-red-600 px-1.5 text-center text-[10px] font-semibold text-white">
                  {h}
                </span>
              )}
            </button>
            {d && (
              <div className="absolute right-0 top-10 z-50 w-80 rounded border border-gray-200 bg-white shadow">
                <div className="border-b border-gray-100 px-3 py-2">
                  <p className="text-sm font-semibold text-gray-900">
                    {"Notifications"}
                  </p>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {x.length ? (
                    x.map((e) => (
                      <button
                        type="button"
                        onClick={() => j(e)}
                        className={"block w-full border-b border-gray-100 px-3 py-2 text-left text-sm hover:bg-gray-50 ".concat(
                          e.is_read ? "bg-white" : "bg-blue-50",
                        )}
                        key={e.id}
                      >
                        <p className="font-medium text-gray-900">{e.title}</p>
                        <p className="mt-1 text-xs leading-5 text-gray-600">
                          {e.message}
                        </p>
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-4 text-sm text-gray-500">
                      {"No notifications"}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-3 relative" ref={b}>
            <button
              onClick={() => c((e) => !e)}
              className="text-sm text-gray-700 hover:text-gray-900 px-2 py-1 rounded hover:bg-gray-100"
            >
              {p.name}
            </button>
            {i && (
              <div className="absolute right-0 top-9 w-64 bg-white border border-gray-200 rounded shadow z-50">
                <div className="px-3 py-2 border-b border-gray-100 text-xs text-gray-700">
                  <p>
                    <span className="font-semibold">{"Name:"}</span> {p.name}
                  </p>
                  <p>
                    <span className="font-semibold">{"Username:"}</span>{" "}
                    {p.username || "-"}
                  </p>
                  <p>
                    <span className="font-semibold">{"Password:"}</span>
                    {" ********"}
                  </p>
                  <p>
                    <span className="font-semibold">{"Role:"}</span> {g}
                  </p>
                </div>
                <button
                  onClick={() => {
                    (c(!1),
                      n.push(
                        "CLIENT" === (p.role || g)
                          ? "/clients/settings"
                          : "/admin/settings",
                      ));
                  }}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50"
                >
                  {"Profile & Password"}
                </button>
                <button
                  onClick={function () {
                    (clearAccessToken(),
                      localStorage.removeItem("role"),
                      n.push("/"));
                  }}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 text-red-600"
                >
                  {"Logout"}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
    )
  );
}
export { i as default };
