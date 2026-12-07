import type { Locale } from "@/i18n/config";

/**
 * Starting privacy text (editable in the dashboard). A plain draft that matches what the site
 * actually does; it is not legal advice and should be reviewed before launch.
 */
const sections: Record<Locale, { heading: string; body: string[] }[]> = {
  ar: [
    {
      heading: "البيانات التي نجمعها",
      body: [
        "عند إرسال طلب حجز من الموقع نسجّل الاسم ورقم الموبايل والخدمة المطلوبة واليوم والوقت المفضلين وأي ملاحظات تكتبها. لا نطلب أي تاريخ مرضي عبر الموقع.",
      ],
    },
    {
      heading: "كيف نستخدمها",
      body: [
        "نستخدم هذه البيانات فقط للتواصل معك وتأكيد موعدك. لا يطّلع عليها غير الطبيب وفريق العيادة، ولا نبيعها أو نشاركها مع أي جهة.",
      ],
    },
    {
      heading: "مدة الاحتفاظ",
      body: ["تُحذف طلبات الحجز تلقائيًا بعد المدة المذكورة في آخر هذه الصفحة."],
    },
    {
      heading: "إحصائيات الزيارة",
      body: [
        "نحسب عدد زيارات الموقع والضغط على أزرار التواصل لتحسين خدمتنا، دون أي بيانات شخصية: يحفظ متصفحك رقمًا عشوائيًا لا يدل على هويتك، ولا نستخدم أي خدمات تتبع خارجية.",
      ],
    },
    {
      heading: "حقوقك",
      body: ["يمكنك طلب الاطلاع على بياناتك أو حذفها في أي وقت عبر واتساب أو البريد الإلكتروني للعيادة."],
    },
  ],
  en: [
    {
      heading: "What we collect",
      body: [
        "When you send a booking request from the site we record your name, mobile number, the service, your preferred day and time, and any notes you add. We never ask for medical history through the site.",
      ],
    },
    {
      heading: "How we use it",
      body: [
        "Only to contact you and confirm your visit. Only the doctor and the clinic team see it; we never sell or share it.",
      ],
    },
    {
      heading: "How long we keep it",
      body: ["Booking requests are deleted automatically after the period shown at the end of this page."],
    },
    {
      heading: "Visit statistics",
      body: [
        "We count visits and clicks on the contact buttons to improve our service, without personal data: your browser keeps a random number that does not identify you, and no outside tracking services are used.",
      ],
    },
    {
      heading: "Your rights",
      body: ["You can ask to see or delete your data at any time through the clinic's WhatsApp or email."],
    },
  ],
};

function text(value: string) {
  return { type: "text", text: value, format: 0, detail: 0, mode: "normal", style: "", version: 1 };
}

/** The draft as a rich-text (Lexical) document for the Privacy global. */
export function privacyRichText(locale: Locale) {
  const direction = locale === "ar" ? "rtl" : "ltr";
  const children = sections[locale].flatMap(({ heading, body }) => [
    { type: "heading", tag: "h3", format: "", indent: 0, version: 1, direction, children: [text(heading)] },
    ...body.map((paragraph) => ({
      type: "paragraph",
      format: "",
      indent: 0,
      version: 1,
      direction,
      textFormat: 0,
      textStyle: "",
      children: [text(paragraph)],
    })),
  ]);
  return { root: { type: "root", format: "", indent: 0, version: 1, direction, children } };
}
