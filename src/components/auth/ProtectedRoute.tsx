import type { Session } from "@supabase/supabase-js";
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({
  session,
  children,
}: {
  children: ReactNode;
  session: Session | null;
}) {
  if (!session) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}
