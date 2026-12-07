import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import { sectionIds } from "@/lib/booking";
import type { ClinicSettings, PrivacyPolicy, ServiceCategory } from "@/lib/data/types";
import { PrivacyDialog } from "@/components/layout/privacy-dialog";
import { Section, SectionHeading } from "@/components/ui/section";
import { BookingForm } from "./booking-form";

/** Booking request form; shown only while the doctor has it switched on in Settings. */
export function BookingSection({
  locale,
  settings,
  categories,
  privacy,
  dict,
}: {
  locale: Locale;
  settings: ClinicSettings;
  categories: ServiceCategory[];
  privacy: PrivacyPolicy;
  dict: Dictionary;
}) {
  if (!settings.booking.form) return null;
  return (
    <Section id={sectionIds.book} tone="tint" labelledBy="book-title">
      <div className="mx-auto max-w-3xl">
        <SectionHeading
          id="book-title"
          eyebrow={dict.booking.eyebrow}
          title={dict.booking.title}
          subtitle={dict.booking.subtitle}
          align="center"
        />
        <BookingForm
          locale={locale}
          t={dict.booking}
          groups={categories
            .filter((category) => category.services.length > 0)
            .map((category) => ({
              label: category.name,
              services: category.services.map(({ slug, name }) => ({ slug, name })),
            }))}
          privacyLink={
            <PrivacyDialog
              policy={privacy}
              dict={dict}
              label={dict.booking.consentLink}
              className="font-semibold text-brand-700 underline underline-offset-4 hover:text-gold-700"
            />
          }
        />
      </div>
    </Section>
  );
}
