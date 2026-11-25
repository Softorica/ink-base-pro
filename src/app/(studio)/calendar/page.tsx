import { Suspense } from "react";

import { LoadingState } from "@/components/shared/loading-state";
import { CalendarScreen } from "@/features/calendar/calendar-screen";

export default function CalendarPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <CalendarScreen />
    </Suspense>
  );
}
