"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { createLucideIcon } from "lucide-react";
import { apiGet, apiPost, clearAccessToken } from "./api";

const BellIcon = createLucideIcon("bell", [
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

const CLIENT_LINKS = [
  { href: "/clients", label: "Dashboard" },
  { href: "/clients/transactions", label: "Transactions" },
  { href: "/clients/requests", label: "Requests" },
  { href: "/clients/kyc", label: "KYC" },
  { href: "/clients/settings", label: "Settings" },
];

function WorkspaceHeader({ title = "Dashboard" }) {
  const router = useRouter();
  const pathname = usePathname() || "";
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [storedRole] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("role") || "User" : "User",
  );
  const [profile, setProfile] = useState({
    name: "User",
    username: "",
    role: "",
  });
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  async function loadNotifications() {
    try {
      const res = await apiGet("/notifications");
      setNotifications(res?.notifications || []);
      setUnreadCount(res?.unread_count || 0);
    } catch {
      setNotifications([]);
      setUnreadCount(0);
    }
  }

  async function handleNotifClick(item) {
    if (!item?.is_read) {
      apiPost(`/notifications/${item.id}/read`, {}).catch(() => {});
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n)),
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    }
    setNotifOpen(false);
    const activeRole = profile.role || storedRole;
    if (item?.category === "application_request" && item?.application_request_id) {
      const url = `/admin/application-requests?request=${item.application_request_id}`;
      window.location.pathname.startsWith("/admin/application-requests")
        ? window.location.assign(url)
        : router.push(url);
    } else if (item?.category === "kyc") {
      const url =
        activeRole === "CLIENT"
          ? "/clients/kyc"
          : item.client_id
            ? `/admin/clients/kyc?client_id=${item.client_id}`
            : "/admin/clients";
      window.location.pathname === url.split("?")[0]
        ? window.location.assign(url)
        : router.push(url);
    } else if (item?.category === "due_reminder") {
      const url =
        activeRole === "CLIENT"
          ? "/clients/transactions"
          : item.client_id
            ? `/admin/due_payment/dues?client_id=${item.client_id}`
            : "/admin/due_payment";
      window.location.pathname === url.split("?")[0]
        ? window.location.assign(url)
        : router.push(url);
    }
  }

  useEffect(() => {
    let active = true;
    apiGet("/auth/me")
      .then((me) => {
        if (!active) return;
        setProfile({
          name: me?.name || "User",
          username: me?.username || "",
          role: me?.role || "",
        });
        loadNotifications();
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const effectiveRole = profile.role || storedRole;
  const isClientArea =
    pathname.startsWith("/clients") || effectiveRole === "CLIENT";
  const isAdminArea = pathname.startsWith("/admin");

  return (
    <div className="ik-sticky-header sticky top-0 z-30">
      <header className="ik-header-inner h-16 bg-white border-b border-gray-200 flex items-center justify-between gap-2 px-6">
        <div className="flex items-center gap-3 min-w-0">
          <h1
            className={
              "ik-header-brand text-lg font-semibold text-gray-800 " +
              (isAdminArea ? "is-admin" : "")
            }
          >
            {"IKS Finance"}
          </h1>
          <span
            className={
              "ik-header-sep text-gray-300 " + (isAdminArea ? "is-admin" : "")
            }
          >
            {"|"}
          </span>
          <span className="ik-header-title text-sm font-medium text-gray-600">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                loadNotifications();
              }}
              className="ik-icon-btn relative rounded p-2 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              title="Notifications"
              aria-label="Notifications"
            >
              <BellIcon size={18} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-red-600 px-1.5 text-center text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="ik-popover absolute right-0 top-10 z-50 w-80 rounded border border-gray-200 bg-white shadow-lg overflow-hidden">
                <div className="border-b border-gray-100 px-3 py-2 flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-900">
                    {"Notifications"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="ik-mobile-only text-xs text-gray-500 px-2 py-1"
                  >
                    {"Close"}
                  </button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length ? (
                    notifications.map((item) => (
                      <button
                        type="button"
                        onClick={() => handleNotifClick(item)}
                        className={
                          "block w-full border-b border-gray-100 px-3 py-3 text-left text-sm hover:bg-gray-50 " +
                          (item.is_read ? "bg-white" : "bg-blue-50")
                        }
                        key={item.id}
                      >
                        <p className="font-medium text-gray-900">{item.title}</p>
                        <p className="mt-1 text-xs leading-5 text-gray-600">
                          {item.message}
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
          <div className="flex items-center relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="ik-touch-btn text-sm text-gray-700 hover:text-gray-900 px-2.5 py-1.5 rounded hover:bg-gray-100 max-w-[140px] truncate"
            >
              {profile.name}
            </button>
            {menuOpen && (
              <div className="ik-popover absolute right-0 top-10 w-64 bg-white border border-gray-200 rounded shadow-lg z-50 overflow-hidden">
                <div className="px-3 py-2.5 border-b border-gray-100 text-xs text-gray-700 space-y-1">
                  <p className="truncate">
                    <span className="font-semibold">{"Name:"}</span>{" "}
                    {profile.name}
                  </p>
                  <p className="break-all">
                    <span className="font-semibold">{"Username:"}</span>{" "}
                    {profile.username || "-"}
                  </p>
                  <p>
                    <span className="font-semibold">{"Password:"}</span>
                    {" ********"}
                  </p>
                  <p>
                    <span className="font-semibold">{"Role:"}</span>{" "}
                    {effectiveRole}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    router.push(
                      effectiveRole === "CLIENT"
                        ? "/clients/settings"
                        : "/admin/settings",
                    );
                  }}
                  className="w-full text-left px-3 py-3 text-sm hover:bg-gray-50"
                >
                  {"Profile & Password"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAccessToken();
                    localStorage.removeItem("role");
                    router.push("/");
                  }}
                  className="w-full text-left px-3 py-3 text-sm hover:bg-gray-50 text-red-600 border-t border-gray-100"
                >
                  {"Logout"}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      {isClientArea && (
        <nav className="ik-client-nav-wrap" aria-label="Client navigation">
          <div className="ik-client-nav">
            {CLIENT_LINKS.map((link) => {
              const cleanPath = pathname.replace(/\/+$/, "") || "/";
              const active =
                link.href === "/clients"
                  ? cleanPath === "/clients"
                  : cleanPath.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={active ? "is-active" : ""}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}

export default WorkspaceHeader;
