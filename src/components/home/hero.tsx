import { Award, Gem, Smile, Sparkles } from "lucide-react";
import Image from "next/image";
import type { CSSProperties } from "react";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import type { ClinicSettings, HomeContent } from "@/lib/data/types";
import { BrandIcon } from "@/components/icons/brand-icon";
import { ButtonLink } from "@/components/ui/button";
import { generalWhatsapp, primaryBooking } from "@/lib/booking";
import { HeroStoryRuntime } from "./hero-story-runtime";

const delay = (ms: number) => ({ "--hero-delay": `${ms}ms` }) as CSSProperties;
const chipIcons = [Sparkles, Smile, Gem];
// Where each floating label sits around the tooth (logical start/end, so it mirrors in Arabic).
const chipPositions = ["top-[14%] start-[2%]", "top-[46%] end-[0%]", "bottom-[16%] start-[6%]"];

/**
 * Home hero: light, refined layout around a 3D tooth that whitens as the visitor scrolls,
 * while the copy moves through three short stages. Server-rendered; HeroStoryRuntime animates it.
 */
export function Hero({
  content,
  settings,
  dict,
}: {
  content: HomeContent["hero"];
  settings: ClinicSettings;
  dict: Dictionary;
}) {
  const book = primaryBooking(settings, dict);
  const whatsapp = book?.kind !== "whatsapp" ? generalWhatsapp(settings) : null;
  return (
    <section data-hero-story className="hero-story relative" aria-labelledby="hero-title">
      <div className="hero-stage sticky top-0 flex h-svh min-h-[40rem] flex-col overflow-hidden">
        {/* Background: soft mist, drifting light and an outlined wordmark behind the tooth. */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(70%_65%_at_70%_45%,#fffdf9_0%,#f7f0e5_50%,#efe5d6_100%)] rtl:bg-[radial-gradient(70%_65%_at_30%_45%,#fffdf9_0%,#f7f0e5_50%,#efe5d6_100%)]" />
          <div className="drift absolute end-[10%] -top-32 size-[34rem] rounded-full bg-gold-200/60 blur-3xl" />
          <div className="drift-slow absolute start-[-8rem] bottom-[-10rem] size-[28rem] rounded-full bg-gold-200/45 blur-3xl" />
          <p
            dir="ltr"
            className="hero-wordmark absolute end-0 top-1/2 hidden -translate-y-1/2 text-[15vw] leading-none font-semibold tracking-[0.06em] whitespace-nowrap text-transparent uppercase select-none md:block lg:text-[10vw]"
          >
            Gemstones
          </p>
          <div className="absolute inset-0 bg-dots [mask-image:radial-gradient(55%_55%_at_50%_50%,black,transparent)] opacity-50" />
        </div>

        <div className="relative container-page grid flex-1 items-center gap-2 pt-20 pb-20 md:pt-28 md:pb-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-8 lg:pb-10">
          {/* Copy */}
          <div className="relative z-10 order-2 lg:order-1">
            <div className="grid [&>*]:col-start-1 [&>*]:row-start-1">
              <div data-stage="0">
                <p
                  className="hero-in inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/60 px-3.5 py-1.5 text-sm font-semibold text-brand-700 shadow-sm backdrop-blur-md"
                  style={delay(0)}
                >
                  <span aria-hidden className="size-1.5 rounded-full bg-gold-500" />
                  {content.eyebrow}
                </p>
                <h1
                  id="hero-title"
                  className="hero-in mt-5 text-[2.2rem] leading-[1.12] font-bold tracking-tight text-ink md:text-5xl lg:text-[3.5rem]"
                  style={delay(120)}
                >
                  <span className="block">{content.title[0]}</span>
                  <span className="block bg-linear-to-l from-gold-700 to-brand-500 bg-clip-text text-transparent ltr:bg-linear-to-r">
                    {content.title[1]}
                  </span>
                </h1>
                <p className="hero-in mt-5 max-w-lg text-base leading-relaxed text-muted md:text-lg" style={delay(240)}>
                  {content.subtitle}
                </p>
              </div>

              {content.story.slice(0, 3).map((stage, i) => (
                <div key={stage.title} data-stage={i + 1} className="hero-later-stage self-center">
                  <p className="inline-flex items-center gap-2 rounded-full bg-gold-200/60 px-3 py-1 text-sm font-semibold text-gold-700">
                    <span aria-hidden className="text-xs tabular-nums">
                      0{i + 2}
                    </span>
                    {stage.label}
                  </p>
                  <h2 className="mt-4 text-[2rem] leading-[1.15] font-bold tracking-tight text-ink md:text-5xl">
                    {stage.title}
                  </h2>
                  <p className="mt-4 max-w-lg text-base leading-relaxed text-muted md:text-lg">{stage.body}</p>
                </div>
              ))}
            </div>

            <div className="hero-in mt-7 hidden flex-wrap gap-3 sm:flex" style={delay(360)}>
              {book ? (
                <ButtonLink href={book.href} size="lg" magnetic>
                  {book.label}
                </ButtonLink>
              ) : null}
              {whatsapp ? (
                <ButtonLink
                  href={whatsapp}
                  magnetic
                  variant="whatsapp"
                  size="lg"
                  icon={<BrandIcon kind="whatsapp" className="size-5" />}
                >
                  {dict.actions.chatOnWhatsapp}
                </ButtonLink>
              ) : null}
            </div>

            <div aria-hidden className="hero-progress mt-7 h-[3px] w-40 overflow-hidden rounded-full bg-brand-100">
              <div
                data-progress-fill
                className="h-full w-full rounded-full bg-linear-to-r from-brand-400 to-gold-500"
              />
            </div>
          </div>

          {/* 3D tooth */}
          <div className="relative order-1 mx-auto aspect-square h-[30svh] max-h-[40rem] lg:order-2 lg:h-auto lg:w-full">
            <Image
              data-tooth-poster
              src="/images/ortho-hero.webp"
              alt=""
              width={820}
              height={820}
              priority
              className="hero-poster hero-vignette absolute -inset-[8%] size-[116%] max-w-none object-contain"
            />
            <canvas
              data-tooth-canvas
              aria-hidden
              className="hero-canvas hero-vignette absolute -inset-[8%] size-[116%]"
            />

            {content.chips.slice(0, 3).map((chip, i) => {
              const Icon = chipIcons[i] ?? Sparkles;
              return (
                <span
                  key={chip}
                  data-chip
                  className={`absolute ${chipPositions[i]} hidden items-center gap-2 rounded-full border border-white/80 bg-white/65 px-3.5 py-2 text-sm font-semibold text-ink shadow-[var(--shadow-soft)] backdrop-blur-md sm:inline-flex`}
                >
                  <Icon aria-hidden className="size-4 text-gold-700" strokeWidth={1.75} />
                  {chip}
                </span>
              );
            })}

            <div className="float-soft absolute end-[4%] bottom-[2%] hidden items-center gap-3 rounded-2xl border border-white/80 bg-white/70 px-3.5 py-2.5 shadow-[var(--shadow-soft)] backdrop-blur-md sm:flex">
              <span className="relative size-10 overflow-hidden rounded-full ring-2 ring-gold-300">
                <Image
                  src={settings.doctorPhoto.src}
                  alt=""
                  fill
                  sizes="40px"
                  className="object-cover object-[50%_18%]"
                />
              </span>
              <span className="leading-tight">
                <span className="flex items-center gap-1.5 font-semibold text-ink">
                  {settings.doctorName}
                  <Award aria-hidden className="size-4 text-gold-500" />
                </span>
                <span className="block text-[0.8rem] text-muted">{content.badge}</span>
              </span>
            </div>
          </div>
        </div>

        <div
          data-scroll-hint
          aria-hidden
          className="hero-scroll-hint pointer-events-none absolute inset-x-0 bottom-5 hidden flex-col items-center gap-2 text-xs font-medium text-muted md:flex"
        >
          <span className="flex h-9 w-5.5 justify-center rounded-full border-2 border-brand-300 pt-1.5">
            <span className="scroll-dot size-1.5 rounded-full bg-brand-500" />
          </span>
          {content.scrollHint}
        </div>
      </div>
      <HeroStoryRuntime />
    </section>
  );
}
