import { supabase } from "./supabase";

/**
 * Deletes all data for the current user from the database (check-ins and medication).
 * Used for debug reset only. Requires an active session.
 */
export async function resetAllUserData(): Promise<void> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user?.id) {
    throw new Error("No session");
  }
  const userId = session.user.id;

  const { error: morningError } = await supabase
    .from("check_ins_morning")
    .delete()
    .eq("user_id", userId);
  if (morningError) throw morningError;

  const { error: eveningError } = await supabase
    .from("check_ins_evening")
    .delete()
    .eq("user_id", userId);
  if (eveningError) throw eveningError;

  const { error: medError } = await supabase
    .from("user_medication")
    .delete()
    .eq("user_id", userId);
  if (medError) throw medError;
}
