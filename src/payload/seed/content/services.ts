import type { Locale } from "@/i18n/config";
import type { CategoryIcon } from "@/lib/data/types";

type L = Record<Locale, string>;

export type CatalogueCategory = {
  slug: string;
  icon: CategoryIcon;
  isPrimary: boolean;
  name: L;
  description: L;
};

export type CatalogueService = {
  slug: string;
  categorySlug: string;
  name: L;
  summary: L;
};

// Draft copy for doctor review in Phase 4. Order here is the display order.
export const categories: CatalogueCategory[] = [
  {
    slug: "orthodontics",
    icon: "orthodontics",
    isPrimary: true,
    name: { ar: "التقويم", en: "Orthodontics" },
    description: {
      ar: "أربعة أنواع من التقويم تناسب كل حالة وكل عمر.",
      en: "Four types of braces for every case and every age.",
    },
  },
  {
    slug: "cosmetic",
    icon: "cosmetic",
    isPrimary: false,
    name: { ar: "تجميل الأسنان", en: "Cosmetic dentistry" },
    description: { ar: "ابتسامة أفتح وأكثر تناسقًا.", en: "A brighter, more balanced smile." },
  },
  {
    slug: "general",
    icon: "general",
    isPrimary: false,
    name: { ar: "العلاج العام", en: "General dentistry" },
    description: { ar: "الكشف والتنظيف والعلاج اليومي.", en: "Check-ups, cleaning and everyday care." },
  },
  {
    slug: "implants-surgery",
    icon: "implants",
    isPrimary: false,
    name: { ar: "الزراعة والجراحة", en: "Implants & surgery" },
    description: {
      ar: "تعويض الأسنان المفقودة والجراحات البسيطة.",
      en: "Replacing missing teeth and minor oral surgery.",
    },
  },
  {
    slug: "prosthetics",
    icon: "prosthetics",
    isPrimary: false,
    name: { ar: "التركيبات", en: "Crowns & dentures" },
    description: { ar: "تركيبات ثابتة ومتحركة.", en: "Fixed and removable restorations." },
  },
  {
    slug: "kids",
    icon: "kids",
    isPrimary: false,
    name: { ar: "الأطفال", en: "Children" },
    description: { ar: "رعاية مبكرة لأسنان صحية.", en: "Early care for healthy teeth." },
  },
];

