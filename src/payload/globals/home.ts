import type { Field, GlobalConfig } from "payload";
import { anyone, authenticated } from "../access";
import { groups, t } from "../fields/shared";
import { contentTags, revalidateGlobal } from "../hooks/revalidate";

type Label = { ar: string; en: string };

const text = (name: string, label: Label, required = true, localized = true): Field => ({
  name,
  type: "text",
  required,
  localized,
  label,
});

const area = (name: string, label: Label, required = true, localized = true): Field => ({
  name,
  type: "textarea",
  required,
  localized,
  label,
});

/** Lists are kept per language, so Arabic and English can differ in length. */
const inList = { required: true, localized: false } as const;

/** Small label above, heading, optional line under it. */
function heading(name: string, label: Label, extra: Field[] = [], withSubtitle = true): Field {
  return {
    name,
    type: "group",
    label,
    fields: [
      {
        type: "row",
        fields: [text("eyebrow", t("العنوان الصغير", "Eyebrow")), text("title", t("العنوان", "Heading"))],
      },
      ...(withSubtitle ? [area("subtitle", t("السطر اللي تحت العنوان", "Subheading"), false)] : []),
      ...extra,
    ],
  };
}

export const Home: GlobalConfig = {
  slug: "home",
  label: t("الصفحة الرئيسية", "Homepage"),
  admin: {
    group: groups.pages,
    description: t(
      "كل نصوص الصفحة الرئيسية. الخدمات والحالات والآراء والأسئلة بتيجي من أقسامها.",
      "All homepage text. Services, cases, reviews and FAQs come from their own sections.",
    ),
  },
  access: { read: anyone, update: authenticated },
  versions: { drafts: true, max: 30 },
  hooks: { afterChange: revalidateGlobal(contentTags.home) },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          name: "hero",
          label: t("أول الصفحة", "Hero"),
          fields: [
            text("eyebrow", t("السطر الصغير فوق العنوان", "Eyebrow")),
            {
              type: "row",
              fields: [
                text("titleLine1", t("العنوان - السطر الأول", "Heading, line 1")),
                text("titleLine2", t("العنوان - السطر التاني (بالدهبي)", "Heading, line 2 (gold)")),
              ],
            },
            area("subtitle", t("الوصف", "Description")),
            {
              type: "row",
              fields: [
                text("badge", t("شارة الخبرة", "Experience badge")),
                text("scrollHint", t("جملة «مرّر لتشاهد»", "Scroll hint")),
              ],
            },
            {
              name: "story",
              type: "array",
              localized: true,
              minRows: 3,
              maxRows: 3,
              label: t("مراحل التقويم مع السكرول", "Scroll story stages"),
              labels: { singular: t("مرحلة", "Stage"), plural: t("مراحل", "Stages") },
              admin: {
                description: t(
                  "3 مراحل بتظهر واحدة ورا التانية والأسنان بتتحرك: التقويم، المتابعة، النتيجة.",
                  "Three stages revealed as the teeth move: braces, adjustments, result.",
                ),
              },
              fields: [
                text("label", t("الكلمة الصغيرة", "Label"), inList.required, inList.localized),
                text("title", t("العنوان", "Heading"), inList.required, inList.localized),
                area("body", t("الشرح", "Text"), inList.required, inList.localized),
              ],
            },
            {
              name: "chips",
              type: "array",
              localized: true,
              maxRows: 4,
              label: t("أنواع التقويم اللي حوالين الأسنان", "Floating labels"),
              labels: { singular: t("كلمة", "Label"), plural: t("كلمات", "Labels") },
              fields: [text("text", t("النص", "Text"), inList.required, inList.localized)],
            },
          ],
        },
        {
          label: t("الأرقام", "Highlights"),
          fields: [
            {
              name: "trust",
              type: "array",
              localized: true,
              maxRows: 4,
              label: t("شريط الأرقام", "Highlights bar"),
              labels: { singular: t("رقم", "Highlight"), plural: t("أرقام", "Highlights") },
              admin: {
                description: t(
                  "لو القيمة رقم، بيعدّ لحد ما يوصله وهو بيظهر.",
                  "Numeric values count up as they appear.",
                ),
              },
              fields: [
                {
                  type: "row",
                  fields: [
                    text("value", t("القيمة", "Value"), inList.required, inList.localized),
                    text("label", t("الوصف", "Label"), inList.required, inList.localized),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: t("الأقسام", "Sections"),
          fields: [
            heading("orthodontics", t("قسم التقويم", "Orthodontics section"), [
              text("helperTitle", t("سؤال المساعدة", "Helper question")),
              area("helperBody", t("رد المساعدة", "Helper answer")),
            ]),
            heading("services", t("قسم الخدمات", "Services section")),
            heading("why", t("ليه Gemstones", "Why Gemstones"), [
              {
                name: "items",
                type: "array",
                localized: true,
                maxRows: 4,
                label: t("المميزات", "Reasons"),
                labels: { singular: t("ميزة", "Reason"), plural: t("مميزات", "Reasons") },
                fields: [
                  {
                    name: "icon",
                    type: "select",
                    required: true,
                    label: t("الأيقونة", "Icon"),
                    options: [
                      { value: "sterile", label: t("تعقيم", "Sterile") },
                      { value: "laser", label: t("ليزر", "Laser") },
                      { value: "experience", label: t("خبرة", "Experience") },
                      { value: "personal", label: t("متابعة شخصية", "Personal care") },
                    ],
                  },
                  text("title", t("العنوان", "Heading"), inList.required, inList.localized),
                  area("body", t("الشرح", "Text"), inList.required, inList.localized),
                ],
              },
            ]),
            heading("cases", t("قسم قبل وبعد", "Before & after section")),
            {
              name: "about",
              type: "group",
              label: t("قسم الدكتور", "Doctor section"),
              admin: {
                description: t(
                  "الاسم واللقب والنبذة والمؤهلات بتتعدّل من «عن الدكتور».",
                  "Name, title, bio and credentials are edited under About the doctor.",
                ),
              },
              fields: [text("eyebrow", t("العنوان الصغير", "Eyebrow"))],
            },
            heading("testimonials", t("قسم آراء المرضى", "Reviews section")),
            heading("faq", t("قسم الأسئلة", "FAQ section"), [], false),
            heading("visit", t("قسم زورنا", "Visit section")),
          ],
        },
        {
          name: "cta",
          label: t("دعوة الحجز", "Booking call-out"),
          fields: [text("title", t("العنوان", "Heading")), area("body", t("الوصف", "Text"))],
        },
      ],
    },
  ],
};
