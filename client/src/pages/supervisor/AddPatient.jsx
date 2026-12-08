import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FileText, X, Paperclip } from "lucide-react";
import api, { errMsg } from "../../lib/api";
import AppShell from "../../components/AppShell";
import PatientFields from "../../components/PatientFields";

const EMPTY = { firstName: "", lastName: "", gender: "", age: "", email: "", address: "", contactNumber: "", therapist: "", category: "", problem: "" };
const MAX_FILES = 5;

export default function AddPatient() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [therapists, setTherapists] = useState([]);
  const [categories, setCategories] = useState([]);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/staff", { params: { role: "therapist" } }).then((r) => setTherapists(r.data)).catch(() => {});
    api.get("/categories").then((r) => setCategories(r.data)).catch(() => {});
  }, []);
  useEffect(() => () => files.forEach((f) => f.url && URL.revokeObjectURL(f.url)), [files]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const addFiles = (e) => {
    const picked = Array.from(e.target.files).map((file) => ({
      file, url: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
    }));
    setFiles((f) => [...f, ...picked].slice(0, MAX_FILES));
    e.target.value = "";
  };
  const removeFile = (i) => setFiles((f) => f.filter((_, k) => k !== i));

  const submit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => v && data.append(k, v));
    files.forEach(({ file }) => data.append("documents", file));
    setBusy(true);
    try {
      const { data: patient } = await api.post("/patients", data);
      toast.success("Patient added");
      navigate(`/supervisor/patients/${patient._id}`);
    } catch (err) {
      toast.error(errMsg(err, "Could not add patient"));
      setBusy(false);
    }
  };

  return (
    <AppShell kicker="New case" title="Add patient">
      <form onSubmit={submit} className="max-w-3xl space-y-6">
        <PatientFields form={form} set={set} categories={categories} therapists={therapists} />

        <div>
          <span className="t-label">Documents (images or PDF, up to {MAX_FILES} files, 5 MB each)</span>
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
