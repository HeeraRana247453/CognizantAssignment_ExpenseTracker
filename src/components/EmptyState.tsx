import type { ReactNode } from "react";

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
      <p className="font-medium">{title}</p>
      {children ? <div className="mt-3 flex justify-center text-sm text-slate-600">{children}</div> : null}
    </div>
  );
}
