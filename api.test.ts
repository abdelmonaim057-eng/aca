import { test, expect, afterAll } from "vitest";
import request from "supertest";
import { app } from "../server/api";
import { db, hash } from "../server/core";
import { today } from "../shared";
import { randomUUID } from "crypto";
if (
  !new URL(process.env.DATABASE_URL!).pathname.endsWith("_test") ||
  (await db.user.count())
)
  throw Error("Fresh _test DB required");
const api = request.agent(app),
  day = today(),
  origin = process.env.ORIGIN!;
let version = 0;
const post = (k: string, b: any) =>
  api
    .post("/api/" + k)
    .set("Origin", origin)
    .send(b);
async function add(k: string, data: any, id?: number, error?: string) {
  const body = { data, id, version, key: randomUUID() };
  const r = await post(k, body);
  if (error) {
    expect(r.body.error).toBe(error);
    return 0;
  }
  expect(r.body.error, k + JSON.stringify(r.body)).toBeUndefined();
  version = r.body.version;
  if (k === "payment")
    expect((await post(k, body)).body.error).toBe("duplicate");
  return r.body.id as number;
}
const password = randomUUID(),
  active = true;
let studentId: number,
  teacherId: number,
  subjectId: number,
  teamId: number,
  methodId: number,
  lesson: number,
  chargeId: number;
test("isolated database and authentication", async () => {
  expect(new URL(process.env.DATABASE_URL!).pathname.endsWith("_test")).toBe(
    true,
  );
  expect(await db.user.count()).toBe(0);
  await api.get("/api/state").expect(401);
  await db.user.create({
    data: { name: "root", role: "owner", password: await hash(password) },
  });
  await post("login", { name: "root", password: "wrong" }).expect(401);
  await post("login", { name: "root", password }).expect(200);
  await api.post("/api/user").send({}).expect(403);
  expect(JSON.stringify((await api.get("/api/state")).body)).not.toContain(
    "password",
  );
});
test("register and schedule, reject collisions", async () => {
  methodId = await add("method", { name: "نقدًا" });
  studentId = await add("student", {
    name: "أحمد",
    level: "3AS",
    phone: "",
    guardian: "",
    notes: "",
    active,
    day,
  });
  teacherId = await add("teacher", {
    name: "سارة",
    rate: "800",
    notes: "",
    phone: "",
    active,
  });
  subjectId = await add("subject", { name: "الرياضيات", price: "500", active });
  await add("teaching", { teacherId, subjectId });
  teamId = await add("team", {
    teacherId,
    subjectId,
    name: "بكالوريا علوم",
    capacity: 12,
  });
  await add("enrollment", { teamId, studentId, active });
  const l = { teamId, day, start: "09:00", end: "10:00", room: "1" };
  lesson = await add("lesson", l);
  await add("lesson", l, undefined, "conflict");
  await add(
    "cancel",
    {},
    await add("lesson", { ...l, start: "11:00", end: "12:00" }),
  );
  expect(await db.payable.count()).toBe(0);
});
const mark = (status: string, err?: string) =>
  add("attendance", { [studentId]: status }, lesson, err);
const buy = (s: number, n: number) =>
  add("pack", {
    studentId,
    subjectId: s,
    teamId: null,
    units: n,
    price: "500",
    total: String(500 * n),
    paid: n === 4 ? "1000" : "0",
    day,
    methodId,
    notes: "",
    reason: "",
  });
test("other subject cannot fund attendance, rollback", async () => {
  await buy(
    await add("subject", { name: "الفيزياء", price: "500", active }),
    1,
  );
  await mark("present", "empty:" + studentId);
  expect(await db.attendance.count()).toBe(0);
  expect(await db.payable.count()).toBe(0);
});
test("FIFO, late, no duplicate, corrections and historical rate", async () => {
  const packId = await buy(subjectId, 4);
  await buy(subjectId, 7);
  const balance = async () =>
    4 +
    ((await db.credit.aggregate({ where: { packId }, _sum: { delta: true } }))
      ._sum.delta || 0);
  for (const status of [
    "late",
    "late",
    "present",
    "absent",
    "excused",
    "present",
  ]) {
    await mark(status);
    expect(await balance()).toBe(["late", "present"].includes(status) ? 3 : 4);
  }
  expect(await db.credit.count()).toBe(3);
  await add(
    "teacher",
    { name: "سارة", rate: "900", notes: "", phone: "", active },
    teacherId,
  );
  expect((await db.payable.findMany()).map((x) => x.amount.toString())).toEqual(
    ["800"],
  );
  chargeId = (await db.charge.findUniqueOrThrow({ where: { packId } })).id;
});
test("partial and full settlement, refund, reversal, excess", async () => {
  const payment = (amount: string, error?: string) =>
    add("payment", { chargeId, day, methodId, amount }, undefined, error);
  const paymentId = await payment("300.25");
  const other = await payment("699.75");
  await payment("0.01", "excess");
  const reason = "تصحيح";
  await add("refund", { paymentId, day, reason, amount: "100" });
  await add("reverse", { paymentId, day, reason }, undefined, "excess");
  await add("reverse", { paymentId: other, day, reason });
  expect(
    (
      await db.payment.aggregate({
        where: { chargeId },
        _sum: { amount: true },
      })
    )._sum.amount?.toString(),
  ).toBe("1200.25");
});
test("payout cap and role checks", async () => {
  const payout = { teacherId, methodId, amount: "800", day, notes: "" };
  await add("payout", payout);
  await add("payout", payout, undefined, "excess");
  await add("user", { name: "staff", role: "admin", password, active });
  await post("logout", {}).expect(200);
  await post("login", { name: "staff", password }).expect(200);
  await add("payout", payout, undefined, "denied");
  await add("student", {}, undefined, "invalid");
});
afterAll(() => db.$disconnect());
test("concurrent identical submissions create one charge and never double bill", async () => {
  const data = {
    studentId,
    subjectId,
    teamId: null,
    units: 2,
    price: "500",
    total: "1000",
    paid: "0",
    day,
    methodId,
    notes: "",
    reason: "",
  };
  const body = { version, data, key: randomUUID() };
  const results = await Promise.all([post("pack", body), post("pack", body)]);
  expect(results.filter((r) => r.status === 200)).toHaveLength(1);
  expect(await db.pack.count({ where: { units: 2 } })).toBe(1);
});
