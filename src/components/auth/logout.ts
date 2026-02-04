import { supabase } from "../../lib/supabase";

/**
 * Signs out the current user and redirects to the login page.
 * Use from components that have access to navigate (e.g. useNavigate).
 */
export async function logout(
  navigate: (path: string) => void,
  loginPath = "/login"
): Promise<void> {
  await supabase.auth.signOut();
  navigate(loginPath);
}
