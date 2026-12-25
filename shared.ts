import { z } from "zod";
export const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Algiers" }).format(
    new Date(),
  );
export const forms: Record<string, string> = {
  student: "name phone guardian level day notes active",
  teacher: "name phone rate notes active",
  subject: "name price active",
  teaching: "teacherId subjectId",
  team: "name subjectId teacherId capacity",
  enrollment: "teamId studentId active",
  lesson: "teamId day start end room",
  pack: "studentId subjectId teamId units price total paid day methodId notes reason",
  payment: "chargeId amount day methodId",
  refund: "paymentId amount day reason",
  reverse: "paymentId day reason",
  payout: "teacherId amount day methodId notes",
  expense: "category amount day methodId notes attachment",
  method: "name",
  user: "name role password active",
  password: "current password",
};
export const states = ["present", "late", "absent", "excused"];
const money = z.string().regex(/^\d{1,12}(\.\d{1,2})?$/);
const positive = money.refine((v) => /[1-9]/.test(v));
const num = z.coerce.number().int().positive().max(1000000);
const date = z
  .string()
  .date()
  .refine((d) => d >= "2000-01-01");
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const line = z.string().trim().max(190);
const pass = z.string().min(12).max(128);
export function schema(k: string, edit = false) {
  const rules: Record<string, z.ZodTypeAny> = {
    name: line.min(1),
    day: k === "lesson" ? date : date.refine((v) => v <= today()),
    price: positive,
    rate: positive,
    amount: positive,
    paid: money,
    total: positive,
    units: num,
    capacity: num,
    active: z.boolean(),
    start: time,
    end: time,
    room: line.min(1),
    category: line.min(1),
    method: line.min(1),
    password: k === "user" && edit ? z.literal("") : pass,
    current: pass,
    role: z.enum(["admin", "owner"]),
    reason: k === "pack" ? line : line.min(1),
    attachment: z.union([
      z.literal(""),
      z
        .string()
        .max(1400000)
        .regex(
          /^data:(image\/(png|jpeg)|application\/pdf);base64,[A-Za-z0-9+/=]+$/,
        ),
    ]),
  };
  return z
    .object(
      Object.fromEntries(
        forms[k]
          .split(" ")
          .map((n) => [
            n,
            n.endsWith("Id")
              ? k === "pack" && n === "teamId"
                ? num.nullable()
                : num
              : rules[n] || line,
          ]),
      ),
    )
    .strict();
}
export function cents(v: any) {
  const [a, b = ""] = String(v).split(".");
  return BigInt(a) * 100n + BigInt(b.padEnd(2, "0"));
}
export function amount(v: bigint) {
  return (
    (v < 0n ? "-" : "") +
    String((v < 0n ? -v : v) / 100n) +
    "." +
    String((v < 0n ? -v : v) % 100n).padStart(2, "0")
  );
}
