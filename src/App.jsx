import { Routes, Route, Navigate } from "react-router-dom";
import AuthLayout from "@/components/AuthLayout";
import AppLayout from "@/components/AppLayout";
import SignIn from "@/pages/SignIn";
import SignUp from "@/pages/SignUp";
import Dashboard from "@/pages/Dashboard";
import FilesPage from "@/pages/FilesPage";

function App() {
  return (
    <Routes>
      {/* Pages without sidebar */}
      <Route element={<AuthLayout />}>
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/sign-up" element={<SignUp />} />
      </Route>

      {/* Pages with sidebar */}
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path=":type" element={<FilesPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
