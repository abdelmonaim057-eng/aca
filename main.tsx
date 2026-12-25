import { useMemo, useState, useDeferredValue } from "react";
import { createRoot } from "react-dom/client";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { AreaChart, Area, Tooltip, ResponsiveContainer, XAxis } from "recharts";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Layers,
  CalendarDays,
  ClipboardCheck,
  Ticket,
  Wallet,
  HandCoins,
  Receipt,
  ChartColumn,
  Settings,
  Shield,
  Menu,
  Plus,
  Printer,
  RefreshCcw,
  LogOut,
  Languages,
  ArrowUpRight,
} from "lucide-react";
import {
  api,
  prepare,
  cell,
  find,
  sum,
  excel,
  cols,
  type Store,
  type Row,
} from "./model";
import { L, locale, fr, switchLang } from "./lang";
import { amount, today } from "../shared";
import { Button } from "./button";
import { Editor } from "./editor";
import "@fontsource/tajawal/400.css";
import "@fontsource/tajawal/700.css";
import "./style.css";
const client = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});
const brand = (
  <div className="brand">
    <b>∑</b>
    <strong>
      التفوق في الرياضيات<small>{L("welcome")}</small>
    </strong>
  </div>
);
const language = (
  <button onClick={switchLang}>
    <Languages />
    {fr ? "العربية" : "FR"}
  </button>
);
function Login() {
  const [error, set] = useState("");
  return (
    <div className="login">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const body = Object.fromEntries(new FormData(e.currentTarget));
          try {
            await api("login", body);
            location.reload();
          } catch {
            set(L("credentials"));
          }
        }}
      >
        {brand}
        <h2>{L("login")}</h2>
        <label>
          {L("name")}
          <input name="name" autoComplete="username" required />
        </label>
        <label>
          {L("password")}
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <footer>
          <Button>{L("login")}</Button>
          <button type="button" onClick={switchLang}>
            {fr ? "العربية" : "Français"}
          </button>
        </footer>
      </form>
    </div>
  );
}
function App() {
  const q = useQuery({ queryKey: ["state"], queryFn: () => api("state") });
  const d = useMemo(() => (q.data ? prepare(q.data) : null), [q.data]);
  if (q.isError)
    return <Button onClick={() => location.reload()}>{L("server")}</Button>;
  if (q.isPending) return <p>{L("loading")}</p>;
  return d ? (
    <Workspace
      d={d}
      reload={async () => {
        await q.refetch({ throwOnError: true });
        await client.invalidateQueries({ queryKey: ["students"] });
      }}
    />
  ) : (
    <Login />
  );
}
const nav =
  "home student teacher subject team lesson attendance pack payment payout expense reports user settings".split(
    " ",
  );
const icons = [
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Layers,
  CalendarDays,
  ClipboardCheck,
  Ticket,
  Wallet,
  HandCoins,
  Receipt,
  ChartColumn,
  Shield,
  Settings,
];

const shift = (day: string, n: number) =>
  new Date(Date.parse(day) + 86400000 * n).toISOString().slice(0, 10);
