import type { CollectionConfig } from "payload";
import { authenticated, publishedOrAuthenticated } from "../access";
import { groups, hiddenField, slugField, t } from "../fields/shared";
import { contentTags, revalidateCollection } from "../hooks/revalidate";

export const Services: CollectionConfig = {
  slug: "services",
  labels: { singular: t("خدمة", "Service"), plural: t("الخدمات", "Services") },
  orderable: true,
  admin: {
    useAsTitle: "name",
    group: groups.content,
    defaultColumns: ["name", "category", "_status", "updatedAt"],
    listSearchableFields: ["name", "slug"],
    description: t(
      "الخدمات اللي بتظهر في قسم الخدمات. اسحب الصفوف عشان تغيّر الترتيب.",
      "Services shown in the services section. Drag rows to change the order.",
    ),
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { drafts: true, maxPerDoc: 25 },
  hooks: revalidateCollection(contentTags.catalogue, contentTags.cases),
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: t("الأساسيات", "Basics"),
          fields: [
            { name: "name", type: "text", required: true, localized: true, label: t("اسم الخدمة", "Name") },
            {
              name: "category",
              type: "relationship",
              relationTo: "categories",
              required: true,
              label: t("الفئة", "Category"),
            },
            {
              name: "summary",
              type: "textarea",
              required: true,
              localized: true,
              label: t("ملخص في سطر", "One-line summary"),
              admin: {
                description: t("بيظهر على كارت الخدمة في الموقع.", "Shown on the service card."),
              },
            },
            {
              name: "image",
              type: "upload",
              relationTo: "media",
              label: t("صورة الخدمة", "Service photo"),
              filterOptions: { mimeType: { contains: "image" } },
            },
          ],
        },
        {
          label: t("اعرف أكتر", "Learn more"),
          description: t(
            "بيظهر لما الزائر يدوس «اعرف أكتر» على كارت الخدمة. لو فاضي، الزرار مش بيظهر.",
            "Shown when a visitor opens Learn more on the service card. Hidden while empty.",
          ),
          fields: [
            {
              name: "intro",
              type: "textarea",
              localized: true,
              label: t("شرح الخدمة", "About this service"),
              admin: {
                rows: 6,
                description: t("سيب سطر فاضي بين كل فقرة والتانية.", "Leave an empty line between paragraphs."),
              },
            },
            {
              name: "suitableFor",
              type: "array",
              localized: true,
              label: t("مناسبة لمين", "Suitable for"),
              labels: { singular: t("نقطة", "Item"), plural: t("نقاط", "Items") },
              fields: [{ name: "text", type: "text", required: true, label: t("النص", "Text") }],
            },
            {
              name: "facts",
              type: "array",
              localized: true,
              maxRows: 3,
              label: t("معلومات سريعة", "Quick facts"),
              labels: { singular: t("معلومة", "Fact"), plural: t("معلومات", "Facts") },
              admin: {
                description: t(
                  "لحد 3، زي: المدة المتوقعة ← من 12 إلى 30 شهر.",
                  "Up to 3, e.g. Expected duration → 12 to 30 months.",
                ),
              },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "label", type: "text", required: true, label: t("العنوان", "Label") },
                    { name: "value", type: "text", required: true, label: t("القيمة", "Value") },
                  ],
                },
              ],
            },
            {
              name: "steps",
              type: "array",
              localized: true,
              label: t("خطوات العلاج", "Treatment steps"),
              labels: { singular: t("خطوة", "Step"), plural: t("خطوات", "Steps") },
              fields: [
                { name: "title", type: "text", required: true, label: t("الخطوة", "Step") },
                { name: "body", type: "textarea", required: true, label: t("الشرح", "Details") },
              ],
            },
            {
              name: "faqs",
              type: "join",
              collection: "faqs",
              on: "service",
              label: t("أسئلة الخدمة", "Questions about this service"),
              admin: {
                description: t(
                  "بتتضاف من «الأسئلة الشائعة» وتختار فيها الخدمة دي.",
                  "Added from FAQs by picking this service.",
                ),
              },
            },
          ],
        },
      ],
    },
    slugField(),
    hiddenField(),
  ],
};
