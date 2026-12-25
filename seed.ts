import { db, hash, check } from "./core";
import { z } from "zod";
const password = z.string().min(12).max(128).parse(process.env.ADMIN_PASSWORD);
const name = process.env.ADMIN_NAME || "owner";
check(!(await db.user.count()));
await db.$transaction([
  db.user.create({
    data: { name, password: await hash(password), role: "owner" },
  }),
  db.method.createMany({ data: [{ name: "نقدًا" }, { name: "تحويل" }] }),
]);
await db.$disconnect();
