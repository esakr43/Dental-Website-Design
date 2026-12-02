import Image from "next/image";

/** Runs before paint: the intro plays once per browser session. */
export const introScript = `try{if(sessionStorage.getItem("gd-intro"))document.documentElement.dataset.intro="seen";else sessionStorage.setItem("gd-intro","1")}catch(e){}`;

/**
 * Brand intro: the gold mark appears with a light sweep, the wordmark settles, then the curtain
 * lifts. Pure CSS, so it also ends cleanly without JavaScript; hidden for reduced motion.
 */
export function Intro() {
  return (
    <div
      aria-hidden
      className="intro pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 bg-ivory"
    >
      <div className="intro-mark relative h-28 w-[4.5rem]">
        <Image
          src="/brand/logo-mark.png"
          alt=""
          width={139}
          height={216}
          priority
          className="size-full object-contain"
        />
        <span className="intro-shine absolute inset-0" />
      </div>
      <div dir="ltr" className="flex flex-col items-center gap-3">
        <p className="intro-word font-display text-3xl font-semibold tracking-[0.3em] text-ink uppercase">Gemstones</p>
        <span className="intro-rule h-px w-28 bg-gold-500" />
        <p className="intro-sub text-[0.7rem] font-semibold tracking-[0.6em] text-gold-700 uppercase">Dentistry</p>
      </div>
    </div>
  );
}
