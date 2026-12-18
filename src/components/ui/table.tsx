import type { ComponentProps, ReactNode } from "react";

import { cn } from "cn";

export function Table({ density = "comfortable", children }: { density?: "comfortable" | "compact"; children: ReactNode }) {
  return (
    <div className="overflow-auto rounded-lg border border-border bg-card shadow-sm">
      <table className={`w-full border-collapse text-sm [&_td]:px-3 [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-card [&_th]:px-3 [&_th]:text-left [&_th]:text-xs [&_th]:font-semibold [&_th]:tracking-wide [&_th]:text-muted-foreground [&_th]:uppercase [&_tr]:border-b [&_tr]:border-border [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-muted/60 ${density === "compact" ? "[&_td]:py-1.5 [&_th]:py-1.5" : "[&_td]:py-3 [&_th]:py-2"}`}>
        {children}
      </table>
    </div>
  );
}

export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return <th className={cn(className)} {...props} />;
}
