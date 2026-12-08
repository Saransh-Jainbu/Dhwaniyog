import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { authClient, authMessage, call, clearToken } from "../auth/client";
import AuthLayout from "../components/AuthLayout";
import CodeForm from "../components/CodeForm";

// Confirms an email address with the code Neon Auth emails out.
export default function Verify() {
  const navigate = useNavigate();
  const state = useLocation().state || {};
  const [email, setEmail] = useState(state.email || "");
  const [sentTo, setSentTo] = useState(state.codeSent ? state.email : "");
  const autoSent = useRef(false);

  const send = async (to = email) => {
    const { error } = await call(() => authClient.emailOtp.sendVerificationOtp({ email: to, type: "email-verification" }));
    if (error) return toast.error(authMessage(error, "Could not send the code"));
    setSentTo(to);
    toast.success("Code sent");
  };

  // Arrived here without a fresh code (e.g. from sign-in): send one straight away.
  useEffect(() => {
    if (state.email && !state.codeSent && !autoSent.current) { autoSent.current = true; send(state.email); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const verify = async (otp) => {
    const { error } = await call(() => authClient.emailOtp.verifyEmail({ email: sentTo, otp }));
    if (error) return toast.error(authMessage(error, "Could not verify the code"));
    clearToken(); // next token carries emailVerified: true
    toast.success("Email verified");
    const { data } = await call(() => authClient.getSession());
    navigate(data?.user ? "/app" : "/login", { replace: true });
  };

  if (!sentTo) return (
    <AuthLayout title="Verify your email" subtitle="We'll email you a code to confirm the address.">
      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="space-y-6">
        <div>
          <label htmlFor="email" className="t-label">Email</label>
          <input id="email" type="email" required className="t-input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button type="submit" className="t-btn-dark w-full">Send code</button>
        <Link to="/login" className="block text-sm underline underline-offset-4 hover:text-[#B5690A]">← Back to sign in</Link>
      </form>
    </AuthLayout>
  );

  return (
    <AuthLayout title="Check your email" subtitle={`Enter the code we sent to ${sentTo}. It may take a minute to arrive.`}>
      <CodeForm onSubmit={verify} onResend={() => send(sentTo)} />
    </AuthLayout>
  );
}
