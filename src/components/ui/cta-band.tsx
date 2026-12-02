import { BrandIcon } from "@/components/icons/brand-icon";
import { ButtonLink } from "./button";
import { reveal } from "@/lib/reveal";

export function CtaBand({
  title,
  body,
  bookHref,
  bookLabel,
  whatsappHref,
  whatsappLabel,
}: {
  title: string;
  body: string;
  bookHref: string;
  bookLabel: string;
  whatsappHref: string;
  whatsappLabel: string;
}) {
  return (
    <section className="pb-16 md:pb-24">
      <div className="container-page">
        <div
          {...reveal(0, "zoom")}
          className="relative overflow-hidden rounded-[1.75rem] bg-brand-700 px-6 py-12 text-center text-white md:px-12 md:py-16"
        >
          <div aria-hidden className="absolute inset-0 bg-dots opacity-25 invert" />
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-transparent via-gold-300 to-transparent"
          />
          <div className="relative mx-auto max-w-2xl">
            <h2 data-split="words" className="text-3xl font-bold md:text-4xl">
              {title}
            </h2>
            <p className="mt-4 text-lg text-brand-50">{body}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <ButtonLink magnetic href={bookHref} variant="light" size="lg">
                {bookLabel}
              </ButtonLink>
              <ButtonLink
                magnetic
                href={whatsappHref}
                variant="outline-light"
                className="[&>svg]:text-[#25d366]"
                size="lg"
                icon={<BrandIcon kind="whatsapp" className="size-5" />}
              >
                {whatsappLabel}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
