import { getDictionary, getLocale } from "@/i18n/server";
import { routes } from "@/lib/routes";
import { ButtonLink } from "@/components/ui/button";

export default async function NotFound() {
  const locale = await getLocale();
  const dict = await getDictionary();
  const copy =
    locale === "ar"
      ? { title: "الصفحة غير موجودة", body: "كل ما تحتاجه موجود في الصفحة الرئيسية." }
      : { title: "Page not found", body: "Everything you need is on the homepage." };

  return (
    <section className="container-page flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="text-6xl font-bold text-brand-200">404</p>
      <h1 className="mt-4 text-3xl font-bold text-ink">{copy.title}</h1>
      <p className="mt-3 max-w-md text-lg text-muted">{copy.body}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href={routes.home(locale)}>{dict.nav.home}</ButtonLink>
      </div>
    </section>
  );
}
