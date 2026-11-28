import { personName } from "@/lib/finance";
import type { Expense } from "@/lib/types";

/** "Shared" for split expenses, otherwise "Dorothy's" / "Jackie's". */
export function TypeBadge({ expense }: { expense: Pick<Expense, "type" | "purchase_owner"> }) {
  if (expense.type === "shared" || !expense.purchase_owner) {
    return (
      <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
        Shared
      </span>
    );
  }
  return (
    <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
      {personName(expense.purchase_owner)}'s
    </span>
  );
}
