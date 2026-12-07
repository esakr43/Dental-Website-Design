import type { Payload } from "payload";
import { format } from "@/i18n/format";
import { whatsappHref } from "@/lib/contact";

type Props = {
  payload: Payload;
  data?: {
    id?: number;
    name?: string;
    phone?: string;
    appointment?: string | null;
    preferredDate?: string | null;
  };
  i18n?: { language?: string };
};

const cairo = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("ar-EG-u-nu-latn", { timeZone: "Africa/Cairo", ...options }).format(date);

/**
 * Sidebar buttons on a booking: open WhatsApp with the confirmation or reminder message from
 * Settings, already filled with the patient's name, the appointment and the map link.
 */
export async function BookingWhatsapp({ payload, data, i18n }: Props) {
  if (!data?.id || !data.phone) return null;
  const en = i18n?.language === "en";
  const settings = await payload.findGlobal({ slug: "settings", locale: "ar", depth: 0 });

  const when = data.appointment ?? data.preferredDate;
  const date = when ? new Date(when) : null;
  const values = {
    name: data.name ?? "",
    day: date ? cairo(date, { weekday: "long", day: "numeric", month: "long" }) : "",
    time: data.appointment && date ? cairo(date, { hour: "numeric", minute: "2-digit" }) : "",
    map: settings.mapUrl,
  };
  const messages = [
    {
      label: en ? "Send confirmation on WhatsApp" : "ابعت تأكيد المعاد على واتساب",
      text: settings.whatsappMessages?.confirmation,
    },
    { label: en ? "Send a reminder on WhatsApp" : "ابعت تذكير على واتساب", text: settings.whatsappMessages?.reminder },
  ].filter((m): m is { label: string; text: string } => Boolean(m.text));

  return (
    <div className="gd-booking-wa">
      <p className="gd-booking-wa__title">{en ? "WhatsApp the patient" : "مراسلة المريض"}</p>
      {!data.appointment ? (
        <p className="gd-booking-wa__hint">
          {en
            ? "Set the status to Confirmed and pick the appointment to fill in the day and time."
            : "اختار الحالة «مؤكد» وحدد المعاد، عشان اليوم والساعة يتكتبوا في الرسالة."}
        </p>
      ) : null}
      {messages.map((message) => (
        <a
          key={message.label}
          className="btn btn--style-secondary btn--size-medium gd-booking-wa__button"
          href={whatsappHref(data.phone!, format(message.text, values))}
          target="_blank"
          rel="noopener noreferrer"
        >
          {message.label}
        </a>
      ))}
    </div>
  );
}
