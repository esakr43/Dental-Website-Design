import type { GlobalConfig } from "payload";
import { anyone, authenticated } from "../access";
import { groups, t } from "../fields/shared";
import { contentTags, revalidateGlobal } from "../hooks/revalidate";

export const Privacy: GlobalConfig = {
  slug: "privacy",
  label: t("سياسة الخصوصية", "Privacy policy"),
  admin: {
    group: groups.pages,
    description: t(
      "نص صفحة الخصوصية اللي المريض بيوافق عليها في فورم الحجز.",
      "The privacy page patients accept in the booking form.",
    ),
  },
  access: { read: anyone, update: authenticated },
  versions: { drafts: true, max: 30 },
  hooks: { afterChange: revalidateGlobal(contentTags.privacy) },
  fields: [
    { name: "title", type: "text", required: true, localized: true, label: t("العنوان", "Title") },
    { name: "content", type: "richText", localized: true, label: t("النص", "Content") },
    {
      name: "retentionMonths",
      type: "number",
      min: 1,
      defaultValue: 12,
      label: t("مدة الاحتفاظ بطلبات الحجز (بالشهور)", "Keep booking requests for (months)"),
      admin: { position: "sidebar" },
    },
  ],
};
