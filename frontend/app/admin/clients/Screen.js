"use client";

import { Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useEffect } from "react";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { default as WorkspaceHeader } from "../../../components/WorkspaceHeader";
import { default as DataTable } from "../../../components/DataTable";
import { apiGet } from "../../../components/api";
function o(e) {
  return Number(e || 0).toLocaleString("en-IN");
}
function ClientDirectory() {
  let e = useRouter(),
    [t, a] = useState(""),
    [d, u] = useState([]),
    [m, b] = useState([]),
    [f, y] = useState("All Clients"),
    [p, x] = useState(!0),
    [_, k] = useState("");
  (useEffect(() => {
    a(localStorage.getItem("role") || "");
  }, []),
    useEffect(() => {
      if (!t) return;
      let e = !0;
      return (
        (async function () {
          (x(!0), k(""));
          try {
            let a = await apiGet("/clients/all");
            if (!e) return;
            if ((u((null == a ? void 0 : a.clients) || []), "ADMIN" === t)) {
              let t = await apiGet("/admin/partners");
              if (!e) return;
              b(t || []);
            } else b([]);
          } catch (t) {
            if (!e) return;
            k(t.message || "Failed to load clients");
          } finally {
            e && x(!1);
          }
        })(),
        () => {
          e = !1;
        }
      );
    }, [t]));
  let g = useMemo(
      () =>
        Array.from(
          new Set(
            d
              .map((e) => e.district || e.city)
              .filter(Boolean)
              .map((e) => String(e).trim())
              .filter(Boolean),
          ),
        ).sort((e, t) => e.localeCompare(t)),
      [d],
    ),
    h = useMemo(
      () => [
        {
          key: "sno",
          label: "S.No",
          filter: "text",
        },
        {
          key: "client_code",
          label: "Client ID",
          filter: "text",
        },
        {
          key: "name",
          label: "Name",
          filter: "text",
        },
        {
          key: "phone",
          label: "Phone",
          filter: "text",
        },
        {
          key: "pan_number",
          label: "PAN",
          filter: "text",
        },
        {
          key: "aadhaar_number",
          label: "Aadhaar",
          filter: "text",
        },
        {
          key: "district",
          label: "District",
          filter: "select",
          options: g,
        },
        {
          key: "state",
          label: "State",
          filter: "text",
        },
        {
          key: "amount",
          label: "Amount",
          filter: "text",
        },
        {
          key: "due_amount",
          label: "Due Amt",
          filter: "text",
        },
        {
          key: "installments",
          label: "Installments",
          filter: "text",
        },
        {
          key: "balance",
          label: "Balance",
          filter: "text",
        },
        {
          key: "cibil",
          label: "CIBIL",
          filter: "text",
        },
        {
          key: "partner",
          label: "Partner",
          filter: "text",
        },
        {
          key: "category",
          label: "Category",
          filter: "select",
          options: ["finance", "loan", "chitfund"],
        },
        {
          key: "kyc_status",
          label: "KYC",
          filter: "select",
          options: [
            "Not Started",
            "Documents Pending",
            "Submitted",
            "Under Review",
            "Verified",
            "Rejected",
          ],
        },
        {
          key: "date",
          label: "Date",
          filter: "text",
        },
        {
          key: "status",
          label: "Status",
          type: "status",
          filter: "select",
          options: ["active", "closed", "pending", "no_account"],
        },
      ],
      [g],
    ),
    N = useMemo(
      () =>
        d
          .filter((e) => {
            let t = e.kyc_status || "Not Started";
            return "Active Clients" === f
              ? "active" === e.status
              : "KYC Pending" === f
                ? [
                    "Not Started",
                    "Documents Pending",
                    "Submitted",
                    "Under Review",
                  ].includes(t)
                : "KYC Verified" === f
                  ? "Verified" === t
                  : "KYC Rejected" !== f || "Rejected" === t;
          })
          .map((e, t) => ({
            id: e.client_id,
            client_id: e.client_id,
            client_code: e.client_code,
            partner_id: e.partner_id,
            sno: t + 1,
            name: e.name,
            phone: e.phone || e.mobile || "-",
            pan_number: e.pan_number || "-",
            aadhaar_number: e.aadhaar_number || "-",
            district: e.district || e.city || "-",
            state: e.state || "-",
            amount: o(e.principal_amount),
            due_amount: o(e.due_amount),
            installments: e.tenure_months ? "".concat(e.tenure_months, " dues") : "-",
            balance: o(e.balance),
            cibil: ""
              .concat(e.cibil_score || 650, " (")
              .concat(e.cibil_status || "New", ")"),
            partner: e.partner_name || "-",
            category: e.category,
            kyc_status: e.kyc_status || "Not Started",
            interest: e.roi,
            date: e.start_date || "-",
            notes: e.notes || "-",
            borrowed: o(e.borrowed_amount),
            status: e.status,
            account_code: e.account_code,
          })),
      [d, f],
    );
  return (
    <div>
      <WorkspaceHeader title="Clients" />
      <div className="ik-page-pad max-w-[99%] mx-auto mt-2 p-0">
        {_ && <p className="mb-3 text-sm text-red-600">{_}</p>}
        {p ? (
          <div className="flex flex-col items-center justify-center py-6">
            <div className="w-6 h-6 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin mb-2" />
            <p className="text-sm text-gray-600">{"Loading clients..."}</p>
          </div>
        ) : (
          <Fragment>
            <div className="flex flex-wrap gap-2 mb-3">
              {[
                "All Clients",
                "Active Clients",
                "KYC Pending",
                "KYC Verified",
                "KYC Rejected",
              ].map((e) => (
                <button
                  type="button"
                  onClick={() => y(e)}
                  className={"px-3 py-1.5 text-xs border ".concat(
                    f === e
                      ? "bg-gray-900 text-white border-gray-900"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50",
                  )}
                  key={e}
                >
                  {e}
                </button>
              ))}
            </div>
            <DataTable
              title="Client Accounts"
              columns={h}
              data={N}
              enablePartnerFilter={"ADMIN" === t}
              partnerOptions={m}
              onRowClick={(t) => {
                e.push("/admin/clients/kyc?client_id=".concat(t.client_id));
              }}
            />
          </Fragment>
        )}
      </div>
    </div>
  );
}
export default ClientDirectory;
