/**
 * `pnpm seed`: loads the starting content into an empty database (no-op otherwise).
 * Production runs it after migrations in `pnpm ci:build`.
 */
import config from "@payload-config";
import { getPayload } from "payload";
import { seed } from "./index";

const payload = await getPayload({ config });
try {
  await seed(payload);
} finally {
  await payload.destroy();
}
process.exit(0);
