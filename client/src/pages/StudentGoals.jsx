import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import AppShell from "../components/AppShell";
import { apiUrl } from "../config";

export default function StudentGoals() {
  const [progress, setProgress] = useState("");
  const [expectation, setExpectation] = useState("");
  const [busy, setBusy] = useState(false);
  const studentId = sessionStorage.getItem("currentStudentId");

  const submit = async (e) => {
    e.preventDefault();
    if (!studentId) return toast.error("Open a patient from the dashboard first.");
    setBusy(true);
    try {
      await axios.post(`${apiUrl}/goals`, { studentId, progress, expectation });
      toast.success("Goals submitted");
      setProgress(""); setExpectation("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not submit goals");
    } finally { setBusy(false); }
  };

  return (
    <AppShell role="therapist" kicker="Therapy plan" title="Goals">
      <form onSubmit={submit} className="max-w-3xl space-y-8">
        {!studentId && <p className="border border-[#B5690A] bg-[#F0A12B]/20 p-4 text-sm">No patient selected. Open one from the Patients page first.</p>}
        <div>
          <label htmlFor="progress" className="t-label">Progress</label>
          <textarea id="progress" required className="t-input h-40" placeholder="Where the patient is now" value={progress} onChange={(e) => setProgress(e.target.value)} />
        </div>
        <div>
          <label htmlFor="expectation" className="t-label">Expectation</label>
          <textarea id="expectation" required className="t-input h-40" placeholder="What you expect by the next review" value={expectation} onChange={(e) => setExpectation(e.target.value)} />
        </div>
        <button type="submit" disabled={busy} className="t-btn-dark">{busy ? "Submitting…" : "Submit goals"}</button>
      </form>
    </AppShell>
  );
}
