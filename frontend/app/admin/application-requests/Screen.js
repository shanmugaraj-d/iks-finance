"use client";

import { Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useRef } from "react";
import { useEffect } from "react";
import { useCallback } from "react";
import { default as WorkspaceHeader } from "../../../components/WorkspaceHeader";
import { default as CreditScore } from "../../../components/CreditScore";
import { apiGet } from "../../../components/api";
import { apiPost } from "../../../components/api";
let c = (e) =>
    e
      ? Number(e).toLocaleString("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        })
      : "-",
  l = (e) => {
    let t = (null == e ? void 0 : e.cibil) || {};
    return !1 === t.eligible
      ? "Rejected because CIBIL score "
          .concat(t.score, " is below the required ")
          .concat(t.threshold, ". ")
          .concat(t.reason || "")
          .trim()
      : "";
  };
function ApplicationRequests() {
  let [e, t] = useState([]),
    [r, d] = useState(!0),
    [u, m] = useState(""),
    [h, p] = useState({}),
    [x, g] = useState(""),
    [f, b] = useState(""),
    [y, v] = useState(""),
    w = useRef({});
  useEffect(() => {
    v(new URLSearchParams(window.location.search).get("request") || "");
  }, []);
  let j = useCallback(async () => {
    (d(!0), b(""));
    try {
      let e = new URLSearchParams(window.location.search),
        r = y || (null == e ? void 0 : e.get("request")) || "",
        n = await apiGet("/application-requests"),
        s = (null == n ? void 0 : n.requests) || [];
      if (r && !s.some((e) => String(e.id) === String(r))) {
        let e = await apiGet("/application-requests/".concat(r));
        (null == e ? void 0 : e.request) && (s = [e.request, ...s]);
      }
      t(s);
    } catch (e) {
      b(e.message || "Failed to load application requests");
    } finally {
      d(!1);
    }
  }, [y]);
  async function N(e) {
    (g(""), b(""));
    try {
      m("approve-".concat(e.id));
      let t = await apiPost(
        "/application-requests/".concat(e.id, "/approve"),
        {},
      );
      (g((null == t ? void 0 : t.message) || "Application approved"),
        await j());
    } catch (e) {
      b(e.message || "Failed to approve request");
    } finally {
      m("");
    }
  }
  async function _(e) {
    (g(""), b(""));
    try {
      m("reject-".concat(e.id));
      let t = await apiPost("/application-requests/".concat(e.id, "/reject"), {
        reason: h[e.id] || l(e),
      });
      (g((null == t ? void 0 : t.message) || "Application rejected"),
        await j());
    } catch (e) {
      b(e.message || "Failed to reject request");
    } finally {
      m("");
    }
  }
  return (
    useEffect(() => {
      j();
    }, [j]),
    useEffect(() => {
      var t;
      y &&
        e.length &&
        (null === (t = w.current[y]) ||
          void 0 === t ||
          t.scrollIntoView({
            behavior: "smooth",
            block: "center",
          }));
    }, [y, e]),
    (
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <WorkspaceHeader title="New Requests" />
        <main className="ik-page-pad mx-auto max-w-7xl px-4 py-6">
          {x && (
            <p className="mb-3 rounded border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              {x}
            </p>
          )}
          {f && (
            <p className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {f}
            </p>
          )}
          {r ? (
            <p className="rounded border bg-white p-4 text-sm text-gray-600">
              {"Loading requests..."}
            </p>
          ) : (
            <div className="space-y-4">
              {e.length ? (
                e.map((e) => {
                  var t, r, s, a;
                  let o = "pending" === e.status,
                    d =
                      null === (t = e.cibil) || void 0 === t
                        ? void 0
                        : t.eligible;
                  return (
                    <section
                      ref={(t) => {
                        t && (w.current[e.id] = t);
                      }}
                      className={"rounded-lg border bg-white p-4 ".concat(
                        String(e.id) === String(y)
                          ? "border-blue-500 ring-2 ring-blue-100"
                          : "border-gray-200",
                      )}
                      key={e.id}
                    >
                      <div className="grid gap-4 lg:grid-cols-[1fr_260px_320px]">
                        <div>
                          <p className="text-sm text-gray-500">
                            {"Request #"}
                            {e.id}
                          </p>
                          <h2 className="text-lg font-semibold capitalize">
                            {e.request_type}
                          </h2>
                          <p className="text-sm text-gray-600">
                            {e.client_name}
                            {" ("}
                            {e.client_code}
                            {")"}
                          </p>
                          <p className="text-sm text-gray-600">
                            {"Partner: "}
                            {e.partner_name || "-"}
                          </p>
                          <p className="text-sm text-gray-600">
                            {"Amount: "}
                            {c(e.amount)}
                          </p>
                          <p className="mt-1 text-sm text-gray-600">
                            {"Status: "}
                            <span className="capitalize">{e.status}</span>
                          </p>
                          {e.notes && (
                            <p className="mt-2 text-sm text-gray-600">
                              {"Notes: "}
                              {e.notes}
                            </p>
                          )}
                          {e.rejection_reason && (
                            <p className="mt-2 text-sm text-red-700">
                              {"Reason: "}
                              {e.rejection_reason}
                            </p>
                          )}
                        </div>
                        <CreditScore
                          score={
                            null === (r = e.cibil) || void 0 === r
                              ? void 0
                              : r.score
                          }
                          status={
                            null === (s = e.cibil) || void 0 === s
                              ? void 0
                              : s.status
                          }
                          reason={
                            null === (a = e.cibil) || void 0 === a
                              ? void 0
                              : a.reason
                          }
                        />
                        <div className="space-y-3">
                          {o ? (
                            <Fragment>
                              <button
                                type="button"
                                disabled={!d || !!u}
                                onClick={() => N(e)}
                                className="w-full rounded bg-green-700 px-3 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {u === "approve-".concat(e.id)
                                  ? "Approving..."
                                  : "Approve"}
                              </button>
                              {!d && (
                                <p className="text-xs text-red-700">
                                  {
                                    "Approval blocked because score is below 650. Reject with a reason."
                                  }
                                </p>
                              )}
                              <textarea
                                rows={3}
                                value={h[e.id] || ""}
                                onChange={(t) =>
                                  p((r) => ({
                                    ...r,
                                    [e.id]: t.target.value,
                                  }))
                                }
                                placeholder={l(e) || "Rejection reason"}
                                className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
                              />
                              <button
                                type="button"
                                disabled={!!u}
                                onClick={() => _(e)}
                                className="w-full rounded border border-red-700 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                              >
                                {u === "reject-".concat(e.id)
                                  ? "Rejecting..."
                                  : "Reject"}
                              </button>
                            </Fragment>
                          ) : (
                            <p className="rounded bg-gray-100 px-3 py-2 text-sm capitalize text-gray-700">
                              {e.status}
                            </p>
                          )}
                        </div>
                      </div>
                    </section>
                  );
                })
              ) : (
                <p className="rounded border bg-white p-4 text-sm text-gray-600">
                  {"No application requests found."}
                </p>
              )}
            </div>
          )}
        </main>
      </div>
    )
  );
}
export default ApplicationRequests;
