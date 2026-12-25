import { test, expect } from "@playwright/test";
import { db, hash } from "../server/core";
import { randomUUID } from "node:crypto";
test("Arabic administration, partial subscription, late, correction, receipt, Excel and mobile French", async ({
  page,
}) => {
  if (!new URL(process.env.DATABASE_URL!).pathname.endsWith("_test"))
    throw Error("Test DB only");
  const password = randomUUID();
  await db.user.create({
    data: { name: "e2e", password: await hash(password), role: "owner" },
  });
  await db.$disconnect();
  page.on("pageerror", (e) => console.log(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) console.log(r.status(), r.url());
  });
  const btn = (name: string) =>
    page.getByRole("button", { name, exact: true }).first();
  const field = (n: string) => page.locator('[name="' + n + '"]');
  const go = (n: string) =>
    page.locator("nav").getByText(n, { exact: true }).click();
  const save = async (n = "حفظ") => {
    await btn(n).click();
    await expect(page.locator("dialog")).toHaveCount(0);
  };
  await page.goto("/");
  await field("name").fill("e2e");
  await field("password").fill(password);
  await btn("دخول الإدارة").click();
  await expect(page.locator("h1")).toHaveText("نظرة عامة");
  await go("التلاميذ");
  await btn("إضافة").click();
  await field("name").fill("ياسين");
  await save();
  await expect(page.locator("main")).toContainText("ياسين");
  await go("الاشتراكات");
  await btn("إضافة").click();
  await field("studentId").selectOption({ index: 1 });
  await field("subjectId").selectOption({ index: 2 });
  await field("paid").fill("1000");
  await expect(field("total")).toHaveValue("2000.00");
  await save();
  await expect(page.locator("tbody").first()).toContainText("ياسين");
  await go("الحضور");
  await page
    .locator("main")
    .getByRole("button", { name: "الحضور", exact: true })
    .first()
    .click();
  await page.locator("dialog select").selectOption("late");
  await save("اعتماد الحصة والحضور");
  await expect(page.locator("main")).toContainText("متأخر");
  await page
    .locator("main")
    .getByRole("button", { name: "الحضور", exact: true })
    .first()
    .click();
  await page.locator("dialog select").selectOption("absent");
  await save("اعتماد الحصة والحضور");
  await expect(page.locator("main")).toContainText("غائب");
  await go("المدفوعات");
  await btn("وصل الدفع").click();
  await expect(page.locator(".profile")).toContainText("ياسين");
  await go("التقارير");
  const download = page.waitForEvent("download", { timeout: 10000 });
  await btn("Excel").click();
  expect((await download).suggestedFilename()).toContain(".xlsx");
  await page.setViewportSize({ width: 390, height: 844 });
  await btn("FR").click();
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("h1")).toHaveText("Vue générale");
  expect(
    await page.evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(390);
});
