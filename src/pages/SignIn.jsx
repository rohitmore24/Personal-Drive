import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signIn } from "@/lib/auth";
import { useAuth } from "@/hooks/useAuth";

export default function SignIn() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signIn(form);
      await refreshUser();
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = "w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-red-500";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-slate-800">Sign In</h1>

      <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required className={inputClass} />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required className={inputClass} />

      {error && <p className="text-sm text-red-500">{error}</p>}

      <button type="submit" disabled={submitting} className="rounded-lg bg-red-500 py-2.5 font-semibold text-white hover:bg-red-600 disabled:opacity-60">
        {submitting ? "Signing in..." : "Sign In"}
      </button>

      <p className="text-center text-sm text-slate-500">
        Don't have an account?{" "}
        <Link to="/sign-up" className="font-semibold text-red-500">
          Sign Up
        </Link>
      </p>
    </form>
  );
}
