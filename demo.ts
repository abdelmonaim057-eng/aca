import { db, check, write } from "./core";
import { today } from "../shared";
import { randomUUID } from "node:crypto";
check(
  new URL(process.env.DATABASE_URL!).pathname.endsWith("_demo"),
  "Use an empty _demo database",
);
check(
  !(await db.student.count()) && !(await db.audit.count()),
  "Only seed once",
);
const u = await db.user.findFirstOrThrow({ where: { role: "owner" } });
const methodId = (await db.method.findFirstOrThrow()).id;
let version = 0;
async function add(k: string, data: object, id?: number) {
  const result = await write(u.id, k, { key: randomUUID(), data, id, version });
  version = result.version;
  return result.id as number;
}
const day = today(),
  active = true,
  notes = "";
const ago = (n: number) =>
  new Date(Date.parse(day) - n * 86400000).toISOString().slice(0, 10);
const teacherId = await add("teacher", {
  name: "سلمى بوزيد",
  phone: "",
  rate: "1200",
  active,
  notes,
});
const subjectId = await add("subject", {
  name: "الرياضيات",
  price: "500",
  active,
});
await add("teaching", { teacherId, subjectId });
const teamId = await add("team", {
  name: "بكالوريا علوم",
  teacherId,
  subjectId,
  capacity: 16,
});
const marks: Record<string, string> = {};
for (const [i, name] of [
  "أمين مراد",
  "ليلى سعيد",
  "رياض بلال",
  "مريم بن عمر",
  "ياسين بوعلام",
  "ريم يوسف",
  "إيناس ناصر",
  "سامي نجيب",
].entries()) {
  const studentId = await add("student", {
    name,
    active,
    phone: "",
    guardian: "",
    level: "3AS",
    day: ago(14),
    notes: "تجريبي",
  });
  await add("enrollment", { studentId, teamId, active });
  const units = i < 2 ? 1 : 4;
  await add("pack", {
    studentId,
    subjectId,
    teamId,
    units,
    day: ago([10, 8, 7, 7, 5, 3, 1, 0][i]),
    price: "500",
    total: String(500 * units),
    paid: i === 2 ? "1000" : String(500 * units),
    methodId,
    notes,
    reason: "",
  });
  marks[studentId] = i === 3 ? "absent" : i === 4 ? "late" : "present";
}
const l = { teamId, start: "08:00", end: "09:00", room: "01", day };
await add("attendance", marks, await add("lesson", l));
await add("lesson", { ...l, start: "16:00", end: "17:00" });
await add("lesson", { ...l, day: ago(-2) });
await add("expense", {
  amount: "800",
  methodId,
  category: "لوازم",
  day,
  notes,
  attachment: "",
});
await db.$disconnect();
