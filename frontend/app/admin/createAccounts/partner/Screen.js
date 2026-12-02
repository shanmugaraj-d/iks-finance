"use client";

import { Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { default as WorkspaceHeader } from "../../../../components/WorkspaceHeader";
import { apiPost } from "../../../../components/api";
function CreatePartner() {
  let e = useRouter(),
    [t, r] = useState(""),
    [l, c] = useState(!1),
    [u, d] = useState({
      name: "",
      phone: "",
      email: "",
      password: "",
    }),
    [m, h] = useState(!1),
    [p, f] = useState(""),
    [x, g] = useState("");
  async function b(e) {
    (e.preventDefault(), h(!0), f(""), g(""));
    try {
      let e = await apiPost("/admin/partners/create", u);
      (f("Partner created: ".concat(e.partner_code)),
        d({
          name: "",
          phone: "",
          email: "",
          password: "",
        }));
    } catch (e) {
      g(e.message || "Failed to create partner");
    } finally {
      h(!1);
    }
  }
  return (
    useEffect(() => {
      let t = localStorage.getItem("role") || "";
      (r(t),
        c(!0),
        t && "ADMIN" !== t && e.replace("/admin/createAccounts/client"));
    }, [e]),
    (
      <Fragment>
        <WorkspaceHeader title="Create Partner" />
        {l && "ADMIN" === t ? (
          <div className="px-3 md:px-4">
            <div className="ik-card-pad max-w-xl mx-auto mt-6 bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4">{"Partner Details"}</h2>
            {p && <p className="mb-3 text-sm text-green-700">{p}</p>}
            {x && <p className="mb-3 text-sm text-red-600">{x}</p>}
            <form className="space-y-4" onSubmit={b}>
              <div>
                <label className="block text-sm font-medium mb-1">
                  {"Partner Name"}
                </label>
                <input
                  type="text"
                  required={!0}
                  value={u.name}
                  onChange={(e) =>
                    d((t) => ({
                      ...t,
                      name: e.target.value,
                    }))
                  }
                  placeholder="Enter partner name"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  {"Phone Number"}
                </label>
                <input
                  type="text"
                  required={!0}
                  value={u.phone}
                  onChange={(e) =>
                    d((t) => ({
                      ...t,
                      phone: e.target.value,
                    }))
                  }
                  placeholder="Enter phone number"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  {"Email"}
                </label>
                <input
                  type="email"
                  required={!0}
                  value={u.email}
                  onChange={(e) =>
                    d((t) => ({
                      ...t,
                      email: e.target.value,
                    }))
                  }
                  placeholder="Enter email"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  {"Password"}
                </label>
                <input
                  type="password"
                  required={!0}
                  value={u.password}
                  onChange={(e) =>
                    d((t) => ({
                      ...t,
                      password: e.target.value,
                    }))
                  }
                  placeholder="Enter password"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="submit"
                  disabled={m}
                  className="ik-btn-full-mobile px-4 py-2 text-sm rounded bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-70"
                >
                  {m ? "Creating..." : "Create Partner"}
                </button>
              </div>
            </form>
            </div>
          </div>
        ) : null}
      </Fragment>
    )
  );
}
export default CreatePartner;
