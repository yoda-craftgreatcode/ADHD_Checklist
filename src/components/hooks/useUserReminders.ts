import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { UserReminders } from "../../types/database";
import { supabase } from "../../lib/supabase";

const queryKey = ["user_reminders"] as const;

async function fetchUserReminders(): Promise<UserReminders | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return null;
  const { data, error } = await supabase
    .from("user_reminders")
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data;
}

export type UpdateRemindersPayload = {
  morning_enabled: boolean;
  morning_time: string;
  evening_enabled: boolean;
  evening_time: string;
};

export function useUserReminders() {
  const queryClient = useQueryClient();

  const {
    data: reminders,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: fetchUserReminders,
  });

  const mutation = useMutation({
    mutationFn: async (payload: UpdateRemindersPayload) => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user?.id) throw new Error("No session");
      const { error } = await supabase.from("user_reminders").upsert(
        { user_id: session.user.id, ...payload },
        { onConflict: "user_id" },
      );
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    reminders: reminders ?? null,
    isLoading,
    error: error ?? null,
    refetch,
    updateReminders: mutation.mutateAsync,
    isUpdating: mutation.isPending,
  };
}
