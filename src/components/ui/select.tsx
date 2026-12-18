import type { ComponentProps } from "react";

import { cn } from "cn";

const field = "h-9 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:text-muted-foreground aria-invalid:border-destructive";

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select data-slot="select" className={cn(field, className)} {...props} />;
}
