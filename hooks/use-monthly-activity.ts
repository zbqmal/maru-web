"use client";

import { useQuery } from "@tanstack/react-query";
import { getMonthlyActivity } from "@/lib/api/diary";

/** Prefix shared by every month of a group's activity, used for invalidation. */
export const monthlyActivityBaseQueryKey = (groupId: string) =>
  ["groups", groupId, "diary-activity"] as const;

export const monthlyActivityQueryKey = (groupId: string, month: string, today: string) =>
  [...monthlyActivityBaseQueryKey(groupId), month, today] as const;

/**
 * Fetches the group's monthly calendar activity.
 * `today` is the user's local date; the backend uses it to compute the current monthly streak.
 */
export const useMonthlyActivityQuery = (groupId: string | null, month: string, today: string) =>
  useQuery({
    queryKey: monthlyActivityQueryKey(groupId ?? "", month, today),
    queryFn: () => getMonthlyActivity(groupId!, month, today),
    enabled: !!groupId,
  });
