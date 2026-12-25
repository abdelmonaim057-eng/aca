import "dotenv/config";
import { PrismaClient, Prisma } from "@prisma/client";
import { argon2, randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { z } from "zod";
import { schema, forms, states, today } from "../shared";
export const db = new PrismaClient();
export class Rule extends Error {}
export function check(v: any, msg = "invalid") {
  if (!v) throw new Rule(msg);
}
export const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex");
export async function hash(
  message: string,
  nonce = randomBytes(16).toString("hex"),
) {
  const result = await new Promise<Buffer>((ok, no) =>
    argon2(
      "argon2id",
      {
        message,
        nonce,
        memory: 65536,
        passes: 3,
        parallelism: 1,
        tagLength: 32,
      },
      (e, v) => (e ? no(e) : ok(v)),
    ),
  );
  return nonce + "." + result.toString("hex");
}
export async function verify(p: string, h: string) {
  return timingSafeEqual(
    Buffer.from(h),
    Buffer.from(await hash(p, h.split(".")[0])),
  );
}
const D = Prisma.Decimal;
type Tx = Prisma.TransactionClient;
const idRule = z.number().int().positive();
const action = z.object({
  key: z.string().uuid(),
  id: idRule.optional(),
  data: z.record(z.unknown()),
  version: z.number().int().nonnegative(),
});
export async function write(uid: number, k: string, body: unknown) {
  const { id, key, version, data } = action.parse(body);
  check(Object.hasOwn(forms, k) || ["attendance", "cancel"].includes(k));
  return db.$transaction(
    async (t) => {
      const actor = await t.user.findUniqueOrThrow({ where: { id: uid } });
      check(actor.active, "denied");
      const owner = actor.role === "owner";
      if (
        ["refund", "reverse", "user", "method", "payout", "expense"].includes(k)
      )
        check(owner, "denied");
      check(!(await t.audit.findUnique({ where: { key } })), "duplicate");
      check(
        ((await t.audit.findFirst({ orderBy: { id: "desc" } }))?.id || 0) ===
          version,
        "stale",
      );
      const where = { id };
      const table = (t as any)[k];
      const save = (values: any) =>
        id
          ? table.update({ where, data: values })
          : table.create({ data: values });
      const active = async (model: string, id: number) =>
        check(
          (await (t as any)[model].findUnique({ where: { id } }))?.active,
          "inactive",
        );
      let before: any = null;
      if (id) {
        check(
          [
            "student",
            "teacher",
            "subject",
            "team",
            "enrollment",
            "expense",
            "user",
            "lesson",
            "attendance",
            "cancel",
          ].includes(k),
        );
        before = await (
          ["attendance", "cancel"].includes(k) ? t.lesson : table
        ).findUniqueOrThrow({ where });
      }
      const a: any = ["attendance", "cancel"].includes(k)
        ? data
        : schema(k, !!id).parse(data);
      if (a.methodId)
        await t.method.findUniqueOrThrow({ where: { id: a.methodId } });
      let result: any;
      switch (k) {
        case "password":
          check(await verify(a.current, actor.password), "denied");
          await t.user.update({
            where: { id: uid },
            data: { password: await hash(a.password) },
          });
          await t.login.deleteMany({ where: { userId: uid } });
          break;
        case "user":
          check(id !== uid, "self");
          if (id) {
            delete a.password;
            await t.login.deleteMany({ where: { userId: id } });
          } else a.password = await hash(a.password);
          result = await save(a);
          break;
        case "teacher":
          result = await save(a);
          if (id && !before.rate.eq(a.rate)) {
            await t.lesson.updateMany({
              where: {
                teacherId: id,
                status: "planned",
                day: { gte: today() },
              },
              data: { rate: a.rate },
            });
          }
          break;
        case "team":
          await active("teacher", a.teacherId);
          await active("subject", a.subjectId);
          await t.teaching.findFirstOrThrow({
            where: { teacherId: a.teacherId, subjectId: a.subjectId },
          });
          if (id) {
            check(before.subjectId === a.subjectId);
            check(
              (await t.enrollment.count({
                where: { teamId: id, active: true },
              })) <= a.capacity,
              "capacity",
            );
            if (a.teacherId !== before.teacherId)
              check(
                !(await t.lesson.count({
                  where: { teamId: id, status: "planned" },
                })),
                "conflict",
              );
          }
          result = await save(a);
          break;
        case "enrollment": {
          if (id)
            check(
              before.teamId === a.teamId && before.studentId === a.studentId,
            );
          if (a.active) {
            await active("student", a.studentId);
            const g = await t.team.findUniqueOrThrow({
              where: { id: a.teamId },
            });
            check(
              (await t.enrollment.count({
                where: {
                  teamId: g.id,
                  active: true,
                  ...(id ? { id: { not: id } } : {}),
                },
              })) < g.capacity,
              "capacity",
            );
          }
          result = await save(a);
          break;
        }
        case "lesson": {
          check(!id || before.status === "planned");
          const { teacherId, subjectId } = await t.team.findUniqueOrThrow({
            where: { id: a.teamId },
          });
          await active("teacher", teacherId);
          await active("subject", subjectId);
          const teacher = await t.teacher.findUniqueOrThrow({
            where: { id: teacherId },
          });
          check(a.start < a.end);
          check(
            !(await t.lesson.count({
              where: {
                day: a.day,
                start: { lt: a.end },
                end: { gt: a.start },
                status: { not: "cancelled" },
                OR: [{ room: a.room }, { teacherId }, { teamId: a.teamId }],
                ...(id ? { id: { not: id } } : {}),
              },
            })),
            "conflict",
          );
          result = await save({
            ...a,
            teacherId,
            subjectId,
            status: "planned",
            rate: teacher.rate,
          });
          break;
        }
        case "cancel":
          check(before?.status === "planned");
          await t.lesson.update({ where, data: { status: "cancelled" } });
          break;
        case "attendance": {
          check(
            before && before.status !== "cancelled" && before.day <= today(),
          );
          const old = await t.attendance.findMany({ where: { lessonId: id } });
          const roster =
            before.status === "done"
              ? old
              : await t.enrollment.findMany({
                  where: {
                    teamId: before.teamId,
                    active: true,
                    student: { active: true },
                  },
                });
          check(
            roster.length > 0 && Object.keys(a).length === roster.length,
            "roster",
          );
          const allPacks = await t.pack.findMany({
            where: {
              studentId: { in: roster.map((r) => r.studentId) },
              subjectId: before.subjectId,
            },
            orderBy: [{ day: "asc" }, { id: "asc" }],
            include: { relatedCredit: true },
          });
          const ledger = allPacks
            .flatMap((p) => p.relatedCredit)
            .sort((a, b) => b.id - a.id);
          for (const { studentId } of roster) {
            const status = a[studentId];
            check(states.includes(status), "roster");
            const prev = old.find((r) => r.studentId === studentId);
            if (prev?.status === status) continue;
            const record = await t.attendance.upsert({
              where: { lessonId_studentId: { lessonId: id!, studentId } },
              create: { studentId, lessonId: id!, status },
              update: { status },
            });
            const costs = (s: string) => ["late", "present"].includes(s);
            if (costs(status) === costs(prev?.status || "")) continue;
            if (costs(status)) {
              const packs = allPacks.filter((p) => p.studentId === studentId);
              const pack = packs.find(
                (p) =>
                  p.units + p.relatedCredit.reduce((s, v) => s + v.delta, 0) >
                  0,
              );
              check(pack, "empty:" + studentId);
              await t.credit.create({
                data: { attendanceId: record.id, packId: pack!.id, delta: -1 },
              });
            } else {
              const last = ledger.find((c) => c.attendanceId === record.id)!;
              check(last.delta === -1);
              await t.credit.create({
                data: {
                  attendanceId: record.id,
                  packId: last.packId,
                  delta: 1,
                },
              });
            }
          }
          if (before.status === "planned") {
            await t.lesson.update({ where, data: { status: "done" } });
            await t.payable.create({
              data: {
                teacherId: before.teacherId,
                lessonId: id!,
                amount: before.rate,
              },
            });
          }
          before = { ...before, old };
          break;
        }
        case "pack": {
          const { total, paid, reason, methodId, ...rest } = a;
          await active("student", a.studentId);
          await active("subject", a.subjectId);
          if (a.teamId)
            await t.enrollment.findFirstOrThrow({
              where: {
                teamId: a.teamId,
                studentId: a.studentId,
                active: true,
                team: { subjectId: a.subjectId },
              },
            });
          if (!new D(a.price).mul(a.units).eq(total))
            check(owner && reason, "adjust");
          check(new D(paid).lte(total), "excess");
          result = await t.pack.create({ data: rest });
          const charge = await t.charge.create({
            data: { packId: result.id, amount: total, reason },
          });
          if (new D(paid).gt(0))
            await t.payment.create({
              data: {
                chargeId: charge.id,
                amount: paid,
                day: a.day,
                methodId,
                kind: "payment",
                reason: "",
              },
            });
          break;
        }
        case "payment": {
          const charge = await t.charge.findUniqueOrThrow({
            where: { id: a.chargeId },
            include: { pack: true, relatedPayment: true },
          });
          check(a.day >= charge.pack.day);
          check(
            charge.relatedPayment
              .reduce((x, p) => x.add(p.amount), new D(a.amount))
              .lte(charge.amount),
            "excess",
          );
          result = await t.payment.create({
            data: { ...a, kind: k, reason: "" },
          });
          break;
        }
        case "reverse":
        case "refund": {
          const p = await t.payment.findUniqueOrThrow({
            where: { id: a.paymentId },
          });
          check(p.kind === "payment" && a.day >= p.day);
          const sum = (
            await t.payment.aggregate({
              where: { original: p.id },
              _sum: { amount: true },
            })
          )._sum.amount;
          const value = k === "reverse" ? p.amount : new D(a.amount);
          check(p.amount.plus(sum || 0).gte(value), "excess");
          result = await t.payment.create({
            data: {
              chargeId: p.chargeId,
              original: p.id,
              amount: value.neg(),
              day: a.day,
              kind: k,
              reason: a.reason,
              methodId: p.methodId,
            },
          });
          break;
        }
        case "payout": {
          const w = { teacherId: a.teacherId };
          const due = (
            await t.payable.aggregate({ where: w, _sum: { amount: true } })
          )._sum.amount;
          const paid = (
            await t.payout.aggregate({ where: w, _sum: { amount: true } })
          )._sum.amount;
          check(due && due.gte(new D(a.amount).plus(paid || 0)), "excess");
          result = await save(a);
          break;
        }
        default:
          result = await save(a);
      }
      const clean = (v: any) =>
        Object.fromEntries(
          Object.entries(v || {}).filter(
            ([n]) => !["current", "password", "attachment"].includes(n),
          ),
        );
      const log = await t.audit.create({
        data: {
          userId: uid,
          key,
          action: k,
          data: JSON.parse(
            JSON.stringify({
              id: id || result?.id || uid,
              before: clean(before),
              after: clean(a),
            }),
          ),
        },
      });
      return { id: id || result?.id || uid, version: log.id };
    },
    { isolationLevel: "Serializable", timeout: 30000 },
  );
}
