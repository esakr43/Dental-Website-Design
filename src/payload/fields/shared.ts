import type { Field, GroupField, Option, TextField } from "payload";

/** Admin label in both dashboard languages (Arabic is the doctor's default). */
export const t = (ar: string, en: string) => ({ ar, en });

/** Navigation groups in the dashboard sidebar. */
export const groups = {
  clinic: t("العيادة", "Clinic"),
  content: t("محتوى الموقع", "Website content"),
  pages: t("الصفحات والإعدادات", "Pages & settings"),
};

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** URL segment, e.g. /services/orthodontics/<slug>. English, lowercase, dashes. */
export function slugField(): TextField {
  return {
    name: "slug",
    type: "text",
    required: true,
    unique: true,
    index: true,
    label: t("الرابط", "URL slug"),
    admin: {
      position: "sidebar",
      description: t(
        "كلمة إنجليزي صغيرة بشرطة بين الكلمات، زي metal-braces. بتظهر في رابط الصفحة، ولو اتغيّرت الرابط القديم هيبطل يفتح.",
        "Lowercase English words joined by dashes, e.g. metal-braces. Changing it breaks the old link.",
      ),
    },
    hooks: {
      beforeValidate: [({ value }) => (typeof value === "string" ? value.trim().toLowerCase() : value)],
    },
    validate: (value: unknown) =>
      (typeof value === "string" && slugPattern.test(value)) ||
      "اكتب الرابط بحروف إنجليزي صغيرة وأرقام وشرطة بس، زي clear-aligners · Use lowercase letters, digits and dashes only",
  };
}

/** Optional search-engine title and description, per language. */
export function seoGroup(): GroupField {
  return {
    name: "seo",
    type: "group",
    label: t("الظهور في جوجل", "Search appearance"),
    admin: {
      description: t(
        "اختياري. لو سبتهم فاضيين، الموقع بيستخدم الاسم والملخص.",
        "Optional. When empty, the name and summary are used.",
      ),
    },
    fields: [
      { name: "title", type: "text", localized: true, maxLength: 70, label: t("العنوان في جوجل", "Search title") },
      {
        name: "description",
        type: "textarea",
        localized: true,
        maxLength: 170,
        label: t("الوصف في جوجل", "Search description"),
      },
    ],
  };
}

/** "Hide from the website" switch shown in the sidebar of public content. */
export function hiddenField(): Field {
  return {
    name: "hidden",
    type: "checkbox",
    defaultValue: false,
    label: t("إخفاء من الموقع", "Hide from the website"),
    admin: {
      position: "sidebar",
      description: t("بيفضل محفوظ هنا، بس مش بيظهر للزوار.", "Kept here but not shown to visitors."),
    },
  };
}

/** Patient consent, required before before/after photos or reviews are published. */
export function consentField(label: { ar: string; en: string }): Field {
  return {
    name: "consent",
    type: "checkbox",
    defaultValue: false,
    required: true,
    label,
    admin: { position: "sidebar" },
    validate: (value: unknown) =>
      value === true || "لازم موافقة المريض قبل الحفظ · Patient consent is required before saving",
  };
}

/** Half-hour slots shown as a simple picker for opening hours. */
export const timeOptions: Option[] = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = i % 2 ? "30" : "00";
  const value = `${String(h).padStart(2, "0")}:${m}`;
  const h12 = h % 12 || 12;
  return { value, label: t(`${h12}:${m} ${h < 12 ? "ص" : "م"}`, `${h12}:${m} ${h < 12 ? "AM" : "PM"}`) };
});

export const dayOptions: Option[] = [
  { value: "0", label: t("الأحد", "Sunday") },
  { value: "1", label: t("الاثنين", "Monday") },
  { value: "2", label: t("الثلاثاء", "Tuesday") },
  { value: "3", label: t("الأربعاء", "Wednesday") },
  { value: "4", label: t("الخميس", "Thursday") },
  { value: "5", label: t("الجمعة", "Friday") },
  { value: "6", label: t("السبت", "Saturday") },
];
