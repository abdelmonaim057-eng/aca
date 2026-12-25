import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { forms, today, states, cents, amount, schema } from "../shared";
import { api, cell, find, type Row, type Store } from "./model";
import { L, fr } from "./lang";
import { Button } from "./button";
export function Editor({
  d,
  k,
  row = {},
  close,
  finish,
}: {
  d: Store;
  k: string;
  row?: Row;
  close: () => void;
  finish: () => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [key] = useState(() => crypto.randomUUID());
  const { register, watch, setValue, handleSubmit } = useForm<Row>({
    defaultValues: {
      ...Object.fromEntries(
        (forms[k] || "")
          .split(" ")
          .filter(Boolean)
          .map((n) => [
            n,
            row[n] ??
              (
                {
                  active: true,
                  day: today(),
                  units: 4,
                  paid: "0",
                  methodId: d.method.at(-1)?.id,
                  role: "admin",
                  teamId: k === "pack" ? null : "",
                  price: k === "pack" ? d.subject[0]?.price : "",
                  subjectId: k === "pack" ? d.subject[0]?.id : "",
                  total:
                    k === "pack"
                      ? amount(cents(d.subject[0]?.price || 0) * 4n)
                      : "",
                } as Row
              )[n] ??
              "",
          ]),
      ),
      ...(k === "attendance"
        ? Object.fromEntries(
            d.attendance
              .filter((r) => r.lessonId === row.id)
              .map((r) => ["s" + r.studentId, r.status]),
          )
        : {}),
    },
  });
  const values = watch();
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  function change(n: string, v: any) {
    if (k !== "pack") return;
    if (n === "studentId" || n === "subjectId") setValue("teamId", "");
    if (n === "subjectId")
      setValue("price", find(d, "subject", +v).price || "");
    if (["price", "units", "subjectId"].includes(n)) {
      const price =
        n === "subjectId"
          ? find(d, "subject", +v).price
          : n === "price"
            ? v
            : values.price;
      const units = n === "units" ? v : values.units;
      if (/^\d{1,12}(\.\d{1,2})?$/.test(price) && /^\d{1,7}$/.test(units))
        setValue("total", amount(cents(price) * BigInt(units)));
    }
  }
  const roster =
    row.status === "done"
      ? d.attendance.filter((r) => r.lessonId === row.id)
      : d.enrollment.filter(
          (r) =>
            r.teamId === row.teamId &&
            r.active &&
            find(d, "student", r.studentId).active,
        );
  const submit = handleSubmit(async (v) => {
    setBusy(true);
    setError("");
    try {
      let data: Row = {};
      if (k === "attendance")
        data = Object.fromEntries(
          roster.map((r) => [r.studentId, v["s" + r.studentId]]),
        );
      else if (k !== "cancel") {
        if (k === "pack" && !v.teamId) v.teamId = null;
        const parsed = schema(k, !!row.id).safeParse(v);
        if (!parsed.success) {
          setError(
            L("invalid") +
              " · " +
              parsed.error.issues.map((i) => L(String(i.path[0]))).join("، "),
          );
          return;
        }
        data = parsed.data;
      }
      await api(k, { key, data, id: row.id, version: (d as any).version });
      if (k === "password") location.reload();
      else await finish();
    } catch (e: any) {
      const [msg, id] = e.message.split(":");
      setError(
        (L(msg) === msg ? L("server") : L(msg)) +
          " " +
          (id ? find(d, "student", +id).name : ""),
      );
    } finally {
      setBusy(false);
    }
  });
  function field(n: string) {
    if (k === "user" && row.id && n === "password") return null;
    const ref = n.slice(0, -2);
    let opts: Row[] = n.endsWith("Id") ? d[ref] : [];
    if (n === "teamId" && k === "pack")
      opts = opts.filter(
        (g) =>
          g.subjectId === +values.subjectId &&
          d.enrollment.some(
            (e) =>
              e.active &&
              e.teamId === g.id &&
              e.studentId === +values.studentId,
          ),
      );
    if (n === "teacherId" && k === "team")
      opts = opts.filter((t) =>
        d.teaching.some(
          (a) => a.teacherId === t.id && a.subjectId === +values.subjectId,
        ),
      );
    if (n === "chargeId") opts = opts.filter((c) => +c.due > 0);
    if (n === "paymentId") opts = opts.filter((p) => p.kind === "payment");
    if (n === "role")
      opts = ["admin", "owner"].map((id) => ({ id, name: L(id) }));
    const bind = register(n, { onChange: (e) => change(n, e.target.value) });
    return (
      <label key={n}>
        {L(n)} {n === "teamId" && k === "pack" && "(" + L("optional") + ")"}
        {n === "active" ? (
          <input type="checkbox" {...bind} />
        ) : n.endsWith("Id") || n === "role" ? (
          <select {...bind}>
            <option value="">—</option>
            {opts.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name
                  ? o.name + " · " + o.id
                  : "#" +
                    o.id +
                    " · " +
                    cell(d, o, "studentId") +
                    " · " +
                    cell(d, o, "subjectId") +
                    " · " +
                    cell(d, o, n === "chargeId" ? "due" : "amount")}
              </option>
            ))}
          </select>
        ) : n === "attachment" ? (
          <input
            type="file"
            accept="image/png,image/jpeg,application/pdf"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (f.size > 1000000) {
                setError("1 MB");
                return;
              }
              const reader = new FileReader();
              reader.onload = () => {
                setValue(n, reader.result);
                setBusy(false);
              };
              reader.onerror = () => {
                setBusy(false);
                setError(L("invalid"));
              };
              setBusy(true);
              reader.readAsDataURL(f);
            }}
          />
        ) : (
          <input
            {...bind}
            type={
              n === "day"
                ? "date"
                : ["start", "end"].includes(n)
                  ? "time"
                  : ["current", "password"].includes(n)
                    ? "password"
                    : "text"
            }
            placeholder={n === "password" ? L("passwordHint") : ""}
          />
        )}
        {n === "units" && (
          <span>
            {[1, 4, 10].map((x) => (
              <button
                type="button"
                key={x}
                onClick={() => {
                  setValue(n, x);
                  change(n, x);
                }}
              >
                {x}
              </button>
            ))}
          </span>
        )}
      </label>
    );
  }
  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={submit}>
        <h2>
          {L(k)} {row.id ? " · #" + row.id : ""}
        </h2>
        {k === "attendance" || k === "cancel" ? (
          <>
            <p>
              {cell(d, row, "teamId")} · {row.day} · {row.start}
            </p>
            {k === "attendance" &&
              (roster.length ? (
                roster.map((r) => (
                  <label key={r.studentId}>
                    {cell(d, r, "studentId")} · {L("remaining")}{" "}
                    {d.balance.find(
                      (b) =>
                        b.studentId === r.studentId &&
                        b.subjectId === row.subjectId,
                    )?.remaining || 0}
                    <select required {...register("s" + r.studentId)}>
                      <option value="">—</option>
                      {states.map((s) => (
                        <option key={s} value={s}>
                          {L(s)}
                        </option>
                      ))}
                    </select>
                  </label>
                ))
              ) : (
                <p>{L("none")}</p>
              ))}
          </>
        ) : (
          <div className="fields">{forms[k].split(" ").map(field)}</div>
        )}
        {k === "pack" && (
          <p>
            {fr
              ? "Crédits indépendants du paiement."
              : "عدد الحصص مستقل عن المبلغ المدفوع."}
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        <footer>
          <Button disabled={busy || (k === "attendance" && !roster.length)}>
            {L(
              k === "attendance"
                ? "complete"
                : k === "cancel"
                  ? "cancel"
                  : "save",
            )}
          </Button>
          <Button
            variant="outline"
            type="button"
            disabled={busy}
            onClick={close}
          >
            {L("close")}
          </Button>
        </footer>
      </form>
    </dialog>
  );
}
