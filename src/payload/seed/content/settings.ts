import type { Locale } from "@/i18n/config";
import type { ClinicSettings, OpeningHours } from "@/lib/data/types";

// Starting content for the dashboard (seeded once). Source: the doctor's Blue Tags page,
// confirmed with the clinic in the planning discussion.
const hours: OpeningHours[] = [
  { day: 0, closed: false, opens: "11:00", closes: "23:30" },
  { day: 1, closed: false, opens: "11:00", closes: "23:30" },
  { day: 2, closed: false, opens: "11:00", closes: "23:30" },
  { day: 3, closed: false, opens: "11:00", closes: "23:30" },
  { day: 4, closed: false, opens: "11:00", closes: "23:30" },
  { day: 5, closed: true },
  { day: 6, closed: true },
];

const shared = {
  clinicName: "Gemstones Dentistry",
  phones: { primary: "01223050050", secondary: "01223653279" },
  whatsapp: "01223050050",
  emails: ["gemsdentist@gmail.com", "dr.waelibrahimamer@gmail.com"],
  mapUrl: "https://share.google/DLRXO7CzSTbesqKUO",
  // Plus Code sent by the clinic for the map pin (Westown, Sodic West, Sheikh Zayed).
  location: { lat: 30.0668875, lng: 30.933515625 },
  hours,
  socials: [
    { kind: "instagram", label: "Instagram", url: "https://instagram.com/gemsdentist" },
    { kind: "facebook", label: "Facebook", url: "https://www.facebook.com/gemsdentist" },
    { kind: "youtube", label: "YouTube", url: "https://youtube.com/@gemsdentist" },
    { kind: "tiktok", label: "TikTok", url: "https://www.tiktok.com/@dr.waelibrahimamer" },
    { kind: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/dr~wael-ibrahim-33511a189" },
  ],
  // Unknown until the doctor enters it; the UI hides rating badges while this is null.
  googleReviews: null,
  booking: { whatsapp: true, call: true, form: false },
  layout: "single",
} satisfies Omit<
  ClinicSettings,
  "doctorName" | "doctorTitle" | "address" | "area" | "doctorPhoto" | "whatsappMessages" | "locale"
>;

/** Patient-facing messages sent from the dashboard (Phase 3 buttons); editable in Settings. */
export const doctorMessages: Record<Locale, { confirmation: string; reminder: string }> = {
  ar: {
    confirmation: "أهلًا {name}، تم تأكيد موعدك في Gemstones Dentistry يوم {day} الساعة {time}. العنوان: {map}",
    reminder: "أهلًا {name}، نذكّرك بموعدك في Gemstones Dentistry يوم {day} الساعة {time}. العنوان: {map}",
  },
  en: {
    confirmation: "Hello {name}, your visit at Gemstones Dentistry is confirmed for {day} at {time}. Location: {map}",
    reminder: "Hello {name}, a reminder of your visit at Gemstones Dentistry on {day} at {time}. Location: {map}",
  },
};

export const settings: Record<Locale, ClinicSettings> = {
  ar: {
    ...shared,
    locale: "ar",
    doctorName: "د. وائل إبراهيم",
    doctorTitle: "استشاري تقويم الأسنان وأخصائي الليزر",
    address: "عيادة 105، مجمع الندى الطبي، Westown، سوديك ويست، بيفرلي هيلز، الشيخ زايد، الجيزة",
    area: "الشيخ زايد",
    whatsappMessages: {
      general: "مرحبًا، أريد حجز موعد في Gemstones Dentistry.",
      price: "مرحبًا، أريد معرفة تكلفة {service}.",
    },
    doctorPhoto: {
      src: "/images/dr-wael-ibrahim.jpg",
      width: 1000,
      height: 1260,
      alt: "د. وائل إبراهيم في العيادة",
    },
  },
  en: {
    ...shared,
    locale: "en",
    doctorName: "Dr. Wael Ibrahim",
    doctorTitle: "Consultant Orthodontist & Laser Specialist",
    address: "Clinic 105, El Nada Clinic Complex, Westown, Sodic West, Beverly Hills, Sheikh Zayed, Giza",
    area: "Sheikh Zayed",
    whatsappMessages: {
      general: "Hello, I would like to book a visit at Gemstones Dentistry.",
      price: "Hello, I would like to know the cost of {service}.",
    },
    doctorPhoto: {
      src: "/images/dr-wael-ibrahim.jpg",
      width: 1000,
      height: 1260,
      alt: "Dr. Wael Ibrahim at the clinic",
    },
  },
};
