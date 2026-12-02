import type { CollectionConfig } from "payload";
import { authenticated, publishedOrAuthenticated } from "../access";
import { consentField, groups, hiddenField, t } from "../fields/shared";
import { contentTags, revalidateCollection } from "../hooks/revalidate";

const imageOnly = { mimeType: { contains: "image" } };

export const Cases: CollectionConfig = {
  slug: "cases",
  labels: { singular: t("حالة قبل وبعد", "Before/after case"), plural: t("قبل وبعد", "Before & after") },
  orderable: true,
  admin: {
    useAsTitle: "title",
    group: groups.content,
    defaultColumns: ["title", "service", "showOnHome", "_status"],
    description: t(
      "حالات حقيقية بس، وبعد موافقة المريض. الخدمة اللي مالهاش حالات، قسم قبل وبعد بتاعها بيختفي لوحده.",
      "Real cases only, with the patient's consent. Services without cases hide the section automatically.",
    ),
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: revalidateCollection(contentTags.cases),
  fields: [
    { name: "title", type: "text", required: true, localized: true, label: t("عنوان الحالة", "Title") },
    {
      name: "service",
      type: "relationship",
      relationTo: "services",
      required: true,
      label: t("الخدمة", "Service"),
    },
    {
      type: "row",
      fields: [
        {
          name: "before",
          type: "upload",
          relationTo: "media",
          required: true,
          filterOptions: imageOnly,
          label: t("صورة قبل", "Before"),
        },
        {
          name: "after",
          type: "upload",
          relationTo: "media",
          required: true,
          filterOptions: imageOnly,
          label: t("صورة بعد", "After"),
        },
      ],
    },
    {
      name: "description",
      type: "textarea",
      localized: true,
      label: t("وصف قصير", "Short description"),
    },
    consentField(t("المريض موافق كتابةً على نشر الصور", "Patient gave written consent to publish")),
    {
      name: "showOnHome",
      type: "checkbox",
      defaultValue: false,
      label: t("تظهر في الرئيسية", "Show on the homepage"),
      admin: { position: "sidebar" },
    },
    hiddenField(),
  ],
};
