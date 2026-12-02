import Image from "next/image";

/** Login screen lockup: the gold tooth mark and the Gemstones wordmark. */
export function AdminLogo() {
  return (
    <div className="gd-admin-logo" dir="ltr">
      <Image src="/brand/logo-mark.png" alt="" width={139} height={216} priority />
      <span className="gd-admin-logo__words">
        <span className="gd-admin-logo__name">Gemstones</span>
        <span className="gd-admin-logo__sub">Dentistry</span>
      </span>
    </div>
  );
}

/** Small mark in the dashboard navigation. */
export function AdminIcon() {
  return (
    <Image className="gd-admin-icon" src="/brand/logo-mark.png" alt="Gemstones Dentistry" width={139} height={216} />
  );
}
