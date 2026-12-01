import type { Locale } from "@/i18n/config";
import type { ClinicSettings, OpeningHours } from "../types";

// Source: the doctor's Blue Tags page, confirmed with the clinic in the planning discussion.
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
} satisfies Omit<ClinicSettings, "doctorName" | "doctorTitle" | "address" | "area" | "doctorPhoto">;

export const settings: Record<Locale, ClinicSettings> = {
  ar: {
    ...shared,
    doctorName: "د. وائل إبراهيم",
    doctorTitle: "استشاري تقويم الأسنان وأخصائي الليزر",
    address: "عيادة 105، مجمع الندى الطبي، Westown، سوديك ويست، بيفرلي هيلز، الشيخ زايد، الجيزة",
    area: "الشيخ زايد",
    doctorPhoto: {
      src: "/images/dr-wael-ibrahim.jpg",
      width: 1000,
      height: 1260,
      alt: "د. وائل إبراهيم في العيادة",
    },
  },
  en: {
    ...shared,
    doctorName: "Dr. Wael Ibrahim",
    doctorTitle: "Consultant Orthodontist & Laser Specialist",
    address: "Clinic 105, El Nada Clinic Complex, Westown, Sodic West, Beverly Hills, Sheikh Zayed, Giza",
    area: "Sheikh Zayed",
    doctorPhoto: {
      src: "/images/dr-wael-ibrahim.jpg",
      width: 1000,
      height: 1260,
      alt: "Dr. Wael Ibrahim at the clinic",
    },
  },
};
