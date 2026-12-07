import { RichText } from "@payloadcms/richtext-lexical/react";
import type { ComponentProps } from "react";
import type { Dictionary } from "@/i18n/dictionaries/ar";
import { format } from "@/i18n/format";
import type { PrivacyPolicy } from "@/lib/data/types";
import { InfoDialog } from "@/components/ui/info-dialog";

/** The privacy policy (edited in the dashboard) in a panel over the page. */
export function PrivacyDialog({
  policy,
  dict,
  label,
  className,
}: {
  policy: PrivacyPolicy;
  dict: Dictionary;
  label: string;
  className?: string;
}) {
  return (
    <InfoDialog title={policy.title} closeLabel={dict.actions.close} trigger={label} triggerClassName={className}>
      <div className="prose-clinic space-y-4 leading-relaxed text-muted [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-ink">
        {policy.content ? <RichText data={policy.content as ComponentProps<typeof RichText>["data"]} /> : null}
        <p className="border-t border-line pt-4 text-sm">
          {format(dict.booking.retention, { months: policy.retentionMonths })}
        </p>
      </div>
    </InfoDialog>
  );
}
