import { FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/api/client";

const AdminLoginPage = () => {
  const { login, user, isLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  if (!isLoading && user) return <Navigate to={user.role === "admin" ? "/admin/dashboard" : "/dashboard"} replace />;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const account = await login(email, password);
      if (account.role !== "admin") {
        setError("This account does not have administrator access.");
        return;
      }
      navigate("/admin/dashboard", { replace: true });
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  };
  return <main className="min-h-screen bg-pixora-dark px-5 text-white grid place-items-center"><form onSubmit={submit} className="w-full max-w-md space-y-5 rounded-2xl border border-pixora-border bg-pixora-card p-8"><p className="text-xs font-bold uppercase tracking-[.2em] text-pixora-gold">Pixora Administration</p><h1 className="text-2xl font-semibold">Administrator sign in</h1><p className="text-sm text-gray-400">Use an account provisioned by the Pixora owner.</p><label className="block text-sm">Email<input autoComplete="username" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-lg border border-pixora-border bg-black/40 p-3" /></label><label className="block text-sm">Password<input autoComplete="current-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-lg border border-pixora-border bg-black/40 p-3" /></label>{error && <p role="alert" className="text-sm text-rose-300">{error}</p>}<button disabled={submitting} className="w-full rounded-lg bg-pixora-gold p-3 font-semibold text-black disabled:opacity-60">{submitting ? "Signing in…" : "Sign in to admin portal"}</button></form></main>;
};
export default AdminLoginPage;
