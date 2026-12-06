import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Paperclip } from "lucide-react";
import AppShell from "../components/AppShell";
import { apiUrl } from "../config";

export default function StudentActivityPlans() {
  const [activity1, setActivity1] = useState("");
  const [activity2, setActivity2] = useState("");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const studentId = sessionStorage.getItem("currentStudentId");

  const submit = async (e) => {
    e.preventDefault();
    if (!studentId) return toast.error("Open a patient from the dashboard first.");
    const data = new FormData();
    data.append("studentId", studentId);
    data.append("activity1", activity1);
    data.append("activity2", activity2);
    files.forEach((f) => data.append("attachments", f));
    setBusy(true);
    try {
      await axios.post(`${apiUrl}/activities`, data);
      toast.success("Activity plan submitted");
      setActivity1(""); setActivity2(""); setFiles([]);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not submit activity plan");
    } finally { setBusy(false); }
  };

  return (
    <AppShell role="therapist" kicker="Therapy plan" title="Activity plans">
      <form onSubmit={submit} className="max-w-3xl space-y-8">
        {!studentId && <p className="border border-[#B5690A] bg-[#F0A12B]/20 p-4 text-sm">No patient selected. Open one from the Patients page first.</p>}
        <div>
          <label htmlFor="a1" className="t-label">Activity 1</label>
          <textarea id="a1" required className="t-input h-36" value={activity1} onChange={(e) => setActivity1(e.target.value)} />
        </div>
        <div>
          <label htmlFor="a2" className="t-label">Activity 2</label>
          <textarea id="a2" required className="t-input h-36" value={activity2} onChange={(e) => setActivity2(e.target.value)} />
        </div>
        <div>
          <span className="t-label">Attachments (images or PDF, up to 5 MB each)</span>
          <label className="t-btn-ghost cursor-pointer">
            <Paperclip size={16} aria-hidden /> Choose files
            <input type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf" className="sr-only" onChange={(e) => setFiles(Array.from(e.target.files))} />
          </label>
          {files.length > 0 && <ul className="mt-3 text-sm text-[#1A1612]/70">{files.map((f) => <li key={f.name}>{f.name}</li>)}</ul>}
        </div>
        <button type="submit" disabled={busy} className="t-btn-dark">{busy ? "Submitting…" : "Submit plan"}</button>
      </form>
    </AppShell>
  );
}