const ownerOnly = ["user", "method", "expense", "payout", "refund", "reverse"];
function Workspace({ d, reload }: { d: Store; reload: () => Promise<void> }) {
  const date = today(),
    month = date.slice(0, 7);
  const me = (d as any).me,
    owner = me.role === "owner";
  const [page, setPage] = useState("home"),
    [drawer, show] = useState(false),
    [modal, open] = useState<Row | null>(null),
    [detail, view] = useState<Row | null>(null),
    [query, search] = useState(""),
    [filter, select] = useState(""),
    [num, jump] = useState(1),
    [period, periodSet] = useState("week"),
    [anchor, pick] = useState(date),
    [from, setFrom] = useState(month + "-01"),
    [to, setTo] = useState(date),
    [report, setReport] = useState("payment"),
    [notice, tell] = useState("");
  const qs = useDeferredValue(query);
  const students = useQuery({
    queryKey: ["students", qs, num, filter],
    enabled: page === "student" && !detail,
    queryFn: () =>
      api(
        "students?q=" +
          encodeURIComponent(qs) +
          "&page=" +
          num +
          (filter ? "&active=" + (filter === "active" ? "true" : "false") : ""),
      ),
    select: (b) => b,
  });
  function go(k: string, r?: Row) {
    setPage(k);
    show(false);
    view(r || null);
    search("");
    select("");
    jump(1);
    tell("");
    window.scrollTo(0, 0);
  }
  async function edit(k: string, r?: Row) {
    try {
      if (k === "expense" && r) r = await api("expenses/" + r.id);
      open({ k, row: r });
    } catch {
      tell(L("server"));
    }
  }
  function buttons(k: string, r: Row) {
    return (
      <>
        {["student", "teacher", "subject", "team"].includes(k) && (
          <Button variant="ghost" onClick={() => go(k, r)}>
            {L("profile")}
          </Button>
        )}
        {([
          "student",
          "teacher",
          "subject",
          "team",
          "enrollment",
          "expense",
          "user",
        ].includes(k) ||
          (k === "lesson" && r.status === "planned")) &&
          (owner || !ownerOnly.includes(k)) &&
          !(k === "user" && r.id === me.id) && (
            <Button variant="ghost" onClick={() => edit(k, r)}>
              {L("edit")}
            </Button>
          )}
        {k === "lesson" && r.status !== "cancelled" && (
          <>
            {r.day <= date && (
              <Button variant="outline" onClick={() => edit("attendance", r)}>
                {L("attendance")}
              </Button>
            )}
            {r.status === "planned" && (
              <Button variant="ghost" onClick={() => edit("cancel", r)}>
                {L("cancel")}
              </Button>
            )}
          </>
        )}
        {k === "payment" && (
          <Button variant="ghost" onClick={() => go(k, r)}>
            {L("receipt")}
          </Button>
        )}
        {k === "expense" && owner && (
          <button
            onClick={async () => {
              const { attachment } = await api("expenses/" + r.id);
              if (!attachment) return tell(L("none"));
              const a = document.createElement("a");
              a.href = attachment;
              a.download = "file." + attachment.split(/[;/]/)[1];
              a.click();
            }}
          >
            {L("attachment")}
          </button>
        )}
      </>
    );
  }
  function table(
    k: string,
    rows = d[k],
    columns = cols[k],
    actions = true,
    title = k,
  ) {
    const fields = columns.split(" ");
    return (
      <section key={k + title}>
        <h3>
          {L(title)} <small>{rows.length}</small>
        </h3>
        <div className="scroll">
          <table aria-label={L(title)}>
            <thead>
              <tr>
                <th>#</th>
                {fields.map((n) => (
                  <th key={n}>{L(n)}</th>
                ))}
                {actions && <th className="tools" />}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  {fields.map((n) => (
                    <td
                      key={n}
                      data-amount={
                        [
                          "total",
                          "amount",
                          "due",
                          "paid",
                          "income",
                          "rate",
                          "price",
                          "payable",
                          "units",
                          "count",
                          "remaining",
                          "consumed",
                          "delta",
                        ].includes(n)
                          ? r[n]
                          : undefined
                      }
                      className={n === "data" ? "data" : ""}
                    >
                      <span
                        className={
                          ["status", "active", "kind"].includes(n)
                            ? "tag " + r[n]
                            : ""
                        }
                      >
                        {cell(d, r, n)}
                      </span>
                    </td>
                  ))}
                  {actions && <td className="tools">{buttons(k, r)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && <p className="empty">{L("none")}</p>}
      </section>
    );
  }
  function add(k: string) {
    return owner || !ownerOnly.includes(k) ? (
      <Button
        key={k}
        variant={k === page ? "default" : "outline"}
        onClick={() => edit(k)}
      >
        <Plus />
        {L(k === page ? "add" : k)}
      </Button>
    ) : null;
  }
  function stats(data: Row) {
    return (
      <div className="stats">
        {Object.entries(data).map(([n, v], i) => {
          const Icon = [Wallet, Users, CalendarDays, Receipt][i % 4];
          return (
            <article key={n}>
              <div>
                <Icon />
                {L(n)}
              </div>
              <strong>
                {typeof v === "bigint"
                  ? cell(d, { amount: amount(v) }, "amount")
                  : v}
              </strong>
            </article>
          );
        })}
      </div>
    );
  }
  const within = (k: string, start = from, end = to) =>
    d[k].filter((r) => r.day >= start && r.day <= end);
  function finance(start: string, end: string) {
    const total = (k: string) => sum(within(k, start, end)),
      income = total("payment"),
      expense = total("expense"),
      payout = total("payout");
    return { income, expense, payout, net: income - expense - payout };
  }
  function home() {
    const chart = Array.from({ length: 14 }, (_, i) => {
      const day = shift(date, i - 13);
      return {
        day: day.slice(5),
        income: Number(sum(within("payment", day, day))) / 100,
      };
    });
    const lessons = within("lesson", date, date);
    const monthly = finance(month + "-01", date);
    return (
      <>
        <div className="bar">
          <h2>
            {L("today")} ·{" "}
            {new Date(date).toLocaleDateString(locale, {
              timeZone: "Africa/Algiers",
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </h2>
          {add("student")}
          {add("payment")}
        </div>
        {stats({
          income: sum(within("payment", date, date)),
          student: d.student.length,
          lesson: lessons.length,
          due: sum(d.charge, "due"),
        })}
        <div className="duo">
          <section>
            <h3>
              {L("income")} · {fr ? "14 jours" : "آخر 14 يومًا"} ({L("money")})
            </h3>
            <div dir="ltr">
              <ResponsiveContainer width="100%" height={190}>
                <AreaChart
                  data={chart}
                  margin={{ left: 18, right: 18, top: 12 }}
                >
                  <defs>
                    <linearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
                      <stop stopColor="#139584" stopOpacity=".3" />
                      <stop
                        offset="100%"
                        stopColor="#139584"
                        stopOpacity=".02"
                      />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                  />
                  <Tooltip />
                  <Area
                    name={L("income")}
                    dataKey="income"
                    type="monotone"
                    stroke="#107b70"
                    strokeWidth={3}
                    fill="url(#wash)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section>
            <h3>
              {L("upcoming")}
              <button onClick={() => go("lesson")}>
                <ArrowUpRight />
              </button>
            </h3>
            {d.lesson
              .filter((r) => r.status === "planned" && r.day >= date)
              .slice(0, 3)
              .map((r) => (
                <div className="slot" key={r.id}>
                  <b>{r.start}</b>
                  <div>
                    {cell(d, r, "teamId")}
                    <small>
                      {r.day} · {cell(d, r, "teacherId")}
                    </small>
                  </div>
                  <span>{r.room}</span>
                </div>
              ))}
            {!d.lesson.some((r) => r.status === "planned" && r.day >= date) && (
              <p className="empty">{L("none")}</p>
            )}
          </section>
        </div>
        <h2>
          {L("month")} · {month}
        </h2>
        {stats(monthly)}
        {stats({
          active: d.student.filter((r) => r.active).length,
          inactive: d.student.filter((r) => !r.active).length,
          new: within("student", month + "-01", date).length,
          payable: sum(within("payable", month + "-01", date)),
        })}
        <h2>
          {L("today")} · {L("attendance")}
        </h2>
        {stats({
          ...Object.fromEntries(
            ["planned", "done", "cancelled"].map((s) => [
              s,
              lessons.filter((r) => r.status === s).length,
            ]),
          ),
          attendance: within("attendance", date, date).filter((r) =>
            ["present", "late"].includes(r.status),
          ).length,
        })}
        {table(
          "balance",
          d.balance.filter((b) => b.remaining <= 1),
          "studentId subjectId remaining due",
          false,
          "low",
        )}
        {table(
          "payment",
          d.payment.slice(0, 5),
          "day studentId subjectId amount",
          true,
          "recent",
        )}
        {table("audit", d.audit.slice(0, 5), "created userId action", false)}
      </>
    );
  }
  function profile() {
    const r = find(d, page, detail!.id);
    const parts: Record<string, string> = {
      student: "enrollment balance pack attendance credit payment",
      teacher: "teaching team lesson payable payout",
      team: "enrollment lesson attendance",
      subject: "teaching team lesson balance payment",
      payment: "",
    };
    return (
      <>
        <div className="bar">
          <Button variant="outline" onClick={() => go(page)}>
            {L(page)}
          </Button>
          <h2>{r.name || L("receipt") + " #" + r.id}</h2>
          <Button onClick={() => window.print()}>
            <Printer />
            {L("print")}
          </Button>
        </div>
        <section className="profile">
          <h3>التفوق في الرياضيات</h3>
          {Array.from(
            new Set(
              (
                cols[page] +
                " " +
                (page === "payment" ? "" : page === "teacher" ? "notes" : "")
              )
                .trim()
                .split(" ")
                .concat(page === "student" ? ["notes"] : []),
            ),
          ).map((n) => (
            <div key={n}>
              {L(n)} <b>{cell(d, r, n)}</b>
            </div>
          ))}
        </section>
        {parts[page]
          .split(" ")
          .filter(Boolean)
          .map((k) =>
            table(
              k,
              d[k].filter((v) => v[page + "Id"] === r.id),
            ),
          )}
      </>
    );
  }
  function reports() {
    const rows = within("payment"),
      items = d[report].filter((r) => !r.day || (r.day >= from && r.day <= to));
    const totals = (k: string) =>
      d[k].map((r) => ({
        ...r,
        income: amount(sum(rows.filter((p) => p[k + "Id"] === r.id))),
        count: within("lesson").filter(
          (l) => l[k + "Id"] === r.id && l.status === "done",
        ).length,
      }));
    return (
      <>
        <div className="bar">
          <label>
            {L("from")}
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            {L("to")}
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          <select value={report} onChange={(e) => setReport(e.target.value)}>
            {"payment charge pack student enrollment balance lesson attendance payable payout expense credit"
              .split(" ")
              .map((k) => (
                <option key={k} value={k}>
                  {L(k)}
                </option>
              ))}
          </select>
          <Button onClick={() => window.print()}>{L("print")}</Button>
          <Button onClick={() => excel().catch(() => tell(L("server")))}>
            Excel
          </Button>
        </div>
        <p>
          {from} — {to} ·{" "}
          {fr
            ? "Soldes actuels, inscriptions et listes hors période"
            : "الأرصدة الحالية وقوائم التلاميذ والتسجيلات لا تخضع للفترة"}
        </p>
        {stats(finance(from, to))}
        {stats({
          sales: sum(within("pack"), "total"),
          payable: sum(within("payable")),
          due: sum(d.charge, "due"),
          attendance: within("attendance").length,
        })}
        {table(report, items, cols[report], false)}
        {table(
          "payment",
          Array.from(new Set(rows.map((r) => r.day)))
            .sort()
            .map((day, id) => ({
              day,
              id,
              income: amount(sum(rows.filter((r) => r.day === day))),
            })),
          "day income",
          false,
          "daily",
        )}
        {table("subject", totals("subject"), "name income count", false)}
        {table("team", totals("team"), "name count", false)}
        {table("teacher", totals("teacher"), "name count", false)}
        {table("student", totals("student"), "name income", false, "income")}
        {table(
          "attendance",
          ["present", "late", "absent", "excused"].map((status, id) => ({
            id,
            status,
            count: within("attendance").filter((a) => a.status === status)
              .length,
          })),
          "status count",
          false,
          "summary",
        )}
      </>
    );
  }
  function list() {
    if (page === "student" && students.isError)
      return <p role="alert">{L("server")}</p>;
    if (page === "settings")
      return (
        <>
          <div className="bar">
            {add("password")}
            {add("method")}
          </div>
          {table("method", d.method, "name", false)}
          {table(
            "audit",
            d.audit,
            owner ? cols.audit : "created action",
            false,
          )}
        </>
      );
    const calendar = page === "lesson";
    const k = page === "attendance" ? "lesson" : page;
    const start =
      period === "month"
        ? anchor.slice(0, 7) + "-01"
        : period === "week"
          ? shift(anchor, -new Date(anchor).getUTCDay())
          : anchor;
    const end =
      period === "month"
        ? shift(
            new Date(Date.UTC(+anchor.slice(0, 4), +anchor.slice(5, 7), 1))
              .toISOString()
              .slice(0, 10),
            -1,
          )
        : period === "week"
          ? shift(start, 6)
          : anchor;
    let rows = calendar
      ? within(k, start, end)
      : page === "attendance"
        ? d.lesson
            .filter((r) => r.day <= date && r.status !== "cancelled")
            .reverse()
        : d[k];
    const choices =
      k === "lesson"
        ? ["planned", "done", "cancelled"]
        : ["student", "teacher", "subject"].includes(k)
          ? ["active", "inactive"]
          : [];
    if (page === "student") {
      rows = (students.data?.rows || [])
        .map((r: Row) => find(d, k, r.id))
        .filter((r: Row) => r.id);
    } else
      rows = rows.filter(
        (r) =>
          (!filter ||
            filter === r.status ||
            filter === (r.active ? "active" : "inactive")) &&
          cols[k]
            .split(" ")
            .some((n) =>
              cell(d, r, n).toLowerCase().includes(qs.toLowerCase()),
            ),
      );
    const pages = Math.ceil(
      (k === "student" ? students.data?.count : rows.length) / 12,
    );
    const extra: Row = {
      teacher: "teaching",
      team: "enrollment",
      payment: "refund reverse",
      subject: "teaching",
    };
    return (
      <>
        <div className="bar">
          <input
            type="search"
            placeholder={L("search")}
            value={query}
            onChange={(e) => {
              search(e.target.value);
              jump(1);
            }}
          />
          {!!choices.length && (
            <select
              value={filter}
              onChange={(e) => {
                select(e.target.value);
                jump(1);
              }}
            >
              <option value="">{L("all")}</option>
              {choices.map((s) => (
                <option key={s} value={s}>
                  {L(s)}
                </option>
              ))}
            </select>
          )}
          {page !== "attendance" && add(k)}
          {extra[k]?.split(" ").map(add)}
        </div>
        {calendar && (
          <>
            <div className="bar">
              <input
                type="date"
                value={anchor}
                onChange={(e) => {
                  pick(e.target.value || date);
                  jump(1);
                }}
              />
              {["today", "week", "month"].map((s) => (
                <Button
                  key={s}
                  variant={period === s ? "default" : "outline"}
                  onClick={() => {
                    periodSet(s);
                    if (s === "today") pick(date);
                    jump(1);
                  }}
                >
                  {L(s)}
                </Button>
              ))}
            </div>
            <div
              className="calendar"
              style={{
                gridTemplateColumns:
                  period === "today" ? "1fr" : "repeat(7,minmax(0,1fr))",
              }}
            >
              {Array.from(
                {
                  length: 1 + (Date.parse(end) - Date.parse(start)) / 86400000,
                },
                (_, i) => {
                  const day = shift(start, i);
                  return (
                    <div
                      key={day}
                      className={day === date ? "now" : ""}
                      style={{
                        gridColumnStart:
                          i === 0 && period === "month"
                            ? new Date(day).getUTCDay() + 1
                            : undefined,
                      }}
                    >
                      <b>
                        {new Date(day).toLocaleDateString(locale, {
                          timeZone: "Africa/Algiers",
                          weekday: "short",
                          day: "numeric",
                        })}
                      </b>
                      {rows
                        .filter((r) => r.day === day)
                        .map((r) => (
                          <p key={r.id} className={r.status}>
                            {r.start} · {cell(d, r, "teamId")} · {r.room}
                          </p>
                        ))}
                    </div>
                  );
                },
              )}
            </div>
          </>
        )}
        {students.isFetching && k === "student" ? (
          <p>{L("loading")}</p>
        ) : (
          table(
            k,
            k === "student" ? rows : rows.slice((num - 1) * 12, num * 12),
          )
        )}
        {pages > 1 && (
          <footer>
            <Button disabled={num <= 1} onClick={() => jump(num - 1)}>
              −
            </Button>
            {num} / {pages}
            <Button disabled={num >= pages} onClick={() => jump(num + 1)}>
              +
            </Button>
          </footer>
        )}
        {page === "team" && table("enrollment")}
        {page === "subject" && table("teaching")}
        {page === "payout" &&
          table("teacher", d.teacher, "name payable paid due")}
        {page === "attendance" &&
          table(
            "attendance",
            d.attendance.slice(0, 30),
            cols.attendance,
            false,
          )}
        {page === "pack" && table("balance", d.balance, cols.balance, false)}
      </>
    );
  }
  return (
    <div className="shell">
      <aside className={drawer ? "open" : ""}>
        {brand}
        <nav>
          {nav.map((n, i) => {
            const Icon = icons[i];
            return n === "user" && !owner ? null : (
              <div key={n}>
                {[0, 7, 11].includes(i) && (
                  <small>
                    {L(i === 0 ? "directory" : i === 7 ? "finance" : "system")}
                  </small>
                )}
                <button
                  className={page === n ? "chosen" : ""}
                  onClick={() => go(n)}
                >
                  <Icon />
                  {L(n)}
                </button>
              </div>
            );
          })}
        </nav>
        <button
          onClick={async () => {
            await api("logout", {});
            location.reload();
          }}
        >
          <LogOut />
          {L("logout")}
        </button>
      </aside>
      {drawer && <div className="veil" onClick={() => show(false)} />}
      <main>
        <header>
          <button className="menu" onClick={() => show(true)}>
            <Menu />
          </button>
          <h1>{L(page)}</h1>
          {language}
          <button aria-label={L("refresh")} onClick={() => location.reload()}>
            <RefreshCcw />
          </button>
          <b className="avatar">{me.name[0]}</b>
          {me.name}
        </header>
        <div className="content">
          {notice && <p role="status">{notice}</p>}
          {page === "home"
            ? home()
            : page === "reports"
              ? reports()
              : detail
                ? profile()
                : list()}
        </div>
      </main>
      {modal && (
        <Editor
          d={d}
          k={modal.k}
          row={modal.row}
          close={() => open(null)}
          finish={async () => {
            await reload();
            open(null);
            tell(L("saved"));
            setTimeout(() => tell(""), 2300);
          }}
        />
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <App />
  </QueryClientProvider>,
);