export const services: CatalogueService[] = [
  // Orthodontics
  {
    slug: "metal-braces",
    categorySlug: "orthodontics",
    name: { ar: "التقويم المعدني", en: "Metal braces" },
    summary: {
      ar: "الخيار الأكثر استخدامًا لتصحيح تزاحم الأسنان وعدم انتظامها.",
      en: "The most widely used option for crowded and misaligned teeth.",
    },
  },
  {
    slug: "ceramic-braces",
    categorySlug: "orthodontics",
    name: { ar: "التقويم الشفاف (سيراميك)", en: "Ceramic braces" },
    summary: {
      ar: "حاصرات بلون الأسنان، أقل ظهورًا من التقويم المعدني.",
      en: "Tooth-coloured brackets that are far less noticeable.",
    },
  },
  {
    slug: "lingual-braces",
    categorySlug: "orthodontics",
    name: { ar: "التقويم الداخلي (لينجوال)", en: "Lingual braces" },
    summary: {
      ar: "يُثبَّت على السطح الداخلي للأسنان، فلا يظهر عند الابتسام.",
      en: "Fixed behind the teeth, so they stay hidden when you smile.",
    },
  },
  {
    slug: "clear-aligners",
    categorySlug: "orthodontics",
    name: { ar: "Clear Aligners", en: "Clear aligners" },
    summary: {
      ar: "قوالب شفافة متحركة تُخلع وقت الأكل والتنظيف.",
      en: "Removable clear trays you take out to eat and brush.",
    },
  },
  // Cosmetic
  {
    slug: "hollywood-smile",
    categorySlug: "cosmetic",
    name: { ar: "ابتسامة هوليود", en: "Hollywood smile" },
    summary: {
      ar: "فينير أو لومينير لتغيير شكل ولون الأسنان الأمامية.",
      en: "Veneers or Lumineers to reshape and brighten the front teeth.",
    },
  },
  {
    slug: "laser-whitening",
    categorySlug: "cosmetic",
    name: { ar: "التبييض بالليزر", en: "Laser whitening" },
    summary: { ar: "تفتيح لون الأسنان في جلسة داخل العيادة.", en: "In-clinic whitening in a single session." },
  },
  {
    slug: "cosmetic-fillings",
    categorySlug: "cosmetic",
    name: { ar: "الحشو التجميلي", en: "Cosmetic fillings" },
    summary: {
      ar: "حشو بلون السن الطبيعي يعيد شكله.",
      en: "Tooth-coloured fillings that restore the natural shape.",
    },
  },
  {
    slug: "smile-design",
    categorySlug: "cosmetic",
    name: { ar: "تصميم الابتسامة", en: "Smile design" },
    summary: {
      ar: "خطة متكاملة لشكل الابتسامة قبل بدء العلاج.",
      en: "A complete plan for your smile before treatment starts.",
    },
  },
  // General
  {
    slug: "consultation",
    categorySlug: "general",
    name: { ar: "الكشف والاستشارة", en: "Check-up & consultation" },
    summary: { ar: "فحص شامل وخطة علاج واضحة.", en: "A full check-up and a clear treatment plan." },
  },
  {
    slug: "scaling-polishing",
    categorySlug: "general",
    name: { ar: "التنظيف والتلميع", en: "Scaling & polishing" },
    summary: {
      ar: "إزالة الجير والتصبغات للحفاظ على صحة اللثة.",
      en: "Removes tartar and stains to keep gums healthy.",
    },
  },
  {
    slug: "root-canal",
    categorySlug: "general",
    name: { ar: "علاج العصب", en: "Root canal treatment" },
    summary: {
      ar: "علاج التهاب العصب والحفاظ على السن الطبيعي.",
      en: "Treats an infected nerve and saves the natural tooth.",
    },
  },
  {
    slug: "gum-treatment",
    categorySlug: "general",
    name: { ar: "علاج اللثة", en: "Gum treatment" },
    summary: { ar: "علاج التهاب اللثة ونزيفها.", en: "Treatment for inflamed and bleeding gums." },
  },
  // Implants & surgery
  {
    slug: "dental-implants",
    categorySlug: "implants-surgery",
    name: { ar: "زراعة الأسنان", en: "Dental implants" },
    summary: {
      ar: "تعويض الأسنان المفقودة بجذور مزروعة ثابتة.",
      en: "Replaces missing teeth with fixed implanted roots.",
    },
  },
  {
    slug: "surgical-extraction",
    categorySlug: "implants-surgery",
    name: { ar: "الخلع الجراحي", en: "Surgical extraction" },
    summary: { ar: "خلع الأسنان المكسورة أو صعبة الخلع.", en: "Removal of broken or hard-to-reach teeth." },
  },
  {
    slug: "wisdom-teeth",
    categorySlug: "implants-surgery",
    name: { ar: "ضرس العقل", en: "Wisdom teeth" },
    summary: {
      ar: "تقييم ضرس العقل وخلعه عند الحاجة.",
      en: "Assessment and removal of wisdom teeth when needed.",
    },
  },
  // Prosthetics
  {
    slug: "crowns-bridges",
    categorySlug: "prosthetics",
    name: { ar: "الكراون والبريدج", en: "Crowns & bridges" },
    summary: {
      ar: "تغطية الأسنان الضعيفة وتعويض المفقودة بتركيبات ثابتة.",
      en: "Fixed restorations that protect weak teeth and replace missing ones.",
    },
  },
  {
    slug: "dentures",
    categorySlug: "prosthetics",
    name: { ar: "أطقم الأسنان", en: "Dentures" },
    summary: { ar: "أطقم كاملة أو جزئية مريحة في الاستخدام.", en: "Comfortable full or partial dentures." },
  },
  // Kids
  {
    slug: "kids-dentistry",
    categorySlug: "kids",
    name: { ar: "أسنان الأطفال", en: "Children's dentistry" },
    summary: { ar: "رعاية هادئة تناسب أسنان الأطفال.", en: "Gentle dental care designed for children." },
  },
  {
    slug: "fluoride",
    categorySlug: "kids",
    name: { ar: "الفلورايد", en: "Fluoride treatment" },
    summary: { ar: "طبقة حماية تقلل فرص التسوس.", en: "A protective treatment that helps prevent decay." },
  },
  {
    slug: "fissure-sealants",
    categorySlug: "kids",
    name: { ar: "الحشو الوقائي", en: "Fissure sealants" },
    summary: { ar: "حماية أسطح الضروس من التسوس.", en: "Seals the grooves of molars against decay." },
  },
];
