import { reveal } from "@/lib/reveal";

/** Title band at the top of the Services, About, FAQ and Contact pages (pages layout). */
export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <div className="relative overflow-hidden border-b border-line bg-[radial-gradient(70%_120%_at_80%_0%,#fffdf9_0%,#f7f0e5_55%,#efe5d6_100%)] rtl:bg-[radial-gradient(70%_120%_at_20%_0%,#fffdf9_0%,#f7f0e5_55%,#efe5d6_100%)]">
      <div
        aria-hidden
        className="absolute inset-0 bg-dots [mask-image:linear-gradient(to_bottom,black,transparent)] opacity-40"
      />
      <div aria-hidden className="absolute end-[8%] -top-24 size-80 rounded-full bg-gold-200/50 blur-3xl" />
      <div className="relative container-page py-14 md:py-20">
        <p
          {...reveal(0, "fade")}
          className="mb-4 flex items-center gap-3 text-sm font-semibold tracking-wide text-brand-700"
        >
          <span aria-hidden className="reveal-line h-px w-8 bg-gold-500" />
          {eyebrow}
        </p>
        <h1
          data-split="words"
          className="max-w-3xl text-4xl leading-tight font-bold tracking-tight text-ink md:text-5xl"
        >
          {title}
        </h1>
        <p data-split="fade" className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
          {intro}
        </p>
      </div>
    </div>
  );
}
