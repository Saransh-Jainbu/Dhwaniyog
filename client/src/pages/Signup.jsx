import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { authClient, authMessage, call, clearToken } from "../auth/client";
import AuthLayout from "../components/AuthLayout";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    clearToken();
    const { error } = await call(() => authClient.signUp.email(form));
    setBusy(false);
    if (error) return toast.error(authMessage(error, "Could not create the account"));
    navigate("/verify", { state: { email: form.email, codeSent: true } });
  };

  return (
    <AuthLayout title="Create account" subtitle="Use the email your supervisor added to the staff list. We'll email you a code to confirm it.">
      <form onSubmit={submit} className="space-y-6">
        <div>
          <label htmlFor="name" className="t-label">Full name</label>
          <input id="name" name="name" autoComplete="name" required className="t-input" value={form.name} onChange={set} />
        </div>
        <div>
          <label htmlFor="email" className="t-label">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="t-input" value={form.email} onChange={set} />
        </div>
        <div>
          <label htmlFor="password" className="t-label">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="t-input" value={form.password} onChange={set} />
        </div>
        <button type="submit" disabled={busy} className="t-btn-dark w-full">{busy ? "Creating…" : "Create account"}</button>
        <Link to="/login" className="block text-sm underline underline-offset-4 hover:text-[#B5690A]">Already have an account? Sign in</Link>
      </form>
    </AuthLayout>
  );
}
