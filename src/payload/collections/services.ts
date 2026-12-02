import type { CollectionConfig } from "payload";
import { authenticated, publishedOrAuthenticated } from "../access";
import { groups, hiddenField, seoGroup, slugField, t } from "../fields/shared";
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
      "كل خدمة ليها صفحة في الموقع. اسحب الصفوف عشان تغيّر الترتيب.",
      "Each service has its own page. Drag rows to change the order.",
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
                description: t(
                  "بيظهر في كروت الخدمات وتحت اسم الخدمة في صفحتها.",
                  "Shown on service cards and under the page title.",
                ),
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
          label: t("صفحة الخدمة", "Service page"),
          description: t(
            "لو الجزء ده فاضي، صفحة الخدمة بتعرض الملخص بس لحد ما يتكتب.",
            "While this tab is empty the page shows the summary only.",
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
        { label: t("جوجل", "Search"), fields: [seoGroup()] },
      ],
    },
    slugField(),
    hiddenField(),
  ],
};
