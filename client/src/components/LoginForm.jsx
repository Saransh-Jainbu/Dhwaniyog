import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { toast } from "react-toastify";
import { ArrowUpRight } from "lucide-react";
import { auth } from "../firebase/authentication";
import AuthLayout from "./AuthLayout";

export default function LoginForm({ role, redirect, switchTo, switchLabel }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate(redirect);
    } catch {
      toast.error("Invalid credentials", { autoClose: 2500 });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title={`${role} sign in`} subtitle="Use the email address your clinic registered for you.">
      <form onSubmit={submit} className="space-y-6">
        <div>
          <label htmlFor="email" className="t-label">Email</label>
          <input id="email" type="email" autoComplete="email" required className="t-input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="password" className="t-label">Password</label>
          <input id="password" type="password" autoComplete="current-password" required className="t-input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button type="submit" disabled={busy} className="t-btn-dark w-full">
          {busy ? "Signing in…" : "Sign in"} <ArrowUpRight size={18} aria-hidden />
        </button>
        <div className="flex flex-wrap justify-between gap-3 text-sm">
          <Link to="/forgotpassword" className="underline underline-offset-4 hover:text-[#B5690A]">Forgot your password?</Link>
          <Link to={switchTo} className="underline underline-offset-4 hover:text-[#B5690A]">{switchLabel}</Link>
        </div>
      </form>
    </AuthLayout>
  );
}
