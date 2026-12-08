"use client";

import PendingAccounts from "../../../../components/PendingAccounts";
import { Fragment } from "react/jsx-runtime";
import { useId, useState } from "react";
import { useEffect } from "react";
import { useMemo } from "react";
import { default as WorkspaceHeader } from "../../../../components/WorkspaceHeader";
import { apiGet } from "../../../../components/api";
import { apiPost } from "../../../../components/api";
let today = () => new Date().toISOString().split("T")[0],
  phonePattern = /^\d{10}$/,
  panPattern = /^[A-Z]{5}[0-9]{4}[A-Z]$/,
  aadhaarPattern = /^\d{12}$/,
  emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  documentTypes = [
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
  emptyAddress = () => ({
    address_line1: "",
    address_line2: "",
    city: "",
    district: "",
    state: "",
    pin_code: "",
  }),
  initialClientForm = () => ({
    name: "",
    phone: "",
    alternate_phone: "",
    email: "",
    date_of_birth: "",
    gender: "",
    occupation: "",
    pan_number: "",
    aadhaar_number: "",
    referral_source: "",
    notes: "",
    partner_id: "",
    category: "finance",
    principal_amount: "",
    roi: "0.2",
    tenure_months: "10",
    start_date: today(),
    permanent_address: emptyAddress(),
    current_same_as_permanent: !0,
    current_address: emptyAddress(),
    co_applicants: [],
    photo: null,
    supporting_documents: [],
  });
function CreateClient() {
  let [role, setRole] = useState(""),
    [form, setForm] = useState(initialClientForm()),
    [partners, setPartners] = useState([]),
    [expanded, setExpanded] = useState(!1),
    [submitting, setSubmitting] = useState(!1),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [errors, setErrors] = useState({}),
    isChitFund = "chitfund" === form.category;
  (useEffect(() => {
    setRole(localStorage.getItem("role") || "");
  }, []),
    useEffect(() => {
      if ("ADMIN" !== role) return;
      let t = !0;
      return (
        apiGet("/admin/partners")
          .then((e) => t && setPartners(e || []))
          .catch(() => {}),
        () => {
          t = !1;
        }
      );
    }, [role]));
  let currentAddress = useMemo(
    () =>
      form.current_same_as_permanent
        ? form.permanent_address
        : form.current_address,
    [
      form.current_same_as_permanent,
      form.permanent_address,
      form.current_address,
    ],
  );
  function updateField(e, t) {
    setForm((r) => {
      let a = {
        ...r,
        [e]: t,
      };
      return (
        "category" === e &&
          "chitfund" === t &&
          ((a.roi = "0"),
          (!r.tenure_months || "10" === r.tenure_months) &&
            (a.tenure_months = "20")),
        "category" === e &&
          "finance" === t &&
          (!r.tenure_months || "20" === r.tenure_months) &&
          (a.tenure_months = "10"),
        "category" === e && "loan" === t && (a.tenure_months = ""),
        "category" !== e ||
          "chitfund" === t ||
          (r.roi && "0" !== r.roi) ||
          (a.roi = "0.2"),
        a
      );
    });
  }
  function updateAddress(e, t, r) {
    setForm((a) => ({
      ...a,
      [e]: {
        ...a[e],
        [t]: r,
      },
    }));
  }
  async function submitClient(t) {
    if (
      (t.preventDefault(),
      setMessage(""),
      setError(""),
      (function () {
        let t = {};
        return (
          form.phone &&
            !phonePattern.test(form.phone) &&
            (t.phone = "Phone Number must contain 10 digits"),
          form.alternate_phone &&
            !phonePattern.test(form.alternate_phone) &&
            (t.alternate_phone =
              "Alternate Phone Number must contain 10 digits"),
          form.email &&
            !emailPattern.test(form.email) &&
            (t.email = "Enter a valid email address"),
          form.pan_number &&
            !panPattern.test(form.pan_number.toUpperCase()) &&
            (t.pan_number = "PAN must be in ABCDE1234F format"),
          form.aadhaar_number &&
            !aadhaarPattern.test(form.aadhaar_number) &&
            (t.aadhaar_number = "Aadhaar must contain 12 digits"),
          form.principal_amount &&
            Number.isNaN(Number(form.principal_amount)) &&
            (t.principal_amount = "Principal Amount must be numeric"),
          form.roi &&
            Number.isNaN(Number(form.roi)) &&
            (t.roi = "ROI must be numeric"),
          form.tenure_months &&
            (Number.isNaN(Number(form.tenure_months)) ||
              Number(form.tenure_months) < 1 ||
              !Number.isInteger(Number(form.tenure_months))) &&
            (t.tenure_months = "Installments must be a whole number >= 1"),
          setErrors(t),
          0 === Object.keys(t).length
        );
      })())
    ) {
      setSubmitting(!0);
      try {
        let t = {
            ...form,
            name: form.name.trim(),
            phone: form.phone.trim(),
            alternate_phone: form.alternate_phone.trim(),
            email: form.email.trim(),
            pan_number: form.pan_number.trim().toUpperCase(),
            aadhaar_number: form.aadhaar_number.trim(),
            partner_id:
              "ADMIN" === role
                ? form.partner_id
                  ? Number(form.partner_id)
                  : null
                : null,
            principal_amount:
              form.principal_amount === ""
                ? null
                : Number(form.principal_amount),
            roi: isChitFund ? 0 : form.roi === "" ? null : Number(form.roi),
            tenure_months:
              "loan" === form.category || form.tenure_months === ""
                ? null
                : Number(form.tenure_months),
            current_address: form.current_same_as_permanent
              ? form.permanent_address
              : form.current_address,
          },
          a = await apiPost("/clients/create", t);
        (setMessage(
          [
            "Client " + a.code + " created",
            a.account_code
              ? "Account " + a.account_code
              : "Account setup pending",
            a.login_username && "Login " + a.login_username,
            a.temporary_password &&
              "Temporary password " + a.temporary_password,
          ]
            .filter(Boolean)
            .join(" · "),
        ),
          setForm(initialClientForm()));
      } catch (e) {
        setError(e.message || "Failed to create client");
      } finally {
        setSubmitting(!1);
      }
    }
  }
  return (
    <Fragment>
      <WorkspaceHeader title="Create Client" />
      <PendingAccounts refreshKey={message} partners={partners} role={role} />
      <div className="intake-form max-w-5xl mx-auto mt-6 bg-white border border-gray-300 p-6">
        <h2 className="text-lg font-semibold mb-6 text-gray-900">
          {"Create Client"}
        </h2>
        {message && (
          <p className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 px-3 py-2">
            {message}
          </p>
        )}
        {error && (
          <p className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2">
            {error}
          </p>
        )}
        <form className="space-y-7" onSubmit={submitClient}>
          <SectionHeading title="Basic Information" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField
              label="Client Name"
              value={form.name}
              onChange={(e) => updateField("name", e)}
              error={errors.name}
            />
            <TextField
              label="Phone Number"
              value={form.phone}
              onChange={(e) => updateField("phone", digitsOnly(e).slice(0, 10))}
              error={errors.phone}
            />
            <TextField
              label="Alternate Phone Number"
              value={form.alternate_phone}
              onChange={(e) =>
                updateField("alternate_phone", digitsOnly(e).slice(0, 10))
              }
              error={errors.alternate_phone}
            />
            <TextField
              label="Email Address"
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e)}
              error={errors.email}
            />
            <TextField
              label="Date of Birth"
              type="date"
              value={form.date_of_birth}
              onChange={(e) => updateField("date_of_birth", e)}
              error={errors.date_of_birth}
            />
            <SelectField
              label="Gender"
              value={form.gender}
              onChange={(e) => updateField("gender", e)}
              options={["Male", "Female", "Other"]}
              error={errors.gender}
            />
            <TextField
              label="Occupation"
              value={form.occupation}
              onChange={(e) => updateField("occupation", e)}
              error={errors.occupation}
            />
            <TextField
              label="PAN Number"
              value={form.pan_number}
              onChange={(e) =>
                updateField("pan_number", e.toUpperCase().slice(0, 10))
              }
              error={errors.pan_number}
            />
            <TextField
              label="Aadhaar Number"
              value={form.aadhaar_number}
              onChange={(e) =>
                updateField("aadhaar_number", digitsOnly(e).slice(0, 12))
              }
              error={errors.aadhaar_number}
            />
            <TextField
              label="Referral Source"
              value={form.referral_source}
              onChange={(e) => updateField("referral_source", e)}
            />
            {"ADMIN" === role ? (
              <SelectField
                label="Partner"
                value={form.partner_id}
                onChange={(e) => updateField("partner_id", e)}
                options={partners.map((e) => ({
                  value: e.id,
                  label: "".concat(e.name, " (").concat(e.code, ")"),
                }))}
                placeholder="Select partner"
                error={errors.partner_id}
              />
            ) : (
              <TextField
                label="Partner"
                value="Current Partner"
                disabled={!0}
              />
            )}
            <SelectField
              label="Category"
              value={form.category}
              onChange={(e) => updateField("category", e)}
              options={["finance", "loan", "chitfund"]}
              error={errors.category}
            />
            <TextField
              label="Principal Amount"
              type="number"
              value={form.principal_amount}
              onChange={(e) => updateField("principal_amount", e)}
              error={errors.principal_amount}
            />
            {!isChitFund && (
              <TextField
                label="ROI"
                type="number"
                step="0.01"
                value={form.roi}
                onChange={(e) => updateField("roi", e)}
                error={errors.roi}
              />
            )}
            {"loan" !== form.category && (
              <div>
                <TextField
                  label="Number of Installments / Dues"
                  type="number"
                  placeholder={isChitFund ? "e.g. 20" : "e.g. 10"}
                  value={form.tenure_months}
                  onChange={(e) =>
                    updateField("tenure_months", digitsOnly(e).slice(0, 3))
                  }
                  error={errors.tenure_months}
                />
                {form.principal_amount && Number(form.tenure_months) > 0 && (
                  <p className="mt-1 text-xs text-gray-500">
                    {"Est. "}
                    {"₹"}
                    {Math.round(
                      Number(form.principal_amount) /
                        Number(form.tenure_months),
                    ).toLocaleString("en-IN")}
                    {" / installment ("}
                    {form.tenure_months}
                    {" dues)"}
                  </p>
                )}
              </div>
            )}
            <TextField
              label="Start Date"
              type="date"
              value={form.start_date}
              onChange={(e) => updateField("start_date", e)}
              error={errors.start_date}
            />
          </div>
          <SectionHeading title="Address" />
          <AddressFields
            title="Permanent Address"
            address={form.permanent_address}
            onChange={(e, t) => updateAddress("permanent_address", e, t)}
            errors={errors}
            prefix="permanent_address"
          />
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.current_same_as_permanent}
              onChange={(e) =>
                updateField("current_same_as_permanent", e.target.checked)
              }
            />
            {"Same as Permanent Address"}
          </label>
          {!form.current_same_as_permanent && (
            <AddressFields
              title="Current Address"
              address={currentAddress}
              onChange={(e, t) => updateAddress("current_address", e, t)}
              errors={errors}
              prefix="current_address"
            />
          )}
          <SectionHeading title="Co-Applicant" />
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="px-3 py-2 text-sm border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            {expanded ? "Hide Co-Applicant" : "Add Co-Applicant"}
          </button>
          {expanded && <CoApplicants form={form} setForm={setForm} />}
          <SectionHeading title="Client Photo" />
          <PhotoUpload
            photo={form.photo}
            onChange={(e) => updateField("photo", e)}
          />
          <SectionHeading title="Supporting Documents" />
          <SupportingDocuments
            documents={form.supporting_documents}
            onChange={(e) => updateField("supporting_documents", e)}
          />
          <div>
            <label className="block text-sm font-medium mb-1">{"Notes"}</label>
            <textarea
              rows="3"
              value={form.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              className="w-full border border-gray-300 px-3 py-2"
            />
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="ik-btn-full-mobile px-5 py-2.5 text-sm bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-70 rounded"
            >
              {submitting ? "Submitting..." : "Create Client"}
            </button>
          </div>
        </form>
      </div>
    </Fragment>
  );
}
function SectionHeading(e) {
  let { title: t } = e;
  return (
    <h3 className="text-sm font-semibold text-gray-700 border-b pb-2">{t}</h3>
  );
}
function AddressFields(e) {
  let { title: t, address: r, onChange: n, errors: s, prefix: i } = e;
  return (
    <div>
      <p className="text-sm font-medium text-gray-700 mb-3">{t}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TextField
          label="Address Line 1"
          value={r.address_line1}
          onChange={(e) => n("address_line1", e)}
          error={s["".concat(i, ".address_line1")]}
        />
        <TextField
          label="Address Line 2"
          value={r.address_line2}
          onChange={(e) => n("address_line2", e)}
        />
        <TextField
          label="City"
          value={r.city}
          onChange={(e) => n("city", e)}
          error={s["".concat(i, ".city")]}
        />
        <TextField
          label="District"
          value={r.district}
          onChange={(e) => n("district", e)}
        />
        <TextField
          label="State"
          value={r.state}
          onChange={(e) => n("state", e)}
          error={s["".concat(i, ".state")]}
        />
        <TextField
          label="PIN Code"
          value={r.pin_code}
          onChange={(e) => n("pin_code", digitsOnly(e).slice(0, 6))}
          error={s["".concat(i, ".pin_code")]}
        />
      </div>
    </div>
  );
}
function CoApplicants(e) {
  let { form: t, setForm: r } = e,
    n = t.co_applicants[0] || {},
    s = (e, t) => {
      r((r) => ({
        ...r,
        co_applicants: [
          {
            ...n,
            [e]: t,
          },
        ],
      }));
    };
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border border-gray-200 p-4">
      <TextField
        label="Co-Applicant Name"
        value={n.name || ""}
        onChange={(e) => s("name", e)}
      />
      <TextField
        label="Relationship"
        value={n.relationship || ""}
        onChange={(e) => s("relationship", e)}
      />
      <TextField
        label="Phone Number"
        value={n.phone || ""}
        onChange={(e) => s("phone", digitsOnly(e).slice(0, 10))}
      />
      <TextField
        label="Occupation"
        value={n.occupation || ""}
        onChange={(e) => s("occupation", e)}
      />
      <TextField
        label="PAN Number"
        value={n.pan_number || ""}
        onChange={(e) => s("pan_number", e.toUpperCase().slice(0, 10))}
      />
      <TextField
        label="Aadhaar Number"
        value={n.aadhaar_number || ""}
        onChange={(e) => s("aadhaar_number", digitsOnly(e).slice(0, 12))}
      />
    </div>
  );
}
function PhotoUpload(e) {
  let { photo: t, onChange: r } = e;
  async function n(e) {
    if (e) {
      if (!["image/jpeg", "image/png"].includes(e.type))
        return alert("Only JPG, JPEG, and PNG files are allowed");
      if (e.size > 5242880) return alert("Photo must be 5 MB or smaller");
      r(await readFile(e));
    }
  }
  return (
    <div className="border border-gray-200 p-4">
      {(null == t ? void 0 : t.data_url) && (
        <img
          src={t.data_url}
          alt="Client preview"
          className="h-32 w-32 object-cover border mb-3"
        />
      )}
      <input
        type="file"
        accept=".jpg,.jpeg,.png"
        onChange={(e) => {
          var t;
          return n(
            null === (t = e.target.files) || void 0 === t ? void 0 : t[0],
          );
        }}
        className="w-full text-sm"
      />
      {t && (
        <button
          type="button"
          onClick={() => r(null)}
          className="ml-3 text-sm text-red-600"
        >
          {"Remove"}
        </button>
      )}
    </div>
  );
}
function SupportingDocuments(e) {
  let { documents: t, onChange: r } = e,
    [s, i] = useState({
      document_name: "",
      document_type: "PAN Card",
      file: null,
    });
  async function o() {
    return t.length >= 15
      ? alert("Maximum 15 documents are allowed")
      : s.file
        ? ["application/pdf", "image/jpeg", "image/png"].includes(s.file.type)
          ? s.file.size > 10485760
            ? alert("Document must be 10 MB or smaller")
            : void (r([
                ...t,
                {
                  ...(await readFile(s.file)),
                  document_name: s.document_name.trim() || s.file.name,
                  document_type: s.document_type || "Other",
                },
              ]),
              i({
                document_name: "",
                document_type: "PAN Card",
                file: null,
              }))
          : alert("Only PDF, JPG, JPEG, and PNG files are allowed")
        : alert("Choose a file to add a document");
  }
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 border border-gray-200 p-4">
        <TextField
          label="Document Name"
          value={s.document_name}
          onChange={(e) =>
            i((t) => ({
              ...t,
              document_name: e,
            }))
          }
        />
        <SelectField
          label="Document Type"
          value={s.document_type}
          onChange={(e) =>
            i((t) => ({
              ...t,
              document_type: e,
            }))
          }
          options={documentTypes}
        />
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">
            {"File Upload"}
          </label>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) =>
              i((t) => {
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
          onClick={o}
          className="md:col-span-4 px-3 py-2 text-sm border border-gray-300 hover:bg-gray-50"
        >
          {"Upload Document"}
        </button>
      </div>
      {t.map((e, n) => (
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-2 border border-gray-200 px-3 py-2 text-sm rounded"
          key={"".concat(e.file_name, "-").concat(n)}
        >
          <span className="min-w-0 break-words">
            {e.document_name}
            {" - "}
            {e.document_type}
            {" - "}
            {e.file_name}
          </span>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={e.data_url}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600"
            >
              {"Preview"}
            </a>
            <a
              href={e.data_url}
              download={e.file_name}
              className="text-blue-600"
            >
              {"Download"}
            </a>
            <button
              type="button"
              onClick={() => r(t.filter((e, t) => t !== n))}
              className="text-red-600"
            >
              {"Delete"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
function TextField(e) {
  const id = useId();
  let {
    label: t,
    value: r,
    onChange: n,
    type: s = "text",
    required: i = !1,
    disabled: o = !1,
    placeholder: l = "",
    step: c,
    error: d,
  } = e;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-1">
        {t}
        {i && <span className="text-red-600">{" *"}</span>}
      </label>
      <input id={id}
        type={s}
        required={i}
        disabled={o}
        value={r}
        placeholder={l}
        step={c}
        onChange={(e) => n(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 disabled:bg-gray-100"
      />
      {d && <p className="mt-1 text-xs text-red-600">{d}</p>}
    </div>
  );
}
function SelectField(e) {
  const id = useId();
  let {
    label: t,
    value: r,
    onChange: n,
    options: s,
    placeholder: i = "Select",
    required: o = !1,
    error: l,
  } = e;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-1">
        {t}
        {o && <span className="text-red-600">{" *"}</span>}
      </label>
      <select id={id}
        value={r}
        required={o}
        onChange={(e) => n(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2"
      >
        <option value="">{i}</option>
        {s.map((e) => {
          let t =
            "string" == typeof e
              ? {
                  value: e,
                  label: e,
                }
              : e;
          return (
            <option value={t.value} key={t.value}>
              {t.label}
            </option>
          );
        })}
      </select>
      {l && <p className="mt-1 text-xs text-red-600">{l}</p>}
    </div>
  );
}
function digitsOnly(e) {
  return String(e || "").replace(/\D/g, "");
}
function readFile(e) {
  return new Promise((t, r) => {
    let a = new FileReader();
    ((a.onload = () =>
      t({
        file_name: e.name,
        content_type: e.type,
        data_url: a.result,
        size: e.size,
      })),
      (a.onerror = r),
      a.readAsDataURL(e));
  });
}
export default CreateClient;
