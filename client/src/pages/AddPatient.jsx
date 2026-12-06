import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { FileText, X, Paperclip } from "lucide-react";
import AppShell from "../components/AppShell";
import { apiUrl } from "../config";

const EMPTY = { firstName: "", lastName: "", gender: "", age: "", email: "", address: "", contactNumber: "", appointTo: "", category: "", problem: "" };

const Field = ({ label, id, children }) => (
  <div><label htmlFor={id} className="t-label">{label}</label>{children}</div>
);

export default function AddPatient() {
  const [form, setForm] = useState(EMPTY);
  const [therapists, setTherapists] = useState([]);
  const [categories, setCategories] = useState([]);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    axios.get(`${apiUrl}/therapists`).then((r) => setTherapists(r.data)).catch(() => {});
    axios.get(`${apiUrl}/category`).then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addFiles = (e) => {
    const picked = Array.from(e.target.files).map((file) => ({
      file, url: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
    }));
    setFiles((f) => [...f, ...picked].slice(0, 5));
    e.target.value = "";
  };
  const removeFile = (i) => setFiles((f) => f.filter((_, k) => k !== i));

  const submit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    files.forEach(({ file }) => data.append("image", file));
    setBusy(true);
    try {
      await axios.post(`${apiUrl}/addpatient`, data);
      toast.success("Patient added");
      setForm(EMPTY); setFiles([]);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add patient");
    } finally { setBusy(false); }
  };

  return (
    <AppShell role="supervisor" kicker="New case" title="Add patient">
      <form onSubmit={submit} className="max-w-3xl space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="First name" id="firstName"><input id="firstName" name="firstName" required className="t-input" value={form.firstName} onChange={set} /></Field>
          <Field label="Last name" id="lastName"><input id="lastName" name="lastName" required className="t-input" value={form.lastName} onChange={set} /></Field>
          <Field label="Gender" id="gender">
            <select id="gender" name="gender" className="t-input" value={form.gender} onChange={set}>
              <option value="">Select</option><option>Male</option><option>Female</option><option>Other</option>
            </select>
          </Field>
          <Field label="Age" id="age">
            <select id="age" name="age" className="t-input" value={form.age} onChange={set}>
              <option value="">Select</option>
              {[...Array(100)].map((_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
            </select>
          </Field>
          <Field label="Email" id="email"><input id="email" name="email" type="email" className="t-input" value={form.email} onChange={set} /></Field>
          <Field label="Contact number" id="contactNumber"><input id="contactNumber" name="contactNumber" type="tel" className="t-input" value={form.contactNumber} onChange={set} /></Field>
        </div>
        <Field label="Address" id="address"><input id="address" name="address" className="t-input" value={form.address} onChange={set} /></Field>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Appoint to" id="appointTo">
            <select id="appointTo" name="appointTo" className="t-input" value={form.appointTo} onChange={set}>
              <option value="">Select therapist</option>
              {therapists.map((t) => <option key={t._id} value={t.Name}>{t.Name}</option>)}
            </select>
          </Field>
          <Field label="Category" id="category">
            <select id="category" name="category" className="t-input" value={form.category} onChange={set}>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c.Name}>{c.Name}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Problem" id="problem"><textarea id="problem" name="problem" className="t-input h-28" value={form.problem} onChange={set} /></Field>

        <div>
          <span className="t-label">Documents (images or PDF, up to 5 files, 5 MB each)</span>
          <label className="t-btn-ghost cursor-pointer">
            <Paperclip size={16} aria-hidden /> Add files
            <input type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf" className="sr-only" onChange={addFiles} />
          </label>
          <div className="mt-4 flex flex-wrap gap-3">
            {files.map(({ file, url }, i) => (
              <div key={i} className="relative h-24 w-24 border border-[#1A1612]/40 bg-[#F7F1E3] grid place-items-center overflow-hidden">
                {url ? <img src={url} alt="" className="h-full w-full object-cover" />
                  : <div className="p-2 text-center text-[11px] break-all"><FileText className="mx-auto mb-1" size={20} aria-hidden />{file.name}</div>}
                <button type="button" onClick={() => removeFile(i)} aria-label={`Remove ${file.name}`}
                  className="absolute right-0 top-0 grid h-6 w-6 place-items-center bg-[#12100E] text-[#EFE6D2] hover:bg-[#F0A12B] hover:text-[#12100E]"><X size={14} /></button>
              </div>
            ))}
          </div>
        </div>
        <button type="submit" disabled={busy} className="t-btn-dark">{busy ? "Saving…" : "Add patient"}</button>
      </form>
    </AppShell>
  );
}
