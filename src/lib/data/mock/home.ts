import type { Locale } from "@/i18n/config";
import type { CaseStudy, Faq, HomeContent, Testimonial } from "../types";

// Draft copy for doctor review. Every claim maps to the clinic data or the approved plan.
export const home: Record<Locale, HomeContent> = {
  ar: {
    hero: {
      eyebrow: "استشاري تقويم الأسنان · الشيخ زايد",
      title: ["فنّ الابتسامة المتناسقة", "بتوقيع استشاري تقويم"],
      subtitle: "د. وائل إبراهيم، استشاري تقويم الأسنان وأخصائي الليزر، بخبرة 20 عامًا في علاج وتجميل الأسنان.",
      badge: "20 عامًا من الخبرة",
      story: [
        {
          label: "التقويم",
          title: "لكل سنة مكانها الصحيح",
          body: "تقويم يُركَّب بدقة على كل سنة، وفق خطة علاج واضحة تحدد حركتها ومدتها.",
        },
        {
          label: "خطوة بخطوة",
          title: "حركة دقيقة ومدروسة",
          body: "زيارات متابعة منتظمة يضبط فيها الدكتور التقويم، فتتحرك الأسنان تدريجيًا إلى مكانها.",
        },
        {
          label: "النتيجة",
          title: "ابتسامة متناسقة وعضّة مظبوطة",
          body: "بعد فك التقويم: ابتسامة ثابتة ومريحة، وأسنان تتطابق كما ينبغي.",
        },
      ],
      chips: ["تقويم معدني", "تقويم شفاف", "تقويم داخلي"],
      scrollHint: "مرّر لتشاهد رحلة التقويم",
    },
    trust: [
      { value: "+20", label: "عامًا من الخبرة" },
      { value: "استشاري", label: "تقويم الأسنان" },
      { value: "أخصائي", label: "ليزر الأسنان" },
      { value: "MUST", label: "مدرّس إكلينيكي" },
    ],
    orthodontics: {
      eyebrow: "تخصصنا الأول",
      title: "التقويم المناسب لابتسامتك",
      subtitle: "أربعة أنواع من التقويم، ويختار معك الدكتور الأنسب لحالتك بعد الفحص.",
      helperTitle: "لست متأكدًا أي نوع يناسبك؟",
      helperBody: "احجز كشفًا، وسيشرح لك الدكتور الخيارات المناسبة لحالتك ومدة كل منها.",
    },
    services: {
      eyebrow: "خدماتنا",
      title: "رعاية كاملة لأسنانك",
      subtitle: "من الكشف والتنظيف إلى الزراعة وتجميل الابتسامة.",
    },
    why: {
      eyebrow: "لماذا Gemstones",
      title: "تفاصيل تصنع الفرق",
      items: [
        {
          icon: "sterile",
          title: "تعقيم صارم",
          body: "أدوات معقمة لكل مريض، وفق بروتوكولات مكافحة العدوى.",
        },
        {
          icon: "laser",
          title: "تقنيات الليزر",
          body: "الدكتور أخصائي ليزر، ويستخدمه في التبييض وعلاجات أخرى حسب الحالة.",
        },
        {
          icon: "experience",
          title: "خبرة 20 عامًا",
          body: "في تقويم وتجميل الأسنان، مع خبرة أكاديمية في التدريس الإكلينيكي.",
        },
        {
          icon: "personal",
          title: "متابعة مباشرة",
          body: "د. وائل يتابع خطة علاجك بنفسه، من أول كشف حتى آخر زيارة.",
        },
      ],
    },
    cases: {
      eyebrow: "قبل وبعد",
      title: "نتائج من العيادة",
      subtitle: "حالات حقيقية تُنشر بعد موافقة أصحابها.",
    },
    about: {
      eyebrow: "تعرّف على الدكتور",
      title: "د. وائل إبراهيم",
      subtitle: "استشاري تقويم الأسنان وأخصائي الليزر",
      body: [
        "يقدّم د. وائل خدمات علاج وتجميل الأسنان منذ 20 عامًا، وتخصصه الأساسي تقويم الأسنان.",
        "إلى جانب عمله في العيادة، يعمل محاضرًا ومدرّسًا إكلينيكيًا في جامعة مصر للعلوم والتكنولوجيا (MUST).",
      ],
      credentials: [
        "استشاري تقويم الأسنان",
        "أخصائي ليزر الأسنان",
        "محاضر ومدرّس إكلينيكي بجامعة MUST",
        "20 عامًا من الخبرة في علاج وتجميل الأسنان",
      ],
    },
    testimonials: {
      eyebrow: "آراء المرضى",
      title: "تجارب مرضانا",
      subtitle: "ماذا يقول المرضى عن تجربتهم في العيادة.",
    },
    faq: { eyebrow: "أسئلة شائعة", title: "إجابات قبل زيارتك" },
    visit: {
      eyebrow: "زورنا",
      title: "العيادة في الشيخ زايد",
      subtitle: "مجمع الندى الطبي، Westown، سوديك ويست.",
    },
    cta: {
      title: "جاهز لابتسامة جديدة؟",
      body: "احجز كشفك الآن، وسنتواصل معك لتأكيد الموعد المناسب.",
    },
  },
  en: {
    hero: {
      eyebrow: "Consultant Orthodontist · Sheikh Zayed",
      title: ["The art of a balanced smile,", "by a consultant orthodontist"],
      subtitle:
        "Dr. Wael Ibrahim, consultant orthodontist and laser specialist, with 20 years of experience in dental and aesthetic care.",
      badge: "20 years of experience",
      story: [
        {
          label: "Braces",
          title: "Every tooth has its place",
          body: "Braces fitted precisely on each tooth, following a clear plan for how and when each one moves.",
        },
        {
          label: "Step by step",
          title: "Precise, considered movement",
          body: "Regular adjustment visits guide the teeth gradually into position.",
        },
        {
          label: "The result",
          title: "An aligned smile and a balanced bite",
          body: "Once the braces come off: a stable, comfortable smile and teeth that meet as they should.",
        },
      ],
      chips: ["Metal braces", "Clear braces", "Lingual braces"],
      scrollHint: "Scroll through the orthodontic journey",
    },
    trust: [
      { value: "20+", label: "Years of experience" },
      { value: "Consultant", label: "Orthodontist" },
      { value: "Specialist", label: "Laser dentistry" },
      { value: "MUST", label: "Clinical instructor" },
    ],
    orthodontics: {
      eyebrow: "Our specialty",
      title: "The right braces for your smile",
      subtitle: "Four types of braces. The doctor helps you choose the best fit after an examination.",
      helperTitle: "Not sure which type suits you?",
      helperBody: "Book a visit and the doctor will walk you through the options and timing for your case.",
    },
    services: {
      eyebrow: "Our services",
      title: "Complete care for your teeth",
      subtitle: "From check-ups and cleaning to implants and smile makeovers.",
    },
    why: {
      eyebrow: "Why Gemstones",
      title: "Details that make the difference",
      items: [
        {
          icon: "sterile",
          title: "Strict sterilisation",
          body: "Sterilised instruments for every patient, following infection-control protocols.",
        },
        {
          icon: "laser",
          title: "Laser dentistry",
          body: "Dr. Wael is a laser specialist and uses it for whitening and other treatments where suitable.",
        },
        {
          icon: "experience",
          title: "20 years of experience",
          body: "In orthodontics and aesthetic dentistry, alongside academic clinical teaching.",
        },
        {
          icon: "personal",
          title: "Personal follow-up",
          body: "Dr. Wael follows your plan himself, from the first visit to the final check.",
        },
      ],
    },
    cases: {
      eyebrow: "Before & after",
      title: "Results from the clinic",
      subtitle: "Real cases, shared with each patient's consent.",
    },
    about: {
      eyebrow: "Meet the doctor",
      title: "Dr. Wael Ibrahim",
      subtitle: "Consultant Orthodontist & Laser Specialist",
      body: [
        "Dr. Wael has provided dental and aesthetic care for 20 years, with orthodontics as his core specialty.",
        "Alongside the clinic, he is a tutor and clinical instructor at Misr University for Science and Technology (MUST).",
      ],
      credentials: [
        "Consultant orthodontist",
        "Laser dentistry specialist",
        "Tutor & clinical instructor at MUST",
        "20 years of dental and aesthetic practice",
      ],
    },
    testimonials: {
      eyebrow: "Patient reviews",
      title: "What our patients say",
      subtitle: "Patients share their experience at the clinic.",
    },
    faq: { eyebrow: "FAQ", title: "Answers before your visit" },
    visit: {
      eyebrow: "Visit us",
      title: "Our clinic in Sheikh Zayed",
      subtitle: "El Nada Clinic Complex, Westown, Sodic West.",
    },
    cta: {
      title: "Ready for a new smile?",
      body: "Book your visit now and we will contact you to confirm a time that suits you.",
    },
  },
};

