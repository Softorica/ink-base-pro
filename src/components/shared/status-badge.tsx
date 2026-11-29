import type { BookingStatus } from "@/lib/constants/booking";
import { QUEUE_COLORS, STATUS_COLORS } from "@/lib/constants/status-colors";
import type { PaymentStatus } from "@/lib/constants/payment";

const PAYMENT_TONE: Record<PaymentStatus, string> = {
  draft: "bg-muted text-foreground",
  initiated: "bg-chart-3/20 text-foreground",
  pending: "bg-chart-4/25 text-foreground",
  verified: "bg-chart-2/20 text-foreground",
  failed: "bg-chart-5/15 text-foreground",
  refunded: "bg-chart-3/20 text-foreground",
  partially_refunded: "bg-chart-4/25 text-foreground",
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
    <span className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${className ?? ""}`} style={style}>
      {label}
    </span>
  );
}
