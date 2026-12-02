"use client";

import { useState } from "react";
import { useCallback } from "react";
import { useEffect } from "react";
import { default as WorkspaceHeader } from "../../../components/WorkspaceHeader";
import { apiGet } from "../../../components/api";
import { assetUrl } from "../../../components/api";
let o = new Set([
  "Signed Agreement",
  "Security Cheque",
  "Collateral Document",
  "Promissory Note",
  "Guarantor Document",
]);
function MyKyc() {
  var e;
  let [t, r] = useState(null),
    [l, h] = useState([]),
    [f, p] = useState(!0),
    [g, y] = useState(""),
    b = useCallback(async (e) => {
      let [t, n] = await Promise.all([
        apiGet("/clients/".concat(e, "/kyc")),
        apiGet("/clients/".concat(e, "/kyc/logs")),
      ]);
      (r(t), h((null == n ? void 0 : n.logs) || []));
    }, []);
  useEffect(() => {
    let e = !0;
    return (
      (async function () {
        try {
          (p(!0), y(""));
          let t = await apiGet("/auth/me");
          if (
            (null == t ? void 0 : t.role) !== "CLIENT" ||
            !(null == t ? void 0 : t.client_id)
          )
            throw Error(
              "This page is available only for client login accounts.",
            );
          if (!e) return;
          await b(t.client_id);
        } catch (t) {
          e && y(t.message || "Failed to load KYC status");
        } finally {
          e && p(!1);
        }
      })(),
      () => {
        e = !1;
      }
    );
  }, [b]);
  let v = (null == t ? void 0 : t.documents) || [],
    j = v.filter((e) => !o.has(e.document_type)),
    N = v.filter((e) => o.has(e.document_type));
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <WorkspaceHeader title="KYC Status" />
      <main className="ik-page-pad mx-auto max-w-5xl px-4 py-6">
        {f ? (
          <ComponentX>{"Loading KYC status..."}</ComponentX>
        ) : g ? (
          <ComponentX tone="error">{g}</ComponentX>
        ) : (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
              <div className="ik-card-pad flex flex-col gap-4 border-b border-gray-100 p-5 md:flex-row md:items-center">
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <ComponentC
                    src={null == t ? void 0 : t.photo_data_url}
                    name={null == t ? void 0 : t.name}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-gray-500">
                      {null == t ? void 0 : t.client_code}
                    </p>
                    <h1 className="text-xl md:text-2xl font-semibold text-gray-950 break-words">
                      {null == t ? void 0 : t.name}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 break-words">
                      {(null == t ? void 0 : t.phone) || "-"}
                      {" · "}
                      {(null == t ? void 0 : t.partner_name) || "No partner"}
                    </p>
                  </div>
                </div>
                <ComponentD status={null == t ? void 0 : t.kyc_status} />
              </div>
              <div className="grid gap-3 p-5 md:grid-cols-2">
                <ComponentM
                  label="PAN Number"
                  value={null == t ? void 0 : t.pan_number}
                />
                <ComponentM
                  label="Aadhaar Number"
                  value={null == t ? void 0 : t.aadhaar_number}
                />
                <ComponentM
                  label="Remarks"
                  value={null == t ? void 0 : t.kyc_remarks}
                />
                <ComponentM
                  label="Rejection / Document Reason"
                  value={null == t ? void 0 : t.kyc_rejection_reason}
                />
              </div>
            </section>
            <section className="rounded-lg border border-gray-200 bg-white p-5">
              <h2 className="text-base font-semibold">
                {"Uploaded Documents"}
              </h2>
              <ComponentU title="KYC Documents" documents={j} />
              <ComponentU title="Security Documents" documents={N} />
              <div className="hidden">
                {(
                  null == t
                    ? void 0
                    : null === (e = t.documents) || void 0 === e
                      ? void 0
                      : e.length
                ) ? (
                  t.documents.map((e) => (
                    <div
                      className="flex flex-col gap-2 px-3 py-3 text-sm md:flex-row md:items-center md:justify-between"
                      key={e.id}
                    >
                      <div>
                        <p className="font-medium text-gray-950">
                          {e.document_name}
                        </p>
                        <p className="text-gray-500">
                          {e.document_type}
                          {" \xb7 "}
                          {e.file_name}
                        </p>
                      </div>
                      <a
                        href={assetUrl(e.data_url)}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-blue-700 hover:underline"
                      >
                        {"View"}
                      </a>
                    </div>
                  ))
                ) : (
                  <p className="px-3 py-4 text-sm text-gray-500">
                    {"No documents uploaded yet."}
                  </p>
                )}
              </div>
            </section>
            <section className="rounded-lg border border-gray-200 bg-white p-5">
              <h2 className="text-base font-semibold">{"KYC Activity Log"}</h2>
              <div className="mt-4 space-y-3">
                {l.length ? (
                  l.map((e) => {
                    var t;
                    return (
                      <div
                        className="rounded border border-gray-200 p-3"
                        key={e.id}
                      >
                        <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                          <p className="text-sm font-medium capitalize text-gray-950">
                            {(e.action || "").replaceAll("_", " ")}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(t = e.created_at)
                              ? new Date(t).toLocaleString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : "-"}
                          </p>
                        </div>
                        <p className="mt-1 text-sm text-gray-700">
                          {e.message || e.status}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <p className="rounded border border-gray-200 px-3 py-4 text-sm text-gray-500">
                    {"No KYC activity yet."}
                  </p>
                )}
              </div>
            </section>
            <div className="flex justify-end">
              <a
                href="/clients"
                className="ik-btn-full-mobile inline-flex items-center rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
              >
                {"Upload More Documents"}
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
function ComponentC(e) {
  let { src: t, name: r } = e;
  return t ? (
    <img
      src={assetUrl(t)}
      alt={r || "Client"}
      className="h-20 w-20 md:h-24 md:w-24 rounded border border-gray-200 object-cover shrink-0"
    />
  ) : (
    <div className="flex h-20 w-20 md:h-24 md:w-24 items-center justify-center rounded border border-gray-200 bg-gray-100 text-2xl font-semibold text-gray-500 shrink-0">
      {(r || "C").slice(0, 1).toUpperCase()}
    </div>
  );
}
function ComponentD(e) {
  let { status: t } = e,
    r =
      "Verified" === t
        ? "border-green-200 bg-green-50 text-green-700"
        : "Rejected" === t
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-amber-200 bg-amber-50 text-amber-700";
  return (
    <span
      className={"w-fit rounded border px-3 py-1 text-sm font-medium ".concat(
        r,
      )}
    >
      {t || "Not Started"}
    </span>
  );
}
function ComponentU(e) {
  let { title: t, documents: r } = e;
  return (
    <div className="mt-4">
      <h3 className="mb-2 text-sm font-semibold text-gray-800">{t}</h3>
      <div className="divide-y divide-gray-100 rounded border border-gray-200">
        {r.length ? (
          r.map((e) => (
            <div
              className="flex flex-col gap-2 px-3 py-3 text-sm md:flex-row md:items-center md:justify-between"
              key={e.id}
            >
              <div className="min-w-0">
                <p className="font-medium text-gray-950 break-words">{e.document_name}</p>
                <p className="text-gray-500 break-words">
                  {e.document_type}
                  {" - "}
                  {e.file_name}
                </p>
              </div>
              <a
                href={assetUrl(e.data_url)}
                target="_blank"
                rel="noreferrer"
                className="ik-touch-btn w-fit rounded border border-blue-200 px-3 py-1.5 font-medium text-blue-700 hover:bg-blue-50 shrink-0"
              >
                {"View"}
              </a>
            </div>
          ))
        ) : (
          <p className="px-3 py-4 text-sm text-gray-500">
            {"No documents uploaded yet."}
          </p>
        )}
      </div>
    </div>
  );
}
function ComponentM(e) {
  let { label: t, value: r } = e;
  return (
    <div className="rounded border border-gray-200 px-3 py-2">
      <p className="text-xs text-gray-500">{t}</p>
      <p className="mt-1 text-sm font-medium text-gray-900">{r || "-"}</p>
    </div>
  );
}
function ComponentX(e) {
  let { children: t, tone: r = "default" } = e;
  return (
    <div
      className={"rounded-lg border p-4 text-sm ".concat(
        "error" === r
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-gray-200 bg-white text-gray-600",
      )}
    >
      {t}
    </div>
  );
}
export default MyKyc;
