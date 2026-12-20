"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { addMonths, monthLabel } from "@/lib/date";
import { IconButton } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";

/** Previous / next / pick-a-month control that stores the choice in `?month=`. */
export function MonthPicker({ month }: { month: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const go = (m: string) => m && router.push(`${pathname}?month=${m}`);

  return (
    <div className="flex items-center gap-1 print:hidden" role="group" aria-label="Choose month">
      <IconButton aria-label={`Previous month (${monthLabel(addMonths(month, -1))})`} onClick={() => go(addMonths(month, -1))}>
        <ChevronLeft className="size-4" aria-hidden />
      </IconButton>
      <input
        type="month"
        aria-label="Month"
        value={month}
        onChange={(e) => go(e.target.value)}
        className={`${inputClass} w-44`}
      />
      <IconButton aria-label={`Next month (${monthLabel(addMonths(month, 1))})`} onClick={() => go(addMonths(month, 1))}>
        <ChevronRight className="size-4" aria-hidden />
      </IconButton>
    </div>
  );
}
