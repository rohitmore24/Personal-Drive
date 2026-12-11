import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signUp } from "@/lib/auth";
import { useAuth } from "@/hooks/useAuth";

export default function SignUp() {
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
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
      await signUp(form);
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
      <h1 className="text-2xl font-bold text-slate-800">Create account</h1>

      <input name="fullName" placeholder="Full name" value={form.fullName} onChange={handleChange} required className={inputClass} />
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required className={inputClass} />
      <input name="password" type="password" placeholder="Password (min 8 characters)" value={form.password} onChange={handleChange} required minLength={8} className={inputClass} />

      {error && <p className="text-sm text-red-500">{error}</p>}

      <button type="submit" disabled={submitting} className="rounded-lg bg-red-500 py-2.5 font-semibold text-white hover:bg-red-600 disabled:opacity-60">
        {submitting ? "Creating..." : "Sign Up"}
      </button>

      <p className="text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link to="/sign-in" className="font-semibold text-red-500">
          Sign In
        </Link>
      </p>
    </form>
  );
}
