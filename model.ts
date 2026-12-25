import { amount, cents, forms } from "../shared";
import { L, locale } from "./lang";
export type Row = Record<string, any>;
export type Store = Record<string, Row[]>;
export const sum = (arr: Row[], field = "amount") =>
  arr.reduce((s, r) => s + cents(r[field]), 0n);
export const cols: Record<string, string> = {
  ...forms,
  student: "name phone level guardian day active due",
  teacher: "name phone rate count payable paid due active",
  subject: "name price count income active",
  team: "name subjectId teacherId count capacity",
  lesson: "day start end room teamId teacherId subjectId status",
  pack: "studentId subjectId day units consumed remaining price total paid due teamId notes reason",
  payment: "day studentId subjectId amount methodId kind chargeId reason",
  payable: "day teacherId lessonId amount",
  charge: "studentId subjectId day amount paid due",
  credit: "created studentId subjectId packId attendanceId delta",
  attendance: "day studentId teamId subjectId teacherId lessonId status",
  expense: "day category amount methodId notes",
  user: "name role active",
  audit: "created userId action data",
  balance: "studentId subjectId units consumed remaining total paid due",
};
export const find = (d: Store, k: string, id: number) =>
  d[k]?.find((r) => r.id === id) || {};
export function prepare(raw: any): Store {
  const d: Store = structuredClone(raw);
  const lookup = (k: string, id: number) => find(d, k, id);
  for (const p of d.pack) {
    const c = d.charge.find((r) => r.packId === p.id)!;
    const { studentId, subjectId, day } = p;
    const paid = sum(d.payment.filter((r) => r.chargeId === c.id));
    const consumed = -d.credit
      .filter((r) => r.packId === p.id)
      .reduce((s, r) => s + r.delta, 0);
    Object.assign(c, {
      studentId,
      subjectId,
      day,
      paid: amount(paid),
      due: amount(cents(c.amount) - paid),
    });
    Object.assign(p, {
      paid: c.paid,
      due: c.due,
      total: c.amount,
      reason: c.reason,
      consumed: consumed || 0,
      remaining: p.units - consumed,
    });
  }
  for (const k of ["payment", "credit", "payable", "attendance"]) {
    for (const r of d[k]) {
      const { studentId, subjectId, teacherId, teamId, day } = r.chargeId
        ? lookup("charge", r.chargeId)
        : r.packId
          ? lookup("pack", r.packId)
          : lookup("lesson", r.lessonId);
      Object.assign(r, {
        studentId: r.studentId || studentId,
        subjectId,
        teacherId,
        teamId,
        day: r.day || day,
      });
    }
  }
  d.balance = [];
  for (const s of d.student) {
    const packs = d.pack.filter((p) => p.studentId === s.id);
    s.due = amount(sum(packs, "due"));
    for (const subjectId of new Set(packs.map((p) => p.subjectId))) {
      const parts = packs.filter((p) => p.subjectId === subjectId);
      const b: Row = { studentId: s.id, subjectId, id: parts[0].id };
      for (const n of ["units", "remaining", "consumed"])
        b[n] = parts.reduce((v, p) => v + p[n], 0);
      for (const n of ["total", "paid", "due"]) b[n] = amount(sum(parts, n));
      d.balance.push(b);
    }
  }
  for (const s of d.teacher) {
    const rows = d.payable.filter((p) => p.teacherId === s.id);
    const paid = sum(d.payout.filter((p) => p.teacherId === s.id));
    Object.assign(s, {
      count: rows.length,
      payable: amount(sum(rows)),
      paid: amount(paid),
      due: amount(sum(rows) - paid),
    });
  }
  for (const s of d.subject) {
    s.income = amount(sum(d.payment.filter((p) => p.subjectId === s.id)));
    s.count = d.lesson.filter(
      (p) => p.subjectId === s.id && p.status === "done",
    ).length;
  }
  for (const g of d.team)
    g.count = d.enrollment.filter((e) => e.active && e.teamId === g.id).length;
  d.lesson.sort((a, b) => (a.day + a.start).localeCompare(b.day + b.start));
  return d;
}
export const moneyFields =
  "price amount total paid due rate payable income net sales expense payout".split(
    " ",
  );
export function cell(d: Store, r: Row, n: string): string {
  const v = r[n];
  if (v == null || v === "") return "—";
  if (n.endsWith("Id")) return find(d, n.slice(0, -2), v).name || "#" + v;
  if (n === "active") return L(v ? "active" : "inactive");
  if (n === "created")
    return new Date(v).toLocaleString(locale, { timeZone: "Africa/Algiers" });
  if (n === "day")
    return new Date(v).toLocaleDateString(locale, {
      timeZone: "Africa/Algiers",
    });
  if (n === "data") return JSON.stringify(v);
  if (["role", "kind", "status", "action"].includes(n)) return L(v);
  if (moneyFields.includes(n))
    return (
      Number(v).toLocaleString(locale, { maximumFractionDigits: 2 }) +
      " " +
      L("money")
    );
  return String(v);
}
export async function api(path: string, body?: any) {
  const r = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  if (r.status === 401 && path !== "login") {
    if (path === "state") return null;
    location.reload();
  }
  const value = await r.json().catch(() => ({ error: "server" }));
  if (!r.ok) throw Error(value.error);
  return value;
}
export async function excel() {
  const { Workbook } = await import("exceljs");
  const book = new Workbook();
  const summary = book.addWorksheet(L("summary"));
  summary.addRow([
    document.querySelector("main .content>p:not([role])")?.textContent,
  ]);
  document
    .querySelectorAll("main article")
    .forEach((a) =>
      summary.addRow([
        a.querySelector("div")?.textContent,
        a.querySelector("strong")?.textContent,
      ]),
    );
  summary.columns.forEach((c) => (c.width = 40));
  document.querySelectorAll("main table").forEach((t, i) => {
    const s = book.addWorksheet("Report " + (i + 1));
    s.addRow([t.getAttribute("aria-label")]);
    t.querySelectorAll("tr").forEach((tr) =>
      s.addRow(
        Array.from(tr.querySelectorAll("th:not(.tools),td:not(.tools)")).map(
          (c) =>
            c.hasAttribute("data-amount")
              ? Number(c.getAttribute("data-amount"))
              : c.textContent,
        ),
      ),
    );
    s.columns.forEach((c) => (c.width = 25));
    s.getRow(2).font = { bold: true };
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([await book.xlsx.writeBuffer()]));
  a.download = "Tafawouq.xlsx";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
