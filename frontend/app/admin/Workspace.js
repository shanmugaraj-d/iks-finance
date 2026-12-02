"use client";

import { useState } from "react";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { apiGet } from "../../components/api";
import { clearAccessToken } from "../../components/api";
import { DateRangeProvider } from "../../components/DateRangeContext";
import { default as Link } from "next/link";
import { Menu, X, createLucideIcon } from "lucide-react";
let ComponentD = createLucideIcon("chevron-down", [
    [
      "path",
      {
        d: "m6 9 6 6 6-6",
        key: "qrunsl",
      },
    ],
  ]),
  ComponentH = createLucideIcon("chevron-right", [
    [
      "path",
      {
        d: "m9 18 6-6-6-6",
        key: "mthhwq",
      },
    ],
  ]);
function ComponentU(e) {
  let { role: t = "", onClose } = e,
    n = usePathname(),
    i = "ADMIN" === t,
    [c, o] = useState({
      main: !0,
      create: !0,
      reports: !0,
      system: !0,
    });
  function l(e) {
    o((t) => ({
      ...t,
      [e]: !t[e],
    }));
  }
  return (
    <aside className="ik-admin-aside hidden min-h-screen w-[240px] shrink-0 border-r border-gray-800 bg-gray-950 text-white md:block">
      <div className="flex items-center justify-between border-b border-gray-800 px-5 py-5">
        <div>
          <h2 className="text-lg font-semibold">{"IKS Finance"}</h2>
          <p className="mt-1 text-xs uppercase tracking-wide text-gray-400">
            {t || "User"}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="ik-drawer-close"
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>
      <nav className="space-y-5 px-3 py-4 text-sm">
        <ComponentM title="Main" open={c.main} onToggle={() => l("main")}>
          <ComponentX href="/admin" active={"/admin" === n}>
            {"Dashboard"}
          </ComponentX>
          {i && (
            <ComponentX
              href="/admin/partners"
              active={n.startsWith("/admin/partners")}
            >
              {"Partners"}
            </ComponentX>
          )}
          <ComponentX
            href="/admin/clients"
            active={n.startsWith("/admin/clients")}
          >
            {"Clients"}
          </ComponentX>
          <ComponentX
            href="/admin/due_payment"
            active={n.startsWith("/admin/due_payment")}
          >
            {"Due Payments"}
          </ComponentX>
          <ComponentX
            href="/admin/application-requests"
            active={n.startsWith("/admin/application-requests")}
          >
            {"New Requests"}
          </ComponentX>
        </ComponentM>
        {(i || "PARTNER" === t) && (
          <ComponentM
            title="Create Account"
            open={c.create}
            onToggle={() => l("create")}
          >
            <ComponentX
              href="/admin/createAccounts/client"
              active={"/admin/createAccounts/client" === n}
            >
              {"Create Client"}
            </ComponentX>
            {i && (
              <ComponentX
                href="/admin/createAccounts/partner"
                active={"/admin/createAccounts/partner" === n}
              >
                {"Create Partner"}
              </ComponentX>
            )}
          </ComponentM>
        )}
        <ComponentM
          title="Reports"
          open={c.reports}
          onToggle={() => l("reports")}
        >
          <ComponentX href="/admin/reports?category=summary" active={!1}>
            {"Report Summary"}
          </ComponentX>
          <ComponentX href="/admin/reports?category=finance" active={!1}>
            {"Finance"}
          </ComponentX>
          <ComponentX href="/admin/reports?category=loan" active={!1}>
            {"Loan"}
          </ComponentX>
          <ComponentX href="/admin/reports?category=chitfund" active={!1}>
            {"Chitfund"}
          </ComponentX>
        </ComponentM>
        <ComponentM title="System" open={c.system} onToggle={() => l("system")}>
          {i && (
            <ComponentX
              href="/admin/createAccounts/invest_withdraw"
              active={"/admin/createAccounts/invest_withdraw" === n}
            >
              {"Invest / Withdraw"}
            </ComponentX>
          )}
          <ComponentX
            href="/admin/completed-accounts"
            active={n.startsWith("/admin/completed-accounts")}
          >
            {"Completed Accounts"}
          </ComponentX>
          <ComponentX
            href="/admin/settings"
            active={n.startsWith("/admin/settings")}
          >
            {"Settings"}
          </ComponentX>
        </ComponentM>
      </nav>
    </aside>
  );
}
function ComponentM(e) {
  let { title: t, children: n, open: a, onToggle: s } = e;
  return (
    <div>
      <button
        type="button"
        onClick={s}
        className="mb-2 flex w-full items-center justify-between rounded px-2 py-1 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500 hover:bg-gray-900 hover:text-gray-300"
      >
        <span>{t}</span>
        {a ? <ComponentD size={14} /> : <ComponentH size={14} />}
      </button>
      {a && <ul className="space-y-1">{n}</ul>}
    </div>
  );
}
function ComponentX(e) {
  let { href: t, active: n, children: a } = e;
  return (
    <li>
      <Link
        className={"block rounded px-3 py-2 ".concat(
          n
            ? "bg-gray-800 text-white"
            : "text-gray-300 hover:bg-gray-900 hover:text-white",
        )}
        href={t}
      >
        {a}
      </Link>
    </li>
  );
}
function AdminWorkspace(e) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = usePathname();
  useEffect(() => setMobileOpen(false), [location]);
  let { children: t } = e,
    n = useRouter(),
    [o, l] = useState("checking"),
    [d, h] = useState("");
  return (useEffect(() => {
    let e = !0;
    return (
      (async function () {
        try {
          let t = await apiGet("/auth/me");
          if (!e) return;
          let n = (null == t ? void 0 : t.role) || "";
          (h(n),
            localStorage.setItem("role", n),
            l("CLIENT" === n ? "forbidden" : "allowed"));
        } catch (t) {
          if (!e) return;
          (clearAccessToken(), localStorage.removeItem("role"), n.replace("/"));
        }
      })(),
      () => {
        e = !1;
      }
    );
  }, [n]),
  "checking" === o) ? (
    <DateRangeProvider>
      <div className="min-h-screen bg-gray-50 p-6 text-sm text-gray-600">
        {"Checking access..."}
      </div>
    </DateRangeProvider>
  ) : "forbidden" === o ? (
    <DateRangeProvider>
      <ComponentF role={d} onGoClient={() => n.replace("/clients")} />
    </DateRangeProvider>
  ) : (
    <DateRangeProvider>
      <div
        className={
          "workspace-layout flex min-h-screen bg-gray-50 " +
          (mobileOpen ? "nav-mobile-open" : "")
        }
      >
        <div className="ik-admin-topbar">
          <button
            className="ik-admin-menu-btn"
            type="button"
            aria-expanded={mobileOpen}
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={18} />
            <span>{"Menu"}</span>
          </button>
          <span className="font-semibold text-base tracking-tight">
            {"IKS Finance"}
          </span>
          <span className="text-[11px] uppercase tracking-wide px-2 py-1 rounded bg-gray-800 text-gray-300">
            {d || "Staff"}
          </span>
        </div>
        {mobileOpen && (
          <div
            className="ik-admin-backdrop"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}
        <ComponentU role={d} onClose={() => setMobileOpen(false)} />
        <div className="min-w-0 flex-1">{t}</div>
      </div>
    </DateRangeProvider>
  );
}
function ComponentF(e) {
  let { role: t, onGoClient: n } = e;
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold">{"IKS Finance"}</h1>
          <span className="text-gray-300">{"|"}</span>
          <span className="text-sm font-medium text-gray-600">
            {"Forbidden"}
          </span>
        </div>
        <span className="text-sm text-gray-600">{t || "User"}</span>
      </header>
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl items-center justify-center px-4">
        <section className="w-full rounded-lg border border-red-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium uppercase tracking-wide text-red-600">
            {"403 Forbidden"}
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-gray-950">
            {"You cannot access admin pages"}
          </h2>
          <p className="mt-3 text-sm leading-6 text-gray-600">
            {
              "This login is a client account. Client users can view their own dashboard, pay dues, upload KYC documents, and change their password from the client area only."
            }
          </p>
          <button
            type="button"
            onClick={n}
            className="mt-5 rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            {"Go to Client Dashboard"}
          </button>
        </section>
      </main>
    </div>
  );
}
export default AdminWorkspace;
