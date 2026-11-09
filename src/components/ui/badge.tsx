import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-sm border px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      tone: {
        routine: "border-ok/20 bg-ok-soft text-ok",
        watch: "border-watch/20 bg-watch-soft text-watch",
        urgent: "border-urgent/20 bg-urgent-soft text-urgent",
        muted: "border-line bg-surface-2 text-muted",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export function Badge({
  className,
  tone,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone, className }))} {...props} />;
}

export function RiskBadge({ value }: { value: string }) {
  const tone =
    value === "Urgent" ? "urgent" : value === "Watch" ? "watch" : "routine";
  return <Badge tone={tone}>{value}</Badge>;
}
