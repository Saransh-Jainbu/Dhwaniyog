import { useState } from "react";
import { toast } from "react-toastify";
import { Paperclip, Plus } from "lucide-react";
import api, { errMsg } from "../../lib/api";
import PatientCase, { Files, Section } from "../../components/PatientCase";
import { when } from "../../lib/patients";
import { Empty } from "../../components/AppShell";

const Feedback = ({ item, children }) => (item.reviewedAt ? (
  <div className="mt-4 border-l-4 border-[#F0A12B] bg-[#F0A12B]/10 p-4">
    <p className="t-label !mb-1">Supervisor · {item.reviewedBy?.name} · {when(item.reviewedAt)}</p>
    {children}
  </div>
) : <p className="mt-4 text-sm text-[#1A1612]/55">Awaiting supervisor review.</p>);

function ActivityForm({ patientId, onAdded }) {
  const [form, setForm] = useState({ activity1: "", activity2: "" });
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("activity1", form.activity1);
    data.append("activity2", form.activity2);
    files.forEach((f) => data.append("attachments", f));
    setBusy(true);
    try {
      onAdded((await api.post(`/patients/${patientId}/activities`, data)).data);
      setForm({ activity1: "", activity2: "" }); setFiles([]);
      toast.success("Activity plan submitted for review");
    } catch (err) { toast.error(errMsg(err, "Could not submit the activity plan")); }
    finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="t-card p-6 space-y-5 mb-8">
      {["activity1", "activity2"].map((k, i) => (
        <div key={k}>
          <label htmlFor={k} className="t-label">Activity {i + 1}</label>
          <textarea id={k} required className="t-input h-28" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-4">
        <label className="t-btn-ghost cursor-pointer">
          <Paperclip size={16} aria-hidden /> Attach files
          <input type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf" className="sr-only" onChange={(e) => setFiles(Array.from(e.target.files).slice(0, 10))} />
        </label>
        {files.length > 0 && <span className="text-sm text-[#1A1612]/70">{files.map((f) => f.name).join(", ")}</span>}
      </div>
      <button type="submit" disabled={busy} className="t-btn-dark">{busy ? "Submitting…" : "Submit plan"}</button>
    </form>
  );
}

function GoalForm({ patientId, onAdded }) {
  const [form, setForm] = useState({ progress: "", expectation: "" });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      onAdded((await api.post(`/patients/${patientId}/goals`, form)).data);
      setForm({ progress: "", expectation: "" });
      toast.success("Goals submitted for review");
    } catch (err) { toast.error(errMsg(err, "Could not submit goals")); }
    finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="t-card p-6 space-y-5 mb-8">
      <div>
        <label htmlFor="progress" className="t-label">Progress</label>
        <textarea id="progress" required className="t-input h-28" placeholder="Where the patient is now" value={form.progress} onChange={(e) => setForm({ ...form, progress: e.target.value })} />
      </div>
      <div>
        <label htmlFor="expectation" className="t-label">Expectation</label>
        <textarea id="expectation" required className="t-input h-28" placeholder="What you expect by the next review" value={form.expectation} onChange={(e) => setForm({ ...form, expectation: e.target.value })} />
      </div>
      <button type="submit" disabled={busy} className="t-btn-dark">{busy ? "Submitting…" : "Submit goals"}</button>
    </form>
  );
}

export default function TherapistCase() {
  const logSession = async ({ patient, setPatient }) => {
    try {
      const { data } = await api.post(`/patients/${patient._id}/sessions`);
      setPatient({ ...patient, sessions: data.sessions });
      toast.success(`Session ${data.sessions} logged`);
    } catch (err) { toast.error(errMsg(err, "Could not log the session")); }
  };

  return (
    <PatientCase kicker="Case"
      actions={(ctx) => ctx.patient.status === "pending" && (
        <button onClick={() => logSession(ctx)} className="t-btn"><Plus size={18} aria-hidden /> Log session</button>
      )}>
      {({ patient, activities, goals, reload }) => (
        <div className="max-w-4xl">
          <Section title="Activity plans">
            {patient.status === "pending" && <ActivityForm patientId={patient._id} onAdded={reload} />}
            {activities.length === 0 ? <Empty>No activity plans yet.</Empty> : activities.map((a) => (
              <article key={a._id} className="t-card p-6 mb-4">
                <p className="t-label">{when(a.createdAt)}</p>
                <p className="whitespace-pre-line"><strong>Activity 1.</strong> {a.activity1}</p>
                <p className="mt-2 whitespace-pre-line"><strong>Activity 2.</strong> {a.activity2}</p>
                <Files paths={a.attachments} />
                <Feedback item={a}><p className="whitespace-pre-line">{a.remarks}</p></Feedback>
              </article>
            ))}
          </Section>
          <Section title="Goals">
            {patient.status === "pending" && <GoalForm patientId={patient._id} onAdded={reload} />}
            {goals.length === 0 ? <Empty>No goals yet.</Empty> : goals.map((g) => (
              <article key={g._id} className="t-card p-6 mb-4">
                <p className="t-label">{when(g.createdAt)}</p>
                <p className="whitespace-pre-line"><strong>Progress.</strong> {g.progress}</p>
                <p className="mt-2 whitespace-pre-line"><strong>Expectation.</strong> {g.expectation}</p>
                <Feedback item={g}>
                  <p className="whitespace-pre-line">{g.feedback}</p>
                  <p className="mt-2 font-semibold">Rating: {g.rating}/10</p>
                </Feedback>
              </article>
            ))}
          </Section>
        </div>
      )}
    </PatientCase>
  );
}
