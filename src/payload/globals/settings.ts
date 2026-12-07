import type { GlobalConfig } from "payload";
import { parseLocation } from "@/lib/geo";
import { anyone, authenticated } from "../access";
import { dayOptions, groups, t, timeOptions } from "../fields/shared";
import { contentTags, revalidateGlobal } from "../hooks/revalidate";

const hoursRow = (prefix: "opens" | "closes", label: { ar: string; en: string }) => ({
  name: prefix,
  type: "select" as const,
  label,
  options: timeOptions,
  admin: { condition: (_: unknown, sibling: { closed?: boolean }) => !sibling?.closed },
});

export const Settings: GlobalConfig = {
  slug: "settings",
  label: t("إعدادات العيادة", "Clinic settings"),
  admin: {
    group: groups.pages,
    description: t(
      "بيانات العيادة اللي بتظهر في كل صفحات الموقع: الأرقام والعنوان والمواعيد ورسائل الواتساب.",
      "Clinic details shown across the site: phones, address, hours and WhatsApp messages.",
    ),
  },
  access: { read: anyone, update: authenticated },
  versions: { max: 30 },
  hooks: { afterChange: revalidateGlobal(contentTags.settings) },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: t("شكل الموقع", "Site layout"),
          description: t(
            "اختار الموقع يظهر إزاي للزوار. المحتوى نفسه واحد في الشكلين، فتقدر تبدّل في أي وقت.",
            "Choose how visitors see the site. The content is the same in both, so you can switch at any time.",
          ),
          fields: [
            {
              name: "siteLayout",
              type: "radio",
              defaultValue: "single",
              label: t("شكل الموقع", "Site layout"),
              options: [
                { value: "single", label: t("صفحة واحدة فيها كل حاجة", "One page with everything") },
                {
                  value: "pages",
                  label: t(
                    "صفحات: الرئيسية، الخدمات، عن الدكتور، الأسئلة الشائعة، تواصل",
                    "Pages: Home, Services, About the doctor, FAQ, Contact",
                  ),
                },
              ],
            },
          ],
        },
        {
          label: t("الحجز", "Booking"),
          description: t(
            "اختار الزوار يحجزوا إزاي. أي زرار تقفله بيختفي من الموقع كله.",
            "Choose how visitors book. Anything switched off disappears from the whole site.",
          ),
          fields: [
            {
              name: "booking",
              type: "group",
              label: false,
              fields: [
                {
                  name: "whatsappEnabled",
                  type: "checkbox",
                  defaultValue: true,
                  label: t("زرار الواتساب ظاهر", "Show WhatsApp buttons"),
                },
                {
                  name: "callEnabled",
                  type: "checkbox",
                  defaultValue: true,
                  label: t("زرار الاتصال وأرقام التليفون ظاهرين", "Show call buttons and phone numbers"),
                },
                {
                  name: "formEnabled",
                  type: "checkbox",
                  defaultValue: false,
                  label: t("فورم الحجز على الموقع", "Booking form on the site"),
                  admin: {
                    description: t(
                      "لما يكون شغال، أي طلب بيوصل في «طلبات الحجز» وبيتبعتلك إيميل.",
                      "When on, every request arrives in Booking requests and is emailed to you.",
                    ),
                  },
                },
                {
                  name: "notifyEmail",
                  type: "email",
                  label: t("الإيميل اللي بتوصله الطلبات", "Email for new requests"),
                  admin: {
                    condition: (_: unknown, sibling: { formEnabled?: boolean }) => Boolean(sibling?.formEnabled),
                  },
                },
              ],
            },
          ],
        },
        {
          label: t("التواصل", "Contact"),
          fields: [
            {
              name: "clinicName",
              type: "text",
              required: true,
              defaultValue: "Gemstones Dentistry",
              label: t("اسم العيادة", "Clinic name"),
              admin: { description: t("بيظهر بالإنجليزي في اللغتين.", "Shown in English in both languages.") },
            },
            {
              type: "row",
              fields: [
                { name: "phonePrimary", type: "text", required: true, label: t("الرقم الأساسي", "Main phone") },
                { name: "phoneSecondary", type: "text", label: t("رقم تاني", "Second phone") },
                {
                  name: "whatsapp",
                  type: "text",
                  required: true,
                  label: t("رقم الواتساب", "WhatsApp number"),
                  admin: {
                    description: t("كل زراير الواتساب في الموقع بتروح عليه.", "Every WhatsApp button uses it."),
                  },
                },
              ],
            },
            {
              name: "emails",
              type: "array",
              label: t("الإيميلات", "Emails"),
              labels: { singular: t("إيميل", "Email"), plural: t("إيميلات", "Emails") },
              fields: [{ name: "email", type: "email", required: true, label: t("الإيميل", "Email") }],
            },
            {
              name: "socials",
              type: "array",
              label: t("السوشيال ميديا", "Social media"),
              labels: { singular: t("حساب", "Account"), plural: t("حسابات", "Accounts") },
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "kind",
                      type: "select",
                      required: true,
                      label: t("المنصة", "Platform"),
                      options: [
                        { value: "instagram", label: "Instagram" },
                        { value: "facebook", label: "Facebook" },
                        { value: "youtube", label: "YouTube" },
                        { value: "tiktok", label: "TikTok" },
                        { value: "linkedin", label: "LinkedIn" },
                      ],
                    },
                    { name: "url", type: "text", required: true, label: t("اللينك", "Link") },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: t("العنوان", "Address"),
          fields: [
            {
              name: "address",
              type: "textarea",
              required: true,
              localized: true,
              label: t("العنوان بالتفصيل", "Full address"),
            },
            {
              name: "area",
              type: "text",
              required: true,
              localized: true,
              label: t("المنطقة", "Area"),
              admin: { description: t("زي: الشيخ زايد", "e.g. Sheikh Zayed") },
            },
            {
              name: "mapUrl",
              type: "text",
              required: true,
              label: t("لينك الخريطة", "Map link"),
              admin: {
                description: t(
                  "لينك صفحة العيادة على جوجل ماب. زرار «الاتجاهات» بيفتحه.",
                  "The clinic's Google Maps link, opened by the Directions button.",
                ),
              },
            },
            {
              name: "mapLocation",
              type: "text",
              label: t("مكان الدبوس على الخريطة", "Map pin location"),
              admin: {
                description: t(
                  "الـ Plus Code من جوجل ماب (زي 3W8M+QC2) أو الإحداثيات (زي 30.0669, 30.9335). الخريطة اللي في الموقع بتتحط عليه.",
                  "The Plus Code from Google Maps (e.g. 3W8M+QC2) or coordinates (e.g. 30.0669, 30.9335).",
                ),
              },
              validate: (value: unknown) =>
                !value ||
                (typeof value === "string" && parseLocation(value) !== null) ||
                "مش قادر أقرا المكان ده. انسخ الـ Plus Code أو الإحداثيات من جوجل ماب · Paste a Plus Code or coordinates from Google Maps",
            },
          ],
        },
        {
          label: t("المواعيد", "Hours"),
          fields: [
            {
              name: "hours",
              type: "array",
              maxRows: 7,
              label: t("مواعيد الأسبوع", "Weekly hours"),
              labels: { singular: t("يوم", "Day"), plural: t("أيام", "Days") },
              admin: { initCollapsed: false },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "day", type: "select", required: true, label: t("اليوم", "Day"), options: dayOptions },
                    { name: "closed", type: "checkbox", label: t("إجازة", "Closed") },
                    hoursRow("opens", t("من", "Opens")),
                    hoursRow("closes", t("لحد", "Closes")),
                  ],
                },
              ],
            },
            {
              name: "exceptions",
              type: "array",
              label: t("مواعيد استثنائية وإجازات", "Holidays and special hours"),
              labels: { singular: t("فترة", "Period"), plural: t("فترات", "Periods") },
              admin: {
                description: t(
                  "زي رمضان والأعياد: حدّد الفترة، وهل العيادة قافلة ولا بمواعيد مختلفة.",
                  "E.g. Ramadan or Eid: set the period and whether the clinic is closed or on different hours.",
                ),
              },
              fields: [
                {
                  name: "label",
                  type: "text",
                  required: true,
                  localized: true,
                  label: t("المناسبة", "Occasion"),
                },
                {
                  type: "row",
                  fields: [
                    {
                      name: "from",
                      type: "date",
                      required: true,
                      label: t("من يوم", "From"),
                      admin: { date: { pickerAppearance: "dayOnly" } },
                    },
                    {
                      name: "to",
                      type: "date",
                      required: true,
                      label: t("لحد يوم", "To"),
                      admin: { date: { pickerAppearance: "dayOnly" } },
                    },
                  ],
                },
                {
                  type: "row",
                  fields: [
                    { name: "closed", type: "checkbox", label: t("العيادة قافلة", "Closed") },
                    hoursRow("opens", t("من", "Opens")),
                    hoursRow("closes", t("لحد", "Closes")),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: t("رسائل الواتساب", "WhatsApp messages"),
          description: t(
            "الكلام اللي بين القوسين { } بيتملى لوحده: {service} اسم الخدمة، {name} اسم المريض، {day} و {time} المعاد، {map} لينك الخريطة.",
            "Words in { } are filled in automatically: {service}, {name}, {day}, {time}, {map}.",
          ),
          fields: [
            {
              name: "whatsappMessages",
              type: "group",
              label: false,
              fields: [
                {
                  name: "general",
                  type: "textarea",
                  required: true,
                  localized: true,
                  label: t("رسالة الحجز من الموقع", "Booking message from the site"),
                },
                {
                  name: "price",
                  type: "textarea",
                  required: true,
                  localized: true,
                  label: t("السؤال عن السعر", "Price question"),
                },
                {
                  name: "confirmation",
                  type: "textarea",
                  localized: true,
                  label: t("تأكيد المعاد (من لوحة التحكم للمريض)", "Appointment confirmation (to the patient)"),
                },
                {
                  name: "reminder",
                  type: "textarea",
                  localized: true,
                  label: t("تذكير بالمعاد", "Appointment reminder"),
                },
              ],
            },
          ],
        },
        {
          label: t("جوجل", "Google"),
          fields: [
            {
              name: "googleReviews",
              type: "group",
              label: t("تقييم جوجل", "Google rating"),
              admin: {
                description: t(
                  "انقلهم من صفحة العيادة على جوجل. لو التقييم فاضي، الشارة مش بتظهر.",
                  "Copy them from the clinic's Google profile. Hidden while the rating is empty.",
                ),
              },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "rating", type: "number", min: 1, max: 5, label: t("التقييم", "Rating") },
                    { name: "count", type: "number", min: 0, label: t("عدد المراجعات", "Number of reviews") },
                  ],
                },
                { name: "url", type: "text", label: t("لينك المراجعات", "Reviews link") },
              ],
            },
            {
              name: "seo",
              type: "group",
              label: t("وصف الموقع في جوجل", "Site description in search"),
              fields: [
                {
                  name: "description",
                  type: "textarea",
                  localized: true,
                  maxLength: 170,
                  label: t("الوصف", "Description"),
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
