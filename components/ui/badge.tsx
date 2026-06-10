import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-zinc-950 text-white",
        secondary: "border-zinc-200 bg-zinc-100 text-zinc-600",
        destructive:
          "border-rose-200 bg-rose-50 text-rose-700",
        outline: "border-zinc-200 bg-white text-zinc-600",
        success: "border-zinc-300 bg-zinc-100 text-zinc-800",
        warning: "border-amber-200 bg-amber-50 text-amber-800"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
