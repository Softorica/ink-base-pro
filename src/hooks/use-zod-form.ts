"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldValues, type UseFormProps } from "react-hook-form";
import type { z } from "zod";

export function useZodForm<T extends FieldValues>(
  schema: z.ZodType<T, T>,
  props?: Omit<UseFormProps<T>, "resolver">,
) {
  return useForm({
    ...props,
    resolver: zodResolver(schema),
  });
}
