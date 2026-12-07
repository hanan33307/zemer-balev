import { TriangleAlert } from "lucide-react";
import type { ReactElement } from "react";

// The bold "something changed" line, shown only when the admin switched it on.
export function EventNotice({ text = "" }: { text?: string | undefined }): ReactElement | null {
  if (text.length === 0) {
    return null;
  }
  return (
    <p
      role="note"
      className="mt-3 flex items-start gap-2.5 rounded-xl border-2 border-amber-500 bg-amber-100 px-4 py-3 text-base font-semibold text-amber-950"
    >
      <TriangleAlert className="mt-0.5 size-5 shrink-0" />
      <span className="min-w-0">{text}</span>
    </p>
  );
}
