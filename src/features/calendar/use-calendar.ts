"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { addWaitlist, createBooking, fetchCalendar, rescheduleBooking } from "@/features/calendar/api";
import type { CreateBookingInput, RescheduleInput, WaitlistInput } from "@/schemas/calendar";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

export function useCalendar(artistId: string) {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["calendar", branchId, artistId, scenario],
    queryFn: () => fetchCalendar(branchId, artistId),
    enabled: Boolean(branchId),
  });
}

export function useCreateBooking() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBookingInput) => createBooking(input),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["calendar"] }),
  });
}

export function useMoveBooking() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: RescheduleInput }) => rescheduleBooking(id, input),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["calendar"] }),
  });
}

export function useAddWaitlist() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: WaitlistInput) => addWaitlist(input),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["calendar"] }),
  });
}
