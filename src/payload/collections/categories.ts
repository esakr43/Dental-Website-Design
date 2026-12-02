import type { CollectionConfig } from "payload";
import { anyone, authenticated } from "../access";
import { groups, slugField, t } from "../fields/shared";
import { contentTags, revalidateCollection } from "../hooks/revalidate";

export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: t("فئة", "Category"), plural: t("فئات الخدمات", "Service categories") },
  orderable: true,
  admin: {
    useAsTitle: "name",
    group: groups.content,
    defaultColumns: ["name", "slug", "isPrimary"],
    description: t(
      "الفئات الست اللي بتتجمع تحتها الخدمات. اسحب الصفوف عشان تغيّر ترتيبها في الموقع.",
      "The groups services sit under. Drag rows to change their order on the site.",
    ),
  },
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  versions: { maxPerDoc: 20 },
  hooks: revalidateCollection(contentTags.catalogue),
  fields: [
    { name: "name", type: "text", required: true, localized: true, label: t("اسم الفئة", "Name") },
    {
      name: "description",
      type: "textarea",
      localized: true,
      label: t("وصف قصير", "Short description"),
    },
    {
      name: "icon",
      type: "select",
      required: true,
      defaultValue: "general",
      label: t("الأيقونة", "Icon"),
      options: [
        { value: "orthodontics", label: t("تقويم", "Orthodontics") },
        { value: "cosmetic", label: t("تجميل", "Cosmetic") },
        { value: "general", label: t("علاج عام", "General") },
        { value: "implants", label: t("زراعة", "Implants") },
        { value: "prosthetics", label: t("تركيبات", "Prosthetics") },
        { value: "kids", label: t("أطفال", "Children") },
      ],
    },
    {
      name: "isPrimary",
      type: "checkbox",
      defaultValue: false,
      label: t("التخصص الأساسي", "Main specialty"),
      admin: {
        description: t(
          "بتاخد علامة «تخصصنا الأول» وبتظهر في قسم لوحدها في الرئيسية.",
          "Gets the main-specialty badge and its own homepage section.",
        ),
      },
    },
    slugField(),
    {
      name: "services",
      type: "join",
      collection: "services",
      on: "category",
      label: t("الخدمات في الفئة دي", "Services in this category"),
    },
  ],
};
