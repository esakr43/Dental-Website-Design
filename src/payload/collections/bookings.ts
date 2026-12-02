import type { CollectionConfig, FieldHook } from "payload";
import { authenticated } from "../access";
import { groups, t } from "../fields/shared";

/** Accepts Arabic-Indic digits, spaces, dashes and +20, and stores 01XXXXXXXXX. */
export function normalizeEgyptianMobile(input: string): string {
  const western = input.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  const digits = western.replace(/[^\d+]/g, "");
  if (digits.startsWith("+20")) return `0${digits.slice(3)}`;
  if (digits.startsWith("0020")) return `0${digits.slice(4)}`;
  if (digits.startsWith("20") && digits.length === 12) return `0${digits.slice(2)}`;
  return digits;
}

export const egyptianMobile = /^01[0125]\d{8}$/;

const normalizePhone: FieldHook = ({ value }) => (typeof value === "string" ? normalizeEgyptianMobile(value) : value);

export const Bookings: CollectionConfig = {
  slug: "bookings",
  labels: { singular: t("طلب حجز", "Booking request"), plural: t("طلبات الحجز", "Booking requests") },
  admin: {
    useAsTitle: "name",
    group: groups.clinic,
    defaultColumns: ["name", "phone", "service", "preferredDate", "status", "source", "createdAt"],
    listSearchableFields: ["name", "phone"],
    description: t(
      "كل طلبات الحجز في مكان واحد. اللي بيكلّمك على الواتساب على طول، ضيفه بزرار «إنشاء جديد» عشان ما يضيعش.",
      "Every booking request in one place. Add WhatsApp requests with Create New so none get lost.",
    ),
  },
  access: {
    // The public booking form (Phase 3) writes through the server with overrideAccess.
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      type: "row",
      fields: [
        { name: "name", type: "text", required: true, label: t("الاسم", "Name") },
        {
          name: "phone",
          type: "text",
          required: true,
          label: t("الموبايل", "Mobile"),
          hooks: { beforeValidate: [normalizePhone] },
          validate: (value: unknown) =>
            (typeof value === "string" && egyptianMobile.test(value)) ||
            "رقم موبايل مصري من 11 رقم يبدأ بـ 01 · An 11-digit Egyptian mobile starting with 01",
        },
      ],
    },
    {
      name: "service",
      type: "relationship",
      relationTo: "services",
      label: t("الخدمة", "Service"),
      admin: { description: t("فاضي = كشف واستشارة.", "Empty = check-up and consultation.") },
    },
    {
      type: "row",
      fields: [
        {
          name: "preferredDate",
          type: "date",
          label: t("اليوم المفضل", "Preferred day"),
          admin: { date: { pickerAppearance: "dayOnly", displayFormat: "EEEE d MMMM" } },
        },
        {
          name: "preferredTime",
          type: "select",
          label: t("الوقت المفضل", "Preferred time"),
          options: [
            { value: "noon", label: t("الضهر", "Midday") },
            { value: "afternoon", label: t("العصر", "Afternoon") },
            { value: "night", label: t("بالليل", "Evening") },
          ],
        },
      ],
    },
    { name: "notes", type: "textarea", label: t("ملاحظات المريض", "Patient notes") },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "new",
      label: t("الحالة", "Status"),
      admin: { position: "sidebar" },
      options: [
        { value: "new", label: t("جديد", "New") },
        { value: "contacted", label: t("تم التواصل", "Contacted") },
        { value: "confirmed", label: t("مؤكد", "Confirmed") },
        { value: "attended", label: t("حضر", "Attended") },
        { value: "cancelled", label: t("ملغي", "Cancelled") },
      ],
    },
    {
      name: "appointment",
      type: "date",
      label: t("المعاد المؤكد", "Confirmed appointment"),
      admin: {
        position: "sidebar",
        date: { pickerAppearance: "dayAndTime", timeIntervals: 30, displayFormat: "EEEE d MMMM · h:mm a" },
        condition: (data) => data?.status === "confirmed" || data?.status === "attended",
      },
    },
    { name: "doctorNotes", type: "textarea", label: t("ملاحظات الدكتور", "Doctor's notes") },
    {
      name: "source",
      type: "select",
      required: true,
      defaultValue: "manual",
      label: t("مصدر الطلب", "Source"),
      admin: { position: "sidebar" },
      options: [
        { value: "form", label: t("فورم الموقع", "Website form") },
        { value: "manual", label: t("يدوي (واتساب أو تليفون)", "Manual (WhatsApp or phone)") },
      ],
    },
    {
      name: "consent",
      type: "checkbox",
      defaultValue: false,
      label: t("وافق على سياسة الخصوصية", "Accepted the privacy policy"),
      admin: { position: "sidebar", readOnly: true, condition: (data) => data?.source === "form" },
    },
  ],
};
