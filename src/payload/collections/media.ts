import { APIError, type CollectionBeforeOperationHook, type CollectionConfig } from "payload";
import { anyone, authenticated } from "../access";
import { groups, t } from "../fields/shared";
import { mediaDir } from "../data-dir";
import { allContentTags, revalidateCollection } from "../hooks/revalidate";

const MB = 1024 * 1024;
const IMAGE_LIMIT = 10 * MB;
const VIDEO_LIMIT = 100 * MB;

/** Plan limits: images up to 10 MB, videos up to 100 MB (longer videos go on YouTube). */
const enforceSizeLimits: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if (operation !== "create" && operation !== "update") return args;
  const file = req.file;
  if (!file) return args;
  const isVideo = file.mimetype.startsWith("video/");
  const limit = isVideo ? VIDEO_LIMIT : IMAGE_LIMIT;
  if (file.size > limit) {
    const ar = req.i18n?.language !== "en";
    const message = isVideo
      ? ar
        ? "الفيديو أكبر من 100 ميجا. ارفعه على يوتيوب وحط اللينك بدل الملف."
        : "The video is over 100 MB. Upload it to YouTube and use the link instead."
      : ar
        ? "الصورة أكبر من 10 ميجا. صغّر حجمها وجرّب تاني."
        : "The image is over 10 MB. Make it smaller and try again.";
    throw new APIError(message, 413, null, true);
  }
  return args;
};

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: t("ملف", "File"), plural: t("مكتبة الصور والفيديو", "Media library") },
  admin: {
    group: groups.content,
    description: t(
      "كل صور وفيديوهات الموقع. المقاسات المناسبة لكل شاشة بتتعمل لوحدها.",
      "Every photo and video on the site. Sizes for each screen are generated automatically.",
    ),
    defaultColumns: ["filename", "alt", "updatedAt"],
  },
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  upload: {
    // Outside the app build, so deploys never delete uploads (src/payload/data-dir.ts).
    staticDir: mediaDir,
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "video/mp4", "video/webm", "video/quicktime"],
    focalPoint: true,
    crop: true,
    // Keep originals reasonable; the website serves resized copies through next/image.
    resizeOptions: { width: 2400, height: 2400, fit: "inside", withoutEnlargement: true },
    imageSizes: [{ name: "thumbnail", width: 480, height: 480, fit: "cover" }],
    adminThumbnail: "thumbnail",
  },
  hooks: {
    beforeOperation: [enforceSizeLimits],
    ...revalidateCollection(...allContentTags),
  },
  fields: [
    {
      name: "alt",
      type: "text",
      required: true,
      localized: true,
      label: t("وصف الصورة", "Description (alt text)"),
      admin: {
        description: t(
          "جملة قصيرة بتوصف الصورة لجوجل ولقارئ الشاشة، زي: د. وائل إبراهيم في العيادة.",
          "A short sentence describing the image for Google and screen readers.",
        ),
      },
    },
  ],
};
