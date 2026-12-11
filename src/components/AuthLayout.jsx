import { Navigate, Outlet } from "react-router-dom";
import { Cloud } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import Loader from "@/components/Loader";

export default function AuthLayout() {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 p-4">
      <div className="mb-6 flex items-center gap-2 text-2xl font-bold text-slate-800">
        <Cloud className="text-red-500" size={32} />
        Drive Clone
      </div>
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <Outlet />
      </div>
    </div>
  );
}
