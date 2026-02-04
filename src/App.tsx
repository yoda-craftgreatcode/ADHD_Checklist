import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import PlaceholderPage from "./pages/PlaceholderPage";
import { Home } from "./pages/Home";
import { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import type { Session } from "@supabase/supabase-js";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";
import { CheckInMorning } from "./pages/CheckInMorning";
import { CheckInEvening } from "./pages/CheckInEvening";
import { HomePillChoiceProvider } from "./contexts/home-pill-choice";
import { History } from "./pages/History";
import { Settings } from "./pages/Settings";
function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (authLoading) {
    return <div className="loading  loading-infinity loading-lg" />;
  }

  return (
    <HomePillChoiceProvider>
      <Routes>
        <Route
          path="/login"
          element={session ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/"
          element={
            <ProtectedRoute session={session}>
              <AppLayout>
                <Home />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/check-in-morning"
          element={
            <ProtectedRoute session={session}>
              <AppLayout>
                <CheckInMorning />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/check-in-evening"
          element={
            <ProtectedRoute session={session}>
              <AppLayout>
                <CheckInEvening />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute session={session}>
              <AppLayout>
                <History />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/charts"
          element={
            <ProtectedRoute session={session}>
              <AppLayout>
                <PlaceholderPage titleKey="layout.navCharts" />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute session={session}>
              <AppLayout>
                <Settings />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/export"
          element={
            <ProtectedRoute session={session}>
              <AppLayout>
                <PlaceholderPage titleKey="export.title" />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HomePillChoiceProvider>
  );
}

export default App;
