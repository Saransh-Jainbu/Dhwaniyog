import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { authClient, authMessage, call } from "../auth/client";
import AuthLayout from "../components/AuthLayout";
import CodeForm from "../components/CodeForm";

// Password reset with an emailed code (works on Neon's shared email sender; links need custom SMTP).
export default function Reset() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (e) => {
    e?.preventDefault();
    setBusy(true);
    const { error } = await call(() => authClient.forgetPassword.emailOtp({ email }));
    setBusy(false);
    // Same response whether or not the account exists: no account enumeration.
    if (error && error.status === 429) return toast.error(authMessage(error));
    setSent(true);
  };

  const reset = async (otp) => {
    const { error } = await call(() => authClient.emailOtp.resetPassword({ email, otp, password }));
    if (error) return toast.error(authMessage(error, "Could not reset the password"));
    toast.success("Password changed. Sign in with the new one.");
    navigate("/login", { replace: true });
  };

  if (sent) return (
    <AuthLayout title="Choose a new password" subtitle={`If ${email} has an account, we've emailed it a code. Enter it with your new password.`}>
      <CodeForm onSubmit={reset} onResend={send} submitLabel="Change password">
        <div>
          <label htmlFor="password" className="t-label">New password</label>
          <input id="password" type="password" autoComplete="new-password" minLength={8} required className="t-input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
      </CodeForm>
    </AuthLayout>
  );

  return (
    <AuthLayout title="Reset password" subtitle="Enter your registered email and we'll send you a code to choose a new password.">
      <form onSubmit={send} className="space-y-6">
        <div>
          <label htmlFor="email" className="t-label">Email</label>
          <input id="email" type="email" required className="t-input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button type="submit" disabled={busy} className="t-btn-dark w-full">{busy ? "Sending…" : "Send code"}</button>
        <Link to="/login" className="block text-sm underline underline-offset-4 hover:text-[#B5690A]">← Back to sign in</Link>
      </form>
    </AuthLayout>
  );
}
