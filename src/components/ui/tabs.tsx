"use client";

import { cn } from "cn";
import { Tabs as TabsPrimitive } from "radix-ui";

export function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn("space-y-3", className)} {...props} />;
}

export function TabsList({
  variant = "pill",
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & { variant?: "pill" | "underline" }) {
  return (
    <TabsPrimitive.List
      data-tabs={variant}
      className={cn(
        "flex gap-1",
        variant === "pill" ? "w-fit rounded-lg bg-muted p-1" : "border-b border-border",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn("rounded-md px-3 py-1.5 text-sm font-medium text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50", className)}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content className={cn("text-sm", className)} {...props} />;
}
