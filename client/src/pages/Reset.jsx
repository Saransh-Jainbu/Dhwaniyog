import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase/authentication";
import AuthLayout from "../components/AuthLayout";

const Reset = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await sendPasswordResetEmail(auth, email); } catch { /* same response either way: no account enumeration */ }
    navigate("/recovery");
  };

  return (
    <AuthLayout title="Reset password" subtitle="Enter your registered email and we'll send you a link to choose a new password.">
      <form onSubmit={submit} className="space-y-6">
        <div>
          <label htmlFor="email" className="t-label">Email</label>
          <input id="email" type="email" required className="t-input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button type="submit" disabled={busy} className="t-btn-dark w-full">{busy ? "Sending…" : "Send reset link"}</button>
        <Link to="/studentlogin" className="block text-sm underline underline-offset-4 hover:text-[#B5690A]">← Back to sign in</Link>
      </form>
    </AuthLayout>
  );
};
export default Reset;
