import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function GradientButton({
  className,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      className={cn(
        "bg-zinc-950 text-white shadow-[0_14px_30px_rgba(24,24,27,0.16)] hover:-translate-y-0.5 hover:bg-zinc-700",
        className
      )}
      {...props}
    />
  );
}
