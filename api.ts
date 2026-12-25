import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { db, check, Rule, digest, verify, write } from "./core";
const origin = new URL(process.env.ORIGIN!);
const secure = origin.protocol === "https:";
if (!secure && !["localhost", "127.0.0.1"].includes(origin.hostname))
  throw Error("HTTPS required");
export const app = express();
const select = { id: true, name: true, role: true, active: true };
const cookie = {
  secure,
  httpOnly: true,
  sameSite: "strict" as const,
  path: "/",
};
app.disable("x-powered-by");
app.use(
  helmet({
    strictTransportSecurity: secure ? undefined : false,
    contentSecurityPolicy: {
      directives: { "upgrade-insecure-requests": secure ? [] : null },
    },
  }),
);
app.use(
  "/api",
  rateLimit({ windowMs: 60000, limit: 240 }),
  (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (
      req.method !== "GET" &&
      (req.headers.origin !== origin.origin || !req.is("application/json"))
    )
      return res.status(403).json({ error: "denied" });
    next();
  },
  express.json({ limit: "1500kb" }),
);
app.post(
  "/api/login",
  rateLimit({ windowMs: 60000, limit: 10 }),
  async (req, res) => {
    const { name, password } = z
      .object({
        name: z.string().trim().max(190),
        password: z.string().max(128),
      })
      .parse(req.body);
    const u = await db.user.findUnique({ where: { name } });
    if (!u?.active || !(await verify(password, u.password)))
      return res.status(401).json({ error: "credentials" });
    const token = randomBytes(32).toString("hex");
    const maxAge = 8 * 3600000;
    await db.login.deleteMany({ where: { expires: { lt: new Date() } } });
    await db.login.create({
      data: {
        userId: u.id,
        token: digest(token),
        expires: new Date(Date.now() + maxAge),
      },
    });
    res.cookie("sid", token, { ...cookie, maxAge }).json({ ok: true });
  },
);
app.use("/api", async (req, res, next) => {
  const token = digest(
    req.headers.cookie?.match(/(?:^|; *)sid=([a-f0-9]{64})/)?.[1] || "",
  );
  const login = await db.login.findUnique({
    where: { token },
    include: { user: { select } },
  });
  if (!login?.user.active || login.expires <= new Date())
    return res.status(401).json({ error: "session" });
  res.locals.me = login.user;
  res.locals.token = token;
  next();
});
app.post("/api/logout", async (_, res) => {
  await db.login.deleteMany({ where: { token: res.locals.token } });
  res.clearCookie("sid", cookie).json({ ok: true });
});
app.get("/api/students", async (req, res) => {
  const { q, page, active } = z
    .object({
      q: z.string().max(190).default(""),
      page: z.coerce.number().int().positive().max(10000).default(1),
      active: z.enum(["true", "false"]).optional(),
    })
    .parse(req.query);
  const where = {
    OR: ["name", "phone", "guardian", "level"].map((n) => ({
      [n]: { contains: q },
    })),
    active: active === undefined ? undefined : active === "true",
  };
  res.json({
    rows: await db.student.findMany({
      where,
      orderBy: { id: "desc" },
      skip: (page - 1) * 12,
      take: 12,
    }),
    count: await db.student.count({ where }),
  });
});
app.get("/api/expenses/:id", async (req, res) => {
  check(res.locals.me.role === "owner", "denied");
  res.json(
    await db.expense.findUniqueOrThrow({ where: { id: +req.params.id } }),
  );
});
app.get("/api/state", async (_, res) => {
  const me = res.locals.me;
  const state = await db.$transaction(
    async (t) => {
      const audit = await t.audit.findMany({
        take: 60,
        orderBy: { id: "desc" },
        select: {
          action: true,
          created: true,
          id: true,
          userId: true,
          ...(me.role === "owner" ? { data: true } : {}),
        },
      });
      const out: any = {
        me,
        version: audit[0]?.id || 0,
        audit,
        user: me.role === "owner" ? await t.user.findMany({ select }) : [me],
      };
      for (const k of "student teacher subject teaching team enrollment lesson attendance pack charge credit payment payable payout expense method".split(
        " ",
      )) {
        out[k] = await (t as any)[k].findMany({
          orderBy: { id: "desc" },
          ...(k === "expense" ? { omit: { attachment: true } } : {}),
        });
      }
      return out;
    },
    { isolationLevel: "RepeatableRead" },
  );
  res.json(state);
});
app.post("/api/:kind", async (req, res) => {
  res.json(await write(res.locals.me.id, req.params.kind, req.body));
});
app.use(express.static("dist"));
app.use(
  (
    e: any,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    const error =
      e instanceof Rule
        ? e.message
        : e instanceof z.ZodError
          ? "invalid"
          : (
              {
                P2002: "duplicate",
                P2034: "stale",
                P2025: "invalid",
                P2003: "invalid",
              } as any
            )[e.code] || "server";
    if (error === "server") console.error(e.name, e.code);
    res
      .status(
        error === "server"
          ? 500
          : error === "denied"
            ? 403
            : error === "invalid"
              ? 400
              : 409,
      )
      .json({ error });
  },
);
