import { Anchor, Baby, Crown, Smile, Sparkles, Stethoscope, type LucideIcon } from "lucide-react";
import type { CategoryIcon as CategoryIconName } from "@/lib/data/types";

const map: Record<CategoryIconName, LucideIcon> = {
  orthodontics: Smile,
  cosmetic: Sparkles,
  general: Stethoscope,
  implants: Anchor,
  prosthetics: Crown,
  kids: Baby,
};

export function CategoryIcon({ name, className }: { name: CategoryIconName; className?: string }) {
  const Icon = map[name];
  return <Icon aria-hidden className={className} strokeWidth={1.75} />;
}
