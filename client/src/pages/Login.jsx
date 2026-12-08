import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowUpRight } from "lucide-react";
import { authClient, authCode, authMessage, call, clearToken } from "../auth/client";
import AuthLayout from "../components/AuthLayout";

// One sign-in for everyone: the server decides whether you are a therapist or a supervisor.
export default function Login() {
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    clearToken();
    const { error } = await call(() => authClient.signIn.email({ email, password }));
    setBusy(false);
    if (!error) return navigate(from || "/app", { replace: true });
    if (authCode(error) === "EMAIL_NOT_VERIFIED") return navigate("/verify", { state: { email } });
    toast.error(authMessage(error, "Could not sign in"), { autoClose: 3000 });
  };

  return (
    <AuthLayout title="Sign in" subtitle="Therapists and supervisors use the same sign-in. You'll land in your own workspace.">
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
          <Link to="/signup" className="underline underline-offset-4 hover:text-[#B5690A]">Create an account →</Link>
        </div>
      </form>
    </AuthLayout>
  );
}
