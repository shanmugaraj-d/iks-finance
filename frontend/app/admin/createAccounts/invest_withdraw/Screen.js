"use client";

import { apiPost } from "../../../../components/api";
import { useState } from "react";
function CapitalEntry() {
  let [e, t] = useState(!1),
    [n, s] = useState({
      invest_type: "1",
      name: "",
      amount: "",
      date: "",
      payment_type: "Cash",
      note: "",
    }),
    [u, c] = useState({
      invest_type: "2",
      name: "",
      amount: "",
      date: "",
      payment_type: "Cash",
      note: "",
    }),
    m = (e) => (t) => {
      let { name: n, value: o } = t.target;
      e((e) => ({
        ...e,
        [n]: o,
      }));
    },
    d = async (e, n) => {
      try {
        t(!0);
        let o = {
            ...e,
            amount: Number(e.amount) || 0,
          },
          r = await apiPost("/reports/manual-transaction", o);
        (console.log("RESPONSE:", r), alert("✅ ".concat(n)));
      } catch (e) {
        (console.error("ERROR:", e), alert("❌ Failed to submit"));
      } finally {
        t(!1);
      }
    };
  return (
    <div className="ik-page-pad px-4 py-6 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
      <form
        onSubmit={(e) => {
          (e.preventDefault(), d(n, "Successfully invested the amount!"));
        }}
        className="space-y-4 border p-4 rounded shadow bg-white"
      >
        <h3 className="text-lg font-semibold mb-2 border-b pb-2">
          {"Investment Amount Details"}
        </h3>
        <ComponentI
          label="Investor Name"
          name="name"
          value={n.name}
          onChange={m(s)}
        />
        <ComponentI
          label="Amount"
          name="amount"
          type="number"
          value={n.amount}
          onChange={m(s)}
        />
        <ComponentI
          label="Date"
          name="date"
          type="date"
          value={n.date}
          onChange={m(s)}
        />
        <ComponentL
          name="payment_type"
          value={n.payment_type}
          onChange={m(s)}
        />
        <ComponentI label="Notes" name="note" value={n.note} onChange={m(s)} />
        <button
          type="submit"
          disabled={e}
          className="bg-green-600 text-white px-4 py-2 rounded w-full disabled:opacity-50"
        >
          {e ? "Processing..." : "Invest Amount"}
        </button>
      </form>
      <form
        onSubmit={(e) => {
          (e.preventDefault(), d(u, "Successfully withdrew the amount!"));
        }}
        className="space-y-4 border p-4 rounded shadow bg-white"
      >
        <h3 className="text-lg font-semibold mb-2 border-b pb-2">
          {"Withdraw Amount Details"}
        </h3>
        <ComponentI label="Name" name="name" value={u.name} onChange={m(c)} />
        <ComponentI
          label="Amount"
          name="amount"
          type="number"
          value={u.amount}
          onChange={m(c)}
        />
        <ComponentI
          label="Date"
          name="date"
          type="date"
          value={u.date}
          onChange={m(c)}
        />
        <ComponentL
          name="payment_type"
          value={u.payment_type}
          onChange={m(c)}
        />
        <ComponentI label="Reason" name="note" value={u.note} onChange={m(c)} />
        <button
          type="submit"
          disabled={e}
          className="bg-red-600 text-white px-4 py-2 rounded w-full disabled:opacity-50"
        >
          {e ? "Processing..." : "Withdraw Amount"}
        </button>
      </form>
    </div>
  );
}
let ComponentI = (e) => {
    let {
      label: t,
      name: n,
      type: a = "text",
      value: r,
      placeholder: s,
      onChange: i,
    } = e;
    return (
      <div>
        <label className="block text-sm font-medium mb-1">{t}</label>
        <input
          type={a}
          name={n}
          value={r}
          placeholder={s}
          onChange={i}
          className="border p-2 rounded w-full"
        />
      </div>
    );
  },
  ComponentL = (e) => {
    let { name: t, value: n, onChange: a } = e;
    return (
      <div>
        <label className="block text-sm font-medium mb-1">
          {"Payment Type"}
        </label>
        <select
          name={t}
          value={n}
          onChange={a}
          className="border p-2 rounded w-full"
        >
          <option value="Cash">{"CASH"}</option>
          <option value="UPI">{"UPI"}</option>
        </select>
      </div>
    );
  };
export default CapitalEntry;
