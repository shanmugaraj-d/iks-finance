"use client";

import { useState } from "react";
import { useCallback } from "react";
import { useEffect } from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { default as WorkspaceHeader } from "../../../../components/WorkspaceHeader";
import { apiGet } from "../../../../components/api";
import { apiPost } from "../../../../components/api";
import { assetUrl } from "../../../../components/api";
let c = [
    "PAN Card",
    "Aadhaar Card",
    "Passbook",
    "Cancelled Cheque",
    "Salary Slip",
    "Income Proof",
    "Address Proof",
    "GST Certificate",
    "Utility Bill",
    "Signed Agreement",
    "Security Cheque",
    "Collateral Document",
    "Promissory Note",
    "Guarantor Document",
    "Other",
  ],
  l = new Set([
    "Signed Agreement",
    "Security Cheque",
    "Collateral Document",
    "Promissory Note",
    "Guarantor Document",
  ]),
  d = [
    "Not Started",
    "Documents Pending",
    "Submitted",
    "Under Review",
    "Verified",
    "Rejected",
  ];
function ComponentU() {
  let e = useSearchParams().get("client_id"),
    [t, r] = useState(null),
    [u, m] = useState(!0),
    [v, N] = useState(""),
    [w, _] = useState(""),
    [k, C] = useState({
      kyc_status: "Not Started",
      verified_by: "",
      verification_date: "",
      remarks: "",
      rejection_reason: "",
    }),
    [S, P] = useState({
      document_name: "",
      document_type: "PAN Card",
      file: null,
    }),
    D = useCallback(async () => {
      (m(!0), N(""));
      try {
        let t = await apiGet("/clients/".concat(e, "/kyc"));
        (r(t),
          C({
            kyc_status: t.kyc_status || "Not Started",
            verified_by: t.kyc_verified_by || "",
            verification_date: t.kyc_verification_date || "",
            remarks: t.kyc_remarks || "",
            rejection_reason: t.kyc_rejection_reason || "",
          }));
      } catch (e) {
        N(e.message || "Failed to load KYC");
      } finally {
        m(!1);
      }
    }, [e]);
  async function R() {
    if (
      (_(""), N(""), !S.document_name.trim() || !S.document_type || !S.file)
    ) {
      N("Document name, type, and file are required");
      return;
    }
    if (!["application/pdf", "image/jpeg", "image/png"].includes(S.file.type)) {
      N("Only PDF, JPG, JPEG, and PNG files are allowed");
      return;
    }
    if (S.file.size > 10485760) {
      N("Document must be 10 MB or smaller");
      return;
    }
    try {
      let t = await j(S.file);
      (await apiPost("/clients/".concat(e, "/kyc/documents"), {
        ...t,
        document_name: S.document_name.trim(),
        document_type: S.document_type,
      }),
        P({
          document_name: "",
          document_type: "PAN Card",
          file: null,
        }),
        _("Document uploaded successfully"),
        D());
    } catch (e) {
      N(e.message || "Failed to upload document");
    }
  }
  async function T(t, r, n) {
    if (r)
      try {
        let a = await j(r);
        (await apiPost(
          "/clients/".concat(e, "/kyc/documents/").concat(t, "/replace"),
          {
            ...a,
            document_name: n.document_name,
            document_type: n.document_type,
          },
        ),
          _("Document replaced successfully"),
          D());
      } catch (e) {
        N(e.message || "Failed to replace document");
      }
  }
  async function E(t) {
    try {
      (await apiPost(
        "/clients/".concat(e, "/kyc/documents/").concat(t, "/delete"),
        {},
      ),
        _("Document deleted successfully"),
        D());
    } catch (e) {
      N(e.message || "Failed to delete document");
    }
  }
  async function A() {
    let t =
        arguments.length > 0 && void 0 !== arguments[0]
          ? arguments[0]
          : k.kyc_status,
      r = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {};
    (_(""), N(""));
    let n = {
      ...k,
      ...r,
      kyc_status: t,
    };
    if ("Rejected" === t && !(n.rejection_reason || n.remarks || "").trim()) {
      N("Reject KYC needs a reason or remark");
      return;
    }
    if (
      "Documents Pending" === t &&
      !(n.remarks || n.rejection_reason || "").trim()
    ) {
      N("Request more documents needs a remark explaining what to upload");
      return;
    }
    try {
      (await apiPost("/clients/".concat(e, "/kyc/status"), {
        ...n,
        verification_date: n.verification_date || null,
      }),
        _("KYC status updated successfully"),
        D());
    } catch (e) {
      N(e.message || "Failed to update KYC status");
    }
  }
  useEffect(() => {
    e && D();
  }, [e, D]);
  let L = (null == t ? void 0 : t.documents) || [],
    U = L.filter((e) => !l.has(e.document_type)),
    q = L.filter((e) => l.has(e.document_type));
  return (
    <div>
      <WorkspaceHeader title="Client KYC" />
      <div className="ik-page-pad mx-auto mt-6 max-w-6xl px-4 pb-8">
        {u ? (
          <p className="rounded border border-gray-200 bg-white p-4 text-sm text-gray-600">
            {"Loading KYC..."}
          </p>
        ) : e ? (
          v && !t ? (
            <p className="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {v}
            </p>
          ) : (
            <div className="space-y-5">
              {w && (
                <p className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 px-3 py-2">
                  {w}
                </p>
              )}
              {v && (
                <p className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2">
                  {v}
                </p>
              )}
              <section className="ik-card-pad rounded-lg border border-gray-200 bg-white p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-center">
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <ComponentF src={t.photo_data_url} name={t.name} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-gray-500">
                        {t.client_code || t.client_id}
                      </p>
                      <h1 className="text-xl md:text-2xl font-semibold text-gray-950 break-words">
                        {t.name}
                      </h1>
                      <p className="mt-1 text-sm text-gray-600 break-words">
                        {t.phone || "-"}
                        {" · "}
                        {t.partner_name || "No partner"}
                      </p>
                    </div>
                  </div>
                  <ComponentG status={t.kyc_status} />
                </div>
                <div className="mt-5 grid grid-cols-1 gap-3 text-sm md:grid-cols-3">
                  <ComponentH label="PAN Number" value={t.pan_number} />
                  <ComponentH label="Aadhaar Number" value={t.aadhaar_number} />
                  <ComponentH label="Email" value={t.email} />
                </div>
              </section>
              <section className="rounded-lg border border-gray-200 bg-white p-5">
                <ComponentP title="Uploaded Documents" />
                <ComponentX
                  title="KYC Documents"
                  documents={U}
                  replaceDocument={T}
                  deleteDocument={E}
                />
                <ComponentX
                  title="Security Documents"
                  documents={q}
                  replaceDocument={T}
                  deleteDocument={E}
                />
              </section>
              <section className="rounded-lg border border-gray-200 bg-white p-5">
                <ComponentP title="Upload Additional Documents" />
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <ComponentB
                    label="Document Name"
                    value={S.document_name}
                    onChange={(e) =>
                      P((t) => ({
                        ...t,
                        document_name: e,
                      }))
                    }
                  />
                  <ComponentY
                    label="Document Type"
                    value={S.document_type}
                    options={c}
                    onChange={(e) =>
                      P((t) => ({
                        ...t,
                        document_type: e,
                      }))
                    }
                  />
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">
                      {"File Upload"}
                    </label>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) =>
                        P((t) => {
                          var r;
                          return {
                            ...t,
                            file:
                              (null === (r = e.target.files) || void 0 === r
                                ? void 0
                                : r[0]) || null,
                          };
                        })
                      }
                      className="w-full text-sm border border-gray-300 px-3 py-2"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={R}
                    className="md:col-span-4 px-3 py-2 text-sm border border-gray-300 hover:bg-gray-50"
                  >
                    {"Upload Document"}
                  </button>
                </div>
              </section>
              <section className="rounded-lg border border-gray-200 bg-white p-5">
                <ComponentP title="Verification" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ComponentY
                    label="KYC Status"
                    value={k.kyc_status}
                    options={d}
                    onChange={(e) =>
                      C((t) => ({
                        ...t,
                        kyc_status: e,
                      }))
                    }
                  />
                  <ComponentB
                    label="Verified By"
                    value={k.verified_by}
                    onChange={(e) =>
                      C((t) => ({
                        ...t,
                        verified_by: e,
                      }))
                    }
                  />
                  <ComponentB
                    label="Verification Date"
                    type="date"
                    value={k.verification_date || ""}
                    onChange={(e) =>
                      C((t) => ({
                        ...t,
                        verification_date: e,
                      }))
                    }
                  />
                  <ComponentB
                    label="Rejection Reason"
                    value={k.rejection_reason}
                    onChange={(e) =>
                      C((t) => ({
                        ...t,
                        rejection_reason: e,
                      }))
                    }
                  />
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">
                      {"Remarks"}
                    </label>
                    <textarea
                      rows="3"
                      value={k.remarks}
                      onChange={(e) =>
                        C((t) => ({
                          ...t,
                          remarks: e.target.value,
                        }))
                      }
                      className="w-full border border-gray-300 px-3 py-2"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-2 mt-5">
                  <button
                    type="button"
                    onClick={() => A("Verified")}
                    className="ik-btn-full-mobile px-4 py-2 text-sm bg-green-700 text-white rounded"
                  >
                    {"Approve KYC"}
                  </button>
                  <button
                    type="button"
                    onClick={() => A("Rejected")}
                    className="ik-btn-full-mobile px-4 py-2 text-sm bg-red-700 text-white rounded"
                  >
                    {"Reject KYC"}
                  </button>
                  <button
                    type="button"
                    onClick={function () {
                      let e =
                        k.remarks ||
                        "Please upload more supporting documents for KYC verification.";
                      (C((t) => ({
                        ...t,
                        kyc_status: "Documents Pending",
                        remarks: e,
                      })),
                        A("Documents Pending", {
                          remarks: e,
                        }));
                    }}
                    className="ik-btn-full-mobile px-4 py-2 text-sm border border-amber-500 text-amber-700 rounded"
                  >
                    {"Request More Documents"}
                  </button>
                  <button
                    type="button"
                    onClick={() => A()}
                    className="ik-btn-full-mobile px-4 py-2 text-sm bg-gray-900 text-white rounded"
                  >
                    {"Save Status"}
                  </button>
                </div>
              </section>
            </div>
          )
        ) : (
          <p className="rounded border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {"Missing client_id"}
          </p>
        )}
      </div>
    </div>
  );
}
function KycReview() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-100" />}>
      <ComponentU />
    </Suspense>
  );
}
function ComponentP(e) {
  let { title: t } = e;
  return (
    <h3 className="text-sm font-semibold text-gray-700 border-b pb-2 mb-4">
      {t}
    </h3>
  );
}
function ComponentX(e) {
  let { title: t, documents: r, replaceDocument: a, deleteDocument: s } = e;
  return (
    <div className="mb-5 last:mb-0">
      <h4 className="mb-2 text-sm font-semibold text-gray-800">{t}</h4>
      <div className="space-y-2">
        {0 === r.length ? (
          <p className="text-sm text-gray-500">{"No documents uploaded."}</p>
        ) : (
          r.map((e) => (
            <div
              className="flex flex-col md:flex-row md:items-center justify-between gap-2 border border-gray-200 px-3 py-2.5 text-sm rounded"
              key={e.id}
            >
              <span className="min-w-0 break-words">
                {e.document_name}
                {" - "}
                {e.document_type}
                {" - "}
                {e.file_name}
              </span>
              <div className="flex flex-wrap gap-2 shrink-0">
                <a
                  href={assetUrl(e.data_url)}
                  target="_blank"
                  rel="noreferrer"
                  className="ik-touch-btn px-2.5 py-1 border border-gray-200 rounded text-blue-600"
                >
                  {"View"}
                </a>
                <a
                  href={assetUrl(e.data_url)}
                  download={e.file_name}
                  className="ik-touch-btn px-2.5 py-1 border border-gray-200 rounded text-blue-600"
                >
                  {"Download"}
                </a>
                <label className="ik-touch-btn px-2.5 py-1 border border-gray-200 rounded text-blue-600 cursor-pointer">
                  {"Replace"}
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(t) => {
                      var r;
                      return a(
                        e.id,
                        null === (r = t.target.files) || void 0 === r
                          ? void 0
                          : r[0],
                        e,
                      );
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => s(e.id)}
                  className="ik-touch-btn px-2.5 py-1 border border-red-200 rounded text-red-600"
                >
                  {"Delete"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
function ComponentH(e) {
  let { label: t, value: r } = e;
  return (
    <div className="border border-gray-200 px-3 py-2">
      <p className="text-xs text-gray-500">{t}</p>
      <p className="font-medium text-gray-900">{r || "-"}</p>
    </div>
  );
}
function ComponentF(e) {
  let { src: t, name: r } = e;
  return t ? (
    <img
      src={assetUrl(t)}
      alt={r || "Client"}
      className="h-28 w-28 rounded border border-gray-200 object-cover"
    />
  ) : (
    <div className="flex h-28 w-28 items-center justify-center rounded border border-gray-200 bg-gray-100 text-3xl font-semibold text-gray-500">
      {(r || "C").slice(0, 1).toUpperCase()}
    </div>
  );
}
function ComponentG(e) {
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
function ComponentB(e) {
  let { label: t, value: r, onChange: a, type: s = "text" } = e;
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{t}</label>
      <input
        type={s}
        value={r || ""}
        onChange={(e) => a(e.target.value)}
        className="w-full border border-gray-300 px-3 py-2"
      />
    </div>
  );
}
function ComponentY(e) {
  let { label: t, value: r, options: a, onChange: s } = e;
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{t}</label>
      <select
        value={r || ""}
        onChange={(e) => s(e.target.value)}
        className="w-full border border-gray-300 px-3 py-2"
      >
        {a.map((e) => (
          <option value={e} key={e}>
            {e}
          </option>
        ))}
      </select>
    </div>
  );
}
function j(e) {
  return new Promise((t, r) => {
    let n = new FileReader();
    ((n.onload = () =>
      t({
        file_name: e.name,
        content_type: e.type,
        data_url: n.result,
        size: e.size,
      })),
      (n.onerror = r),
      n.readAsDataURL(e));
  });
}
export default KycReview;
