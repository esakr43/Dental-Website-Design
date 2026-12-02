import { revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";

/**
 * Cache tags used by the public site (src/lib/data). When the doctor saves something in the
 * dashboard, only the pages that read that content are rebuilt on their next visit.
 */
export const contentTags = {
  settings: "content:settings",
  home: "content:home",
  doctor: "content:doctor",
  privacy: "content:privacy",
  catalogue: "content:catalogue",
  faqs: "content:faqs",
  cases: "content:cases",
  testimonials: "content:testimonials",
} as const;

export type ContentTag = (typeof contentTags)[keyof typeof contentTags];

type Context = { disableRevalidate?: boolean } | undefined;

function expire(tags: readonly string[], context: Context) {
  // Seeding and scripts run outside a Next.js request and pass disableRevalidate.
  if (context?.disableRevalidate) return;
  for (const tag of tags) {
    try {
      // expire: 0 so the doctor sees the change on the very next page load.
      revalidateTag(tag, { expire: 0 });
    } catch {
      // Not inside a Next.js request (e.g. a CLI script); nothing is cached there.
    }
  }
}

export function revalidateCollection(...tags: ContentTag[]): {
  afterChange: CollectionAfterChangeHook[];
  afterDelete: CollectionAfterDeleteHook[];
} {
  return {
    afterChange: [
      ({ doc, context }) => {
        expire(tags, context as Context);
        return doc;
      },
    ],
    afterDelete: [
      ({ doc, context }) => {
        expire(tags, context as Context);
        return doc;
      },
    ],
  };
}

export function revalidateGlobal(...tags: ContentTag[]): GlobalAfterChangeHook[] {
  return [
    ({ doc, context }) => {
      expire(tags, context as Context);
      return doc;
    },
  ];
}

/** Images and alt text appear everywhere, so a media change refreshes all content. */
export const allContentTags = Object.values(contentTags);
