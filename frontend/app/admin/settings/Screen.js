"use client";

import { Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { User } from "lucide-react";
import { Lock } from "lucide-react";
import { LoaderCircle } from "lucide-react";
import { Landmark } from "lucide-react";
import { Wallet } from "lucide-react";
import { default as WorkspaceHeader } from "../../../components/WorkspaceHeader";
import { apiGet } from "../../../components/api";
import { apiPost } from "../../../components/api";
function Settings() {
  let e = useRouter(),
    [s, a] = useState({
      name: "User",
      username: "",
      role: "",
    }),
    [x, p] = useState(""),
    [h, g] = useState({
      current_password: "",
      new_password: "",
      confirm_password: "",
    }),
    [b, f] = useState(!1),
    [y, w] = useState(""),
    [j, N] = useState(""),
    [v, _] = useState(!1),
    [k, C] = useState(!1),
    [S, Z] = useState(""),
    [M, z] = useState(""),
    [F, P] = useState(""),
    [D, E] = useState("");
  useEffect(() => {
    let s = !0;
    return (
      apiGet("/auth/me")
        .then((r) => {
          if (s) {
            if ((null == r ? void 0 : r.role) === "CLIENT") {
              e.replace("/clients/settings");
              return;
            }
            a({
              name: (null == r ? void 0 : r.name) || "User",
              username: (null == r ? void 0 : r.username) || "",
              role: (null == r ? void 0 : r.role) || "",
            });
          }
        })
        .catch((e) => {
          s && p(e.message || "Failed to load profile");
        }),
      () => {
        s = !1;
      }
    );
  }, [e]);
  let U = async (e) => {
      if (
        (e.preventDefault(),
        w(""),
        N(""),
        !h.current_password || !h.new_password)
      ) {
        N("Current password and new password are required");
        return;
      }
      if (h.new_password !== h.confirm_password) {
        N("New password and confirm password do not match");
        return;
      }
      try {
        f(!0);
        let e = await apiPost("/auth/change-password", {
          current_password: h.current_password,
          new_password: h.new_password,
        });
        (w((null == e ? void 0 : e.message) || "Password changed successfully"),
          g({
            current_password: "",
            new_password: "",
            confirm_password: "",
          }));
      } catch (e) {
        N(e.message || "Failed to change password");
      } finally {
        f(!1);
      }
    },
    R = async () => {
      try {
        (_(!0), Z(""), P(""));
        let e = await apiPost("/dues/generate-finance");
        Z("".concat(e.message, " (").concat(e.created_count, " created)"));
      } catch (e) {
        P(e.message);
      } finally {
        _(!1);
      }
    },
    q = async () => {
      try {
        (C(!0), z(""), E(""));
        let e = await apiPost("/dues/generate-shipfund");
        z("".concat(e.message, " (").concat(e.created_count, " created)"));
      } catch (e) {
        E(e.message);
      } finally {
        C(!1);
      }
    },
    G = "ADMIN" === s.role;
  return (
    <div className="min-h-screen bg-gray-100">
      <WorkspaceHeader title="Settings" />
      <div className="ik-page-pad max-w-7xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-800">
            {"Profile & Password"}
          </h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white border border-gray-300 p-4">
            <div className="flex items-center gap-3 mb-4">
              <User size={20} />
              <h3 className="text-lg font-medium">{"Current Login"}</h3>
            </div>
            {x && (
              <div className="mb-3 text-sm border border-red-400 bg-red-50 px-3 py-2 text-red-600">
                {x}
              </div>
            )}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-3 border-b pb-2">
                <span className="text-gray-500 shrink-0">{"Name"}</span>
                <span className="font-medium text-gray-900 text-right break-words">
                  {s.name}
                </span>
              </div>
              <div className="flex justify-between gap-3 border-b pb-2">
                <span className="text-gray-500 shrink-0">{"Username"}</span>
                <span className="font-medium text-gray-900 text-right break-all">
                  {s.username || "-"}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-gray-500 shrink-0">{"Role"}</span>
                <span className="font-medium text-gray-900 text-right">
                  {s.role || "-"}
                </span>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-300 p-4">
            <div className="flex items-center gap-3 mb-4">
              <Lock size={20} />
              <h3 className="text-lg font-medium">{"Change Password"}</h3>
            </div>
            <form onSubmit={U} className="space-y-3">
              <input
                type="password"
                value={h.current_password}
                onChange={(e) =>
                  g((s) => ({
                    ...s,
                    current_password: e.target.value,
                  }))
                }
                placeholder="Current password"
                className="w-full border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-gray-500"
              />
              <input
                type="password"
                value={h.new_password}
                onChange={(e) =>
                  g((s) => ({
                    ...s,
                    new_password: e.target.value,
                  }))
                }
                placeholder="New password"
                className="w-full border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-gray-500"
              />
              <input
                type="password"
                value={h.confirm_password}
                onChange={(e) =>
                  g((s) => ({
                    ...s,
                    confirm_password: e.target.value,
                  }))
                }
                placeholder="Confirm new password"
                className="w-full border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-gray-500"
              />
              <button
                type="submit"
                disabled={b}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-black text-white text-sm font-medium hover:bg-gray-900 disabled:opacity-50"
              >
                {b ? (
                  <Fragment>
                    <LoaderCircle className="animate-spin" size={16} />
                    {"Updating..."}
                  </Fragment>
                ) : (
                  "Change Password"
                )}
              </button>
            </form>
            {y && (
              <div className="mt-4 text-sm border border-green-400 bg-green-50 px-3 py-2 text-green-700">
                {y}
              </div>
            )}
            {j && (
              <div className="mt-4 text-sm border border-red-400 bg-red-50 px-3 py-2 text-red-600">
                {j}
              </div>
            )}
          </div>
        </div>
        {G && (
          <Fragment>
            <div className="flex items-center justify-between mb-4 mt-8">
              <h2 className="text-xl font-semibold text-gray-800">
                {"System Controls"}
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white border border-gray-300 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Landmark size={20} />
                  <h3 className="text-lg font-medium">{"Finance Dues"}</h3>
                </div>
                <button
                  onClick={R}
                  disabled={v}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-black text-white text-sm font-medium hover:bg-gray-900 disabled:opacity-50"
                >
                  {v ? (
                    <Fragment>
                      <LoaderCircle className="animate-spin" size={16} />
                      {"Processing..."}
                    </Fragment>
                  ) : (
                    "Generate Finance Dues"
                  )}
                </button>
                {S && (
                  <div className="mt-4 text-sm border border-gray-300 bg-gray-50 px-3 py-2">
                    {S}
                  </div>
                )}
                {F && (
                  <div className="mt-4 text-sm border border-red-400 bg-red-50 px-3 py-2 text-red-600">
                    {F}
                  </div>
                )}
              </div>
              <div className="bg-white border border-gray-300 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Wallet size={20} />
                  <h3 className="text-lg font-medium">{"Chitfund Dues"}</h3>
                </div>
                <button
                  onClick={q}
                  disabled={k}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-black text-white text-sm font-medium hover:bg-gray-900 disabled:opacity-50"
                >
                  {k ? (
                    <Fragment>
                      <LoaderCircle className="animate-spin" size={16} />
                      {"Processing..."}
                    </Fragment>
                  ) : (
                    "Generate Chitfund Dues"
                  )}
                </button>
                {M && (
                  <div className="mt-4 text-sm border border-gray-300 bg-gray-50 px-3 py-2">
                    {M}
                  </div>
                )}
                {D && (
                  <div className="mt-4 text-sm border border-red-400 bg-red-50 px-3 py-2 text-red-600">
                    {D}
                  </div>
                )}
              </div>
            </div>
          </Fragment>
        )}
      </div>
    </div>
  );
}
export default Settings;
