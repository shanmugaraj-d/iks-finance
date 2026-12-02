"use client";

import { useState } from "react";
import { useEffect } from "react";
import { User } from "lucide-react";
import { Lock } from "lucide-react";
import { LoaderCircle } from "lucide-react";
import { default as WorkspaceHeader } from "../../../components/WorkspaceHeader";
import { apiGet } from "../../../components/api";
import { apiPost } from "../../../components/api";
function ClientSettings() {
  let [e, s] = useState({
      name: "User",
      username: "",
      role: "",
    }),
    [r, c] = useState(""),
    [p, w] = useState({
      current_password: "",
      new_password: "",
      confirm_password: "",
    }),
    [x, g] = useState(!1),
    [h, f] = useState(""),
    [b, j] = useState("");
  useEffect(() => {
    let e = !0;
    return (
      apiGet("/auth/me")
        .then((r) => {
          if (e) {
            if ((null == r ? void 0 : r.role) !== "CLIENT") {
              c("This page is available only for client login accounts.");
              return;
            }
            s({
              name: (null == r ? void 0 : r.name) || "User",
              username: (null == r ? void 0 : r.username) || "",
              role: (null == r ? void 0 : r.role) || "",
            });
          }
        })
        .catch((s) => {
          e && c(s.message || "Failed to load profile");
        }),
      () => {
        e = !1;
      }
    );
  }, []);
  let y = async (e) => {
    if (
      (e.preventDefault(), f(""), j(""), !p.current_password || !p.new_password)
    ) {
      j("Current password and new password are required");
      return;
    }
    if (p.new_password !== p.confirm_password) {
      j("New password and confirm password do not match");
      return;
    }
    try {
      g(!0);
      let e = await apiPost("/auth/change-password", {
        current_password: p.current_password,
        new_password: p.new_password,
      });
      (f((null == e ? void 0 : e.message) || "Password changed successfully"),
        w({
          current_password: "",
          new_password: "",
          confirm_password: "",
        }));
    } catch (e) {
      j(e.message || "Failed to change password");
    } finally {
      g(!1);
    }
  };
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <WorkspaceHeader title="Profile & Password" />
      <main className="ik-page-pad mx-auto max-w-5xl px-4 py-6">
        <div className="grid gap-5 md:grid-cols-2">
          <section className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="mb-4 flex items-center gap-3">
              <User size={20} />
              <h1 className="text-lg font-semibold">{"Current Login"}</h1>
            </div>
            {r && (
              <div className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {r}
              </div>
            )}
            <ComponentU label="Name" value={e.name} />
            <ComponentU label="Username" value={e.username || "-"} />
            <ComponentU label="Role" value={e.role || "-"} />
          </section>
          <section className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="mb-4 flex items-center gap-3">
              <Lock size={20} />
              <h2 className="text-lg font-semibold">{"Change Password"}</h2>
            </div>
            <form onSubmit={y} className="space-y-3">
              <ComponentM
                value={p.current_password}
                onChange={(e) =>
                  w((s) => ({
                    ...s,
                    current_password: e,
                  }))
                }
                placeholder="Current password"
              />
              <ComponentM
                value={p.new_password}
                onChange={(e) =>
                  w((s) => ({
                    ...s,
                    new_password: e,
                  }))
                }
                placeholder="New password"
              />
              <ComponentM
                value={p.confirm_password}
                onChange={(e) =>
                  w((s) => ({
                    ...s,
                    confirm_password: e,
                  }))
                }
                placeholder="Confirm new password"
              />
              <button
                type="submit"
                disabled={x}
                className="flex w-full items-center justify-center gap-2 rounded bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
              >
                {x ? <LoaderCircle className="animate-spin" size={16} /> : null}
                {x ? "Updating..." : "Change Password"}
              </button>
            </form>
            {h && (
              <div className="mt-4 rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
                {h}
              </div>
            )}
            {b && (
              <div className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {b}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
function ComponentU(e) {
  let { label: s, value: r } = e;
  return (
    <div className="flex justify-between gap-3 border-b border-gray-100 py-3 text-sm last:border-b-0">
      <span className="text-gray-500 shrink-0">{s}</span>
      <span className="font-medium text-gray-950 text-right break-all">{r}</span>
    </div>
  );
}
function ComponentM(e) {
  let { value: s, onChange: r, placeholder: n } = e;
  return (
    <input
      type="password"
      value={s}
      onChange={(e) => r(e.target.value)}
      placeholder={n}
      className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-gray-500 focus:outline-none"
    />
  );
}
export default ClientSettings;
