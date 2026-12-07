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
    defaultColumns: ["question", "service", "_status"],
    description: t(
      "من غير خدمة: السؤال بيظهر في قسم الأسئلة الشائعة. ولو اخترت خدمة: بيظهر في «اعرف أكتر» بتاعها.",
      "Without a service the question shows in the FAQ section; with one, in that service's Learn more.",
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
    hiddenField(),
  ],
};
