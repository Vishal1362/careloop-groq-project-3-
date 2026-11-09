import { HeartPulse } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandMark({
  inverted = false,
  compact = false,
}: {
  inverted?: boolean;
  compact?: boolean;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", inverted ? "text-forest-fg" : "text-ink")}>
      <span
        className={cn(
          "grid size-9 place-items-center rounded-md",
          inverted ? "bg-primary text-primary-fg" : "bg-primary text-primary-fg",
        )}
      >
        <HeartPulse className="size-5" strokeWidth={1.75} />
      </span>
      {!compact && (
        <span className="font-display text-xl tracking-tight">
          CareLoop
          <span className={cn("ml-1 text-sm", inverted ? "text-forest-muted" : "text-primary")}>
            AI
          </span>
        </span>
      )}
    </span>
  );
}
