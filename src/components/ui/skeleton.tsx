import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("skeleton-shimmer rounded-md bg-accent motion-reduce:animate-pulse", className)}
      {...props}
    />
  )
}

export { Skeleton }
