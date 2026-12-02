import type { GlobalConfig } from "payload";
import { anyone, authenticated } from "../access";
import { groups, t } from "../fields/shared";
import { contentTags, revalidateGlobal } from "../hooks/revalidate";

export const Doctor: GlobalConfig = {
  slug: "doctor",
  label: t("عن الدكتور", "About the doctor"),
  admin: {
    group: groups.pages,
    description: t(
      "الاسم والصورة والنبذة والمؤهلات. بتظهر في الرئيسية وفي صفحة «عن الدكتور».",
      "Name, photo, bio and credentials, shown on the homepage and the About page.",
    ),
  },
  access: { read: anyone, update: authenticated },
  versions: { drafts: true, max: 30 },
  hooks: { afterChange: revalidateGlobal(contentTags.doctor) },
  fields: [
    {
      type: "row",
      fields: [
        { name: "name", type: "text", required: true, localized: true, label: t("الاسم", "Name") },
        { name: "title", type: "text", required: true, localized: true, label: t("اللقب", "Title") },
      ],
    },
    {
      name: "photo",
      type: "upload",
      relationTo: "media",
      required: true,
      filterOptions: { mimeType: { contains: "image" } },
      label: t("صورة الدكتور", "Photo"),
    },
    {
      name: "bio",
      type: "textarea",
      required: true,
      localized: true,
      label: t("النبذة", "Bio"),
      admin: {
        rows: 6,
        description: t("سيب سطر فاضي بين كل فقرة والتانية.", "Leave an empty line between paragraphs."),
      },
    },
    {
      name: "credentials",
      type: "array",
      localized: true,
      label: t("المؤهلات والخبرات", "Credentials"),
      labels: { singular: t("مؤهل", "Credential"), plural: t("مؤهلات", "Credentials") },
      fields: [{ name: "text", type: "text", required: true, label: t("النص", "Text") }],
    },
  ],
};
