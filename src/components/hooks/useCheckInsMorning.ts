import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, subDays } from "date-fns";
import type { CheckInMorning } from "../../types/database";
import { supabase } from "../../lib/supabase";

const queryKeyBase = ["check_ins_morning"] as const;

async function fetchCheckInsMorning(
  fromDate: string,
  toDate: string,
): Promise<CheckInMorning[]> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return [];
  const { data, error } = await supabase
    .from("check_ins_morning")
    .select("*")
    .gte("date", fromDate)
    .lte("date", toDate)
    .order("date", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

function getDefaultDateRange(): { fromDate: string; toDate: string } {
  const to = new Date();
  const from = subDays(to, 90);
  return {
    fromDate: format(from, "yyyy-MM-dd"),
    toDate: format(to, "yyyy-MM-dd"),
  };
}

export function useCheckInsMorning(options?: {
  fromDate?: string;
  toDate?: string;
}) {
  const queryClient = useQueryClient();
  const hasRange = options?.fromDate != null && options?.toDate != null;
  const { fromDate, toDate } = hasRange
    ? { fromDate: options.fromDate!, toDate: options.toDate! }
    : getDefaultDateRange();

  const {
    data: checkIns,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [...queryKeyBase, fromDate, toDate],
    queryFn: () => fetchCheckInsMorning(fromDate, toDate),
  });

  const mutation = useMutation({
    mutationFn: async (payload: {
      date: string;
      pill_taken: boolean | null;
      pill_taken_at?: string | null;
      coffee_drank?: boolean | null;
      coffee_drank_at?: string | null;
      slept_well?: boolean | null;
      sleep_hours?: number | null;
      mood?: number | null;
      notes?: string | null;
    }) => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user?.id) throw new Error("No session");
      const { error } = await supabase.from("check_ins_morning").upsert(
        {
          user_id: session.user.id,
          date: payload.date,
          pill_taken: payload.pill_taken,
          pill_taken_at:
            payload.pill_taken === true && payload.pill_taken_at
              ? payload.pill_taken_at
              : null,
          coffee_drank: payload.coffee_drank,
          coffee_drank_at:
            payload.coffee_drank === true && payload.coffee_drank_at
              ? payload.coffee_drank_at
              : null,
          slept_well: payload.slept_well ?? null,
          sleep_hours: payload.sleep_hours ?? null,
          mood: payload.mood ?? null,
          notes: payload.notes ?? null,
        },
        { onConflict: "user_id,date" },
      );
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeyBase });
    },
  });

  return {
    checkIns: checkIns ?? [],
    isLoading,
    error: error ?? null,
    refetch,
    upsertMorningCheckIn: mutation.mutateAsync,
    isUpdating: mutation.isPending,
  };
}
