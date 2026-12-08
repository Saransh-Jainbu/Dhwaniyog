import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Paperclip, Pencil } from "lucide-react";
import PatientFields from "../../components/PatientFields";
import api, { errMsg } from "../../lib/api";
import PatientCase, { Files, Section } from "../../components/PatientCase";
import { when } from "../../lib/patients";
import { Empty } from "../../components/AppShell";

function ReviewForm({ path, withRating, initial, onSaved }) {
  const field = withRating ? "feedback" : "remarks";
  const [text, setText] = useState(initial?.[field] || "");
  const [rating, setRating] = useState(initial?.rating || "");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post(path, withRating ? { feedback: text, rating: Number(rating) } : { remarks: text });
      toast.success("Review saved");
      onSaved();
    } catch (err) { toast.error(errMsg(err, "Could not save the review")); }
    finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="mt-5 border-t border-[#1A1612]/25 pt-5 space-y-4">
      <label className="t-label" htmlFor={`${path}-text`}>{withRating ? "Feedback" : "Suggestions / remarks"}</label>
      <textarea id={`${path}-text`} required className="t-input h-24" value={text} onChange={(e) => setText(e.target.value)} />
      <div className="flex flex-wrap items-end gap-4">
        {withRating && (
          <div className="w-40">
            <label htmlFor={`${path}-rating`} className="t-label">Rating (1–10)</label>
            <select id={`${path}-rating`} required className="t-input" value={rating} onChange={(e) => setRating(e.target.value)}>
              <option value="" disabled>Select</option>
              {[...Array(10)].map((_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
            </select>
          </div>
        )}
        <button type="submit" disabled={busy} className="t-btn-dark">{busy ? "Saving…" : initial?.reviewedAt ? "Update review" : "Submit review"}</button>
      </div>
      {initial?.reviewedAt && <p className="text-sm text-[#1A1612]/55">Last reviewed by {initial.reviewedBy?.name} · {when(initial.reviewedAt)}</p>}
    </form>
  );
}

const DETAIL_FIELDS = ["firstName", "lastName", "gender", "age", "email", "address", "contactNumber", "category", "problem"];
const formFrom = (p) => Object.fromEntries(DETAIL_FIELDS.map((k) => [k, p[k] == null ? "" : String(p[k])]));

// Edit details and attach more documents to an existing case.
function CaseTools({ patient, setPatient }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => formFrom(patient));
  const [categories, setCategories] = useState([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get("/categories").then((r) => setCategories(r.data)).catch(() => {}); }, []);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const open = () => { setForm(formFrom(patient)); setEditing(true); };
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      setPatient((await api.patch(`/patients/${patient._id}`, form)).data);
      setEditing(false);
      toast.success("Details saved");
    } catch (err) { toast.error(errMsg(err, "Could not save the details")); }
    finally { setBusy(false); }
  };
  const addDocuments = async (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    e.target.value = "";
    if (!files.length) return;
    const data = new FormData();
    files.forEach((f) => data.append("documents", f));
    try {
      setPatient((await api.post(`/patients/${patient._id}/documents`, data)).data);
      toast.success(files.length === 1 ? "Document added" : `${files.length} documents added`);
    } catch (err) { toast.error(errMsg(err, "Could not upload")); }
  };

  return (
    <div className="max-w-4xl mt-4">
      {editing ? (
        <form onSubmit={save} className="t-card p-8 space-y-6">
          <h2 className="text-2xl font-medium">Edit details</h2>
          <PatientFields form={form} set={set} categories={categories} />
          <div className="flex gap-3">
            <button type="submit" disabled={busy} className="t-btn-dark">{busy ? "Saving…" : "Save changes"}</button>
            <button type="button" onClick={() => setEditing(false)} className="t-btn-ghost">Cancel</button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-3">
          <button onClick={open} className="t-btn-ghost"><Pencil size={16} aria-hidden /> Edit details</button>
          <label className="t-btn-ghost cursor-pointer">
            <Paperclip size={16} aria-hidden /> Add documents
            <input type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf" className="sr-only" onChange={addDocuments} />
          </label>
        </div>
      )}
    </div>
  );
}

function CaseControls({ patient, setPatient }) {
  const [therapists, setTherapists] = useState([]);
  useEffect(() => { api.get("/staff", { params: { role: "therapist" } }).then((r) => setTherapists(r.data)).catch(() => {}); }, []);
  const update = async (body, done) => {
    try { setPatient((await api.patch(`/patients/${patient._id}`, body)).data); toast.success(done); }
    catch (err) { toast.error(errMsg(err, "Could not update the case")); }
  };
  return (
    <>
      <select aria-label="Assigned therapist" className="t-input w-auto" value={patient.therapist?._id || ""}
        onChange={(e) => e.target.value && update({ therapist: e.target.value }, "Therapist reassigned")}>
        <option value="" disabled>Assign therapist</option>
        {therapists.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
      </select>
      {patient.status === "pending"
        ? <button onClick={() => update({ status: "completed" }, "Case closed")} className="t-btn">Mark completed</button>
        : <button onClick={() => update({ status: "pending" }, "Case reopened")} className="t-btn-ghost">Reopen case</button>}
    </>
  );
}

export default function SupervisorCase() {
  return (
    <PatientCase kicker="Review" actions={(ctx) => <CaseControls {...ctx} />}>
      {({ patient, setPatient, activities, goals, reload }) => (
        <div className="max-w-4xl">
          <CaseTools patient={patient} setPatient={setPatient} />
          <Section title="Activity plans">
            {activities.length === 0 ? <Empty>The therapist hasn’t submitted an activity plan yet.</Empty> : activities.map((a) => (
              <article key={a._id} className="t-card p-6 mb-4">
                <p className="t-label">{a.author?.name} · {when(a.createdAt)}</p>
                <p className="whitespace-pre-line"><strong>Activity 1.</strong> {a.activity1}</p>
                <p className="mt-2 whitespace-pre-line"><strong>Activity 2.</strong> {a.activity2}</p>
                <Files paths={a.attachments} />
                <ReviewForm path={`/activities/${a._id}/review`} initial={a} onSaved={reload} />
              </article>
            ))}
          </Section>
          <Section title="Goals">
            {goals.length === 0 ? <Empty>The therapist hasn’t submitted goals yet.</Empty> : goals.map((g) => (
              <article key={g._id} className="t-card p-6 mb-4">
                <p className="t-label">{g.author?.name} · {when(g.createdAt)}</p>
                <p className="whitespace-pre-line"><strong>Progress.</strong> {g.progress}</p>
                <p className="mt-2 whitespace-pre-line"><strong>Expectation.</strong> {g.expectation}</p>
                <ReviewForm path={`/goals/${g._id}/review`} withRating initial={g} onSaved={reload} />
              </article>
            ))}
          </Section>
        </div>
      )}
    </PatientCase>
  );
}
