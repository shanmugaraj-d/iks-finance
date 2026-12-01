"use client";

function a(e) {
  let {
      score: t = 650,
      status: s = "New",
      reason: a = "",
      compact: r = !1,
    } = e,
    i = Math.max(300, Math.min(900, Number(t || 650))),
    l = ((i - 300) / 600) * 100,
    c =
      i >= 750
        ? "#16a34a"
        : i >= 650
          ? "#2563eb"
          : i >= 550
            ? "#d97706"
            : "#dc2626";
  return (
    <div
      className={
        r ? "min-w-[120px]" : "rounded-lg border border-gray-200 bg-white p-4"
      }
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className={r ? "text-xs text-gray-500" : "text-sm text-gray-500"}>
            {"CIBIL Score"}
          </p>
          <p
            className={
              r
                ? "text-lg font-semibold text-gray-950"
                : "text-2xl font-semibold text-gray-950"
            }
          >
            {i}
          </p>
        </div>
        <span
          className="rounded border px-2 py-1 text-xs font-medium"
          style={{
            color: c,
            borderColor: c,
          }}
        >
          {s}
        </span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded bg-gray-100">
        <div
          className="h-full rounded"
          style={{
            width: "".concat(l, "%"),
            backgroundColor: c,
          }}
        />
      </div>
      {!r && (
        <div className="mt-2 flex justify-between text-[11px] text-gray-500">
          <span>{"300"}</span>
          <span>{"650 threshold"}</span>
          <span>{"900"}</span>
        </div>
      )}
      {!r && a && <p className="mt-3 text-sm leading-5 text-gray-600">{a}</p>}
    </div>
  );
}
export { a as default };
