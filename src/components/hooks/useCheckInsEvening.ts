import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, subDays } from "date-fns";
import type { CheckInEvening } from "../../types/database";
import { supabase } from "../../lib/supabase";

const queryKeyBase = ["check_ins_evening"] as const;

async function fetchCheckInsEvening(
  fromDate: string,
  toDate: string,
): Promise<CheckInEvening[]> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return [];
  const { data, error } = await supabase
    .from("check_ins_evening")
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

export function useCheckInsEvening(options?: {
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
    queryFn: () => fetchCheckInsEvening(fromDate, toDate),
  });

  const mutation = useMutation({
    mutationFn: async (payload: {
      date: string;
      mood?: number | null;
      notes?: string | null;
    }) => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user?.id) throw new Error("No session");
      const { error } = await supabase.from("check_ins_evening").upsert(
        {
          user_id: session.user.id,
          date: payload.date,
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
    upsertEveningCheckIn: mutation.mutateAsync,
    isUpdating: mutation.isPending,
  };
}
