import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { UserMedication } from "../../types/database";
import { supabase } from "../../lib/supabase";

const queryKey = ["user_medication"] as const;

async function fetchUserMedication(): Promise<UserMedication | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return null;
  const { data, error } = await supabase
    .from("user_medication")
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data;
}

export function useUserMedication() {
  const queryClient = useQueryClient();

  const {
    data: medication,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: fetchUserMedication,
  });

  const mutation = useMutation({
    mutationFn: async (payload: { medication_name: string; dose: string }) => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user?.id) throw new Error("No session");
      const { error } = await supabase
        .from("user_medication")
        .upsert(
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
    medication: medication ?? null,
    isLoading,
    error: error ?? null,
    refetch,
    updateMedication: mutation.mutateAsync,
    isUpdating: mutation.isPending,
  };
}
