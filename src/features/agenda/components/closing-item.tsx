import { Icon } from "@/components/ui/icon";
import { ContactLine } from "../../contacts/components/contact-line";
import { formatAmount } from "../../deals/amount";
import { CloseDate } from "../../deals/components/close-date";
import type { AgendaDeal } from "../types";

/** A deal on the day the seller expects to close it. */
export function ClosingItem({ deal }: { deal: AgendaDeal }) {
  return (
    <li className="@container rounded-card bg-surface p-1.5 shadow-card">
      <div className="flex flex-row-reverse gap-1 @3xs:flex-row">
        <span className="grid size-11 shrink-0 place-items-center">
          <span className="grid size-9 place-items-center rounded-full bg-pink-tint text-pink-tint-ink">
            <Icon name="flag" className="size-[1.15rem]" />
          </span>
        </span>
        <div className="min-w-0 flex-1 pt-1.5 pb-1 pl-1.5 @3xs:py-2.5 @3xs:pl-0">
          <h3 className="text-sm leading-5 font-semibold wrap-anywhere @3xs:text-base @3xs:leading-6">{deal.title}</h3>
          {deal.amount !== null && (
            <p className="font-bold tracking-tight tabular-nums">{formatAmount(deal.amount)}</p>
          )}
          <CloseDate stage={deal.stage} date={deal.expectedCloseOn} small />
        </div>
      </div>
      <div className="px-1.5 @3xs:pr-0 @3xs:pl-12">
        <ContactLine contact={deal.contact} />
      </div>
    </li>
  );
}