export const homeFaqs: Record<Locale, Faq[]> = {
  ar: [
    {
      question: "كم تستغرق مدة التقويم؟",
      answer:
        "تختلف المدة حسب كل حالة، وغالبًا تتراوح بين سنة وسنتين ونصف. يحدد الدكتور المدة المتوقعة بعد الفحص ووضع خطة العلاج.",
    },
    {
      question: "هل التقويم مؤلم؟",
      answer: "قد تشعر بضغط أو انزعاج بسيط في الأيام الأولى بعد التركيب وبعد كل جلسة ضبط، ويختفي عادةً خلال أيام قليلة.",
    },
    {
      question: "هل يوجد سن مناسب للتقويم؟",
      answer:
        "لا يوجد حد أقصى للسن. يمكن للبالغين تركيب التقويم طالما أن اللثة والعظم بحالة جيدة، ويُفضَّل تقييم الأطفال مبكرًا.",
    },
    {
      question: "كم تكلفة العلاج؟",
      answer: "تختلف التكلفة حسب كل حالة وخطة العلاج. يمكنك السؤال عن تكلفة أي خدمة عبر واتساب، وسنرد عليك بالتفاصيل.",
    },
    {
      question: "كيف أحجز موعدًا؟",
      answer: "املأ نموذج الحجز أو راسلنا على واتساب، وسنتواصل معك لتأكيد الموعد المناسب.",
    },
  ],
  en: [
    {
      question: "How long does orthodontic treatment take?",
      answer:
        "It depends on the case, usually between one and two and a half years. The doctor gives you an expected timeline after the examination.",
    },
    {
      question: "Do braces hurt?",
      answer:
        "You may feel some pressure or mild discomfort for a few days after fitting and after each adjustment. It usually fades quickly.",
    },
    {
      question: "Is there an age limit for braces?",
      answer:
        "No upper age limit. Adults can have braces as long as their gums and bone are healthy, and children benefit from an early assessment.",
    },
    {
      question: "How much does treatment cost?",
      answer:
        "Costs depend on each case and its treatment plan. Ask about any service on WhatsApp and we will reply with the details.",
    },
    {
      question: "How do I book a visit?",
      answer: "Fill in the booking form or message us on WhatsApp, and we will contact you to confirm a time.",
    },
  ],
};

