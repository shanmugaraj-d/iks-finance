"use client";

import { Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useEffect } from "react";
import { default as WorkspaceHeader } from "../../../components/WorkspaceHeader";
import { default as Link } from "next/link";
function CreateAccount() {
  let [e, t] = useState("");
  return (
    useEffect(() => {
      t(localStorage.getItem("role") || "");
    }, []),
    (
      <Fragment>
        <WorkspaceHeader title="Create Clients" />
        <div className="ik-page-pad p-6 space-y-3">
          <p className="text-sm text-gray-700">
            {"Choose what you want to create:"}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/createAccounts/client"
              className="ik-btn-full-mobile inline-flex items-center px-4 py-2 bg-gray-900 text-white rounded"
            >
              {"Create Client"}
            </Link>
            {"ADMIN" === e && (
              <Link
                href="/admin/createAccounts/partner"
                className="ik-btn-full-mobile inline-flex items-center px-4 py-2 bg-gray-900 text-white rounded"
              >
                {"Create Partner"}
              </Link>
            )}
            <Link
              href="/admin/accounts"
              className="ik-btn-full-mobile inline-flex items-center px-4 py-2 bg-gray-900 text-white rounded"
            >
              {"Create Account"}
            </Link>
          </div>
        </div>
      </Fragment>
    )
  );
}
export default CreateAccount;
