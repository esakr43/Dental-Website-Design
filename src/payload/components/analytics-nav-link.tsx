import Link from "next/link";

/** "Statistics" at the top of the dashboard's side navigation. */
export function AnalyticsNavLink({ i18n }: { i18n?: { language?: string } }) {
  return (
    <Link href="/admin/analytics" className="nav__link gd-nav-stats">
      <span className="nav__link-label">{i18n?.language === "en" ? "Visitor statistics" : "إحصائيات الزوار"}</span>
    </Link>
  );
}