// Placeholders until real photos with patient consent are uploaded from the dashboard.
export const featuredCases: Record<Locale, CaseStudy[]> = {
  ar: [
    { id: "case-1", title: "تصحيح تزاحم الأسنان", serviceName: "التقويم المعدني", before: null, after: null },
    { id: "case-2", title: "ابتسامة أكثر إشراقًا", serviceName: "ابتسامة هوليود", before: null, after: null },
    { id: "case-3", title: "تفتيح لون الأسنان", serviceName: "التبييض بالليزر", before: null, after: null },
  ],
  en: [
    { id: "case-1", title: "Correcting crowded teeth", serviceName: "Metal braces", before: null, after: null },
    { id: "case-2", title: "A brighter smile", serviceName: "Hollywood smile", before: null, after: null },
    { id: "case-3", title: "Whiter teeth", serviceName: "Laser whitening", before: null, after: null },
  ],
};

// Design-phase stand-ins, clearly marked. Real reviews come from the dashboard.
export const featuredTestimonials: Record<Locale, Testimonial[]> = {
  ar: [1, 2, 3].map((n) => ({
    id: `placeholder-${n}`,
    name: "اسم المريض",
    quote: "هنا يظهر رأي حقيقي من أحد المرضى، بعد موافقته على نشره.",
    isPlaceholder: true,
  })),
  en: [1, 2, 3].map((n) => ({
    id: `placeholder-${n}`,
    name: "Patient name",
    quote: "A real review from one of our patients will appear here, once they agree to share it.",
    isPlaceholder: true,
  })),
};
