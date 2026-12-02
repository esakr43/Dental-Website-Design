import type { CollectionConfig } from "payload";
import { authenticated, publishedOrAuthenticated } from "../access";
import { consentField, groups, hiddenField, t } from "../fields/shared";
import { contentTags, revalidateCollection } from "../hooks/revalidate";

export const Testimonials: CollectionConfig = {
  slug: "testimonials",
  labels: { singular: t("رأي مريض", "Review"), plural: t("آراء المرضى", "Patient reviews") },
  orderable: true,
  admin: {
    useAsTitle: "name",
    group: groups.content,
    defaultColumns: ["name", "rating", "source", "showOnHome", "_status"],
    description: t(
      "الآراء المكتوبة والفيديو. اكتب الاسم الأول أو الحروف الأولى بس.",
      "Written and video reviews. Use a first name or initials only.",
    ),
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: revalidateCollection(contentTags.testimonials),
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "name",
          type: "text",
          required: true,
          localized: true,
          label: t("اسم المريض", "Patient name"),
          admin: { description: t("زي: أحمد م.", "e.g. Ahmed M.") },
        },
        {
          name: "rating",
          type: "number",
          min: 1,
          max: 5,
          label: t("التقييم من 5", "Rating out of 5"),
        },
      ],
    },
    { name: "quote", type: "textarea", required: true, localized: true, label: t("الرأي", "Review") },
    {
      name: "video",
      type: "upload",
      relationTo: "media",
      filterOptions: { mimeType: { contains: "video" } },
      label: t("فيديو (اختياري)", "Video (optional)"),
    },
    {
      name: "videoUrl",
      type: "text",
      label: t("أو لينك يوتيوب", "Or a YouTube link"),
      admin: { description: t("للفيديوهات اللي أكبر من 100 ميجا.", "For videos over 100 MB.") },
    },
    {
      type: "row",
      fields: [
        { name: "service", type: "relationship", relationTo: "services", label: t("الخدمة", "Service") },
        {
          name: "source",
          type: "select",
          defaultValue: "clinic",
          label: t("المصدر", "Source"),
          options: [
            { value: "google", label: t("تقييم جوجل", "Google review") },
            { value: "whatsapp", label: t("واتساب", "WhatsApp") },
            { value: "instagram", label: t("إنستجرام", "Instagram") },
            { value: "clinic", label: t("في العيادة", "At the clinic") },
          ],
        },
      ],
    },
    consentField(t("المريض موافق على نشر رأيه", "Patient agreed to publish this review")),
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
