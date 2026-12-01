import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
export function ProtectedRoute() {
  const { user, loading, restoreSession } = useAuth();
  useEffect(() => {
    if (loading) void restoreSession();
  }, []);
  if (loading) return <div className="h-screen bg-slate-50" />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}
