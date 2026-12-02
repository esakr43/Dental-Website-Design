import type { Access, Where } from "payload";

/** Only the signed-in doctor. */
export const authenticated: Access = ({ req }) => Boolean(req.user);

/** Who may open the dashboard at all. */
export const canUseDashboard = ({ req }: { req: { user?: unknown } }) => Boolean(req.user);

/** Public files (images on the website). */
export const anyone: Access = () => true;

const publishedAndVisible: Where = {
  and: [{ _status: { equals: "published" } }, { or: [{ hidden: { equals: false } }, { hidden: { exists: false } }] }],
};

/**
 * Visitors (and the REST API without a session) only ever see published, visible content.
 * The website itself reads through the Local API with the same filter (src/lib/data).
 */
export const publishedOrAuthenticated: Access = ({ req }) => (req.user ? true : publishedAndVisible);
