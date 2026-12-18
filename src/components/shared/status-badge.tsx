import type { BookingStatus } from "@/lib/constants/booking";
import { QUEUE_COLORS, STATUS_COLORS } from "@/lib/constants/status-colors";
import type { PaymentStatus } from "@/lib/constants/payment";

const PAYMENT_TONE: Record<PaymentStatus, string> = {
  draft: "bg-muted text-foreground",
  initiated: "bg-muted text-foreground",
  pending: "bg-muted text-foreground",
  verified: "bg-muted text-foreground",
  failed: "bg-muted text-foreground",
  refunded: "bg-muted text-foreground",
  partially_refunded: "bg-muted text-foreground",
};

export function StatusBadge({ status, label }: { status: BookingStatus; label: string }) {
  return <BadgeTone style={STATUS_COLORS[status]} label={label} />;
}

export function QueueBadge({ status, label }: { status: keyof typeof QUEUE_COLORS; label: string }) {
  return <BadgeTone style={QUEUE_COLORS[status]} label={label} />;
}

export function PaymentBadge({ status, label }: { status: PaymentStatus; label: string }) {
  return <BadgeTone className={PAYMENT_TONE[status]} label={label} />;
}

function BadgeTone({
  className,
  style,
  label,
}: {
  className?: string;
  style?: { background: string; color: string };
  label: string;
}) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${className ?? ""}`} style={style}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
