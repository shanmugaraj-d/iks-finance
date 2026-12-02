"use client";

import { useState } from "react";
import { useEffect } from "react";
import { default as WorkspaceHeader } from "../../../components/WorkspaceHeader";
import { default as CreditScore } from "../../../components/CreditScore";
import { apiGet } from "../../../components/api";
let c = (e) =>
  e
    ? Number(e).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      })
    : "-";
function MyRequests() {
  let [e, t] = useState([]),
    [r, l] = useState(!0),
    [u, d] = useState("");
  return (
    useEffect(() => {
      let e = !0;
      return (
        apiGet("/application-requests")
          .then((r) => {
            e && t((null == r ? void 0 : r.requests) || []);
          })
          .catch((t) => {
            e && d(t.message || "Failed to load request history");
          })
          .finally(() => {
            e && l(!1);
          }),
        () => {
          e = !1;
        }
      );
    }, []),
    (
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <WorkspaceHeader title="Request History" />
        <main className="ik-page-pad mx-auto max-w-6xl px-4 py-6">
          {r ? (
            <p className="rounded border bg-white p-4 text-sm text-gray-600">
              {"Loading requests..."}
            </p>
          ) : u ? (
            <p className="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {u}
            </p>
          ) : (
            <div className="space-y-3">
              {e.length ? (
                e.map((e) => {
                  var t, r;
                  return (
                    <section
                      className="rounded-lg border border-gray-200 bg-white p-4"
                      key={e.id}
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                        <div>
                          <p className="text-sm text-gray-500">
                            {"Request #"}
                            {e.id}
                          </p>
                          <h2 className="text-lg font-semibold capitalize">
                            {e.request_type}
                          </h2>
                          <p className="text-sm text-gray-600">
                            {"Amount: "}
                            {c(e.amount)}
                          </p>
                          <p className="text-sm text-gray-600">
                            {"Status: "}
                            <span className="capitalize">{e.status}</span>
                          </p>
                          {e.rejection_reason && (
                            <p className="mt-2 text-sm text-red-700">
                              {"Reason: "}
                              {e.rejection_reason}
                            </p>
                          )}
                        </div>
                        <CreditScore
                          compact={!0}
                          score={
                            null === (t = e.cibil) || void 0 === t
                              ? void 0
                              : t.score
                          }
                          status={
                            null === (r = e.cibil) || void 0 === r
                              ? void 0
                              : r.status
                          }
                        />
                      </div>
                    </section>
                  );
                })
              ) : (
                <p className="rounded border bg-white p-4 text-sm text-gray-600">
                  {"No application requests yet."}
                </p>
              )}
            </div>
          )}
        </main>
      </div>
    )
  );
}
export default MyRequests;
