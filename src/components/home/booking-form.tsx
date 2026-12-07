"use client";

import { CheckCircle2 } from "lucide-react";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import { submitBooking, type BookingState } from "@/lib/booking-action";
import { cn } from "@/lib/cn";
import { buttonClasses } from "@/components/ui/button";

type ServiceGroup = { label: string; services: { slug: string; name: string }[] };

const field =
  "mt-1.5 block w-full rounded-xl border border-line bg-white px-4 py-3 text-ink transition-colors outline-none placeholder:text-muted/70 focus:border-gold-500 focus:ring-2 focus:ring-gold-300/50 aria-[invalid=true]:border-red-500";
const labelClass = "text-sm font-semibold text-ink";

type Props = {
  locale: string;
  t: Dictionary["booking"];
  groups: ServiceGroup[];
  privacyLink: ReactNode;
};

/** Booking request form; "send another" starts a fresh form. */
export function BookingForm(props: Props) {
  const [attempt, setAttempt] = useState(0);
  return <FormBody key={attempt} {...props} onReset={() => setAttempt((n) => n + 1)} />;
}

function FormBody({ locale, t, groups, privacyLink, onReset }: Props & { onReset: () => void }) {
  const [state, action, pending] = useActionState<BookingState, FormData>(submitBooking, { status: "idle" });
  // Set when the visitor first touches a field; forms sent without it (bots) are dropped.
  const startedAt = useRef<HTMLInputElement>(null);
  // The page is generated ahead of time, so "today" is set in the browser (the server re-checks).
  const dayInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    dayInput.current?.setAttribute(
      "min",
      new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date()),
    );
  }, []);

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="flex flex-col items-center rounded-[var(--radius-card)] bg-white p-10 text-center ring-1 ring-line"
      >
        <CheckCircle2 aria-hidden className="size-12 text-gold-700" strokeWidth={1.5} />
        <p className="mt-4 text-2xl font-semibold text-ink">{t.successTitle}</p>
        <p className="mt-2 text-lg text-muted">{t.successBody}</p>
        <button type="button" onClick={onReset} className={buttonClasses("secondary", "md", "mt-6")}>
          {t.sendAnother}
        </button>
      </div>
    );
  }

  const errors = state.status === "error" ? (state.errors ?? {}) : {};
  const values = state.values ?? {};
  const error = (name: keyof NonNullable<BookingState["errors"]>) =>
    errors[name] ? (
      <p id={`booking-${name}-error`} className="mt-1.5 text-sm text-red-700">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form
      action={action}
      onFocus={() => {
        if (startedAt.current && !startedAt.current.value) startedAt.current.value = String(Date.now());
      }}
      noValidate
      className="grid gap-5 rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-line sm:grid-cols-2 md:p-8"
    >
      <input type="hidden" name="locale" value={locale} />
      <input ref={startedAt} type="hidden" name="startedAt" defaultValue="" />
      {/* Left empty by people; bots fill it in. */}
      <div aria-hidden className="absolute -start-[9999px] size-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <label htmlFor="booking-name" className={labelClass}>
          {t.name}
        </label>
        <input
          id="booking-name"
          name="name"
          defaultValue={values.name}
          required
          autoComplete="name"
          maxLength={80}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "booking-name-error" : undefined}
          className={field}
        />
        {error("name")}
      </div>

      <div>
        <label htmlFor="booking-phone" className={labelClass}>
          {t.phone}
        </label>
        <input
          id="booking-phone"
          name="phone"
          defaultValue={values.phone}
          type="tel"
          inputMode="tel"
          required
          autoComplete="tel"
          dir="ltr"
          placeholder={t.phoneHint}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "booking-phone-error" : undefined}
          className={cn(field, "text-start")}
        />
        {error("phone")}
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="booking-service" className={labelClass}>
          {t.service}
        </label>
        <select id="booking-service" name="service" defaultValue={values.service ?? ""} className={field}>
          <option value="">{t.consultation}</option>
          {groups.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.services.map((service) => (
                <option key={service.slug} value={service.slug}>
                  {service.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="booking-day" className={labelClass}>
          {t.day}
        </label>
        <input
          id="booking-day"
          name="day"
          defaultValue={values.day}
          ref={dayInput}
          type="date"
          aria-invalid={Boolean(errors.day)}
          aria-describedby={errors.day ? "booking-day-error" : "booking-day-hint"}
          className={field}
        />
        {errors.day ? (
          error("day")
        ) : (
          <p id="booking-day-hint" className="mt-1.5 text-sm text-muted">
            {t.dayHint}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="booking-time" className={labelClass}>
          {t.time}
        </label>
        <select id="booking-time" name="time" defaultValue={values.time ?? ""} className={field}>
          <option value="">{t.timeAny}</option>
          <option value="noon">{t.noon}</option>
          <option value="afternoon">{t.afternoon}</option>
          <option value="night">{t.night}</option>
        </select>
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="booking-notes" className={labelClass}>
          {t.notes}
        </label>
        <textarea
          id="booking-notes"
          name="notes"
          rows={3}
          maxLength={1000}
          defaultValue={values.notes}
          className={field}
        />
      </div>

      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-ink">
          <input
            type="checkbox"
            name="consent"
            required
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "booking-consent-error" : undefined}
            className="mt-1 size-5 shrink-0 accent-[var(--color-brand-600)]"
          />
          <span>
            {t.consentBefore} {privacyLink}
          </span>
        </label>
        {error("consent")}
      </div>

      {errors.form ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800 sm:col-span-2">
          {errors.form}
        </p>
      ) : null}

      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className={buttonClasses("primary", "lg", "w-full sm:w-auto")}>
          {pending ? t.sending : t.submit}
        </button>
      </div>
    </form>
  );
}
