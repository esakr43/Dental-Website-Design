import type { CollectionConfig } from "payload";
import { authenticated, publishedOrAuthenticated } from "../access";
import { groups, hiddenField, t } from "../fields/shared";
import { contentTags, revalidateCollection } from "../hooks/revalidate";

export const Faqs: CollectionConfig = {
  slug: "faqs",
  labels: { singular: t("سؤال", "Question"), plural: t("الأسئلة الشائعة", "FAQs") },
  orderable: true,
  admin: {
    useAsTitle: "question",
    group: groups.content,
    defaultColumns: ["question", "service", "showOnHome", "_status"],
    description: t(
      "اختار خدمة عشان السؤال يظهر في صفحتها، أو علّم «في الرئيسية» عشان يظهر في الصفحة الرئيسية.",
      "Pick a service to show the question on its page, or tick Homepage to show it there.",
    ),
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: revalidateCollection(contentTags.faqs, contentTags.catalogue),
  fields: [
    { name: "question", type: "text", required: true, localized: true, label: t("السؤال", "Question") },
    { name: "answer", type: "textarea", required: true, localized: true, label: t("الإجابة", "Answer") },
    {
      name: "service",
      type: "relationship",
      relationTo: "services",
      label: t("الخدمة المرتبطة", "Related service"),
      admin: { position: "sidebar" },
    },
    {
      name: "showOnHome",
      type: "checkbox",
      defaultValue: false,
      label: t("يظهر في الرئيسية", "Show on the homepage"),
      admin: { position: "sidebar" },
    },
    hiddenField(),
  ],
};
