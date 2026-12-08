import { useState } from "react";

// Six-digit code entry used by email verification and password reset.
export default function CodeForm({ onSubmit, onResend, submitLabel = "Verify", children }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await onSubmit(code.trim()); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <label htmlFor="code" className="t-label">Code from the email</label>
        <input id="code" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{4,8}"
          className="t-input tracking-[0.4em] text-2xl" value={code} onChange={(e) => setCode(e.target.value)} />
      </div>
      {children}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className="t-btn-dark">{busy ? "Checking…" : submitLabel}</button>
        {onResend && <button type="button" onClick={onResend} className="t-btn-ghost">Send a new code</button>}
      </div>
    </form>
  );
}
