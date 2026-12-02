import type { Locale } from "@/i18n/config";
import type { Faq } from "@/lib/data/types";

export type ServiceDetailContent = {
  intro: string[];
  suitableFor: string[];
  steps: { title: string; body: string }[];
  facts: { label: string; value: string }[];
  faqs: Faq[];
};

/**
 * Full page content per service. Only metal braces is written for the design phase;
 * the other services render their summary until their copy is written (Phase 4).
 * Medical wording is a draft pending Dr. Wael's review.
 */
export const serviceDetails: Record<string, Record<Locale, ServiceDetailContent>> = {
  "metal-braces": {
    ar: {
      intro: [
        "يتكوّن التقويم المعدني من حاصرات صغيرة تُثبَّت على الأسنان وسلك يربط بينها. يضبط الدكتور السلك على فترات منتظمة، فتتحرك الأسنان تدريجيًا إلى مكانها الصحيح.",
        "يُعد من أكثر أنواع التقويم فعالية، خاصة في الحالات التي تحتاج تحريكًا دقيقًا للأسنان، ويناسب الأطفال والمراهقين والبالغين.",
      ],
      suitableFor: [
        "تزاحم الأسنان أو وجود فراغات بينها",
        "بروز الأسنان الأمامية أو رجوعها للخلف",
        "عدم تطابق الفكين عند الإطباق",
        "الحالات التي تحتاج تحريكًا دقيقًا للأسنان",
      ],
      steps: [
        { title: "الكشف والتشخيص", body: "فحص الأسنان والفكين، مع أشعة وصور لتقييم الحالة بدقة." },
        { title: "خطة العلاج", body: "يشرح لك الدكتور الخطة والمدة المتوقعة وعدد الزيارات قبل البدء." },
        { title: "تركيب التقويم", body: "تثبيت الحاصرات والسلك في جلسة واحدة، مع شرح طريقة العناية اليومية." },
        { title: "جلسات الضبط", body: "زيارة كل 4 إلى 8 أسابيع لضبط السلك ومتابعة حركة الأسنان." },
        {
          title: "فك التقويم والمثبّت",
          body: "بعد الوصول للنتيجة يُفك التقويم، ويُركَّب مثبّت يحافظ على مكان الأسنان.",
        },
      ],
      facts: [
        { label: "المدة المتوقعة", value: "من 12 إلى 30 شهرًا حسب الحالة" },
        { label: "زيارات الضبط", value: "كل 4 إلى 8 أسابيع" },
        { label: "يناسب", value: "الأطفال والمراهقين والبالغين" },
      ],
      faqs: [
        {
          question: "هل يمكنني الأكل بشكل طبيعي؟",
          answer: "نعم، مع تجنّب الأطعمة الصلبة جدًا واللزجة، لأنها قد تؤثر على الحاصرات أو السلك.",
        },
        {
          question: "كيف أنظف أسناني أثناء التقويم؟",
          answer:
            "بالفرشاة بعد كل وجبة، مع فرشاة ما بين الأسنان أو خيط مخصص للتقويم. سيشرح لك الدكتور الطريقة بالتفصيل.",
        },
        {
          question: "ماذا أفعل إذا انفكت إحدى الحاصرات؟",
          answer: "تواصل مع العيادة لتحديد موعد لإعادة تثبيتها في أقرب وقت.",
        },
        {
          question: "هل أحتاج مثبّتًا بعد فك التقويم؟",
          answer: "نعم، المثبّت ضروري للحفاظ على النتيجة، ويحدد الدكتور مدة استخدامه حسب حالتك.",
        },
      ],
    },
    en: {
      intro: [
        "Metal braces are small brackets bonded to the teeth and joined by a wire. The doctor adjusts the wire at regular visits, gradually guiding the teeth into the right position.",
        "They are one of the most effective types of braces, especially when teeth need precise movement, and they suit children, teenagers and adults.",
      ],
      suitableFor: [
        "Crowded teeth or gaps between teeth",
        "Front teeth that stick out or sit too far back",
        "Upper and lower jaws that do not meet properly",
        "Cases that need precise tooth movement",
      ],
      steps: [
        {
          title: "Examination",
          body: "A full check of the teeth and jaws, with X-rays and photos to assess the case.",
        },
        {
          title: "Treatment plan",
          body: "The doctor explains the plan, the expected duration and the number of visits.",
        },
        {
          title: "Fitting the braces",
          body: "Brackets and wire are fitted in one visit, with clear daily-care instructions.",
        },
        { title: "Adjustment visits", body: "A visit every 4 to 8 weeks to adjust the wire and check progress." },
        {
          title: "Removal and retainer",
          body: "Once the result is reached, the braces come off and a retainer keeps teeth in place.",
        },
      ],
      facts: [
        { label: "Expected duration", value: "12 to 30 months, depending on the case" },
        { label: "Adjustment visits", value: "Every 4 to 8 weeks" },
        { label: "Suitable for", value: "Children, teenagers and adults" },
      ],
      faqs: [
        {
          question: "Can I eat normally?",
          answer: "Yes, but avoid very hard and sticky foods, as they can damage the brackets or wire.",
        },
        {
          question: "How do I clean my teeth with braces?",
          answer:
            "Brush after every meal and use an interdental brush or orthodontic floss. The doctor will show you exactly how.",
        },
        {
          question: "What if a bracket comes loose?",
          answer: "Contact the clinic and we will book you in to re-bond it as soon as possible.",
        },
        {
          question: "Will I need a retainer afterwards?",
          answer: "Yes. A retainer protects the result, and the doctor will tell you how long to wear it.",
        },
      ],
    },
  },
};
