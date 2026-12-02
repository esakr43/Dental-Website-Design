import { APIError, type CollectionConfig } from "payload";
import { authenticated, canUseDashboard } from "../access";
import { groups, t } from "../fields/shared";

const MIN_PASSWORD = 10;

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: t("حساب", "Account"), plural: t("الحسابات", "Accounts") },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "email"],
    group: groups.pages,
    description: t(
      "حساب الدكتور للدخول على لوحة التحكم. الحساب بيتقفل 15 دقيقة بعد 5 محاولات دخول غلط.",
      "The doctor's sign-in. An account locks for 15 minutes after 5 failed attempts.",
    ),
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 7 * 24 * 60 * 60,
  },
  access: {
    admin: canUseDashboard,
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        const password = (data as { password?: unknown } | undefined)?.password;
        if (typeof password === "string" && password.length < MIN_PASSWORD) {
          const ar = req.i18n?.language !== "en";
          throw new APIError(
            ar
              ? `الباسورد لازم يكون ${MIN_PASSWORD} حروف أو أكتر.`
              : `The password needs at least ${MIN_PASSWORD} characters.`,
            400,
            null,
            true,
          );
        }
        return data;
      },
    ],
  },
  fields: [{ name: "name", type: "text", required: true, label: t("الاسم", "Name") }],
};
