import { siFacebook, siInstagram, siTiktok, siWhatsapp, siYoutube } from "simple-icons";

const icons = {
  whatsapp: siWhatsapp,
  instagram: siInstagram,
  facebook: siFacebook,
  youtube: siYoutube,
  tiktok: siTiktok,
};

export type BrandIconKind = keyof typeof icons;

export function hasBrandIcon(kind: string): kind is BrandIconKind {
  return kind in icons;
}

export function BrandIcon({ kind, className }: { kind: BrandIconKind; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d={icons[kind].path} />
    </svg>
  );
}
